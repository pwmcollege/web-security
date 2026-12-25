Putting your identity in the URL makes it pretty obvious how to mess with it. (It's also annoying to thread through every link and form on a site!) That's why most apps use HTTP *cookies* instead.

After login, the server can send back a `Set-Cookie` header:

```http
HTTP/1.1 200 OK
Set-Cookie: session=deadbeef1337...
```

Your browser saves that value. On later matching requests, it automatically sends it back in a `Cookie` header:

```http
GET /profile HTTP/1.1
Cookie: session=deadbeef1337...
```

Neat, right? Still, moving data from the URL into a header doesn't protect it from you. Anyone can edit cookies in devtools or send a fake `Cookie` header with `curl`. If the server doesn't check that cookie against a real session or signature, it's still just taking your word for who you are!

---

**Fun fact.** Lou Montulli invented HTTP cookies at Netscape in 1994 so online shopping carts wouldn't vanish between page loads. The name comes from "magic cookies," an older computing term for a small chunk of data handed to a program and sent back unchanged.
