An HTML sanitizer tries to make untrusted markup safe by parsing it into a tree, removing disallowed tags and attributes, and serializing the cleaned tree back into an HTML string.

That approach only holds if the browser interprets the serialized output the exact same way the sanitizer did. When harmless-looking output changes meaning and turns into executable markup on the second parse, that's *mutation XSS* (mXSS).

Here, your input gets parsed twice, once on the server by Python's `html5lib` (through BeautifulSoup) and a second time in the browser when `innerHTML` writes the sanitized string into the page.

Tables are a well-known place where HTML parsers have strict rules. Unexpected elements inside a table can be moved outside it (*foster parenting*), completely changing how the second parse reads the same markup.
