A stored XSS payload isn't limited to reading cookies or scraping text that's already sitting on the page when it loads. Because your JavaScript runs inside the victim's tab for as long as it's open, it can attach event listeners and observe what the user does in real time, including every keystroke they type.

That breaks the assumption that sensitive data stays safe if a user never submits it to the server.

Published posts still render unescaped when the admin opens the feed, so even text typed into a form field as an unsent draft passes directly through the browser DOM where your code is already running. Keep in mind that the victim's browser has no outbound network access here, and request logging is disabled.
