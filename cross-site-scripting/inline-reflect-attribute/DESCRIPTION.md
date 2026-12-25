Where your input lands inside an HTML document determines how the browser interprets it. In the earlier levels, your message dropped straight into the page body, so any HTML tag you wrote was parsed immediately as a new element.

Here, your input lands inside an HTML *attribute* instead, such as `<input value="your message">`. As long as the browser stays inside those attribute quotes, tags you type are treated as ordinary attribute text rather than elements.

Safe escaping always depends on the exact output context. Protections meant for HTML body text don't necessarily stop characters that matter inside quotes, and here the quotes around that attribute aren't being handled safely.
