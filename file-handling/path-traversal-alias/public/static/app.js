import "./focus.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const uploadTrigger = document.querySelector("#upload-trigger");
const uploadDialog = document.querySelector("#upload-dialog");
const uploadInput = document.querySelector("#upload-input");
const uploadError = document.querySelector("#upload-error");
const chooseFile = document.querySelector("#choose-file");
const uploadSubmit = document.querySelector("#upload-submit");

let selectedFile = null;
let uploading = false;

function formatBytes(bytes) {
    if (bytes < 1000) {
        return `${bytes} B`;
    }

    if (bytes < 1_000_000) {
        return `${(bytes / 1000).toFixed(bytes < 10_000 ? 1 : 0)} KB`;
    }

    return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

function setError(element, message) {
    element.textContent = message;
    element.hidden = !message;
}

function renderSelectedFile(file) {
    selectedFile = file;
    setError(uploadError, "");

    const dropEmpty = document.querySelector("#drop-empty");
    const dropSelected = document.querySelector("#drop-selected");
    const filename = document.querySelector("#selected-filename");
    const filesize = document.querySelector("#selected-filesize");

    if (!file) {
        uploadInput.value = "";
        dropEmpty.hidden = false;
        dropSelected.hidden = true;
        filename.textContent = "";
        filename.removeAttribute("title");
        filesize.textContent = "";
        return;
    }

    dropEmpty.hidden = true;
    dropSelected.hidden = false;
    filename.textContent = file.name;
    filename.title = file.name;
    filesize.textContent = formatBytes(file.size);
}

function openUploadDialog() {
    if (!uploadDialog || uploadDialog.open) {
        return;
    }

    setError(uploadError, "");
    uploadDialog.showModal();

    if (!reducedMotion.matches && window.Motion) {
        window.Motion.animate(
            uploadDialog,
            { opacity: [0, 1], transform: ["translateY(0.5rem) scale(0.98)", "translateY(0) scale(1)"] },
            { duration: 0.16, easing: "ease-out" },
        );
    }

    (selectedFile ? uploadSubmit : chooseFile).focus();
}

function closeUploadDialog() {
    if (uploadDialog?.open) {
        uploadDialog.close();
    }
}

if (uploadTrigger && uploadDialog) {
    uploadTrigger.addEventListener("click", openUploadDialog);
    document.querySelector("#upload-close").addEventListener("click", closeUploadDialog);
    document.querySelector("#upload-cancel").addEventListener("click", closeUploadDialog);

    uploadDialog.addEventListener("click", (event) => {
        if (event.target === uploadDialog) {
            closeUploadDialog();
        }
    });

    uploadDialog.addEventListener("close", () => uploadTrigger.focus());
}

chooseFile.addEventListener("click", () => uploadInput.click());
document.querySelector("#change-file").addEventListener("click", () => uploadInput.click());

document.querySelector("#clear-file").addEventListener("click", () => {
    renderSelectedFile(null);
    chooseFile.focus();
});

uploadInput.addEventListener("change", () => {
    const file = uploadInput.files?.[0];

    if (file) {
        renderSelectedFile(file);
    }
});

const dropZone = document.querySelector("#drop-zone");

dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.setAttribute("data-dragging", "");
});

dropZone.addEventListener("dragleave", (event) => {
    if (!dropZone.contains(event.relatedTarget)) {
        dropZone.removeAttribute("data-dragging");
    }
});

dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.removeAttribute("data-dragging");

    const file = event.dataTransfer?.files[0];

    if (file) {
        renderSelectedFile(file);
    }
});

document.querySelector("#upload-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    if (uploading) {
        return;
    }

    if (!selectedFile) {
        setError(uploadError, "Choose a file before uploading");
        chooseFile.focus();
        return;
    }

    const submitLabel = document.querySelector("#upload-submit-label");
    const body = new FormData();
    body.append("file", selectedFile);

    uploading = true;
    uploadSubmit.disabled = true;
    submitLabel.textContent = "Uploading…";
    setError(uploadError, "");

    try {
        const response = await fetch("./api/upload", { method: "POST", body });
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            setError(uploadError, data.error || "Upload failed, try again");
            return;
        }

        location.assign(`./?page=${encodeURIComponent(data.page.name)}`);
    } catch {
        setError(uploadError, "Upload failed, check the connection and try again");
    } finally {
        uploading = false;
        uploadSubmit.disabled = false;
        submitLabel.textContent = "Upload";
    }
});

const deleteButton = document.querySelector("[data-delete-page]");

if (deleteButton) {
    deleteButton.addEventListener("click", async () => {
        const name = deleteButton.dataset.deletePage;
        const workspaceError = document.querySelector("#workspace-error");

        deleteButton.disabled = true;
        setError(workspaceError, "");

        try {
            const response = await fetch(`./api/pages/${encodeURIComponent(name)}`, {
                method: "DELETE",
                headers: { Accept: "application/json" },
            });
            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setError(workspaceError, data.error || `Unable to remove ${name}`);
                deleteButton.disabled = false;
                return;
            }

            location.assign("./");
        } catch {
            setError(workspaceError, `Unable to remove ${name}, check the connection and try again`);
            deleteButton.disabled = false;
        }
    });
}

window.lucide?.createIcons();
