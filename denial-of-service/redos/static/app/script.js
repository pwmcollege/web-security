const form = document.getElementById("search-form");
const input = form.elements.query;
const searchControl = document.getElementById("search-control");
const searchFields = document.getElementById("search-fields");
const searchButton = document.getElementById("search-action");
const searchClose = document.getElementById("search-close");
const hero = document.getElementById("hero");
const entry = document.getElementById("entry");
const template = document.getElementById("entry-template");
const notice = document.getElementById("notice");
const lookupError = document.getElementById("lookup-error");
const pagination = document.getElementById("pagination");
const previous = document.getElementById("previous");
const next = document.getElementById("next");
const pageJump = document.getElementById("page-jump");
const pageInput = document.getElementById("page");
const pageCount = document.getElementById("page-count");

let query = "";
let page = 1;
let hasLoaded = false;
let request;

function renderEntry(word) {
    const item = template.content.firstElementChild.cloneNode(true);
    item.querySelector("h1").textContent = word.word;
    item.querySelector("[data-pronunciation]").textContent = word.pronunciation;

    const [definitions, extraDefinitions] = item.querySelectorAll("ol");
    const senses = word.senses.map(({ part, definition }) => {
        const sense = document.createElement("li");
        const label = document.createElement("i");
        label.className = "text-muted";
        label.textContent = part;
        sense.append(label, ` ${definition}`);
        return sense;
    });

    definitions.append(...senses.slice(0, 2));
    extraDefinitions.append(...senses.slice(2));
    item.querySelector("details").hidden = senses.length <= 2;
    return item;
}

function setSearchOpen(open) {
    form.toggleAttribute("data-search-open", open);
    searchFields.inert = !open;
    searchButton.type = open ? "submit" : "button";
    searchButton.setAttribute("aria-expanded", String(open));
    searchButton.setAttribute("aria-label", open ? "Search" : "Open search");
}

function closeSearch() {
    setSearchOpen(false);
    searchButton.focus({ preventScroll: true });
}

function clearError() {
    lookupError.hidden = true;
    input.removeAttribute("aria-invalid");
}

function setLoading(loading) {
    entry.setAttribute("aria-busy", String(loading));
    pagination.setAttribute("aria-busy", String(loading));
    pageInput.readOnly = loading;

    for (const link of [previous, next]) {
        if (loading || !link.hasAttribute("href")) link.setAttribute("aria-disabled", "true");
        else link.removeAttribute("aria-disabled");
    }
}

function setPageLink(link, targetPage, available) {
    if (available) link.setAttribute("href", `#page-${targetPage}`);
    else link.removeAttribute("href");
}

async function load(nextPage, nextQuery = query) {
    request?.abort();
    request = new AbortController();
    const { signal } = request;
    clearError();
    setLoading(true);

    if (!hasLoaded) {
        notice.textContent = "Loading words…";
        notice.hidden = false;
    }

    try {
        const response = await fetch(form.action, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: nextQuery, page: nextPage }),
            signal,
        });
        const data = await response.json().catch(() => ({}));

        if (signal.aborted) return;

        if (!response.ok) {
            if (response.status === 400) {
                if (input.value !== nextQuery) return;

                input.setAttribute("aria-invalid", "true");
            }

            throw new Error(data.error || "Couldn’t load words. Try again.");
        }

        query = nextQuery;
        page = data.page;
        entry.replaceChildren(...data.words.map(renderEntry));
        hasLoaded = true;
        notice.textContent = "No matching words.";
        notice.hidden = data.words.length > 0;

        const focused = document.activeElement;
        pagination.hidden = data.page_count <= 1;
        setPageLink(previous, page - 1, page > 1);
        setPageLink(next, page + 1, page < data.page_count);
        pageInput.value = page;
        pageInput.max = Math.max(data.page_count, 1);
        pageCount.textContent = `of ${data.page_count.toLocaleString()}`;

        if (pagination.contains(focused)) {
            if (pagination.hidden) {
                const result = entry.querySelector("h1") ?? notice;
                result.focus({ preventScroll: true });
            } else if ((focused === previous || focused === next) && !focused.hasAttribute("href")) {
                pageInput.focus({ preventScroll: true });
            }
        }

        hero.scrollTop = 0;
    } catch (error) {
        if (signal.aborted) return;

        lookupError.textContent = error instanceof TypeError ? "Couldn’t load words. Try again." : error.message;
        lookupError.hidden = false;
    } finally {
        if (!signal.aborted) {
            if (!hasLoaded) notice.hidden = true;

            request = undefined;
            setLoading(false);
        }
    }
}

document.addEventListener("pointerdown", () => {
    document.documentElement.dataset.pointer = "";
}, true);

document.addEventListener("keydown", (event) => {
    if (event.key === "Tab" || !event.target.matches("input")) {
        delete document.documentElement.dataset.pointer;
    }
}, true);

form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (searchFields.inert) return;

    load(1, input.value);
});

input.addEventListener("input", () => {
    if (input.hasAttribute("aria-invalid")) clearError();
});

searchButton.addEventListener("click", (event) => {
    if (!searchFields.inert) return;

    event.preventDefault();
    setSearchOpen(true);
    input.focus({ preventScroll: true });
});

searchClose.addEventListener("click", closeSearch);

searchControl.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !searchFields.inert) {
        event.preventDefault();
        closeSearch();
    }
});

searchControl.addEventListener("focusout", (event) => {
    if (!searchFields.inert && !searchControl.contains(event.relatedTarget)) setSearchOpen(false);
});

searchControl.addEventListener("pointerdown", (event) => {
    const button = event.target.closest("button");
    if (searchFields.inert || !button) return;

    event.preventDefault();
    button.focus({ preventScroll: true });
});

document.addEventListener("pointerdown", (event) => {
    if (!searchFields.inert && !searchControl.contains(event.target)) setSearchOpen(false);
});

pageJump.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!request) load(pageInput.valueAsNumber);
});

for (const [link, offset] of [[previous, -1], [next, 1]]) {
    link.addEventListener("click", (event) => {
        if (request || !link.hasAttribute("href")) {
            event.preventDefault();
            return;
        }

        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        load(page + offset);
    });
}

window.lucide?.createIcons({ attrs: { "stroke-width": "1.5" }, inTemplates: true });

const linkedPage = Number(location.hash.match(/^#page-([1-9]\d*)$/)?.[1]);
load(Number.isSafeInteger(linkedPage) ? linkedPage : 1);
