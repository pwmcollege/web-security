HTML parsers don't only keep track of which tags are open. They also track *namespaces*. HTML, SVG, and MathML can all appear inside the same document, and the exact same sequence of characters can be tokenized and nested differently depending on which namespace is currently active.

As in the previous level, your input is sanitized with `html5lib` on the server and then re-parsed by the browser via `innerHTML`. MathML has elements whose attributes can switch parsing back into HTML mode, creating a seam where two parsers can disagree on the exact same markup.
