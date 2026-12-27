When developers try to stop XSS with input filtering, a common first attempt is a *blocklist* that scans the input for risky patterns and rejects anything that matches.

The limitation is that a blocklist can only stop what its author thought to include, and browsers usually offer more than one way to reach the same result.

All checks run case-insensitively against the URL-decoded `msg` query parameter (with no further normalization).

Blocked elements (opening or closing tags, allowing whitespace after `<` or `/`, no closing `>` required):

- `script`, `img`, `svg`, `iframe`, `input`
- `video`, `audio`, `source`, `track`
- `html`, `body`, `frameset`, `details`, `dialog`, `marquee`
- `style`, `link`, `template`

Blocked event handlers (word-bounded):

- `ontoggle`, `onstart`
- `onload`, `onerror`, `onclick`
- `onfocus`, `onfocusin`, `onfocusout`
- `onanimationstart`, `onanimationiteration`, `onanimationend`, `onanimationcancel`

`autofocus` is also blocked (word-bounded).

Blocked attributes and style keywords (word-bounded, optional whitespace before `=` on `style=`):

- `style=`, `animation`, `keyframes`, `content-visibility` (with or without the hyphen)
- `transition`, `transform`

Blocked shadow DOM primitives (substring match):

- `shadow`, `slot`

CSP header: `style-src 'self' https://cdn.internal 'nonce-{random}'; style-src-attr 'none'`.

Find a way to read the flag cookie without using anything blocked above.
