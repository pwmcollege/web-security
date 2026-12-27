Template engines usually escape special characters automatically, so `<b>alice</b>` prints as plain text (`&lt;b&gt;alice&lt;/b&gt;`). Turning that escaping off hands the browser raw HTML instead.

Inside a `<div>` body, the HTML parser looks for angle brackets that open new tags. Unescaped markup becomes real DOM elements alongside the page's own tags. Any script that runs gets the full privileges of that origin.

The victim browser opens a link you supply on the app's origin and waits up to one second for an `alert()` dialog, printing the flag if one appears.
