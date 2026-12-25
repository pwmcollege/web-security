Your input is back in the page body unescaped here, though the server now sends a [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) header along with the response.

A CSP acts as a second layer of defense in the browser by listing which sources of scripts, styles, and other resources the page is allowed to load and execute, even when untrusted markup ends up in the HTML.

If you inspect the response headers, you'll see that `'unsafe-inline'` isn't included in `script-src`. That shuts down inline `<script>` blocks and inline `on...=` event handlers right away, so dropping JavaScript directly into the markup won't run.

A CSP only restricts what it leaves out, though. Reading the rest of `script-src` shows which script sources the browser is still permitted to load and execute.
