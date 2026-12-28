Not every injection lands in page text. A link target assembled from untrusted input is live in its own way, and the characters that matter inside one are not the characters you have been breaking out with.

The quoting holds this time. Your value is escaped for an attribute, so `<`, `>`, `&`, and both quote characters arrive as entities and the attribute ends exactly where the template intended. What escaping never considers is what the value *means*, and a URL means something quite specific to a browser. Everything before the first colon is the *scheme*, and the scheme alone decides how the rest of the string gets handled.

```html
<a href="mailto:1337@example.internal">Contact</a>
```

Nothing is fetched there. The browser reads `mailto` and hands the remainder to a mail client rather than the network. Alongside `mailto`, `https`, and `data` sits a scheme that hands the remainder to the JavaScript engine, running it on whatever origin the page came from.

The victim does more than load the page. They open the message link, so your code gets its chance on the click.
