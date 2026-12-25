This level uses the same nonce-protected `<script>` block as the previous one, except the value is wrapped in backticks instead of double quotes. In JavaScript, a backtick-quoted string is called a *template literal*.

HTML-escaping is also turned on for this line, which converts characters like `<` and `"` into HTML entities. Because backticks aren't special to HTML-escaping, they pass through untouched. Template literals follow different parsing rules than single- or double-quoted strings in JavaScript, giving them features ordinary strings don't have.
