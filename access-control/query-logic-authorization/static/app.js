function showResults(messages) {
    const inbox = document.querySelector('[data-folder="inbox"]');
    const sample = document.querySelector("#result");

    inbox.replaceChildren();

    for (const message of messages) {
        const article = sample.content.firstElementChild.cloneNode(true);
        article.dataset.message = message.rowid;
        article.querySelector("h3").textContent = message.subject || "No subject";
        article.querySelector("p").textContent = "From " + message.sender_addr;
        article.querySelector("[data-body]").innerText = message.body;
        inbox.append(article);
    }

    document.querySelector("#results").textContent = messages.length === 1 ? "1 message" : messages.length + " messages";
}

document.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.target;
    const owner = document.querySelector("[data-mailbox]").dataset.mailbox;
    const search = form.role === "search";
    const error = document.querySelector("#notice");

    error.textContent = "";
    const button = form.querySelector("button");
    button.disabled = true;

    try {
        const url = new URL(form.action);
        if (search) url.search = new URLSearchParams(new FormData(form));

        const response = await fetch(url, {
            method: form.method,
            headers: { "X-Mail-Owner": encodeURIComponent(owner) },
        });

        if (!response.ok) {
            error.textContent = (await response.json()).error;
        } else if (search) {
            showResults((await response.json()).messages);
        } else {
            location.assign(form.dataset.login);
        }
    } catch {
        error.textContent = "Couldn’t reach your mailbox.";
    } finally {
        button.disabled = false;
    }
});
