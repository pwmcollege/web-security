document.addEventListener("pointerdown", () => {
    document.documentElement.setAttribute("data-pointer", "");
}, true);

document.addEventListener("keydown", (event) => {
    if (event.isComposing || ["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;

    const editing = event.target.matches("input[type=text], input[type=password], textarea");

    const navigatingOptions = ["ArrowDown", "ArrowUp"].includes(event.key)
        && event.target.matches('[role="combobox"][aria-expanded="true"]');

    if (editing && !navigatingOptions && !["Tab", "Escape", "Enter"].includes(event.key)) return;

    document.documentElement.removeAttribute("data-pointer");
}, true);
