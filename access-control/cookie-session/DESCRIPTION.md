Putting your identity right in the URL makes it easy to spot and tamper with. It's also tedious to thread through every link and form across an app. Most web apps carry session information in HTTP *cookies* instead, letting the browser store the value and attach it to future requests on its own.

After login, the server can send back a `Set-Cookie` header in its response:

```http
HTTP/1.1 200 OK
Set-Cookie: session=deadbeef1337...
```

Your browser stores that cookie and automatically includes it in a `Cookie` header on later matching requests (based on the cookie's domain, path, and other attributes):

```http
GET /profile HTTP/1.1
Cookie: session=deadbeef1337...
```

That cleans up the address bar, and it saves the server from rewriting every URL on the page. It doesn't move the value out of the user's control, though. A client can edit cookies in browser developer tools or send an arbitrary `Cookie` header from `curl` or Python.

If the server doesn't validate the returned cookie against a stored session or a valid signature, moving from URLs to cookies leaves the exact same authentication problem behind.

---

**Fun fact.** Lou Montulli invented HTTP cookies at Netscape in 1994 so online shopping carts wouldn't vanish between page loads. The name comes from "magic cookies," an older computing term for a small chunk of data handed to a program and sent back unchanged.
