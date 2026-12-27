Unlike a URL fragment, the query string after `?` rides straight to the server on the HTTP request line.

```text
https://example.internal/search?user=alice
```

Routers, logs, and backend code can all see `?user=alice`. Even if the backend ignores the parameter, client-side code can read `window.location.search` (often via `URLSearchParams`) and insert it into the DOM. This page's script reads the `msg` query parameter and writes it straight into `innerHTML`.

Form-encoding rules apply when building links by hand. A raw `&` splits parameters, `#` starts a fragment, and `+` decodes to a space under `URLSearchParams`. Percent-encode reserved characters to keep them intact, so `alice+1` travels as `alice%2B1`.
