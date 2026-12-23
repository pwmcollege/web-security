import "./focus.js";
import { setupAccess } from "./access.js";
import { setupHistory } from "./history.js";

const account = document.querySelector("#account");
const accountTrigger = document.querySelector("#account-trigger");
const view = document.querySelector("#view");
const viewPicker = document.querySelector("#view-picker");
const newDrive = document.querySelector("#new-drive");
const manageMembers = document.querySelector("#manage-members");
const stage = document.querySelector("#stage");
const dropOverlay = document.querySelector("#drop-overlay");
const dropSurface = dropOverlay.parentElement;
const dropLabel = document.querySelector("#drop-label");
const locationTitle = document.querySelector("#location");
const locationName = document.querySelector("#location-name");
const breadcrumbs = document.querySelector("#breadcrumbs");
const status = document.querySelector("#status");
const notice = document.querySelector("#notice");
const announcement = document.querySelector("#announcement");
const retry = document.querySelector("#retry");
const fileRowTemplate = document.querySelector("#file-row");
const fileList = document.querySelector("#files");
const skeleton = document.querySelector("#drive-skeleton");
const rows = document.querySelector("#file-rows");
const empty = document.querySelector("#empty");
const upload = document.querySelector("#upload");
const picker = document.querySelector("#file-picker");
const newFolder = document.querySelector("#new-folder");
const goTo = document.querySelector("#go-to");
const goToTrigger = document.querySelector("#go-to-trigger");
const locationBar = document.querySelector("#location-bar");
const pathEditor = document.querySelector("#go-to-dialog");
const pathBackdrop = document.querySelector("#path-backdrop");
const pathBase = document.querySelector("#path-base");
const pathInput = document.querySelector("#path");
const pathOptions = document.querySelector("#path-options");
const pathFeedback = document.querySelector("#path-feedback");
const actions = document.querySelector("#file-actions");
const actionButtons = actions.querySelectorAll("[data-action]");
const editDialog = document.querySelector("#edit-dialog");
const editForm = document.querySelector("#edit-form");
const entryName = document.querySelector("#entry-name");
const editSubmit = document.querySelector("#edit-submit");
const formError = document.querySelector("#form-error");
const deleteDialog = document.querySelector("#delete-dialog");
const deleteError = document.querySelector("#delete-error");
const deleteButton = document.querySelector("#delete-item");
const preview = document.querySelector("#preview");
const previewContent = document.querySelector("#preview-content");
const previewBody = document.querySelector("#preview-body");
const previewStatus = document.querySelector("#preview-status");
const previewError = document.querySelector("#preview-error");
const previewHistory = document.querySelector("#preview-history");
const retryPreview = document.querySelector("#retry-preview");

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
const dateFormat = new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", year: "numeric",
});
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const parentFolderOption = { name: "Up one level" };
const anchored = CSS.supports("position-area: bottom center") && "showPopover" in actions;
const drafts = new Map();
const saving = new Set();
const dialogReturns = new WeakMap();
const accountMenu = setupMenu(account);
const fileMenu = setupMenu(actions);
const locationPicker = setupPicker(view);

let noticeTimer;
let announcementFrame;
let latestSnapshot;
let entries = new Map();
let drives = new Map();
let personalDrive;
let pendingChange = Promise.resolve();
let trail = [];
let uploading = false;
let editDestination;
let editItem;
let deleteItem;
let previewItem;
let previewURL;
let previewRequest;
let actionItem;
let pathSuggestions = [];
let pathPrefix = "";
let activePathIndex = -1;
let draftKey;
let activeDropRow;
let driveTrailAnimation;

const workspace = {
    request: driveRequest,
    change: changeEntries,
    sync: syncEntries,
    render,
    snapshot: () => latestSnapshot,
    openDialog,
    showNotice,
    showStatus,
    actionError,
    formatSize,
    setupPicker,
    showPreview,
    download,
};
const access = setupAccess(workspace);
const versions = setupHistory(workspace);

async function driveFetch(url, options) {
    const response = await fetch(url, options);

    if (response.status === 401) window.location.replace("./login");

    if (!response.ok) {
        const { error } = await response.json().catch(() => ({}));
        throw Object.assign(new Error(error), { status: response.status });
    }

    return response;
}

async function driveRequest(url, options) {
    const response = await driveFetch(url, options);

    return response.json();
}

function actionError(error, message) {
    return error.status && error.message ? `${message} ${error.message}` : message;
}

function applyEntries(result) {
    latestSnapshot = result;
    entries = new Map(result.entries.map((item) => [item.id, item]));
    drives = new Map(result.drives.map((drive) => [drive.id, { ...drive, kind: "drive" }]));
    personalDrive = Array.from(drives.values()).find((drive) => drive.personal);
}

function syncEntries(url, options) {
    const change = pendingChange.then(async () => {
        const result = await driveRequest(url, options);
        options.signal?.throwIfAborted();
        applyEntries(result);

        return result;
    });
    pendingChange = change.catch(() => {});

    return change;
}

function changeEntries(url, method, data) {
    const options = data instanceof FormData
        ? { method, body: data }
        : { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) };

    return syncEntries(url, options);
}

function icon(name) {
    const element = document.createElement("i");
    element.className = "icon size-4.5 text-muted";
    element.dataset.lucide = name;
    element.setAttribute("aria-hidden", "true");

    return element;
}

function renderIcons(root = document) {
    window.lucide?.createIcons({ root, attrs: { "stroke-width": "1.5" } });
}

function animatePanel(panel) {
    if (!reducedMotion.matches) {
        window.Motion?.animate(panel, { scale: [0.98, 1] }, { duration: 0.15, ease: "easeOut" });
    }
}

function rowTarget(control) {
    const entry = control.closest("#file-rows li")?.querySelector("[data-entry-id]");

    if (entry) return { id: entry.dataset.entryId, action: control !== entry };
}

function rowControl(target) {
    if (!target) return;

    const entry = rowEntry(target.id);

    return target.action ? entry?.nextElementSibling : entry;
}

function openDialog(dialog, trigger) {
    dialog.querySelector("[data-download-error]")?.remove();
    dialogReturns.set(dialog, {
        trigger, row: rowTarget(trigger), parent: trigger.closest("dialog"), previous: document.activeElement,
    });
    dialog.showModal();
    animatePanel(dialog);
}

function dialogTrigger(dialog) {
    const { trigger, row, parent } = dialogReturns.get(dialog);
    const target = row ? rowControl(row) : trigger;

    if (target?.isConnected && !target.disabled && !target.closest("[hidden]")) return target;

    return parent?.querySelector("[data-close]") ?? goToTrigger;
}

function viewName() {
    return view.selectedOptions[0].textContent;
}

function currentLocation() {
    return trail.at(-1) ?? (view.value === "personal" ? personalDrive : null);
}

function destination(item) {
    if (!item?.canEdit) return;

    return item.kind === "drive"
        ? { drive: item.id, parent: null }
        : { drive: item.drive, parent: item.id };
}

function destinationItem({ drive, parent }) {
    return parent === null ? drives.get(drive) : entries.get(parent);
}

function fileIcon(item) {
    if (item.kind === "drive") return "hard-drive";

    if (item.kind === "folder") return "folder";

    if (item.mime.startsWith("image/")) return "file-image";

    if (/\.(csv|tsv|xlsx?)$/i.test(item.name)) return "file-spreadsheet";

    if (item.mime.startsWith("text/") || /\.(pdf|docx?)$/i.test(item.name)) return "file-text";

    return "file";
}

function formatSize(size) {
    if (size < 1000) return size + " B";

    if (size < 1e6) return (size / 1000).toFixed(size < 10000 ? 1 : 0) + " KB";

    if (size < 1e9) return (size / 1e6).toFixed(1) + " MB";

    return (size / 1e9).toFixed(1) + " GB";
}

function renderBreadcrumbs() {
    const previousScroll = breadcrumbs.scrollLeft;
    breadcrumbs.hidden = !trail.length;
    viewPicker.hidden = Boolean(trail.length);

    if (!trail.length) {
        if (locationTitle.parentElement === breadcrumbs) viewPicker.prepend(locationTitle);
        locationTitle.removeAttribute("aria-current");
        breadcrumbs.replaceChildren();

        return;
    }

    const parents = [{ name: viewName() }, ...trail.slice(0, -1)];
    const fragment = document.createDocumentFragment();

    for (const [index, item] of parents.entries()) {
        const link = document.createElement("button");
        link.type = "button";
        link.className = "flex-none rounded-lg px-1.5 py-1 text-base font-medium outline-ink hover:text-ink focus-visible:-outline-offset-2 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out";
        link.textContent = item.name;

        link.addEventListener("focus", () => {
            if (link.matches(":focus-visible")) link.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
        });

        link.addEventListener("click", () => navigate(trail.slice(0, index), true));
        fragment.append(link, icon("chevron-right"));
    }

    locationTitle.setAttribute("aria-current", "page");
    breadcrumbs.replaceChildren(fragment, locationTitle);
    renderIcons(breadcrumbs);
    breadcrumbs.scrollLeft = previousScroll;
}

function itemState(item) {
    const role = item.role[0].toUpperCase() + item.role.slice(1);

    if (item.kind === "drive") return role;

    return [
        item.confidential && "Confidential",
        item.restricted && "Restricted",
        view.value === "shared" ? item.owner : item.shared && "Shared",
        !item.canEdit && role,
    ].filter(Boolean).join(", ");
}

function fileRow(item) {
    const row = fileRowTemplate.content.firstElementChild.cloneNode(true);
    const [entry, more] = row.querySelectorAll("button");
    const isDrive = item.kind === "drive";

    if (item.kind === "folder") row.dataset.dropFolder = item.id;

    if (isDrive) row.dataset.dropDrive = item.id;

    const modified = isDrive ? "" : dateFormat.format(item.modified);
    const size = item.kind === "file" ? formatSize(item.size) : "";
    const state = itemState(item);
    const dot = item.kind === "file" ? item.name.lastIndexOf(".") : -1;
    const split = dot > 0 && dot < item.name.length - 1 ? dot : item.name.length;
    const [stem, extension] = entry.querySelector("[data-name]").children;

    entry.dataset.entryId = item.id;
    entry.querySelector("i").dataset.lucide = fileIcon(item);
    stem.textContent = item.name.slice(0, split);
    extension.textContent = item.name.slice(split);
    entry.querySelector("[data-state]").textContent = state;
    entry.querySelector("[data-modified]").textContent = modified;
    entry.querySelector("[data-size]").textContent = size || "—";
    entry.setAttribute("aria-label", item.name);
    entry.setAttribute("aria-description", [item.kind, state, modified, size].filter(Boolean).join(", "));
    entry.addEventListener("click", () => {
        if (item.kind === "file") showPreview(item, entry);
        else navigate([...trail, item]);
    });

    if (isDrive) {
        entry.querySelector("[data-modified]").hidden = true;
        entry.querySelector("[data-size]").hidden = true;
        more.hidden = !item.canManage;
        more.querySelector("i").dataset.lucide = "users";
        more.removeAttribute("aria-expanded");
        more.removeAttribute("aria-controls");
        more.setAttribute("aria-label", "Manage members of " + item.name);
        more.addEventListener("click", () => access.showMembers(item, more));
    } else {
        more.setAttribute("aria-label", "Actions for " + item.name);

        more.addEventListener("click", (event) => {
            event.preventDefault();
            openActions(item, more);
        });
    }

    return row;
}

function rowEntry(id) {
    return rows.querySelector(`[data-entry-id="${CSS.escape(id)}"]`);
}

function hideNotice() {
    clearTimeout(noticeTimer);
    cancelAnimationFrame(announcementFrame);
    announcement.textContent = "";
    notice.dataset.closing = "";
    notice.hidden = true;
}

function showNotice(message) {
    showStatus();
    notice.querySelector("span").textContent = message;
    notice.removeAttribute("data-closing");
    notice.hidden = false;
    noticeTimer = setTimeout(hideNotice, 4500);
    announcementFrame = requestAnimationFrame(() => {
        announcementFrame = requestAnimationFrame(() => { announcement.textContent = message; });
    });
}

function showStatus(message = "", error = true, retryAction = null) {
    const focused = document.activeElement === retry || document.activeElement === status;
    hideNotice();
    retry.hidden = !retryAction;
    retry.onclick = retryAction;
    status.setAttribute("role", message && error ? "alert" : "status");
    status.textContent = message;
    status.hidden = !message;
    status.toggleAttribute("data-error", Boolean(message) && error);
    status.scrollTop = 0;

    if (focused) (retryAction ? retry : message ? status : locationTitle).focus();
}

function folderEntries(parent) {
    let items;

    if (!parent && view.value === "drives") {
        items = Array.from(drives.values()).filter((drive) => !drive.personal);
    } else if (!parent && view.value === "shared") {
        items = latestSnapshot.entries.filter((item) => item.sharedWithMe);
    } else {
        const folder = parent ?? personalDrive;
        const drive = folder.kind === "drive" ? folder.id : folder.drive;
        const id = folder.kind === "drive" ? null : folder.id;
        items = latestSnapshot.entries.filter((item) => item.drive === drive && item.parent === id);
    }

    return items.sort((a, b) => Number(a.kind === "file") - Number(b.kind === "file") || collator.compare(a.name, b.name));
}

function emptyMessage(folder) {
    if (folder) return folder.kind === "drive" ? "This drive is empty." : "This folder is empty.";

    if (view.value === "drives") return "No shared drives.";

    if (view.value === "shared") return "No shared files or folders.";

    return "Your drive is empty.";
}

function render() {
    if (!skeleton.hidden) return;

    clearDropTarget();
    fileMenu.close();
    const focused = rowTarget(document.activeElement);
    const path = [];
    let items = folderEntries();

    for (const part of trail) {
        const folder = items.find((item) => item.kind === part.kind && item.id === part.id);

        if (!folder) break;

        path.push(folder);
        items = folderEntries(folder);
    }

    trail = path;
    const driveList = !trail.length && view.value === "drives";
    const writable = currentLocation()?.canEdit;
    newDrive.hidden = !driveList;
    manageMembers.hidden = !trail[0]?.canManage;
    newFolder.hidden = !writable;
    upload.hidden = !writable;
    upload.disabled = uploading || !writable;
    newFolder.disabled = !writable;
    locationName.textContent = trail.at(-1)?.name ?? viewName();
    pathBase.textContent = [viewName(), ...trail.map((item) => item.name)].join(" / ");
    renderBreadcrumbs();

    document.querySelector("#file-columns").hidden = driveList || !items.length;
    rows.replaceChildren(...items.map(fileRow));
    renderIcons(rows);
    fileList.hidden = !items.length;
    empty.hidden = Boolean(items.length);
    empty.querySelector("p").textContent = emptyMessage(trail.at(-1));
    document.querySelector("#empty-hint").textContent = driveList ? "Create a drive, then add members."
        : writable ? "Upload a file or create a folder." : "";

    if (focused) (rowControl(focused) ?? goToTrigger).focus({ preventScroll: true });

    if (!pathEditor.hidden) refreshPathSuggestions(pathSuggestions[activePathIndex]);
}

function closePathEditor(restoreFocus = false) {
    if (pathEditor.hidden) return;

    pathEditor.hidden = true;
    pathEditor.inert = true;
    locationBar.inert = false;
    rows.setAttribute("aria-labelledby", "location");
    goToTrigger.setAttribute("aria-expanded", "false");
    pathInput.setAttribute("aria-expanded", "false");
    pathInput.removeAttribute("aria-activedescendant");

    if (restoreFocus) goToTrigger.focus();
}

function navigate(path, back = false) {
    const previous = back ? trail[path.length] : null;
    closePathEditor();
    pathInput.value = "";
    const changed = path.at(-1)?.id !== trail.at(-1)?.id || (!path.length && locationName.textContent !== viewName());
    driveTrailAnimation?.complete();
    trail = path;
    showStatus();
    render();
    stage.scrollTop = 0;
    breadcrumbs.scrollLeft = breadcrumbs.scrollWidth;

    if (previous) (rowEntry(previous.id) ?? locationTitle).focus();
    else if (document.activeElement !== locationPicker.trigger) locationTitle.focus({ preventScroll: true });

    if (changed && !reducedMotion.matches) {
        driveTrailAnimation = window.Motion?.animate(locationName, {
            opacity: [0, 1],
            y: [back ? -6 : 6, 0],
        }, { type: "spring", stiffness: 500, damping: 37, mass: 0.65 });
    }
}

function resolvePath(path) {
    const route = path.startsWith("/") ? [] : [...trail];

    for (const segment of path.split("/").filter(Boolean)) {
        if (route.at(-1)?.kind === "file") throw new Error("A file can’t contain other items.");

        if (segment === ".") continue;

        if (segment === "..") {
            route.pop();
            continue;
        }

        const siblings = folderEntries(route.at(-1));
        const exact = siblings.filter((entry) => entry.name === segment);
        const folded = segment.toLowerCase();
        const matches = exact.length ? exact : siblings.filter((entry) => entry.name.toLowerCase() === folded);

        if (!matches.length) throw new Error("Path not found.");

        if (matches.length > 1) throw new Error("More than one item matches that path.");

        route.push(matches[0]);
    }

    if (path.endsWith("/") && route.at(-1)?.kind === "file") throw new Error("Remove the last slash to open this file.");

    return route;
}

function showPathFeedback(message = "", invalid = false) {
    if (invalid) pathInput.setAttribute("aria-invalid", "true");
    else pathInput.removeAttribute("aria-invalid");

    pathFeedback.setAttribute("role", invalid ? "alert" : "status");
    pathFeedback.toggleAttribute("data-invalid", invalid);
    pathFeedback.textContent = message;
}

function refreshPathSuggestions(active) {
    const path = pathInput.value;
    const boundary = path.lastIndexOf("/") + 1;
    let fragment = path.slice(boundary);
    pathPrefix = path.slice(0, boundary);

    if (fragment === "." || fragment === "..") {
        pathPrefix = path + "/";
        fragment = "";
    }

    let feedback = "";

    try {
        const folder = resolvePath(pathPrefix).at(-1);
        const term = fragment.toLowerCase();
        pathSuggestions = folderEntries(folder)
            .filter((item) => item.name.toLowerCase().includes(term));

        if (!pathSuggestions.length) feedback = fragment ? "No matches." : emptyMessage(folder);

        if (folder && !fragment) pathSuggestions.unshift(parentFolderOption);
    } catch (error) {
        pathSuggestions = [];
        feedback = error.message;
    }

    activePathIndex = -1;
    pathInput.removeAttribute("aria-activedescendant");
    pathInput.setAttribute("aria-expanded", String(Boolean(pathSuggestions.length)));
    pathOptions.replaceChildren(...pathSuggestions.map((item, index) => {
        const option = document.createElement("li");
        option.className = "group relative isolate flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 text-sm/normal font-medium aria-selected:bg-field before:absolute before:inset-0 before:-z-10 before:rounded-2xl hover:before:bg-field/55 forced-colors:aria-selected:outline-2 forced-colors:aria-selected:-outline-offset-2 forced-colors:aria-selected:outline-ink motion-safe:before:transition-colors motion-safe:before:duration-150 motion-safe:before:ease-out @max-3xs:flex-wrap @max-3xs:gap-y-0 @max-3xs:px-1 @max-3xs:py-1.5";
        option.id = "path-option-" + index;
        option.dataset.pathIndex = index;
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");

        const label = document.createElement("span");
        label.className = "min-w-0 truncate @max-3xs:order-last @max-3xs:basis-full";
        label.textContent = item.name;

        if (item === parentFolderOption) {
            const up = icon("arrow-right");
            up.classList.add("-rotate-90");
            option.append(up, label);
        } else {
            option.setAttribute("aria-description", item.kind);
            option.append(icon(fileIcon(item)), label);
        }

        if (item.kind === "folder" || item.kind === "drive") {
            const chevron = icon("chevron-right");
            chevron.className = "icon ms-auto size-4 text-muted group-aria-selected:hidden";
            option.append(chevron);
        }

        const enter = icon("corner-down-left");
        enter.className = "icon ms-auto hidden size-4 group-aria-selected:block";
        option.append(enter);

        return option;
    }));
    renderIcons(pathOptions);
    pathOptions.hidden = !pathSuggestions.length;
    showPathFeedback(feedback);

    const index = active ? pathSuggestions.findIndex((item) => item.kind === active.kind && item.id === active.id) : -1;

    if (index === -1) pathOptions.scrollTop = 0;
    else highlightPathSuggestion(index);
}

function highlightPathSuggestion(index) {
    pathOptions.children[activePathIndex]?.setAttribute("aria-selected", "false");
    activePathIndex = index;
    const option = pathOptions.children[index];
    option.setAttribute("aria-selected", "true");
    pathInput.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({ block: "nearest", container: "nearest" });
}

function openPath(route) {
    const file = route.at(-1)?.kind === "file" ? route.pop() : null;
    navigate(route);

    if (file) showPreview(file, rowEntry(file.id));
}

function openPathItem(item) {
    const route = resolvePath(pathPrefix);

    if (item === parentFolderOption) route.pop();
    else route.push(item);

    openPath(route);
}

function completeParentPath() {
    const route = resolvePath(pathPrefix + "..");
    const absolute = pathPrefix.startsWith("/") || trail.some((item, index) => item !== route[index]);
    const names = absolute ? route : route.slice(trail.length);
    pathInput.value = (absolute ? "/" : "") + names.map((item) => item.name + "/").join("");
}

function completePathSuggestion(item) {
    if (item === parentFolderOption) {
        completeParentPath();
    } else {
        pathInput.value = pathPrefix + item.name + (item.kind === "file" ? "" : "/");
    }

    refreshPathSuggestions();
    pathInput.focus({ preventScroll: true });
    pathInput.setSelectionRange(pathInput.value.length, pathInput.value.length);
}

function setupMenu(panel) {
    let button;

    function popped() {
        return anchored && panel.matches(":popover-open");
    }

    function reset() {
        if (!button?.hasAttribute("data-actions")) return;

        button.setAttribute("aria-expanded", "false");
        button.removeAttribute("data-actions");
        button.removeAttribute("popovertarget");

        if (document.activeElement === document.body && document.documentElement.hasAttribute("data-pointer")) {
            button.focus({ preventScroll: true });
        }
    }

    function close() {
        if (popped()) panel.hidePopover();
        else if (panel.open) panel.close();

        reset();

        return button;
    }

    function toggle(trigger, initial) {
        if (panel.open || popped()) {
            close();

            if (button === trigger) {
                trigger.focus({ preventScroll: true });

                return;
            }
        }

        reset();
        button = trigger;
        button.focus({ preventScroll: true });
        button.setAttribute("aria-expanded", "true");
        button.setAttribute("data-actions", "");

        if (anchored) {
            button.setAttribute("popovertarget", panel.id);
            panel.setAttribute("popover", "auto");
            panel.showPopover({ source: trigger });
            const bounds = panel.getBoundingClientRect();
            const anchor = trigger.getBoundingClientRect();
            const overlaps = bounds.top < anchor.bottom && bounds.bottom > anchor.top;

            if (overlaps || bounds.left < 0 || bounds.right > innerWidth || bounds.top < 0 || bounds.bottom > innerHeight) {
                panel.hidePopover();
            }
        }

        if (popped()) {
            animatePanel(panel);
        } else {
            panel.removeAttribute("popover");
            const items = Array.from(panel.children).filter((item) => !item.inert);

            for (const item of items) item.inert = true;

            openDialog(panel, trigger);

            for (const item of items) item.inert = false;
        }

        panel.scrollTop = 0;

        if (document.documentElement.hasAttribute("data-pointer")) {
            panel.focus({ preventScroll: true });
        } else {
            const first = initial ?? panel.querySelector("button:not([hidden], :disabled)");
            first.focus({ preventScroll: true });
        }

        initial?.scrollIntoView({ block: "nearest", container: "nearest" });
    }

    panel.addEventListener("keydown", (event) => {
        if (event.isComposing) return;

        if (event.key === "Escape") {
            event.preventDefault();
            close();
            button.focus({ preventScroll: true });
        } else if (event.target === panel && ["ArrowDown", "ArrowUp"].includes(event.key)) {
            const items = panel.querySelectorAll("button:not([hidden], :disabled)");

            if (!items.length) return;

            event.preventDefault();
            items[event.key === "ArrowDown" ? 0 : items.length - 1].focus();
        }
    });

    panel.addEventListener("toggle", () => {
        if (!panel.open && !popped()) reset();
    });

    panel.addEventListener("close", () => {
        if (!panel.open && !popped()) reset();
    });

    panel.addEventListener("focusout", (event) => {
        if (!popped() || panel.contains(event.relatedTarget)) return;

        requestAnimationFrame(() => {
            if (!popped() || button.matches(":active") || panel.matches(":active")) return;

            if (!panel.contains(document.activeElement)) close();
        });
    });

    return { toggle, close };
}

function setupPicker(select) {
    const trigger = document.getElementById(`${select.id}-trigger`);
    const value = document.getElementById(`${select.id}-value`);
    const list = document.getElementById(`${select.id}-options`);
    const panel = list.closest("dialog");
    const menu = setupMenu(panel);
    const template = document.querySelector("#choice-row");
    let prefix = "";
    let lastKey = 0;

    if (select.required) list.setAttribute("aria-required", "true");

    function sync() {
        trigger.disabled = select.disabled;
        trigger.removeAttribute("aria-invalid");
        trigger.removeAttribute("aria-details");

        if (value) value.textContent = select.selectedOptions[0]?.label ?? "Choose…";
    }

    function toggle() {
        if (trigger.getAttribute("aria-expanded") === "true") {
            menu.close();
            trigger.focus({ preventScroll: true });

            return;
        }

        prefix = "";
        list.replaceChildren(...Array.from(select.options, (option) => {
            const row = template.content.firstElementChild.cloneNode(true);
            row.querySelector("span").textContent = option.label;
            row.setAttribute("aria-selected", String(option.selected));
            row.dataset.index = option.index;

            return row;
        }));
        renderIcons(list);
        menu.toggle(trigger, selectedChoice());
    }

    function selectedChoice() {
        return list.querySelector("[aria-selected=true]") ?? list.firstElementChild;
    }

    function choose(row) {
        menu.close();
        trigger.focus();
        const index = Number(row.dataset.index);

        if (index === select.selectedIndex) return;

        select.selectedIndex = index;
        sync();
        select.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function navigateChoices(event) {
        if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;

        const { key } = event;
        const typing = key.length === 1 && key !== " ";

        if (!typing && !["ArrowUp", "ArrowDown", "Home", "End"].includes(key)) return;

        event.preventDefault();

        if (event.currentTarget === trigger) {
            toggle();

            if (key === "ArrowUp" || key === "ArrowDown") return;
        }

        const active = document.activeElement === panel ? selectedChoice() : document.activeElement;
        let next;

        if (typing) {
            const letter = key.toLocaleLowerCase();
            prefix = event.timeStamp - lastKey < 600 && prefix !== letter ? prefix + letter : letter;
            lastKey = event.timeStamp;
            const options = Array.from(list.children);
            const start = prefix.length === 1 ? options.indexOf(active) + 1 : 0;
            next = options.slice(start).concat(options.slice(0, start)).find((option) =>
                option.querySelector("span").textContent.toLocaleLowerCase().startsWith(prefix));
        } else {
            prefix = "";

            if (key === "Home") next = list.firstElementChild;
            if (key === "End") next = list.lastElementChild;
            if (key === "ArrowUp") next = active.previousElementSibling ?? list.lastElementChild;
            if (key === "ArrowDown") next = active.nextElementSibling ?? list.firstElementChild;
        }

        next?.focus();
    }

    trigger.addEventListener("click", (event) => {
        event.preventDefault();
        toggle();
    });

    trigger.addEventListener("keydown", navigateChoices);

    list.addEventListener("click", (event) => {
        const row = event.target.closest("[role=option]");

        if (row) choose(row);
    });

    panel.addEventListener("keydown", (event) => {
        if (event.isComposing || event.defaultPrevented) return;

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            choose(event.target === panel ? selectedChoice() : event.target);
        } else if (event.key === "Tab") {
            menu.close();
            trigger.focus();
        } else {
            navigateChoices(event);
        }
    });

    return { trigger, sync };
}

function openActions(item, trigger) {
    actionItem = item;
    const file = item.kind === "file";
    const allowed = {
        details: true,
        share: item.canShare,
        access: item.canShare || item.canRestrict || item.canConfidential,
        download: file,
        history: file,
        rename: item.canEdit,
        delete: item.canDelete,
    };

    for (const button of actionButtons) button.hidden = !allowed[button.dataset.action];

    fileMenu.toggle(trigger);
}

function fileUrl(item) {
    if (!item.historical && item.path !== null) {
        return "./api/file?" + new URLSearchParams({ path: item.path, id: item.id, version: item.version });
    }

    return `./api/entries/${encodeURIComponent(item.id)}/versions/${item.version}/download`;
}

async function download(item, trigger) {
    const dialog = trigger?.closest("dialog:modal");
    const opening = dialogReturns.get(dialog);
    dialog?.querySelector("[data-download-error]")?.remove();

    try {
        const response = await driveFetch(fileUrl(item));
        const link = document.createElement("a");
        link.href = URL.createObjectURL(await response.blob());
        link.download = item.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch (error) {
        if (dialog?.open && dialogReturns.get(dialog) === opening && trigger.isConnected) {
            const feedback = document.createElement("p");
            feedback.className = "mt-2 basis-full text-sm/normal font-normal wrap-anywhere text-danger";
            feedback.setAttribute("role", "alert");
            feedback.setAttribute("data-download-error", "");
            feedback.textContent = actionError(error, "Couldn’t download this version.");
            trigger.after(feedback);

            if (document.activeElement === trigger) feedback.scrollIntoView({ block: "nearest" });
        } else {
            showStatus(actionError(error, `Couldn’t download version ${item.version} of “${item.name}”.`), true, () => {
                showStatus();
                download(item);
            });
        }
    }
}

function clearPreview() {
    previewRequest?.abort();
    previewRequest = undefined;

    if (previewURL) URL.revokeObjectURL(previewURL);

    previewURL = undefined;
    previewBody.replaceChildren();
    previewStatus.textContent = "";
    previewError.textContent = "";
    retryPreview.hidden = true;
}

function showPreview(item, trigger) {
    previewItem = item;
    document.querySelector("#preview-title").textContent = item.name;
    document.querySelector("#preview-version").textContent = "Version " + item.version;
    previewHistory.hidden = Boolean(item.historical);
    loadPreview(item);
    openDialog(preview, trigger);
}

async function loadPreview(item) {
    clearPreview();
    previewContent.scrollTop = 0;
    const isImage = /^image\/(avif|gif|jpeg|png|webp)$/.test(item.mime);
    const isText = item.mime.startsWith("text/") || /\.(md|txt|csv|json)$/i.test(item.name);

    if (!isImage && !isText) {
        previewStatus.textContent = "No preview for this file type. Download the file to open it.";

        return;
    }

    previewStatus.textContent = "Loading…";
    previewRequest = new AbortController();
    const { signal } = previewRequest;
    const partial = isText && item.size > 65536;
    const headers = partial ? { Range: "bytes=0-65535" } : undefined;

    try {
        const response = await driveFetch(fileUrl(item), { signal, headers });
        const blob = await response.blob();

        if (signal.aborted) return;

        let content;

        if (isImage) {
            content = document.createElement("img");
            previewURL = URL.createObjectURL(blob);
            content.className = "mx-auto max-w-full";
            content.src = previewURL;
            content.alt = item.name;
            await content.decode();
        } else {
            content = document.createElement("pre");
            content.className = "whitespace-pre-wrap wrap-anywhere";
            content.textContent = await blob.slice(0, 65536).text();
        }

        if (signal.aborted) return;

        previewStatus.textContent = partial && !isImage ? "Showing the first 64 KiB. Download the file to read the rest." : "";
        previewBody.replaceChildren(content);
    } catch {
        if (signal.aborted) return;

        clearPreview();
        previewError.textContent = "Couldn’t load the preview.";
        retryPreview.hidden = false;
    }
}

retryPreview.addEventListener("click", () => {
    previewContent.focus();
    loadPreview(previewItem);
});

function showFormError(message = "", invalid = false) {
    formError.textContent = message;
    formError.hidden = !message;

    if (invalid) {
        entryName.setAttribute("aria-invalid", "true");
        entryName.focus();
    } else {
        entryName.removeAttribute("aria-invalid");
    }
}

function showEdit(item, trigger) {
    editItem = item;
    editDestination = destination(currentLocation());
    draftKey = item ? "rename:" + item.id : "create:" + JSON.stringify(editDestination);
    document.querySelector("#edit-title").textContent = item ? "Rename" : "New folder";
    editSubmit.textContent = item ? "Save" : "Create";
    editSubmit.disabled = saving.has(draftKey);
    entryName.readOnly = editSubmit.disabled;
    entryName.value = drafts.get(draftKey) ?? item?.name ?? "";
    showFormError();
    openDialog(editDialog, trigger);

    if (item && !drafts.has(draftKey)) entryName.select();
}

function showDelete(item, trigger) {
    deleteItem = item;
    deleteError.hidden = true;
    const file = item.kind === "file";
    document.querySelector("#delete-title").textContent = file ? "Delete file?" : "Delete folder?";
    document.querySelector("#delete-description").textContent = file
        ? `This deletes all versions of “${item.name}”.`
        : `This deletes “${item.name}” and everything inside it.`;
    openDialog(deleteDialog, trigger);
}

async function uploadFiles(files, item) {
    if (!files.length || uploading) return;

    const target = destination(item);

    if (!target) {
        showStatus("You can’t upload files here.");

        return;
    }

    const data = new FormData();
    data.set("drive", target.drive);
    data.set("parent", target.parent ?? "");

    for (const file of files) data.append("files", file);

    uploading = true;
    upload.disabled = true;
    showStatus("Uploading…", false);

    try {
        await changeEntries("./api/upload", "POST", data);
        render();
        showNotice(`Uploaded ${files.length} ${files.length === 1 ? "file" : "files"} to “${item.name}”.`);
    } catch (error) {
        showStatus(actionError(error, `Couldn’t upload to “${item.name}”.`), true, () => uploadFiles(files, destinationItem(target)));
    } finally {
        uploading = false;
        upload.disabled = !currentLocation()?.canEdit;
    }
}

function isFileDrag(event) {
    return event.dataTransfer?.types.includes("Files");
}

function clearDropTarget() {
    activeDropRow?.removeAttribute("data-drop-active");
    activeDropRow = undefined;
    stage.removeAttribute("data-drop-target");
    dropOverlay.hidden = true;
    dropOverlay.removeAttribute("data-folder");

    if (dropOverlay.parentElement !== dropSurface) dropSurface.append(dropOverlay);
}

function dropTarget(event) {
    const row = event.target.closest("li[data-drop-folder], li[data-drop-drive]");

    if (!row) return { row, item: currentLocation() };

    const item = row.hasAttribute("data-drop-drive")
        ? drives.get(row.dataset.dropDrive)
        : entries.get(row.dataset.dropFolder);

    return { row, item };
}

function showDropTarget(event) {
    if (!isFileDrag(event)) return;
    event.preventDefault();

    const { row: folderRow, item } = dropTarget(event);
    const allowed = !uploading && item?.canEdit;
    event.dataTransfer.dropEffect = allowed ? "copy" : "none";

    if (!allowed) {
        clearDropTarget();

        return;
    }

    if (activeDropRow !== folderRow) {
        activeDropRow?.removeAttribute("data-drop-active");
        activeDropRow = folderRow;
        activeDropRow?.setAttribute("data-drop-active", "");
        const target = folderRow ?? dropSurface;

        if (dropOverlay.parentElement !== target) target.append(dropOverlay);
    }

    stage.dataset.dropTarget = folderRow ? "folder" : "current";
    dropOverlay.toggleAttribute("data-folder", Boolean(folderRow));
    dropOverlay.hidden = false;
    const label = "Upload to " + item.name;

    if (dropLabel.textContent !== label) dropLabel.textContent = label;
}

upload.addEventListener("click", () => picker.click());

picker.addEventListener("change", async () => {
    const files = Array.from(picker.files);
    picker.value = "";

    if (!files.length) return;

    await uploadFiles(files, currentLocation());

    if (document.activeElement === document.body) upload.focus();
});

stage.addEventListener("dragenter", showDropTarget);

stage.addEventListener("dragover", showDropTarget);

stage.addEventListener("dragleave", (event) => {
    if (event.relatedTarget instanceof Node && stage.contains(event.relatedTarget)) return;
    clearDropTarget();
});

stage.addEventListener("drop", (event) => {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    clearDropTarget();

    const transfer = event.dataTransfer;

    if (Array.from(transfer.items).some((item) => item.webkitGetAsEntry?.()?.isDirectory)) {
        showStatus("Nothing uploaded. Drop files without folders.");

        return;
    }

    uploadFiles(Array.from(transfer.files), dropTarget(event).item);
});

window.addEventListener("dragover", (event) => {
    if (event.defaultPrevented || !isFileDrag(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "none";
    clearDropTarget();
});

window.addEventListener("drop", (event) => {
    if (isFileDrag(event)) event.preventDefault();
    clearDropTarget();
});

window.addEventListener("dragend", clearDropTarget);

newFolder.addEventListener("click", () => showEdit(null, newFolder));

newDrive.addEventListener("click", () => access.newDrive(newDrive));

manageMembers.addEventListener("click", () => access.showMembers(trail[0], manageMembers));

accountTrigger.addEventListener("click", (event) => {
    event.preventDefault();
    accountMenu.toggle(accountTrigger);
});

view.addEventListener("change", () => navigate([]));

document.querySelector(".wordmark").addEventListener("click", (event) => {
    if (!skeleton.hidden) return;

    event.preventDefault();
    const back = view.value === "personal";
    view.value = "personal";
    navigate([], back);
});

goToTrigger.addEventListener("click", () => {
    fileMenu.close();
    refreshPathSuggestions();
    goToTrigger.setAttribute("aria-expanded", "true");
    locationBar.inert = true;
    pathEditor.inert = false;
    pathEditor.hidden = false;
    rows.setAttribute("aria-labelledby", "path-base");
    stage.scrollTop = 0;
    pathInput.focus({ preventScroll: true });
});

pathBackdrop.addEventListener("mousedown", (event) => event.preventDefault());

pathBackdrop.addEventListener("click", () => closePathEditor(true));

pathEditor.querySelector("[data-close]").addEventListener("click", () => closePathEditor(true));

pathEditor.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.isComposing) return;

    event.preventDefault();
    closePathEditor(true);
});

pathEditor.addEventListener("mousedown", (event) => {
    if (event.target !== pathInput) event.preventDefault();
});

pathEditor.addEventListener("focusout", (event) => {
    if (!pathEditor.contains(event.relatedTarget)) closePathEditor();
});

goTo.addEventListener("submit", (event) => {
    event.preventDefault();
    const active = pathSuggestions[activePathIndex];

    if (active) {
        openPathItem(active);

        return;
    }

    let route;

    try {
        const path = pathInput.value;

        if (path && !path.trim()) throw new Error("Enter a file or folder path.");

        route = resolvePath(path);
    } catch (error) {
        pathInput.focus();
        showPathFeedback(error.message, true);

        return;
    }

    openPath(route);
});

pathInput.addEventListener("input", () => refreshPathSuggestions());

pathInput.addEventListener("keydown", (event) => {
    if (event.isComposing || !pathSuggestions.length) return;

    const active = pathSuggestions[activePathIndex];

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const last = pathSuggestions.length - 1;
        const next = event.key === "ArrowDown"
            ? (activePathIndex + 1) % pathSuggestions.length
            : activePathIndex <= 0 ? last : activePathIndex - 1;
        highlightPathSuggestion(next);
    } else if (event.key === "Tab" && !event.shiftKey) {
        const fragment = pathInput.value.slice(pathPrefix.length);
        const single = pathSuggestions.length === 1 ? pathSuggestions[0] : undefined;
        const canComplete = single && fragment && (single.kind !== "file" || single.name !== fragment);
        const completion = active ?? (canComplete ? single : undefined);

        if (!completion) return;

        event.preventDefault();
        completePathSuggestion(completion);
    }
});

pathOptions.addEventListener("click", (event) => {
    const option = event.target.closest("[data-path-index]");

    if (option) openPathItem(pathSuggestions[Number(option.dataset.pathIndex)]);
});

reducedMotion.addEventListener("change", (event) => {
    if (!event.matches) return;

    driveTrailAnimation?.complete();

    for (const dialog of document.querySelectorAll("dialog")) {
        for (const animation of dialog.getAnimations()) animation.finish();
    }
});

actions.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]:not([hidden])")?.dataset.action;

    if (!action) return;

    const item = actionItem;
    const trigger = fileMenu.close();

    if (action === "details") access.showDetails(item, trigger);

    if (action === "share") access.showAccess(item, trigger, true);

    if (action === "access") access.showAccess(item, trigger);

    if (action === "download") {
        download(item);
        trigger.focus();
    }

    if (action === "history") versions.showHistory(item, trigger);

    if (action === "rename") showEdit(item, trigger);

    if (action === "delete") showDelete(item, trigger);
});

stage.addEventListener("scroll", fileMenu.close, { passive: true });

entryName.addEventListener("input", () => {
    drafts.set(draftKey, entryName.value);
    showFormError();
});

editForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (editSubmit.disabled) return;

    const name = entryName.value.trim();

    if (name === "." || name === "..") {
        showFormError("A name can’t be just one or two periods.", true);

        return;
    }

    if (!name || /[/\\]/.test(name)) {
        showFormError(name ? "Enter a name without slashes." : "Enter a name.", true);

        return;
    }

    const key = draftKey;
    const target = editDestination;
    const rename = editItem;
    const item = rename ? entries.get(rename.id) : destinationItem(target);

    if (!item?.canEdit) {
        showFormError("This item is no longer available to edit.");

        return;
    }

    saving.add(key);
    editSubmit.disabled = true;
    entryName.readOnly = true;

    try {
        if (rename) {
            await changeEntries("./api/entries", "PATCH", { id: rename.id, name });
        } else {
            await changeEntries("./api/folders", "POST", { ...target, name });
        }

        drafts.delete(key);
        render();

        if (editDialog.open && key === draftKey) editDialog.close();

        showNotice(rename ? "Renamed to “" + name + "”." : "Folder created.");
    } catch (error) {
        const message = actionError(error, rename ? `Couldn’t rename “${rename.name}”.` : "Couldn’t create the folder.");

        if (editDialog.open && key === draftKey) {
            showFormError(message, error.status === 400 || error.status === 409);
        } else {
            showStatus(message);
        }
    } finally {
        saving.delete(key);

        if (key === draftKey) {
            entryName.readOnly = false;
            editSubmit.disabled = false;
        }
    }
});

deleteButton.addEventListener("click", async () => {
    if (deleteButton.hasAttribute("aria-disabled")) return;

    const item = deleteItem;
    deleteButton.setAttribute("aria-disabled", "true");
    showStatus();

    try {
        await changeEntries("./api/entries", "DELETE", { id: item.id });
        render();

        if (item === deleteItem) deleteDialog.close();

        showNotice(item.kind === "file" ? "File deleted." : "Folder deleted.");
    } catch (error) {
        const message = actionError(error, `Couldn’t delete “${item.name}”.`);

        if (deleteDialog.open && item === deleteItem) {
            deleteError.hidden = false;
            deleteError.textContent = message;
        } else {
            showStatus(message);
        }
    } finally {
        deleteButton.removeAttribute("aria-disabled");
    }
});

document.querySelector("#download-preview").addEventListener("click", (event) => download(previewItem, event.currentTarget));

previewHistory.addEventListener("click", () => {
    const trigger = dialogTrigger(preview);
    preview.close();
    versions.showHistory(entries.get(previewItem.id) ?? previewItem, trigger);
});

preview.addEventListener("close", async () => {
    if (preview.open) return;

    previewRequest?.abort();
    await Promise.allSettled(preview.getAnimations().map((animation) => animation.finished));

    if (!preview.open) clearPreview();
});

function onBackdrop(dialog, event) {
    if (event.target !== dialog || !dialog.open) return false;

    const bounds = dialog.getBoundingClientRect();

    return event.clientX < bounds.left || event.clientX >= bounds.right
        || event.clientY < bounds.top || event.clientY >= bounds.bottom;
}

for (const dialog of document.querySelectorAll("dialog")) {
    let pressedOutside = false;
    dialog.classList.add(
        "fixed", "starting:opacity-0", "inert:opacity-0", "inert:scale-98",
        "motion-safe:transition", "motion-safe:transition-discrete", "motion-safe:duration-150", "motion-safe:ease-out",
        "starting:backdrop:opacity-0", "inert:backdrop:opacity-0", "inert:backdrop:pointer-events-none",
        "motion-safe:backdrop:transition", "motion-safe:backdrop:transition-discrete",
        "motion-safe:backdrop:duration-150", "motion-safe:backdrop:ease-out",
    );

    dialog.addEventListener("beforetoggle", (event) => {
        dialog.inert = event.newState === "closed";
    });

    if (!("closedBy" in dialog)) {
        dialog.addEventListener("pointerdown", (event) => {
            pressedOutside = onBackdrop(dialog, event);
        });
    }

    dialog.addEventListener("click", (event) => {
        if (event.target.closest("dialog") !== dialog) return;

        if (event.target.closest("[data-close]") || (pressedOutside && onBackdrop(dialog, event))) dialog.close();

        pressedOutside = false;
    });

    dialog.addEventListener("close", () => {
        if (dialog.open || !dialogReturns.has(dialog)) return;

        const { parent, previous } = dialogReturns.get(dialog);
        const target = dialogTrigger(dialog);
        dialogReturns.delete(dialog);

        const active = document.activeElement;

        if (active !== document.body && active !== previous && !dialog.contains(active)) return;

        if (parent?.open || !document.querySelector("dialog:modal")) target.focus();
    });
}

async function start(attempt = 1) {
    try {
        applyEntries(await driveRequest("./api/entries", { signal: AbortSignal.timeout(5000) }));
    } catch (error) {
        if (error.status === 401) return;

        if (attempt < 3) {
            setTimeout(() => start(attempt + 1), 1500);
        } else {
            showStatus("Couldn’t load your files.", true, () => {
                showStatus("Loading files…", false);
                start();
            });
        }

        return;
    }

    showStatus();
    skeleton.hidden = true;
    rows.hidden = false;

    view.disabled = false;
    locationPicker.sync();
    goToTrigger.disabled = false;

    render();
    stage.removeAttribute("aria-busy");
}

document.addEventListener("pointerdown", (event) => {
    if (event.target !== pathBackdrop && !pathEditor.contains(event.target)) closePathEditor();
});

renderIcons();
start();
