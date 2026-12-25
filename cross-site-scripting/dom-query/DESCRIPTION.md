This level uses the same `innerHTML` sink as the previous one, just pulling untrusted data from the `msg` query parameter in `location.search` instead of the URL fragment in `location.hash`.

That small move is worth noticing. Unlike a `#` fragment, a query string is transmitted to the server on every HTTP request, which means the server can see, log, or attempt to filter it. Even so, the vulnerable parsing step still happens purely in client-side JavaScript when `innerHTML` writes that value into the page.
