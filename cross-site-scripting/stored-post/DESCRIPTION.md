Reflecting input from a parameter only affects one response. *Stored cross-site scripting* (persistent XSS) saves user input in a database or file and renders it for every visitor who opens the page later, with no crafted link required.

In a feed where a user saves a note and the server drops the raw string straight into HTML, the browser parses it alongside the app's own markup. Any script that runs operates as whoever opened the page, not the author who saved it.

When a privileged account opens that feed, injected code sees everything in the rendered document and can act under that viewer's session.
