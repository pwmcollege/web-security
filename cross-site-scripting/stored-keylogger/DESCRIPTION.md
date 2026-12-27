A stored XSS payload isn't limited to cookies or text sitting on the page at load time. As long as the tab stays open, injected JavaScript can attach event listeners and watch every keystroke in real time. That breaks the assumption that sensitive data stays safe if a user never clicks submit.

Even text typed into an unsent draft passes through the live DOM where running script can observe it. Form fields update in memory on every keystroke, long before any request leaves the browser. The victim's browser has no outbound network access, and request logging is disabled.
