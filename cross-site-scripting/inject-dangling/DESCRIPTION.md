Everything up to now finished with your JavaScript running. A Content Security Policy that trusts a single nonce per response takes that ending away. The token stamped on the one script tag the page trusts by nonce is regenerated every request, and it is never yours to guess.

Markup still parses, though, and an HTML parser is dogged about finishing whatever you begin. Open an attribute value with a quote character and never close it. The parser keeps swallowing what follows into that value, through tags, text, and other attributes alike, until it finally reaches the matching quote. Everything caught that way stops being page structure and becomes one long string living inside a single attribute.

Where that string goes next depends on which attribute is holding it. Plenty of attributes are inert. Others hold addresses the browser resolves by itself, with no click and no script involved, and whatever got swallowed rides along as part of the request.

```html
<img src="https://example.internal/avatars/31337.png">
```

This is *dangling markup injection*, and it moves data off a page without executing a single statement. The document renders an administrator's session token below the point your input lands, the policy leaves image loading unrestricted by host, and the account that opens your link is `admin`.
