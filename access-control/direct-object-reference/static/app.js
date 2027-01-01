document.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.target;
    const owner = document.querySelector("[data-mailbox]").dataset.mailbox;
    const error = form.querySelector("[role=alert]") || document.querySelector("#notice");

    error.textContent = "";
    const button = event.submitter;
    button.disabled = true;

    try {
        const response = await fetch(form.action, {
            method: form.dataset.method || form.method,
            headers: { "X-Mail-Owner": encodeURIComponent(owner) },
            body: new FormData(form),
        });

        if (!response.ok) {
            error.textContent = (await response.json()).error;
        } else if (form.dataset.login) {
            location.assign(form.dataset.login);
        } else {
            location.reload();
        }
    } catch {
        error.textContent = "Couldn’t reach your mailbox.";
    } finally {
        button.disabled = false;
    }
});
