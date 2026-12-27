Most browsers and servers carry identity in HTTP *cookies* instead of URLs. After checking a password, the server sends back a `Set-Cookie` header with a name-value pair.

```http
HTTP/1.1 302 Found
Set-Cookie: session=deadbeef1337...
```

From then on, the browser echoes that pair back in a `Cookie` header on later matching requests (based on domain, path, and cookie attributes like `SameSite` and `Secure`).

```http
GET /records HTTP/1.1
Host: example.invalid
Cookie: session=deadbeef1337...
```

That cleans up the address bar and bookmarks. It doesn't move the value out of the user's hands. Anyone can edit cookies in their browser or send a hand-built `Cookie` header from `curl`.

Two standard designs fix that. One stores a random session token mapped to the username on the server, so invented values miss the lookup (server-side state is the tradeoff). The other signs the value with a server-only secret key. Any edit breaks the signature, though signed data stays readable unless encrypted, and early revocation takes extra work.

---

**Fun fact.** Lou Montulli invented HTTP cookies at Netscape in 1994 so online shopping carts wouldn't vanish between page loads. The name comes from "magic cookies," an older term for a small token passed around and sent back unchanged.
