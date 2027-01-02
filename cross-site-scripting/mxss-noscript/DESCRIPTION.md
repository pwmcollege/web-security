An HTML parser carries a scripting flag, and one element reads differently depending on it. With scripting enabled, `<noscript>` holds raw text that the browser renders as nothing. With scripting disabled, the same tag holds ordinary markup, parsed into real child elements. A server-side sanitizer runs no scripts, so it always takes the second reading.

```html
<noscript><span id="c0ffee">1337</span></noscript>
```

A sanitizer on that parser sees a real `<span>` inside the `<noscript>`, checks it against the allowlist, and writes the surviving tree back out. The browser that renders the result has scripting on, so it reads the same bytes as raw text and skips them. Structure on the server is inert text in the browser, and the reverse holds too.

This sanitizer writes its tree back out the way a browser would. When the two parsers disagree about that one element, the text one of them files away as harmless is not the text the other reads, and that gap is the room you have to work in.
