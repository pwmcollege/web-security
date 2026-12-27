Where input lands inside HTML determines how the browser parses it. In an ordinary element body, tags parse straight into new elements, so markup you supply becomes part of the page structure.

Inside an HTML *attribute* like `<input value="your message">`, tags stay ordinary text as long as the parser remains inside the quotes. Dropping `<b>hi</b>` into that value just displays the literal characters instead of bold text.

Safe escaping always matches the output context: a scheme built to protect body text doesn't guard quote characters inside an attribute value. Nothing escapes the quotes here. Once an attribute value closes early, the browser stops treating what follows as text.
