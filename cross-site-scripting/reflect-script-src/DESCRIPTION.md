Even when untrusted markup reaches the HTML, a [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) header adds a second layer of defense. It lists which sources of scripts, styles, and other resources the browser may load.

If you inspect the response headers, you'll see `'unsafe-inline'` is absent from `script-src`. That shuts down inline `<script>` blocks and inline `on...=` event handlers right away, so dropping JavaScript directly into markup won't run.

Since a CSP only restricts what it leaves out, reading the rest of `script-src` shows which script sources the browser still allows.
