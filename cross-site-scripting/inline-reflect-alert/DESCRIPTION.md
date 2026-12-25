Web applications build HTML pages dynamically, and sooner or later something you typed gets placed into one of them. When it's properly escaped, input like `<b>pwn</b>` displays safely as literal text.

When it isn't escaped, the browser treats your input as real HTML, and if you include JavaScript, the browser runs that too. That's *Cross-Site Scripting* (XSS).

In *reflected XSS*, your input comes right back inside the HTTP response for the request you sent, usually through a link or query parameter. Here, your message is placed directly into the page body without escaping.

Triggering a JavaScript `alert()` dialog is the standard proof of concept for verifying your code ran in the browser, and it's what earns the flag here.
