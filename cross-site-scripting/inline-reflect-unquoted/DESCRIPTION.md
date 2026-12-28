Quotes around an attribute value are optional in HTML, and plenty of templates leave them off.

This one does. The value is escaped on the way in regardless, so `<`, `>`, `&`, and both quote characters all arrive as entities and stay text. An escaper exists to neutralize whatever could open a tag or close a quoted value, which leaves one character it has no reason to touch.

An unquoted value ends at the first whitespace, and what follows that space is read as another attribute on the same element. A value of `42 title=x` is the value `42` plus a `title` attribute, and the parser is entirely happy about it.

Ending the value and naming attributes of your own is enough. You never have to close a quote or open a tag.
