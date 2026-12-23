export function setupHistory({
    change, sync, render, snapshot, openDialog, showNotice, showStatus, actionError, formatSize, showPreview, download,
}) {
    const historyDialog = document.querySelector("#history-dialog");
    const title = document.querySelector("#history-title");
    const historyStatus = document.querySelector("#history-status p");
    const historyError = document.querySelector("#history-error");
    const retryVersions = document.querySelector("#retry-versions");
    const versions = document.querySelector("#versions");
    const versionTemplate = document.querySelector("#version-row");
    const upload = document.querySelector("#upload-version");
    const picker = document.querySelector("#version-picker");
    const uploadFeedback = document.querySelector("#version-upload-feedback");
    const timestamp = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "medium" });
    const uploads = new Map();
    let historyItem;
    let versionRequest;

    function versionsUrl(id) {
        return `./api/entries/${encodeURIComponent(id)}/versions`;
    }

    function versionRow({ version, author, modified, size }, index) {
        const row = versionTemplate.content.firstElementChild.cloneNode(true);
        const file = { ...historyItem, version, size, path: null, historical: true };
        const [preview, save] = row.querySelectorAll("button");
        row.querySelector("[data-version]").textContent = `Version ${version}` + (index ? "" : " (current)");
        row.querySelector("[data-size]").textContent = formatSize(size);
        row.querySelector("[data-author]").textContent = `${author} · ${timestamp.format(modified)}`;

        for (const button of [preview, save]) {
            button.setAttribute("aria-label", `${button.textContent} version ${version}`);
        }

        preview.setAttribute("aria-haspopup", "dialog");
        preview.addEventListener("click", () => showPreview(file, preview));

        save.addEventListener("click", () => download(file, save));

        return row;
    }

    function updateUpload() {
        const draft = uploads.get(historyItem.id);
        upload.hidden = !historyItem.canEdit;
        upload.disabled = Boolean(draft && !draft.error);
        uploadFeedback.hidden = upload.hidden || !draft?.error;
        uploadFeedback.querySelector("p").textContent = draft?.error || "";
        versions.inert = upload.disabled;
    }

    async function loadVersions(message = "") {
        versionRequest?.abort();
        versionRequest = new AbortController();
        const { signal } = versionRequest;
        historyStatus.textContent = message || "Loading versions…";
        historyError.textContent = "";
        retryVersions.hidden = true;
        versions.replaceChildren();

        try {
            const result = await sync(versionsUrl(historyItem.id), { signal });

            if (signal.aborted) return;

            historyItem = result.entries.find((entry) => entry.id === historyItem.id);
            document.querySelector("#history-name").textContent = historyItem.name;
            updateUpload();
            render();
            versions.replaceChildren(...result.versions.map(versionRow));

            if (upload.disabled) historyStatus.textContent = "Uploading…";
            else if (!result.versions.length) historyStatus.textContent = "No versions yet.";
            else if (!message) historyStatus.textContent = "";
        } catch (error) {
            if (signal.aborted) return;

            if (!message) historyStatus.textContent = "";

            historyError.textContent = actionError(error, "Couldn’t load version history.");
            retryVersions.hidden = false;
        }
    }

    function showHistory(item, trigger) {
        if (historyDialog.open) return;

        historyItem = item;
        document.querySelector("#history-name").textContent = item.name;
        updateUpload();
        loadVersions();
        openDialog(historyDialog, trigger);
    }

    historyDialog.addEventListener("close", () => {
        if (!historyDialog.open) versionRequest?.abort();
    });

    retryVersions.addEventListener("click", () => {
        title.focus();
        loadVersions();
    });

    async function uploadVersion(file) {
        if (!file || upload.disabled || upload.hidden) return;

        const { id, name } = historyItem;
        const data = new FormData();
        data.set("file", file);
        uploads.set(id, { file });
        historyStatus.textContent = "Uploading…";
        updateUpload();

        try {
            await change(versionsUrl(id), "POST", data);
            uploads.delete(id);
            render();

            if (historyDialog.open && historyItem.id === id) {
                historyItem = snapshot().entries.find((entry) => entry.id === id) ?? historyItem;
                loadVersions("New version uploaded.");
            } else {
                showNotice(`Uploaded a new version of “${name}”.`);
            }
        } catch (error) {
            uploads.set(id, { file, error: actionError(error, `Couldn’t upload “${file.name}”.`) });

            if (historyDialog.open && historyItem.id === id) historyStatus.textContent = "";
            else showStatus(`Couldn’t upload a new version of “${name}”. Open Version history to retry.`);
        } finally {
            if (historyDialog.open && historyItem.id === id) {
                updateUpload();

                if (!uploadFeedback.hidden && [document.body, upload, title].includes(document.activeElement)) {
                    uploadFeedback.querySelector("button").focus();
                    uploadFeedback.scrollIntoView({ block: "nearest" });
                } else if (document.activeElement === document.body) {
                    upload.focus();
                }
            }
        }
    }

    upload.addEventListener("click", () => picker.click());

    picker.addEventListener("change", () => {
        const [file] = picker.files;
        picker.value = "";
        uploadVersion(file);
    });

    uploadFeedback.querySelector("button").addEventListener("click", () => uploadVersion(uploads.get(historyItem.id).file));

    return { showHistory };
}
