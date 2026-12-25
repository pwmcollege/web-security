Here, your input doesn't land inside plain HTML markup at all. Instead, the server inserts it into a double-quoted JavaScript string inside an existing `<script>` block on the page.

The response also uses a CSP *nonce*, a fresh random token generated for each request and placed on trusted script tags. Because any brand-new `<script>` tag you inject won't carry the matching nonce, the browser refuses to run it.

Your input is already sitting inside a trusted `<script>` block that the browser is about to execute, though. It's only held back by being placed inside a JavaScript string literal.
