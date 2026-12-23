export function setupAccess({ request, change, render, snapshot, openDialog, showNotice, showStatus, actionError, formatSize, setupPicker }) {
    const details = document.querySelector("#details-dialog");
    const fields = document.querySelector("#details-fields");
    const dialog = document.querySelector("#access-dialog");
    const title = document.querySelector("#access-title");
    const name = document.querySelector("#access-name");
    const controls = document.querySelector("#access-controls");
    const status = document.querySelector("#access-status p");
    const error = document.querySelector("#access-error");
    const retry = document.querySelector("#access-retry");
    const list = document.querySelector("#access-list");
    const row = document.querySelector("#access-row");
    const settings = document.querySelector("#access-settings");
    const form = document.querySelector("#permission-form");
    const person = document.querySelector("#permission-person");
    const role = document.querySelector("#permission-role");
    const personPicker = setupPicker(person);
    const rolePicker = setupPicker(role);
    const share = document.querySelector("#permission-share");
    const read = document.querySelector("#permission-read");
    const formError = document.querySelector("#permission-error");
    const remove = document.querySelector("#permission-remove");
    const discard = document.querySelector("#permission-discard");
    const save = document.querySelector("#permission-save");
    const rename = document.querySelector("#rename-drive");
    const driveDialog = document.querySelector("#drive-name-dialog");
    const driveName = document.querySelector("#drive-name");
    const driveError = document.querySelector("#drive-name-error");
    const driveSubmit = document.querySelector("#drive-name-submit");
    const drafts = new Map();
    const saving = new Set();
    let editor;
    let driveKey;

    function capitalize(value) {
        return value[0].toUpperCase() + value.slice(1);
    }

    function showDetails(item, trigger) {
        document.querySelector("#details-name").textContent = item.name;
        fields.replaceChildren();

        function field(label, value) {
            const term = document.createElement("dt");
            term.className = "text-muted @max-md:not-first:mt-2.5";
            term.textContent = label;
            const description = document.createElement("dd");
            description.className = "col-span-2 @max-md:col-span-1";
            description.textContent = typeof value === "boolean" ? (value ? "Yes" : "No") : value;
            fields.append(term, description);
        }

        field("Owner", item.owner);
        field("Your role", capitalize(item.role));
        field("Your access", item.sources.join(" · "));
        field("Can share", item.canShare);
        field("Restricted access", item.restricted);

        if (!item.ownerId && item.kind === "file") {
            field("Confidential", item.confidential);
            field("Can read confidential files", item.canReadConfidential);
        }

        field(item.ownerId ? "Shared" : "Additional sharing", item.shared);
        field("Type", item.mime || capitalize(item.kind));

        if (item.path) field("Path", item.path);

        if (item.kind === "file") {
            field("Size", formatSize(item.size));
            field("Version", item.version);
        }

        field("Modified", new Date(item.modified).toLocaleString());
        openDialog(details, trigger);
    }

    function updatePermissionDraft(user, values) {
        const existing = editor.permissions.get(user);
        const changes = {};

        if (values.role !== undefined && values.role !== (existing?.role ?? editor.result.roles[0])) {
            changes.role = values.role;
        }

        for (const key of ["canShare", "canReadConfidential"]) {
            if (values[key] !== undefined && values[key] !== Boolean(existing?.[key])) changes[key] = values[key];
        }

        if (Object.keys(changes).length) editor.draft.changes.set(user, changes);
        else editor.draft.changes.delete(user);
    }

    function removalOnly(user) {
        return !editor.members && editor.permissions.has(user) && !editor.result.recipients.includes(user);
    }

    function selectPerson(user) {
        const { draft, permissions, members } = editor;
        person.value = user;

        if (person.selectedIndex === -1) person.value = "";

        draft.user = person.value;
        const existing = permissions.get(draft.user);
        const changes = draft.changes.get(draft.user);
        role.value = changes?.role ?? existing?.role ?? editor.result.roles[0];
        share.checked = changes?.canShare ?? Boolean(existing?.canShare);
        read.checked = changes?.canReadConfidential ?? Boolean(existing?.canReadConfidential);
        const removeOnly = removalOnly(draft.user);
        role.disabled = removeOnly;
        personPicker.sync();
        rolePicker.sync();
        share.disabled = removeOnly;
        document.querySelector("#permission-hint").hidden = !removeOnly;
        remove.hidden = !existing;

        if (existing) {
            remove.textContent = members ? "Remove member" : "Remove direct access";
            remove.setAttribute("aria-label", `${remove.textContent}: ${person.selectedOptions[0].label}`);
        }

        save.hidden = removeOnly;
        save.textContent = existing ? "Save changes" : members ? "Add member" : "Share";
        discard.hidden = !draft.user && !changes;
        formError.textContent = "";
    }

    function populatePeople(view, result) {
        const { users, me } = snapshot();
        const { members, target, draft } = view;
        const grants = members ? result.members : result.grants;
        const canEdit = members ? target.canManage : target.canShare;
        const labels = new Map(users.map((user) => [user.id, user.name]));
        view.permissions = new Map(grants.map((grant) => [grant.user, grant]));
        const { roles } = result;

        for (const [user, changes] of draft.changes) updatePermissionDraft(user, changes);

        function eligible(id) {
            const grant = view.permissions.get(id);

            if (members) return canEdit && id !== me.id;

            return grant ? grant.editable : result.recipients.includes(id);
        }

        role.replaceChildren(...roles.map((value) => new Option(capitalize(value), value)));
        person.replaceChildren(new Option("Choose a person", ""));

        for (const [id, label] of labels) {
            if (!eligible(id)) continue;

            const option = document.createElement("option");
            option.value = id;
            option.textContent = label;
            person.append(option);
        }

        form.hidden = person.length === 1;
        const hint = document.querySelector("#recipient-hint");
        hint.textContent = "";

        if (result.confidential && canEdit) {
            hint.textContent = result.recipients.length
                ? "You can share this file only with members who can read confidential files."
                : "No other members can read confidential files. A manager can grant access in Manage members.";
        }

        read.parentElement.hidden = !members;
        selectPerson(draft.user);
        document.querySelector("#access-list-title").textContent = members ? "Members" : "Direct access";
        const empty = document.querySelector("#access-empty");
        empty.textContent = members ? "This drive has no members." : "No one has direct access.";
        empty.hidden = Boolean(grants.length);
        list.replaceChildren();

        for (const grant of grants) {
            const entry = row.content.firstElementChild.cloneNode(true);
            const edit = entry.querySelector("button");
            const label = labels.get(grant.user);
            const privileges = [capitalize(grant.role), grant.canShare ? "Can share" : "Can’t share"];

            if (members) {
                privileges.push(grant.canReadConfidential ? "Can read confidential files" : "Can’t read confidential files");
            }

            entry.querySelector("[data-person]").textContent = label + (grant.user === me.id ? " (you)" : "");
            entry.querySelector("[data-privileges]").textContent = privileges.join(" · ");
            edit.hidden = !eligible(grant.user);

            if (removalOnly(grant.user)) edit.textContent = "Review";

            edit.setAttribute("aria-label", `${edit.textContent} access for ${label}`);

            edit.addEventListener("click", () => {
                status.textContent = "";
                selectPerson(grant.user);
                (role.disabled ? remove : rolePicker.trigger).focus();
            });

            list.append(entry);
        }
    }

    function populateSettings(view, result) {
        settings.hidden = view.members;

        if (view.members) return;

        for (const setting of settings.querySelectorAll("form")) {
            const key = setting.dataset.setting;
            const input = setting.querySelector("input");
            input.disabled = !(key === "restricted" ? view.target.canRestrict : view.target.canConfidential);
            setting.hidden = input.disabled && !result[key];

            if (view.draft[key] === result[key]) delete view.draft[key];

            input.checked = input.disabled ? result[key] : view.draft[key] ?? result[key];
            setting.querySelector("button").hidden = input.disabled || input.checked === result[key];
            setting.querySelector("p").textContent = "";
        }
    }

    async function load(view, message = "") {
        controls.hidden = true;
        retry.hidden = true;
        error.textContent = "";

        if (saving.has(view.url)) {
            status.textContent = "Saving…";

            return;
        }

        status.textContent = message || (view.members ? "Loading members…" : "Loading access…");

        try {
            const result = await request(view.url);

            if (view !== editor || !dialog.open) return;

            view.result = result;
            populatePeople(view, result);
            populateSettings(view, result);
            controls.disabled = false;
            controls.hidden = false;

            if (view.adding && !form.hidden && document.activeElement === title) personPicker.trigger.focus();
            else if (message && document.activeElement === dialog) title.focus();

            view.adding = false;
        } catch (failure) {
            if (view !== editor || !dialog.open) return;

            error.textContent = actionError(failure, view.members ? "Couldn’t load members." : "Couldn’t load access settings.");
            retry.hidden = false;
            retry.focus();
        }

        if (!message) status.textContent = "";
    }

    function showEditor(target, trigger, members, adding) {
        const id = encodeURIComponent(target.id);
        const url = members ? `./api/drives/${id}/members` : `./api/entries/${id}/access`;
        const draft = drafts.get(url) ?? { user: "", changes: new Map() };
        drafts.set(url, draft);
        editor = { url, target, members, adding, draft };
        title.textContent = members ? "Manage members" : adding ? "Share" : "Manage access";
        name.textContent = target.name;
        rename.hidden = !members || !target.canManage;
        load(editor);
        openDialog(dialog, trigger);
    }

    async function update(method, data, message, feedback) {
        const { url, draft, members, target } = editor;

        if (saving.has(url)) return;

        const focused = document.activeElement;
        saving.add(url);
        title.focus();
        controls.disabled = true;
        feedback.textContent = "";
        status.textContent = "Saving…";

        try {
            await change(url, method, data);
        } catch (failure) {
            const reason = actionError(failure, members ? `Couldn’t update members of “${target.name}”.`
                : `Couldn’t update access to “${target.name}”.`);

            if (dialog.open && editor.url === url) {
                status.textContent = "";
                controls.disabled = false;

                if (controls.hidden) {
                    error.textContent = reason;
                    retry.hidden = false;
                    retry.focus();
                } else {
                    feedback.textContent = reason;

                    if (document.activeElement === title) {
                        focused.focus();
                        feedback.scrollIntoView({ block: "nearest" });
                    }
                }
            } else {
                showStatus(reason);
            }

            return;
        } finally {
            saving.delete(url);
        }

        if (method === "PATCH") {
            delete draft[Object.keys(data)[0]];
        } else {
            draft.changes.delete(data.user);
            draft.user = "";
        }

        render();
        const current = (members ? snapshot().drives : snapshot().entries).find(({ id }) => id === target.id);

        if (dialog.open && editor.url === url) {
            if (current) {
                editor.target = current;
                load(editor, message);

                return;
            }

            dialog.close();
        }

        showNotice(message);
    }

    retry.addEventListener("click", () => {
        title.focus();
        load(editor);
    });

    controls.addEventListener("change", () => {
        status.textContent = "";
    });

    form.addEventListener("invalid", (event) => {
        event.preventDefault();
        status.textContent = "";
        const missingPerson = !person.value;
        const { trigger } = missingPerson ? personPicker : rolePicker;
        formError.textContent = missingPerson ? "Choose a person." : "Choose a role.";
        trigger.setAttribute("aria-invalid", "true");
        trigger.setAttribute("aria-details", formError.id);
        trigger.focus();
    }, true);

    form.addEventListener("change", (event) => {
        const { draft, permissions } = editor;
        const user = person.value;

        if (event.target === person) {
            if (!permissions.has(user) && !draft.changes.has(user) && draft.changes.has("")) {
                draft.changes.set(user, draft.changes.get(""));
                draft.changes.delete("");
            }

            selectPerson(user);

            return;
        }

        updatePermissionDraft(user, { role: role.value, canShare: share.checked, canReadConfidential: read.checked });
        discard.hidden = !user && !draft.changes.has(user);

        if (!personPicker.trigger.hasAttribute("aria-invalid")) formError.textContent = "";
    });

    discard.addEventListener("click", () => {
        editor.draft.changes.delete(person.value);
        selectPerson("");
        personPicker.trigger.focus();
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (save.hidden) return;

        const data = { user: person.value, role: role.value, canShare: share.checked };

        if (editor.members) data.canReadConfidential = read.checked;

        const label = person.selectedOptions[0].label;
        const message = editor.permissions.has(data.user) ? `Updated access for ${label}.`
            : editor.members ? `Added ${label} as a member.` : `Shared with ${label}.`;
        update("POST", data, message, formError);
    });

    remove.addEventListener("click", () => {
        if (!editor.permissions.has(person.value)) return;

        const label = person.selectedOptions[0].label;
        const message = editor.members ? `Removed ${label} from this drive.` : `Removed direct access for ${label}.`;
        update("DELETE", { user: person.value }, message, formError);
    });

    settings.addEventListener("change", (event) => {
        const input = event.target;
        const key = input.form.dataset.setting;
        const changed = input.checked !== editor.result[key];

        if (changed) editor.draft[key] = input.checked;
        else delete editor.draft[key];

        input.form.querySelector("button").hidden = !changed;
        input.form.querySelector("p").textContent = "";
    });

    settings.addEventListener("submit", (event) => {
        event.preventDefault();
        const key = event.target.dataset.setting;
        const enabled = editor.draft[key];
        const message = key === "restricted"
            ? (enabled ? "Restricted access turned on." : "Restricted access turned off.")
            : (enabled ? "Marked as confidential." : "No longer marked as confidential.");
        update("PATCH", { [key]: enabled }, message, event.target.querySelector("p"));
    });

    function editDrive(trigger, drive) {
        driveKey = drive ? "./api/drives/" + encodeURIComponent(drive.id) : "./api/drives";
        document.querySelector("#drive-name-title").textContent = drive ? "Rename shared drive" : "New shared drive";
        driveSubmit.textContent = drive ? "Save" : "Create";
        driveSubmit.disabled = saving.has(driveKey);
        driveName.readOnly = driveSubmit.disabled;
        driveName.value = drafts.get(driveKey) ?? drive?.name ?? "";
        driveName.removeAttribute("aria-invalid");
        driveError.textContent = "";
        openDialog(driveDialog, trigger);

        if (drive && !drafts.has(driveKey)) driveName.select();
    }

    rename.addEventListener("click", () => {
        if (!controls.hidden) {
            status.textContent = "";
            error.textContent = "";
        }

        editDrive(rename, editor.target);
    });

    driveName.addEventListener("input", () => {
        drafts.set(driveKey, driveName.value);
        driveName.removeAttribute("aria-invalid");
        driveError.textContent = "";
    });

    driveName.form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (driveSubmit.disabled) return;

        const key = driveKey;
        const creating = key === "./api/drives";
        const value = driveName.value.trim();

        if (!value) {
            driveError.textContent = "Enter a drive name.";
            driveName.setAttribute("aria-invalid", "true");
            driveName.focus();

            return;
        }

        saving.add(key);
        driveSubmit.disabled = true;
        driveName.readOnly = true;
        driveError.textContent = "";

        try {
            await change(key, creating ? "POST" : "PATCH", { name: value });
            drafts.delete(key);
            render();

            if (key === driveKey && driveDialog.open) driveDialog.close();

            if (dialog.open && editor.url === key + "/members") {
                editor.target = snapshot().drives.find(({ id }) => id === editor.target.id);
                name.textContent = editor.target.name;
                status.textContent = "Shared drive renamed.";
            } else {
                showNotice(creating ? "Shared drive created." : "Shared drive renamed.");
            }
        } catch (failure) {
            const message = actionError(failure, creating ? "Couldn’t create the shared drive." : "Couldn’t rename the shared drive.");

            if (key === driveKey && driveDialog.open) {
                driveError.textContent = message;
                driveName.focus();
            } else if (dialog.open && editor.url === key + "/members") {
                error.textContent = message;
            } else {
                showStatus(message);
            }
        } finally {
            saving.delete(key);

            if (key === driveKey) {
                driveName.readOnly = false;
                driveSubmit.disabled = false;
            }
        }
    });

    return {
        showAccess: (item, trigger, adding = false) => showEditor(item, trigger, false, adding),
        showMembers: (drive, trigger) => showEditor(drive, trigger, true, false),
        newDrive: (trigger) => editDrive(trigger),
        showDetails,
    };
}
