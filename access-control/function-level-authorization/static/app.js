async function request(url) {
    const response = await fetch(url);
    const result = await response.json();

    if (!response.ok) throw new Error(result.error);
    return result;
}

function showError(error) {
    document.querySelector("#notice").textContent = error.message;
}

async function showVersions(section, file) {
    const url = `./api/entries/${file.id}/versions`;
    const versions = file.version === 1 ? [file] : (await request(url)).versions;

    for (const { version, author } of versions) {
        const row = document.querySelector("#version-row").content.firstElementChild.cloneNode(true);
        const link = row.querySelector("a");
        link.href = `${url}/${version}/download`;
        link.download = file.name;
        link.textContent = author ? `Download version ${version} by ${author}` : "Download";
        section.querySelector("ul").append(row);
    }
}

async function showFiles() {
    const catalog = await request("./api/entries");
    const shared = catalog.drives.filter(drive => !drive.personal);

    for (const item of [...shared, ...catalog.entries]) {
        const section = document.querySelector("#entry").content.firstElementChild.cloneNode(true);
        section.dataset.entry = item.id;
        section.querySelector("h2").textContent = item.name;
        section.querySelector("p").textContent = item.role[0].toUpperCase() + item.role.slice(1);
        document.querySelector("#entries").append(section);

        if (item.kind === "file") await showVersions(section, item);
    }
}

showFiles().catch(showError);
