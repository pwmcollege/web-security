With reflected and stored XSS, the server is the one inserting untrusted input into the HTML response. *DOM-based XSS* leaves the server out of the injection altogether. The vulnerable code lives in the page's own JavaScript, which reads untrusted data in the browser and passes it to a sink that interprets it as HTML.

Here, the page reads `location.hash` (the fragment after `#` in the URL), URL-decodes it with `decodeURIComponent`, and assigns it directly to an element's `innerHTML`. Because browsers don't send the `#` fragment to the server, the payload never even appears in an HTTP request.

One useful HTML quirk to keep in mind is that `innerHTML` won't execute bare `<script>` tags, though HTML offers other ways to trigger JavaScript.
