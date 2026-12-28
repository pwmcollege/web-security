Packing untrusted input into JSON before handing it to the browser reads like a precaution. Inside a nonce-protected `<script>` block it very nearly looks like one.

Count the layers your message has to cross. The template writes it into a JSON document, and that whole document is then written out as a single-quoted JavaScript string literal passed to `JSON.parse`. Nothing is escaped anywhere along the way, so the nesting itself is the only thing between your message and the engine. The JavaScript string is resolved first, long before the JSON parser is handed anything at all.

```html
<script>const tags = JSON.parse('["c0ffee"]');</script>
```

Two layers, two different closing characters, and they come apart in the order the engine unwraps them rather than the order you read them. Work through that and you are writing statements inside a script tag the page already trusts.
