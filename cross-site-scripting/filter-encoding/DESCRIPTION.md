When developers try to stop XSS with input filtering, a common first attempt is a *blocklist* that scans the input for risky patterns and rejects anything that matches.

The limitation is that a blocklist can only stop what its author thought to include, and browsers usually offer more than one way to reach the same result.

All checks run case-insensitively against the URL-decoded `msg` query parameter (with no further normalization).

Blocked patterns:

- opening or closing `<script>` and `<img>` tags (allowing whitespace after `<` or `/`, no closing `>` required)
- `on<word>=` attributes (word-bounded, allowing optional whitespace before `=`)

Find a way to read the flag cookie without using anything blocked above.
