This level uses the same nonce-protected `<script>` block, except the value sits inside backticks instead of double quotes. In JavaScript, a backtick-quoted string is a *template literal*.

HTML escaping converts `<`, `>`, `&`, `'`, and `"` into HTML entities, but backticks pass through untouched. The HTML parser compounds that gap by handing raw text inside `<script>` tags straight to JavaScript without decoding HTML entities first, which is why template literals matter here. They follow different parsing rules than single- or double-quoted strings, so they aren't limited to static text.
