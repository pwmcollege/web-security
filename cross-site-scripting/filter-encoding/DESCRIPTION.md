When developers try to stop XSS with input filtering, a common first attempt is a *blocklist* that scans the input for risky patterns and rejects anything that matches.

The limitation is that a blocklist can only stop what its author thought to include, and browsers usually offer more than one way to reach the same result.

Blocked patterns:

- `<script>` tags
- `<img>` tags
- `on...=` event handler attributes, like `onclick=`, `onerror=`, or `onload=`

Find a way to read the flag cookie without using anything blocked above.
