Parsing untrusted HTML into a tree, keeping only known-good tags and attributes, then serializing whatever survives is the defense that holds up where blocklists fall over. The weak point moves rather than disappearing. A blocklist is only as good as its author's memory. An allowlist escapes that and inherits a different problem, because somebody had to decide what earned a place on the list.

This server parses the `msg` query parameter with `html5lib`. Any element not named below is removed along with everything inside it, and any attribute not named for the element it survived on is stripped. That is implemented correctly, so there is no parsing bug waiting for you in it.

Allowed elements:

- `a`, `b`, `code`, `em`, `i`, `p`, `span`

Allowed attributes:

- `href` and `title` on `a`
- `title` on `span`

Event handlers, `script`, `style`, and `svg` are gone well before the page is built, so `<b onclick="x">deadbeef</b>` reaches the browser as plain bold text. The victim opens the first link your message leaves behind.

Find a way to read the flag cookie using only what the lists above allow.
