Everything starting at `#` in a URL stays strictly inside the browser.

```text
https://example.internal/notes#item=42
```

When a browser opens that address, the HTTP request only asks for `/notes`. Server logs, templates, and request filters never see `#item=42`. Client-side JavaScript can read it through `window.location.hash`, decode it (for example with `decodeURIComponent`), and drop it into the page.

Handing untrusted fragment text to an HTML-parsing sink like `innerHTML` creates *DOM-based cross-site scripting*. The server sent a clean static page, yet the browser still parses the fragment into live DOM nodes on that origin. Note that `innerHTML` doesn't execute bare `<script>` tags, though it still builds ordinary elements and attributes.
