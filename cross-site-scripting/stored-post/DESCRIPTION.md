Reflecting input from a parameter only affects one response. *Stored cross-site scripting* (persistent XSS) saves user input in a database or file and renders it for every visitor who opens the page later, with no crafted link required.

Once the server writes that stored string straight into HTML without encoding it, the browser parses it as part of the document itself. Any script that runs then executes as whoever opened the page, not as the user who originally saved it.

When a privileged account opens that document, injected code sees everything rendered there and can act under that viewer's session.
