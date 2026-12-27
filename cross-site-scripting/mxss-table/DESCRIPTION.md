A common XSS defense parses untrusted input into a DOM tree, strips disallowed tags and attributes, and serializes the result back to HTML. That assumes re-parsing the serialized string produces the exact same tree.

HTML5 doesn't always preserve that round-trip. When a browser parses the output via `innerHTML`, it can build a different tree than the sanitizer saw, turning inert text into executable markup. That shift between passes is *mutation XSS* (mXSS).

Strict nesting rules inside `<table>` are a classic trigger, since unexpected child content gets relocated outside the table itself (*foster parenting*).

```html
<table>alice<tr><td>42</td></tr></table>
```

An HTML5 parser lifts `alice` out ahead of `<table>` before serializing. Combined with raw-text elements or foreign content namespaces, restructuring between the two parses can drop text into a completely different parsing mode the second time around.
