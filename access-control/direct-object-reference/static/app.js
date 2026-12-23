window.lucide?.createIcons();

document.addEventListener("pointerdown", () => {
    document.documentElement.dataset.pointer = "";
}, true);

document.addEventListener("keydown", (event) => {
    if (event.key === "Tab" || !event.target?.matches("input, textarea")) {
        delete document.documentElement.dataset.pointer;
    }
}, true);

const loginForm = document.querySelector('form[action$="/api/auth/login"]');
if (loginForm) {
    loginForm.addEventListener("submit", () => {
        const target = new URL(loginForm.action);
        target.hash = /^#(?:inbox|sent|drafts|archive)(?:\/[\da-f-]+)?$/i.test(location.hash) ? location.hash : "";
        loginForm.action = target;
    });
}

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let openingAnimation;

function animateOpening(element) {
    openingAnimation?.complete();
    if (reducedMotion.matches) return;
    openingAnimation = window.Motion?.animate(
        element, { opacity: [0, 1], scale: [0.98, 1] }, { duration: 0.16, ease: "easeOut" },
    );
}

reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) openingAnimation?.complete();
});

const menu = document.querySelector(".account-menu");
if (menu) {
    const popover = menu.querySelector(".account-popover");

    function syncPopover() {
        popover.inert = !menu.open;
    }

    syncPopover();
    new MutationObserver(syncPopover).observe(menu, { attributeFilter: ["open"] });

    document.addEventListener("click", (event) => {
        if (!menu.contains(event.target)) menu.open = false;
    });

    menu.addEventListener("focusout", (event) => {
        if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
    });

    menu.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            menu.open = false;
            menu.querySelector("summary").focus();
        }
    });
}

const compose = document.querySelector("#compose");
if (compose) {
    const form = compose.querySelector("form");
    const error = document.querySelector("#compose-error");
    const send = form.querySelector("[type=submit]");
    const notice = document.querySelector("#notice");
    const announcement = document.querySelector("#announcement");
    const actions = document.querySelector("#message-actions");
    const workspace = document.querySelector(".workspace");
    const draftApi = form.getAttribute("action");
    const owner = form.dataset.mailbox;
    const retry = notice.querySelector("a");
    const status = compose.querySelector("#compose-status");
    const files = form.elements.files;
    const browse = form.querySelector("[data-browse]");
    const discard = form.querySelector("[data-discard]");
    const editor = form.querySelector("[data-compose-body]");
    const fileList = form.querySelector("[data-files]");
    const pendingMessages = new Set();
    const conflict = compose.querySelector("[data-conflict]");
    let draft;
    let busy = false;
    let uncertain = "";
    let noticeTimer;
    let announcementFrame;
    let retryHandler;
    let source = document;
    let readCopy;
    let renderedTemplate;
    let linkedNotice;
    let refreshRequest;
    let inboxResults;
    let searchRequest;
    let searchTimer;

    retry.addEventListener("click", (event) => {
        if (!retryHandler) return;
        event.preventDefault();
        retryHandler();
    });

    async function hideNotice() {
        clearTimeout(noticeTimer);
        if (notice.hidden) return;

        notice.dataset.closing = "";

        const animations = notice.getAnimations();
        if (animations.length > 0) {
            await Promise.race([
                Promise.allSettled(animations.map((animation) => animation.finished)),
                new Promise((resolve) => setTimeout(resolve, 400)),
            ]);
        }

        if (notice.hasAttribute("data-closing")) {
            notice.removeAttribute("data-closing");
            notice.hidden = true;
        }
    }

    function showNotice(text, retryAction) {
        clearTimeout(noticeTimer);
        notice.querySelector("[data-notice-text]").textContent = text;
        retry.hidden = !retryAction;
        retryHandler = retryAction || null;
        notice.removeAttribute("data-closing");
        notice.hidden = false;
        if (!retryAction) noticeTimer = setTimeout(hideNotice, 4500);
        announce(text);
    }

    function announce(text) {
        cancelAnimationFrame(announcementFrame);
        announcement.textContent = "";
        announcementFrame = requestAnimationFrame(() => {
            announcementFrame = requestAnimationFrame(() => { announcement.textContent = text; });
        });
    }

    async function mailboxFetch(url, options = {}) {
        const response = await fetch(url, { ...options, headers: { "X-Mail-Owner": encodeURIComponent(owner) } });

        if (response.status === 409) {
            const result = await response.json();
            throw Object.assign(new Error(result.error), { code: result.code });
        }

        return response;
    }

    const logout = menu.querySelector("form");
    logout.addEventListener("submit", async (event) => {
        event.preventDefault();
        try {
            const response = await mailboxFetch(logout.action, { method: "POST" });
            if (!response.ok) throw new Error();
            location.assign(logout.dataset.login);
        } catch (failure) {
            showNotice(failure.code === "owner_changed" ? failure.message : "Couldn't log out. Try again.");
        }
    });

    function showMailbox(folder, message = null, mode = "push", focus = "", preserveActions = false) {
        if (workspace.dataset.folder === "inbox" && folder !== "inbox") {
            cancelSearch();
            inboxResults = null;
            if (retryHandler === searchInbox) hideNotice();
        }

        const template = (folder === "inbox" && inboxResults) || source.querySelector(`template[data-folder="${folder}"]`);
        const previousRow = workspace.querySelector(".message-row[aria-current]");
        const rows = workspace.querySelector(".rows");
        const scroll = workspace.dataset.folder === folder ? rows.scrollTop : 0;
        if (!preserveActions) actions.close();
        if (renderedTemplate !== template) {
            const content = document.importNode(template.content, true);

            if (preserveActions) {
                const selector = `article[data-message="${CSS.escape(previousRow.dataset.message)}"] [data-actions]`;
                content.querySelector(selector).replaceWith(workspace.querySelector(selector));
            }

            if (workspace.dataset.folder === folder) {
                for (const selector of [".folder[aria-current] span", ".rows", 'section[aria-label="Message"]']) {
                    workspace.querySelector(selector).replaceWith(content.querySelector(selector));
                }
            } else {
                workspace.replaceChildren(content);
            }
            window.lucide?.createIcons();
            renderedTemplate = template;
        }

        if (linkedNotice) {
            if (folder === "inbox" && linkedNotice.dataset.message === message && !inboxResults) {
                workspace.querySelector('[aria-label="Message"]').append(linkedNotice);
                window.lucide?.createIcons();
            } else {
                linkedNotice.remove();
                linkedNotice = null;
            }
        }

        const articles = [...workspace.querySelectorAll("article[data-message]")];
        const requested = articles.find(article => article.dataset.message === message);
        const selected = requested || articles[0];
        const empty = workspace.querySelector("[data-empty-detail]");
        if (empty) empty.hidden = Boolean(selected);
        const selectedId = selected?.dataset.message;
        if (workspace.dataset.folder !== folder || previousRow?.dataset.message !== selectedId) readCopy = null;

        for (const article of articles) {
            article.hidden = article !== selected;
            article.querySelector("[data-actions]").setAttribute("aria-disabled", String(pendingMessages.has(article.dataset.message)));
        }

        for (const row of workspace.querySelectorAll(".message-row")) {
            const current = row.dataset.message === selectedId ? "true" : null;
            if (row.ariaCurrent === current) continue;

            row.ariaCurrent = current;

            for (const transition of row.getAnimations()) {
                if (transition.transitionProperty === "background-color") transition.finish();
            }
        }

        workspace.dataset.folder = folder;
        if (preserveActions) updateActions(folder, selected);
        workspace.toggleAttribute("data-reading", Boolean(requested));
        workspace.querySelector(".rows").scrollTop = scroll;
        const state = { owner, folder, message: requested?.dataset.message || null };
        const prior = history.state;
        const changed = prior?.owner !== owner || prior.folder !== folder || prior.message !== state.message;
        const hash = state.message ? `#${folder}/${state.message}` : "#" + folder;
        if (mode === "push" && changed) history.pushState(state, "", hash);
        else history.replaceState(state, "", hash);
        document.title = workspace.querySelector("h1").textContent + " · Mail";

        if (focus === "message" && requested) {
            const target = selected.querySelector("[data-back]").offsetWidth
                ? selected.querySelector(".subject") : workspace.querySelector(".message-row[aria-current]");
            target.focus({ preventScroll: true });
        } else if (focus) {
            const row = focus === "back" && previousRow?.isConnected ? previousRow : null;
            (row || workspace.querySelector(".folder[aria-current]")).focus({ preventScroll: true });
        }

        requestAnimationFrame(readVisibleMessage);
    }

    async function restoreLocation() {
        const hash = location.hash;
        const [name, message] = hash.slice(1).split("/");
        const folder = Array.from(source.querySelectorAll("template[data-folder]"), item => item.dataset.folder).includes(name) ? name : "inbox";
        const input = workspace.querySelector("#mailbox-query");

        if (folder === "inbox" && message && input?.value.trim() && (
            input.value.trim() !== inboxResults?.dataset.query || !inboxResults.content.querySelector(`.message-row[data-message="${CSS.escape(message)}"]`)
        )) {
            cancelSearch();
            input.value = "";
            inboxResults = null;
            if (retryHandler === searchInbox) hideNotice();
        }

        const inbox = source.querySelector('template[data-folder="inbox"]');
        if (/^#inbox\/[1-9]\d*$/.test(hash) && !inbox.content.querySelector(`.message-row[data-message="${message}"]`)) {
            try {
                const response = await mailboxFetch(`./api/mail/${message}`);
                if (!response.ok && response.status !== 404) throw new Error();
                const html = response.ok ? await response.text() : "";
                if (location.hash !== hash) return;

                if (html) {
                    const page = new DOMParser().parseFromString(html, "text/html");
                    const article = page.querySelector('template[data-folder="inbox"]').content.querySelector("article");
                    article.dataset.read = "1";
                    article.querySelector("[data-actions]").hidden = true;
                    linkedNotice?.remove();
                    linkedNotice = article;
                }
            } catch (failure) {
                if (location.hash !== hash) return;
                showNotice(failure.code === "owner_changed" ? failure.message : "Couldn't open this message.");
            }
        }

        readCopy = null;
        showMailbox(folder, message, "replace");
    }

    async function loadMailbox(signal) {
        const response = await mailboxFetch(location.pathname, { signal });

        if (response.redirected) {
            location.assign(response.url + location.hash);
            return;
        }

        if (!response.ok) throw new Error();
        const page = new DOMParser().parseFromString(await response.text(), "text/html");
        if (page.querySelector("#compose-form")?.dataset.mailbox !== owner) throw new Error();

        return page;
    }

    function updateView(template) {
        if (renderedTemplate.content.isEqualNode(template.content)) {
            renderedTemplate = template;
            return;
        }

        const message = history.state?.message;
        const focused = document.activeElement;
        const row = focused.closest(".message-row");
        const article = focused.closest("article[data-message]");
        const selector = focused.matches("[data-actions]") ? "[data-actions]"
            : focused.matches("[data-back]") ? "[data-back]"
            : focused.matches("[data-attachment]") ? `[data-attachment="${CSS.escape(focused.dataset.attachment)}"]`
            : focused.matches(".subject") ? ".subject" : null;
        const target = row ? `.message-row[data-message="${CSS.escape(row.dataset.message)}"]`
            : article && selector ? `article:not([hidden])[data-message="${CSS.escape(article.dataset.message)}"] ${selector}` : null;
        const articles = [...template.content.querySelectorAll("article[data-message]")];
        const selected = articles.find(item => item.dataset.message === message) || articles[0];
        const previousId = workspace.querySelector(".message-row[aria-current]")?.dataset.message;
        const preserveActions = actions.open && Boolean(previousId) && selected?.dataset.message === previousId;
        const focus = (!target && focused.closest('section[aria-label="Message"]')) || (actions.open && !preserveActions)
            ? (message ? "message" : "folder") : "";
        showMailbox(workspace.dataset.folder, message, "replace", focus, preserveActions);

        if (target) {
            const replacement = workspace.querySelector(target);
            if (replacement) replacement.focus({ preventScroll: true });
            else showMailbox(workspace.dataset.folder, message, "replace", article && message ? "message" : "folder");
        }
    }

    function cancelSearch() {
        clearTimeout(searchTimer);
        searchRequest?.abort();
    }

    async function searchInbox(announceResults = true) {
        cancelSearch();
        const input = workspace.querySelector("#mailbox-query");
        if (!input) return;

        const controller = new AbortController();
        searchRequest = controller;
        let template = source.querySelector('template[data-folder="inbox"]');
        const query = input.value.trim();

        try {
            if (query) {
                const params = new URLSearchParams({ folder: "inbox", q: query });
                const response = await mailboxFetch(`${input.form.action}?${params}`, { signal: controller.signal });
                if (!response.ok) throw new Error();

                const { messages } = await response.json();
                if (controller.signal.aborted) return;
                const ids = new Set(messages.map(message => String(message.rowid)));
                const rows = template.content.querySelectorAll(".message-row");
                const known = new Set(Array.from(rows, row => row.dataset.message));

                if (messages.some(message => !known.has(String(message.rowid)))) {
                    const page = await loadMailbox(controller.signal);
                    if (!page || controller.signal.aborted) return;
                    source = page;
                    template = source.querySelector('template[data-folder="inbox"]');
                }

                const filtered = template.cloneNode(true);
                for (const row of filtered.content.querySelectorAll(".message-row")) {
                    if (!ids.has(row.dataset.message)) row.parentElement.remove();
                }

                for (const article of filtered.content.querySelectorAll("article[data-message]")) {
                    if (!ids.has(article.dataset.message)) article.remove();
                }

                const count = filtered.content.querySelectorAll(".message-row").length;
                const badge = filtered.content.querySelector(".folder[aria-current] span");
                badge.textContent = count;
                badge.setAttribute("aria-label", `${count} ${count === 1 ? "message" : "messages"}`);

                if (!count) {
                    const empty = filtered.content.querySelector("[data-empty]");
                    const detail = filtered.content.querySelector("[data-empty-detail]");
                    const message = "No matching messages.";
                    empty.querySelector("span").textContent = message;
                    detail.querySelector("p").textContent = message;
                    empty.hidden = false;
                    detail.hidden = false;
                    empty.parentElement.classList.add("@max-3xl:flex", "@max-3xl:flex-1", "@max-3xl:flex-col");
                }

                filtered.dataset.query = query;
                inboxResults = filtered;
            } else {
                inboxResults = null;
            }

            if (retryHandler === searchInbox) {
                if (document.activeElement === retry) input.focus({ preventScroll: true });
                hideNotice();
            }

            updateView(inboxResults || template);

            if (announceResults) {
                const count = workspace.querySelectorAll(".message-row").length;
                announce(!query ? "Search cleared." : count ? `${count} matching ${count === 1 ? "message" : "messages"}.` : "No matching messages.");
            }
        } catch (failure) {
            if (!controller.signal.aborted) {
                showNotice(failure.code === "owner_changed" ? failure.message : "Couldn't search your inbox.", searchInbox);
            }
        }
    }

    workspace.addEventListener("input", (event) => {
        if (event.target.id !== "mailbox-query") return;
        cancelSearch();

        if (event.target.value.trim()) searchTimer = setTimeout(searchInbox, 150);
        else searchInbox();
    });

    workspace.addEventListener("submit", (event) => {
        if (!event.target.matches('form[role="search"]')) return;
        event.preventDefault();
        searchInbox();
    });

    async function refreshMailbox(outcome = "") {
        refreshRequest?.abort();
        const controller = new AbortController();
        refreshRequest = controller;
        workspace.setAttribute("aria-busy", "true");
        try {
            const next = await loadMailbox(controller.signal);
            if (!next || controller.signal.aborted) return;
            source = next;
            if (retryHandler === refreshMailbox) hideNotice();

            if (workspace.querySelector("#mailbox-query")?.value.trim()) await searchInbox(false);
            else updateView(source.querySelector(`template[data-folder="${workspace.dataset.folder}"]`));

            return true;
        } catch (failure) {
            if (!controller.signal.aborted) {
                const message = failure.code === "owner_changed" ? failure.message : "Couldn't refresh this mailbox.";
                showNotice(outcome ? `${outcome} ${message}` : message, refreshMailbox);
            }

            return false;
        } finally {
            if (refreshRequest === controller) workspace.setAttribute("aria-busy", "false");
        }
    }

    addEventListener("popstate", () => restoreLocation());

    addEventListener("pageshow", (event) => {
        if (event.persisted) restoreLocation();
    });
    document.addEventListener("click", (event) => {
        const link = event.target.closest("a[data-folder], a[data-back]");
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        const back = link.hasAttribute("data-back");
        showMailbox(link.hash.slice(1), null, "push", back ? "back" : "folder");
        if (!back) refreshMailbox();
    });

    function uuid() {
        if (crypto.randomUUID) return crypto.randomUUID();
        const bytes = crypto.getRandomValues(new Uint8Array(16));
        bytes[6] = (bytes[6] & 15) | 64;
        bytes[8] = (bytes[8] & 63) | 128;
        const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");

        return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
    }

    function updateFiles() {
        fileList.replaceChildren();

        for (const item of [...draft.attachments, ...draft.uploads]) {
            const row = document.getElementById("attachment-row").content.cloneNode(true);
            const link = row.querySelector("[data-remove]");
            const name = row.querySelector("span");
            name.textContent = item.name;
            name.title = item.name;
            link.setAttribute("aria-label", "Remove " + item.name);
            if (!item.key) link.dataset.attachmentId = item.id;
            bindTextAction(link, () => removeFile(item));
            fileList.append(row);
        }
    }

    function openDraft(article = null, editing = false) {
        if (busy || compose.open) return;
        const data = article?.dataset;
        const reply = editing ? data.isReply === "1" : Boolean(article);
        const subject = data?.subject || "";
        draft = {
            id: editing ? data.message : uuid(), revision: editing ? Number(data.revision) : null,
            reply, saved: editing, dirty: !editing && reply,
            opener: article ? `[data-message="${data.message}"] [data-actions]` : "[data-compose]",
            uploads: [], attachments: editing ? Array.from(article.querySelectorAll("[data-attachment]"),
                link => ({ id: link.dataset.attachment, name: link.download })) : [],
        };
        uncertain = "";
        form.reset();
        conflict.hidden = true;
        form.elements.to.value = editing ? data.to : data?.replyTo || "";
        form.elements.subject.value = reply && !editing && !/^re:/i.test(subject) ? ("Re: " + subject).trimEnd() : subject;
        form.elements.body.value = editing ? article.querySelector("[data-body]").textContent : "";
        compose.querySelector("#compose-title").textContent = reply ? "Reply" : editing ? "Edit draft" : "New message";
        status.textContent = "";
        error.hidden = true;
        updateFiles();
        setControls();
        compose.showModal();
        editor.scrollTop = 0;
        animateOpening(compose);
        if (reply) form.elements.body.focus();
    }

    function setControls() {
        form.querySelector("[data-save]").textContent = draft.conflict ? "Save as new draft" : "Save draft";

        for (const control of [...form.elements, ...form.querySelectorAll('a[role="button"]')]) {
            const retrySave = uncertain === "save" && control.matches("[data-save], [data-close]");
            const retrySend = uncertain === "send" && control === send;
            const retryDelete = uncertain === "discard" && control === discard;
            const retryRemove = uncertain === "remove" && control.dataset.attachmentId === draft.removing;
            const disabled = busy || (control === send && Boolean(draft.conflict)) || Boolean(uncertain && !retrySave && !retrySend && !retryDelete && !retryRemove);

            if (control.matches("a")) {
                control.ariaDisabled = String(disabled);
                control.tabIndex = disabled ? -1 : 0;
            } else {
                control.disabled = disabled;
            }
        }
    }

    async function changeMessage(folder, id, action, automatic = false) {
        if (pendingMessages.has(id)) return;
        if (action === "unread") readCopy = id;
        pendingMessages.add(id);
        const trigger = `article[data-message="${id}"] [data-actions]`;
        workspace.querySelector(trigger).setAttribute("aria-disabled", "true");
        const draftRow = folder === "drafts";
        const url = (draftRow ? draftApi : "./api/mail") + "/" + id;
        const read = action === "read" || action === "unread";
        const body = read ? { read: action === "read" ? "1" : "0" } : { folder: action === "archive" ? "archive" : "inbox" };

        const options = action === "delete" ? { method: "DELETE" } : { method: "PATCH", body: new URLSearchParams(body) };
        if (draftRow) options.body = new URLSearchParams({ revision: workspace.querySelector(`article[data-message="${id}"]`).dataset.revision });

        try {
            const response = await mailboxFetch(url, options);
            if (!response.ok) throw new Error();
            await refreshMailbox();
        } catch (failure) {
            if ((automatic || action === "unread") && readCopy === id) readCopy = null;
            if (failure.code === "draft_changed") await refreshMailbox();

            const message = {
                read: "Couldn't mark this message as read.",
                unread: "Couldn't mark this message as unread.",
                archive: "Couldn't archive this message.",
                restore: "Couldn't move this message to Inbox.",
                delete: draftRow ? "Couldn't discard this draft." : "Couldn't delete this message.",
            }[action];
            showNotice(failure.code ? failure.message : `${message} Try again.`);
        } finally {
            pendingMessages.delete(id);
            const button = workspace.querySelector(trigger);
            button?.setAttribute("aria-disabled", "false");
        }
    }

    function readVisibleMessage() {
        if (document.hidden || compose.open) return;
        const folder = workspace.dataset.folder;
        const article = workspace.querySelector("article:not([hidden])");
        const split = getComputedStyle(workspace).display === "grid";

        if (folder === "drafts" || !article?.getClientRects().length || (!split && !workspace.hasAttribute("data-reading"))) {
            readCopy = null;
            return;
        }

        const id = article.dataset.message;
        if (article.dataset.read !== "0" || readCopy === id || pendingMessages.has(id)) return;

        readCopy = id;
        changeMessage(folder, id, "read", true);
    }

    function openMessage(id, focus = "") {
        const input = workspace.querySelector("#mailbox-query");

        if (input) {
            cancelSearch();
            const appliedQuery = inboxResults?.dataset.query || "";
            if (input.value.trim() !== appliedQuery) input.value = appliedQuery;
            if (retryHandler === searchInbox) hideNotice();
        }

        readCopy = null;
        showMailbox(workspace.dataset.folder, id, "push", focus);
    }

    function updateActions(folder, article) {
        const available = folder === "drafts" ? ["edit", "delete"] : ["reply", "forward", article.dataset.read === "1" ? "unread" : "read", "delete"];
        if (folder === "inbox" || folder === "sent") available.push("archive");
        if (folder === "archive") available.push("restore");
        const focused = document.activeElement;

        for (const item of actions.querySelectorAll("[data-action]")) item.hidden = !available.includes(item.dataset.action);
        actions.querySelector("[data-delete] span").textContent = folder === "drafts" ? "Discard draft" : "Delete";

        if (actions.contains(focused) && focused.hidden) {
            const counterpart = focused.dataset.action === "read" ? "unread" : focused.dataset.action === "unread" ? "read" : available[0];
            actions.querySelector(`[data-action="${counterpart}"]`).focus({ preventScroll: true });
        }
    }

    workspace.addEventListener("click", (event) => {
        const row = event.target.closest("a.message-row");
        if (row) {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            openMessage(row.dataset.message, "message");
            return;
        }

        const button = event.target.closest("button");
        if (!button) {
            const article = event.target.closest("article:not([hidden])");

            if (article && !event.target.closest("[data-back]") && !workspace.hasAttribute("data-reading")) {
                openMessage(article.dataset.message);
            }

            return;
        }
        if (button.hasAttribute("data-compose")) {
            button.focus({ preventScroll: true });
            openDraft();
        } else if (button.hasAttribute("data-actions")) {
            const folder = workspace.dataset.folder;
            const data = button.closest("article").dataset;
            if (pendingMessages.has(data.message)) return;
            updateActions(folder, button.closest("article"));
            button.focus({ preventScroll: true });
            actions.showModal();
            button.setAttribute("aria-expanded", "true");
            animateOpening(actions);
        }
    });

    actions.addEventListener("close", () => {
        if (!actions.open) workspace.querySelector('[data-actions][aria-expanded="true"]')?.setAttribute("aria-expanded", "false");
    });

    actions.addEventListener("click", (event) => {
        const button = event.target.closest("[data-action]");
        if (!button) {
            if (event.target === actions) actions.close();
            return;
        }

        const article = workspace.querySelector("article:not([hidden])");
        const action = button.dataset.action;
        actions.close();

        if (action === "reply" || action === "edit") openDraft(article, action === "edit");
        else if (action === "forward") openForward(article);
        else changeMessage(workspace.dataset.folder, article.dataset.message, action);
    });

    const forward = document.querySelector("#forward");
    const forwardForm = forward.querySelector("form");
    const recipient = forwardForm.elements.to;
    const forwardSubject = forward.querySelector("#forward-subject");
    const attachmentWarning = forward.querySelector("[data-attachments]");
    const forwardStatus = forward.querySelector('[role="status"]');
    const forwardError = forward.querySelector('[role="alert"]');

    function clearForwardError() {
        forwardError.hidden = true;
        recipient.removeAttribute("aria-invalid");
    }

    function openForward(article) {
        forwardForm.reset();
        forwardForm.action = `./api/mail/${article.dataset.message}/forward`;
        forwardSubject.textContent = article.dataset.subject || "No subject";
        forwardSubject.title = forwardSubject.textContent;
        attachmentWarning.hidden = !article.querySelector("[data-attachment]");
        forward.setAttribute("aria-describedby", attachmentWarning.hidden ? "forward-subject" : "forward-subject forward-attachments");
        clearForwardError();
        forward.showModal();
        animateOpening(forward);
    }

    recipient.addEventListener("input", clearForwardError);
    forward.querySelector("[data-close]").addEventListener("click", () => forward.close());

    forward.addEventListener("click", (event) => {
        if (event.target === forward && !recipient.disabled) forward.close();
    });

    forward.addEventListener("cancel", (event) => {
        if (recipient.disabled) event.preventDefault();
    });

    forwardForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (recipient.disabled) return;

        const body = new FormData(forwardForm);
        clearForwardError();
        forwardStatus.textContent = "Sending…";

        for (const control of forwardForm.elements) control.disabled = true;

        try {
            const response = await mailboxFetch(forwardForm.action, { method: "POST", body });
            const result = await response.json();

            if (!response.ok) {
                if (response.status === 400) recipient.setAttribute("aria-invalid", "true");
                forwardError.textContent = result.error;
                forwardError.hidden = false;
                return;
            }

            finishSent(forward, "Message forwarded.");
        } catch (failure) {
            forwardError.textContent = failure.code ? failure.message : "Check Sent before forwarding again. The message may have gone through.";
            forwardError.hidden = false;
        } finally {
            forwardStatus.textContent = "";

            for (const control of forwardForm.elements) control.disabled = false;

            if (forward.open) recipient.focus();
        }
    });

    restoreLocation();
    new ResizeObserver(readVisibleMessage).observe(workspace);
    document.addEventListener("visibilitychange", readVisibleMessage);
    compose.addEventListener("close", readVisibleMessage);

    window.addEventListener("beforeunload", (event) => {
        if (compose.open && (draft.dirty || draft.uploads.length || busy || uncertain)) {
            event.preventDefault();
            event.returnValue = true;
        }
    });

    form.addEventListener("input", () => {
        draft.dirty = true;
        status.textContent = "";
    });

    function bindTextAction(link, activate) {
        link.addEventListener("click", (event) => {
            if (event.detail <= 1 && link.ariaDisabled !== "true") activate();
        });

        link.addEventListener("keydown", (event) => {
            if (event.key !== " " && event.key !== "Enter") return;
            event.preventDefault();
            if (event.key === "Enter" && !event.repeat) link.click();
        });

        link.addEventListener("keyup", (event) => {
            if (event.key === " ") link.click();
        });
    }

    bindTextAction(browse, () => files.click());

    files.addEventListener("change", () => {
        for (const file of files.files) draft.uploads.push({ key: uuid(), name: file.name, file });
        files.value = "";
        updateFiles();
    });

    async function request(url, options, retryMode = "") {
        let result;

        try {
            const response = await mailboxFetch(url, options);
            if (options.method === "DELETE" && response.ok) {
                uncertain = "";
                const revision = response.headers.get("X-Mail-Revision");
                if (revision !== null) draft.revision = Number(revision);
                return;
            }

            if (!response.ok && response.status < 500) retryMode = "";
            result = await response.json();
            if (!response.ok || result.ok === false) throw new Error(result.error || "Request failed.");
        } catch (failure) {
            if (!failure.code) uncertain = retryMode;
            throw failure;
        }

        uncertain = "";
        return result;
    }

    async function withDraft(operation) {
        if (busy) return;
        const focused = document.activeElement;
        const fileIndex = Array.from(fileList.querySelectorAll("[data-remove]")).indexOf(focused);
        busy = true;
        setControls();
        error.hidden = true;
        status.textContent = "";

        try {
            return await operation();
        } catch (failure) {
            if (failure.code === "draft_changed") {
                preserveCopy(false);
                return;
            }

            error.textContent = failure.code === "owner_changed" ? failure.message : {
                send: "The message may have been sent. Select Send again to check.",
                save: `Your changes may not be saved. Select ${form.querySelector("[data-save]").textContent} again before editing.`,
                remove: "The file may still be attached. Select Remove again.",
                discard: "The draft may still be in Drafts. Select Discard again.",
            }[uncertain] || failure.message || "Couldn't update the draft. Try again.";
            error.hidden = false;
            error.scrollIntoView({ block: "nearest" });
        } finally {
            busy = false;
            setControls();

            if (compose.open) {
                const remaining = fileList.querySelectorAll("[data-remove]");
                const adjacent = fileIndex < 0 ? null : remaining[Math.min(fileIndex, remaining.length - 1)] || browse;
                const next = form.contains(focused) && !focused.matches(':disabled, [aria-disabled="true"]') ? focused : adjacent || form.querySelector('button:not(:disabled), a[aria-disabled="false"]');
                next?.focus({ preventScroll: true });

                if (next === adjacent && adjacent) adjacent.scrollIntoView({ block: "nearest" });
            }
        }
    }

    function removeFile(item) {
        withDraft(async () => {
            if (item.key) {
                draft.uploads = draft.uploads.filter(upload => upload !== item);
            } else {
                draft.removing = String(item.id);
                await request(`${draftApi}/${draft.id}/attachments/${item.id}`, { method: "DELETE", body: revisionFields() }, "remove");
                draft.attachments = draft.attachments.filter(attachment => attachment !== item);
            }

            updateFiles();
            status.textContent = "Attachment removed.";
        });
    }

    function dismissDraft() {
        compose.close();
        (workspace.querySelector(draft.opener) || workspace.querySelector(".folder[aria-current]")).focus({ preventScroll: true });
    }

    async function finishSent(dialog, message) {
        dialog.close();
        showMailbox("sent", null, "push", "folder");
        showNotice(message);
        await refreshMailbox(message);
    }

    function revisionFields() {
        return new URLSearchParams({ revision: draft.revision });
    }

    function preserveCopy(sent) {
        const { attachments, uploads } = draft.sendSnapshot || draft;
        draft.conflict = draft.id;
        draft.id = uuid();
        draft.revision = null;
        draft.saveKey = null;
        draft.sendSnapshot = null;
        draft.saved = false;
        draft.dirty = true;
        draft.uploads = uploads;
        draft.attachments = [];
        uncertain = "";
        const reason = sent ? "This draft was already sent." : "This draft changed elsewhere.";
        const missing = attachments.map(item => item.name).join(", ");
        conflict.querySelector("p").textContent = `${reason} Save your edits as a new draft or discard this copy.`
            + (missing ? ` Reattach these files: ${missing}.` : "");
        conflict.querySelector("button").hidden = sent;
        conflict.hidden = false;
        updateFiles();
        conflict.scrollIntoView({ block: "nearest" });
    }

    conflict.querySelector("button").addEventListener("click", async () => {
        if (!window.confirm("Discard your edits and reopen the latest draft?")) return;

        const latest = await withDraft(async () => {
            if (!await refreshMailbox()) throw new Error("Couldn't load the latest draft. You still have your edits.");
            const latest = source.querySelector('template[data-folder="drafts"]').content.querySelector(`article[data-message="${draft.conflict}"]`);
            if (!latest) throw new Error("Couldn't find the saved draft. You still have your edits.");
            compose.close();
            showMailbox("drafts", draft.conflict, "push", "message");
            return workspace.querySelector("article:not([hidden])");
        });

        if (latest) openDraft(latest, true);
    });

    async function saveDraft() {
        const body = new FormData();
        for (const name of ["to", "subject", "body"]) body.set(name, form.elements[name].value);
        body.set("reply", draft.reply ? "1" : "0");
        draft.saveKey ||= uuid();
        body.set("save_key", draft.saveKey);
        if (draft.revision !== null) body.set("revision", draft.revision);

        for (const upload of draft.uploads) {
            body.append("files", upload.file);
            body.append("file_keys", upload.key);
        }

        let result;
        try {
            result = await request(`${draftApi}/${draft.id}`, { method: "PUT", body }, "save");
        } finally {
            if (uncertain !== "save") draft.saveKey = null;
        }

        if (result.sent) {
            preserveCopy(true);
            return false;
        }

        draft.saved = true;
        draft.revision = result.revision;
        draft.conflict = null;
        conflict.hidden = true;
        draft.dirty = false;
        draft.attachments = result.attachments;
        draft.uploads = [];
        updateFiles();
        return true;
    }

    form.querySelector("[data-save]").addEventListener("click", () => withDraft(async () => {
        if (!await saveDraft()) return;

        dismissDraft();
        showNotice("Draft saved.");
        refreshMailbox("Draft saved.");
    }));

    function closeDraft() {
        if (busy || (uncertain && uncertain !== "save")) return;

        if (draft.conflict) {
            if (window.confirm("Discard your edits and close this draft?")) dismissDraft();
            return;
        }

        withDraft(async () => {
            if ((draft.dirty || draft.uploads.length || uncertain) && !await saveDraft()) return;
            if (draft.saved) await refreshMailbox();
            dismissDraft();
        });
    }

    form.querySelector("[data-close]").addEventListener("click", closeDraft);

    compose.addEventListener("cancel", (event) => {
        event.preventDefault();
        closeDraft();
    });

    compose.addEventListener("click", (event) => {
        if (event.target === compose) closeDraft();
    });

    bindTextAction(discard, () => withDraft(async () => {
        if (draft.saved) {
            await request(`${draftApi}/${draft.id}`, { method: "DELETE", body: revisionFields() }, "discard");
        }

        dismissDraft();
        showNotice("Draft discarded.");

        if (draft.saved || draft.conflict) refreshMailbox("Draft discarded.");
    }));

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (send.disabled) return;
        withDraft(async () => {
            if (uncertain !== "send") {
                const snapshot = { uploads: [...draft.uploads], attachments: [...draft.attachments] };
                if ((!draft.saved || draft.dirty || draft.uploads.length) && !await saveDraft()) return;
                draft.sendSnapshot = snapshot;
            }

            try {
                await request(`${draftApi}/${draft.id}/send`, { method: "POST", body: revisionFields() }, "send");
            } catch (failure) {
                if (!uncertain && failure.code !== "draft_changed") draft.sendSnapshot = null;
                throw failure;
            }
            await finishSent(compose, "Message sent.");
        });
    });
}
