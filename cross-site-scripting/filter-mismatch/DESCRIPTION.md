Input sanitization breaks whenever a server and a browser disagree about what a string contains. Parsing input differently on each side lets markup survive validation and activate later in the browser.

This server decodes JavaScript Unicode escapes (`\uXXXX` and `\u{...}`), parses the result with `html5lib`, and accepts it only as a single plain-text node with no HTML tags. It then renders the parsed text directly.

Find a way to read the flag cookie without introducing any HTML tag that the server parser recognizes.
