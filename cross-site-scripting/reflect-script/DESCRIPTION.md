Your input doesn't land in plain HTML markup. Instead, the server drops it into a double-quoted JavaScript string inside an existing `<script>` block.

The response also uses a CSP *nonce*, a fresh random token placed on trusted script tags for each request. Any new `<script>` tag you inject lacks that nonce, so the browser refuses to run it.

Your input already sits inside a trusted `<script>` block about to execute. The nonce already passed, so you don't need to introduce a new `<script>` tag at all. It's only held back by sitting inside a JavaScript string literal.
