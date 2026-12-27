Last time, identity rode along in the URL path, sitting in plain view of browser history, server logs, and anyone glancing at the address bar. Most browsers and servers carry it in HTTP *cookies* instead. Once the server checks a password, it sends back a `Set-Cookie` header carrying a name-value pair.

```http
HTTP/1.1 302 Found
Set-Cookie: session=deadbeef1337...
```

From then on, the browser echoes that same pair back in a `Cookie` header on every later request that matches, based on domain, path, and attributes like `SameSite` and `Secure`.

```http
GET /records HTTP/1.1
Host: example.invalid
Cookie: session=deadbeef1337...
```

That cleans up the address bar and your bookmarks nicely. It does not move the value out of the user's hands, because a cookie is still just a string sitting in the browser. Anyone can edit it there, or skip the browser altogether and send a hand-built `Cookie` header straight from `curl`.

Two standard designs hold up against that. One stores a random session token on the server, mapped to the username, so an invented value just misses the lookup and gets nowhere (you trade that for keeping server-side state). The other signs the value with a secret key only the server knows, so any edit breaks the signature the moment it's checked. Signed data still reads fine without that key though, so it's not a place to put a secret, and revoking a signed session early takes a bit more work than deleting a row.

---

**Fun fact.** Lou Montulli invented HTTP cookies at Netscape in 1994, mostly so online shopping carts would survive a page reload. The name comes from "magic cookies," an older term for a small token passed around and handed back unchanged, which is a pretty good description of what your browser's still doing with them today.
