async function request(url, options) {
    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok) throw new Error(result.error);
    return result;
}

function showError(error) {
    document.querySelector("#notice").textContent = error.message;
}

async function showAccess(section, item, { users, me }) {
    const drive = item.kind === undefined;
    const url = drive ? `./api/drives/${item.id}/members` : `./api/entries/${item.id}/access`;
    const result = await request(url);
    const grants = result.members ?? result.grants;
    const names = new Map(users.map(user => [user.id, user.name]));

    for (const grant of grants) {
        const row = document.createElement("li");
        const rights = [grant.role];
        if (grant.canShare) rights.push("can share");
        if (grant.canReadConfidential) rights.push("can read confidential files");
        row.textContent = names.get(grant.user) + " - " + rights.join(", ");
        section.querySelector("ul").append(row);
    }

    const editor = document.querySelector("#access").content.firstElementChild.cloneNode(true);
    const form = editor.querySelector("form");
    editor.querySelector("button").popoverTargetElement = form;
    form.querySelector("button[type=button]").popoverTargetElement = form;

    const { user, role, canShare, canReadConfidential } = form.elements;
    user.add(new Option("Choose a person", ""));

    for (const [id, name] of names) {
        if (drive ? id !== me.id : result.recipients.includes(id)) user.add(new Option(name, id));
    }

    if (user.length === 1) return;
    for (const value of result.roles) role.add(new Option(value, value));
    canReadConfidential.parentElement.hidden = !drive;

    user.addEventListener("change", () => {
        const grant = grants.find(entry => entry.user === user.value);
        role.value = grant?.role ?? result.roles[0];
        canShare.checked = Boolean(grant?.canShare);
        canReadConfidential.checked = Boolean(grant?.canReadConfidential);
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();
        const data = { user: user.value, role: role.value, canShare: canShare.checked };
        if (drive) data.canReadConfidential = canReadConfidential.checked;

        try {
            await request(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            location.reload();
        } catch (error) {
            form.querySelector("[role=alert]").textContent = error.message;
        }
    });

    section.append(editor);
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

        if (item.kind === "file") {
            const row = document.querySelector("#version-row").content.firstElementChild.cloneNode(true);
            const link = row.querySelector("a");
            link.href = `./api/entries/${item.id}/versions/${item.version}/download`;
            link.download = item.name;
            section.querySelector("ul").append(row);
        }

        const editable = item.kind ? item.canShare : item.canManage;
        if (editable) await showAccess(section, item, catalog);
    }
}

showFiles().catch(showError);
