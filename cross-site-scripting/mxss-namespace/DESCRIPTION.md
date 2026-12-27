DOM trees don't share a single tag vocabulary. Alongside HTML, HTML5 embeds two foreign *namespaces*, MathML and SVG, tracking which one is active as tags open and close. The same tag name parses differently depending on its namespace.

In HTML, `<style>` enters raw-text mode so everything until `</style>` stays plain text. Inside SVG, the tokenizer stays in normal data mode, turning nested tags inside `<style>` into real child elements.

```html
<svg><style><g id="pwn"></g></style></svg>
```

Special boundary nodes called *integration points* switch parsing between foreign content and HTML, and attributes on certain elements can change how those boundaries behave. When tree restructuring and serialization shift which namespace owns a tag, input that looked safe on the server can execute once the browser parses it again.
