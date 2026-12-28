A handful of HTML elements hold text rather than markup. Inside `<textarea>`, `<title>`, and a few others, the tokenizer stops hunting for tags and reads characters straight through until it meets that element's own closing tag. The spec calls these *escapable raw text* elements, since character references still decode inside them even though tags no longer open.

The context is genuinely safer than an element body, which is why unescaped markup can sit inside one looking completely inert.

```html
<textarea><b>alice</b></textarea>
```

The browser shows those angle brackets as characters and builds no bold element at all. The escape hatch is the one sequence the tokenizer is still watching for, because reaching it puts the parser back in ordinary markup where tags work again.
