"use strict";

(() => {
    window.lucide?.createIcons({ attrs: { "stroke-width": "1.5" }, inTemplates: true });

    const baseUrl = new URL("./", location.href);
    const emptyArchiveKey = `empty-archive:${baseUrl.pathname}`;
    const byId = (id) => document.getElementById(id);
    const uploadView = byId("upload-view");
    const resultsView = byId("results-view");
    const form = byId("archive-form");
    const input = byId("archive-input");
    const archiveExtensions = input.accept.split(",");
    const maxUpload = Number(input.dataset.maxUpload);
    const uploadLimitError = maxUpload
        ? `This archive is too large. Choose an archive of ${formatSize(maxUpload)} or less.`
        : "This archive is too large.";
    const dropZone = byId("drop-zone");
    const browseButton = byId("browse-button");
    const changeButton = byId("change-button");
    const removeButton = byId("remove-button");
    const extractButton = byId("extract-button");
    const resetButton = byId("reset-button");
    const resetLabel = byId("reset-label");
    const resultsTitle = byId("results-title");
    const resultsName = byId("results-name");
    const resultsSummary = byId("results-summary");
    const folderLocation = byId("folder-location");
    const folderBreadcrumbs = byId("folder-breadcrumbs");
    const breadcrumbButton = byId("breadcrumb-button-template");
    const breadcrumbSeparator = byId("breadcrumb-separator-template");
    const titleMotionLayer = byId("title-motion-layer");
    const csrfToken = document.querySelector('meta[name="csrf-token"]').content;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let selectedFile = null;
    let archiveId = null;
    let busy = false;
    let dragDepth = 0;
    let titleMotion;
    let statusTimer;
    let restoreController;

    function formatSize(bytes) {
        if (bytes < 1_000) return `${bytes} B`;

        if (bytes < 1_000_000) return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(bytes / 1_000)} KB`;

        if (bytes < 1_000_000_000) return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(bytes / 1_000_000)} MB`;

        return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(bytes / 1_000_000_000)} GB`;
    }

    function error(message) {
        byId(resultsView.hidden ? "upload-error" : "results-error").textContent = message;
    }

    function announce(message, delay = 0) {
        clearTimeout(statusTimer);

        if (delay) {
            statusTimer = setTimeout(() => announce(message), delay);

            return;
        }

        byId("status-message").textContent = message;
    }

    function setBusy(value) {
        busy = value;
        browseButton.disabled = value;
        changeButton.disabled = value;
        removeButton.disabled = value;
        input.disabled = value;
        extractButton.setAttribute("aria-disabled", String(value));
        dropZone.setAttribute("aria-busy", String(value));
        byId("extract-label").textContent = value ? "Extracting…" : "Extract files";
        byId("extract-spinner").toggleAttribute("hidden", !value);
        byId("extract-arrow").toggleAttribute("hidden", value);
    }

    function rejectFile(message) {
        error(selectedFile ? `${message} ${selectedFile.name} is still selected.` : message);
    }

    function selectFile(file) {
        if (busy || !file) return;

        abandonRestore();
        const name = file.name.toLowerCase();

        if (!archiveExtensions.some(extension => name.endsWith(extension))) {
            rejectFile("Choose a ZIP or TAR archive to continue.");

            return;
        }

        if (maxUpload && file.size > maxUpload) {
            rejectFile(uploadLimitError);

            return;
        }

        if (file.size === 0) {
            rejectFile("This file is empty. Choose a valid archive.");

            return;
        }

        error("");
        selectedFile = file;
        renderSelection();
        announce(`${file.name} selected. Ready to extract.`);
        extractButton.focus();
    }

    function renderSelection() {
        const hasFile = selectedFile !== null;
        const name = byId("selected-name");
        name.textContent = selectedFile?.name ?? "";
        name.title = name.textContent;
        byId("selected-size").textContent = hasFile ? formatSize(selectedFile.size) : "";
        byId("browse-actions").inert = hasFile;
        byId("selected-actions").inert = !hasFile;
        dropZone.toggleAttribute("data-has-file", hasFile);
    }

    function openPicker(event) {
        if (event.detail > 1) return;

        abandonRestore();
        input.value = "";
        input.click();
    }

    function removeFile() {
        announce("");
        selectedFile = null;
        input.value = "";
        renderSelection();
    }

    function requestHeaders() {
        return { "X-Unpack-Request": "1", "X-CSRF-Token": csrfToken };
    }

    async function requestArchive(path, options) {
        try {
            return await fetch(new URL(path, baseUrl), options);
        } catch {
            throw new Error("Could not reach Unarchive. Please try again.");
        }
    }

    async function readResponse(response, fallback) {
        const data = await response.json().catch(() => null);

        if (!response.ok) {
            const message = typeof data?.error === "string" && data.error.trim();

            throw new Error(message || fallback);
        }

        return data;
    }

    function renderEntries(entries, returnTo) {
        const rows = document.createDocumentFragment();
        let returnRow;

        for (const entry of entries) {
            const isFolder = entry.type === "folder";
            const template = byId(isFolder ? "folder-row-template" : "file-row-template");
            const row = template.content.cloneNode(true);
            const name = row.querySelector("[data-file-path]");
            name.textContent = entry.name;
            name.title = entry.name;

            if (isFolder) {
                const button = row.querySelector("[data-folder-row]");
                button.setAttribute("aria-label", `Open folder ${entry.name}`);
                button.addEventListener("click", () => showFolder(entry, true));

                if (returnTo === entry) returnRow = button;
            } else {
                const link = row.querySelector("[data-download]");
                row.querySelector("[data-file-size]").textContent = formatSize(entry.size);
                link.href = entry.url;
                link.download = "";
                link.setAttribute("aria-label", `Download ${entry.path}`);
                link.title = `Download ${entry.name}`;
            }

            rows.append(row);
        }

        byId("file-rows").replaceChildren(rows);

        return returnRow;
    }

    function stopTitleMotion() {
        if (!titleMotion) return;

        const { label, animations } = titleMotion;
        titleMotion = undefined;
        titleMotionLayer.hidden = true;

        for (const animation of animations) animation.cancel();

        for (const element of titleMotionLayer.children) {
            element.replaceChildren();
            element.removeAttribute("data-title-snapshot");
        }

        label.removeAttribute("data-title-ghosted");
    }

    function captureTitle(label) {
        const wrapper = label.parentElement;
        const rect = label.getBoundingClientRect();
        const box = wrapper.getBoundingClientRect();
        const clone = wrapper.cloneNode(true);
        clone.removeAttribute("id");
        clone.removeAttribute("tabindex");
        clone.firstElementChild.removeAttribute("id");
        let clip;

        if (folderLocation.contains(label)) {
            const { left, top } = folderLocation.getBoundingClientRect();
            clip = { left, top, right: left + folderLocation.clientWidth, bottom: top + folderLocation.clientHeight };
        }

        return { rect, box, clone, clip, fontSize: parseFloat(getComputedStyle(label).fontSize) };
    }

    function titleFrame(snapshot, target) {
        const scale = target.fontSize / snapshot.fontSize;
        const x = target.rect.left - (snapshot.rect.left - snapshot.box.left) * scale;
        const y = target.rect.top - (snapshot.rect.top - snapshot.box.top) * scale;
        const clip = target.clip;
        const insets = clip ? [
            clip.top - y,
            x + snapshot.box.width * scale - clip.right,
            y + snapshot.box.height * scale - clip.bottom,
            clip.left - x,
        ] : [0, 0, 0, 0];

        return {
            transform: `translate(${x}px, ${y}px) scale(${scale})`,
            clipPath: `inset(${insets.map(value => `${Math.max(0, value) / scale}px`).join(" ")})`,
        };
    }

    function animateTitle(source, label) {
        if (!source || !label) return;

        const target = captureTitle(label);
        titleMotionLayer.hidden = false;
        label.setAttribute("data-title-ghosted", "");

        const animations = Array.from(titleMotionLayer.children, (element, index) => {
            const snapshot = index ? target : source;
            const first = titleFrame(snapshot, source);
            const last = titleFrame(snapshot, target);
            const width = `${snapshot.box.width}px`;
            element.setAttribute("data-title-snapshot", "");
            element.append(snapshot.clone);

            return window.Motion.animate(element, {
                width: [width, width],
                transform: [first.transform, last.transform],
                clipPath: [first.clipPath, last.clipPath],
                opacity: index ? [0, 1] : [1, 0],
            }, { duration: 0.22, ease: "easeOut" });
        });
        const motion = { label, animations };
        titleMotion = motion;

        Promise.all(animations).then(() => {
            if (titleMotion === motion) stopTitleMotion();
        }, () => {});
    }

    function appendCrumb(trail, crumb) {
        const item = document.createElement("li");
        item.className = "flex shrink-0 items-center";

        if (trail.firstElementChild) item.append(breadcrumbSeparator.content.cloneNode(true));

        item.append(crumb);
        trail.append(item);
    }

    function showBreadcrumbs(folder) {
        resultsName.textContent = folder.name;
        resultsSummary.hidden = Boolean(folder.parent) || !resultsSummary.textContent;

        if (!folder.parent) {
            folderLocation.before(resultsTitle);
            resultsTitle.removeAttribute("aria-current");
            folderLocation.hidden = true;
            folderBreadcrumbs.replaceChildren();

            return;
        }

        const ancestors = [];

        for (let child = folder; child.parent; child = child.parent) {
            ancestors.unshift(child);
        }

        const trail = document.createDocumentFragment();
        let parentLabel;

        for (const child of ancestors) {
            const crumb = breadcrumbButton.content.firstElementChild.cloneNode(true);
            const label = crumb.firstElementChild;
            label.textContent = child.parent.name;
            crumb.addEventListener("click", () => showFolder(child.parent, true, child, label));
            appendCrumb(trail, crumb);
            parentLabel = label;
        }

        resultsTitle.setAttribute("aria-current", "page");
        appendCrumb(trail, resultsTitle);
        folderLocation.hidden = false;
        folderBreadcrumbs.replaceChildren(trail);
        folderLocation.scrollLeft = folderLocation.scrollWidth;

        return parentLabel;
    }

    function saveResults(view) {
        try {
            history.replaceState(view, "");
        } catch {}
    }

    function abandonRestore() {
        if (archiveId !== null || !history.state?.archive) return;

        restoreController?.abort();
        saveResults(null);
    }

    function emptyArchive() {
        try {
            return JSON.parse(localStorage.getItem(emptyArchiveKey));
        } catch {
            return null;
        }
    }

    function rememberEmptyArchive(data) {
        try {
            if (data.files.length) {
                localStorage.removeItem(emptyArchiveKey);
            } else {
                const expiresAt = Date.now() + 30 * 60 * 1000;
                localStorage.setItem(emptyArchiveKey, JSON.stringify({ id: data.id, expiresAt }));
            }
        } catch {}
    }

    function showFolder(folder, focus = false, returnTo, sourceLabel = resultsName) {
        stopTitleMotion();
        const source = focus && !reducedMotion.matches && window.Motion?.animate ? captureTitle(sourceLabel) : null;
        const entries = [...folder.entries.values()].sort((left, right) => {
            if (left.type !== right.type) return left.type === "folder" ? -1 : 1;

            return left.name.localeCompare(right.name, undefined, { numeric: true });
        });
        const returnRow = renderEntries(entries, returnTo);
        const parentLabel = showBreadcrumbs(folder);

        if (focus) {
            if (returnRow) {
                returnRow.focus();
            } else {
                resultsTitle.focus({ preventScroll: true });
                const headingRegion = folderLocation.hidden ? resultsTitle : folderLocation;
                headingRegion.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
            }

            animateTitle(source, returnTo ? resultsName : parentLabel);
            announce(`${folder.name}. ${entries.length} ${entries.length === 1 ? "item" : "items"}.`);

            if (history.state?.archive) {
                const path = [];

                for (let current = folder; current.parent; current = current.parent) {
                    path.unshift(current.name);
                }

                saveResults({ ...history.state, path });
            }
        }
    }

    function archiveFileUrl(file) {
        const url = new URL(file.url, baseUrl);

        if (url.origin !== baseUrl.origin || !url.pathname.startsWith(`${baseUrl.pathname}api/archives/`)) throw new Error("The archive returned an invalid download link.");

        return url.href;
    }

    function showResults(data, path = [], focus = true) {
        const root = { name: data.name, type: "folder", parent: null, entries: new Map() };

        for (const file of data.files) {
            const url = archiveFileUrl(file);

            const parts = file.path.split("/");
            const name = parts.pop();
            let folder = root;

            for (const part of parts) {
                if (!folder.entries.has(part)) {
                    folder.entries.set(part, {
                        name: part,
                        type: "folder",
                        parent: folder,
                        entries: new Map(),
                    });
                }

                folder = folder.entries.get(part);
            }

            const entry = { ...file, name, type: "file", url };
            folder.entries.set(name, entry);
        }

        let activeFolder = root;

        for (const name of path) {
            const child = activeFolder.entries.get(name);

            if (child?.type !== "folder") break;

            activeFolder = child;
        }

        archiveId = data.id;
        const count = data.files.length;
        resultsSummary.textContent = count ? `${count} ${count === 1 ? "file" : "files"} · ${formatSize(data.total_size)}` : "";
        byId("file-list").hidden = count === 0;
        byId("empty-archive").hidden = count !== 0;
        uploadView.hidden = true;
        resultsView.hidden = false;
        showFolder(activeFolder);

        if (focus) {
            rememberEmptyArchive(data);
            saveResults({ archive: data, path });
            resultsTitle.focus();
            announce(count ? `${count} ${count === 1 ? "file is" : "files are"} ready to download.` : "This archive is empty.", 150);
        }
    }

    function showUpload() {
        archiveId = null;
        removeFile();
        byId("file-rows").replaceChildren();
        stopTitleMotion();
        folderLocation.before(resultsTitle);
        folderBreadcrumbs.replaceChildren();
        resultsView.hidden = true;
        uploadView.hidden = false;
    }

    async function restoreResults() {
        const view = history.state;

        if (!view?.archive) return;

        const controller = new AbortController();
        restoreController = controller;

        try {
            const file = view.archive.files[0];
            let available;

            if (file) {
                const response = await fetch(archiveFileUrl(file), {
                    method: "HEAD",
                    cache: "no-store",
                    redirect: "error",
                    signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]),
                });

                if (controller.signal.aborted) return;

                available = response.ok && response.headers.has("Content-Disposition");

                if (!available && response.status !== 404 && response.status !== 410) throw new Error();
            } else {
                const empty = emptyArchive();
                available = empty?.id === view.archive.id && Date.now() < empty.expiresAt;
            }

            if (available) {
                const uploadFocused = uploadView.contains(document.activeElement);
                showResults(view.archive, view.path, false);

                if (uploadFocused) resultsTitle.focus();
            } else {
                saveResults(null);
                error("This archive is no longer available. Choose it again to extract its files.");
            }
        } catch {
            if (!controller.signal.aborted) error("Could not check the previous archive. Reload to retry or choose a file.");
        } finally {
            restoreController = null;
        }
    }

    document.addEventListener("pointerdown", () => {
        document.documentElement.setAttribute("data-pointer", "");
    }, true);

    document.addEventListener("keydown", (event) => {
        if (event.isComposing || ["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;

        document.documentElement.removeAttribute("data-pointer");
    }, true);

    window.addEventListener("resize", stopTitleMotion);

    window.addEventListener("pageshow", (event) => {
        if (!event.persisted || archiveId === null || resetButton.getAttribute("aria-disabled") === "true") return;

        showUpload();
        restoreResults();
    });

    reducedMotion.addEventListener("change", (event) => {
        if (event.matches) stopTitleMotion();
    });

    document.querySelector('a[href="#main"]').addEventListener("click", (event) => {
        event.preventDefault();
        byId("main").focus();
    });

    browseButton.addEventListener("click", openPicker);
    changeButton.addEventListener("click", openPicker);

    input.addEventListener("change", () => selectFile(input.files[0]));

    removeButton.addEventListener("click", () => {
        removeFile();
        error("");
        announce("File removed.");
        browseButton.focus();
    });

    document.addEventListener("dragover", (event) => {
        if (event.dataTransfer.types.includes("Files")) event.preventDefault();
    });

    document.addEventListener("drop", (event) => {
        if (event.dataTransfer.types.includes("Files")) event.preventDefault();
    });

    dropZone.addEventListener("dragenter", (event) => {
        if (busy || !event.dataTransfer.types.includes("Files")) return;

        event.preventDefault();
        dragDepth += 1;
        dropZone.setAttribute("data-dragging", "");
    });

    dropZone.addEventListener("dragleave", () => {
        dragDepth = Math.max(0, dragDepth - 1);

        if (dragDepth === 0) dropZone.removeAttribute("data-dragging");
    });

    dropZone.addEventListener("drop", (event) => {
        dragDepth = 0;
        dropZone.removeAttribute("data-dragging");

        if (busy || !event.dataTransfer.types.includes("Files")) return;

        event.preventDefault();

        if (event.dataTransfer.files.length !== 1) {
            abandonRestore();
            rejectFile("Choose one archive at a time.");

            return;
        }

        selectFile(event.dataTransfer.files[0]);
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (busy || !selectedFile) return;

        error("");
        setBusy(true);
        announce("Extracting your archive.");

        try {
            const response = await requestArchive("api/extract", {
                method: "POST",
                headers: { ...requestHeaders(), "Content-Type": "application/octet-stream", "X-Archive-Name": encodeURIComponent(selectedFile.name) },
                body: selectedFile,
            });
            const fallback = response.status === 413 ? uploadLimitError : "The archive could not be opened. Please try again.";
            const data = await readResponse(response, fallback);

            showResults(data);
        } catch (failure) {
            error(failure instanceof TypeError ? "Unarchive returned an unreadable result. Please try again." : failure.message);
            announce("");
        } finally {
            setBusy(false);
        }
    });

    resetButton.addEventListener("click", async () => {
        if (busy || resetButton.getAttribute("aria-disabled") === "true") return;

        stopTitleMotion();
        error("");
        resetButton.setAttribute("aria-disabled", "true");
        resetLabel.textContent = "Clearing files…";
        announce("Clearing extracted files.");

        try {
            if (archiveId !== null) {
                const response = await requestArchive(`api/archives/${encodeURIComponent(archiveId)}`, { method: "DELETE", headers: requestHeaders() });

                if (!response.ok && response.status !== 404) await readResponse(response, "Could not clear the extracted files. Please try again.");
            }

            try {
                if (emptyArchive()?.id === archiveId) localStorage.removeItem(emptyArchiveKey);
            } catch {}

            saveResults(null);
            showUpload();
            announce("Ready to open another archive.");
            browseButton.focus();
        } catch (failure) {
            announce("");
            error(failure.message);
        } finally {
            resetLabel.textContent = "Upload another";
            resetButton.removeAttribute("aria-disabled");
        }
    });

    restoreResults();
})();
