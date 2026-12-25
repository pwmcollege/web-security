Reflected XSS always has one practical hurdle, since you have to convince someone to open a URL you crafted. *Stored XSS* avoids that step by getting the server to save your payload (in a comment, profile bio, or post) and serve it back to anyone who loads that content later.

Here, published posts are saved on the server and rendered into the feed without escaping. Every visitor who opens the feed loads and runs your markup in their own browser, with no crafted link required.

That includes an admin account that logs in to review submitted posts. Any script running in the admin's browser operates as the admin and can access whatever the admin is allowed to see.
