HTTP forgets who you are the moment a login response finishes, which still catches people off guard the first time they think hard about it. `alice` signs in with the right password and lands on her saved notes. A second later, her browser asks for one of those notes with zero built-in memory of that login ever happening.

Apps bridge that gap with a *session*. The server issues an unpredictable stored token, or a signed value the client can't forge, and hands it back for the browser to carry on every later request. A shortcut skips that step entirely and puts the username straight in the URL path instead, reading the name right off the route.

```http
GET /accounts/alice/notes HTTP/1.1
Host: example.invalid
```

Checking a password at login only proves who you were during that one login request, nothing more. If later routes trust the username sitting in the path with no session check behind it, swapping `alice` for `pwn` pulls `pwn`'s records just as easily as it pulled `alice`'s. That's an *authentication bypass*, since it skips authentication completely rather than just fumbling it. URL identity leaks in other ways too, into browser history, server logs, and `Referer` headers, which is reason enough to keep it out even on routes you'd otherwise trust.

Usernames in paths are perfectly fine for something like a public profile. Private account data needs a verified credential that lives outside the URL and gets checked on every single request, no exceptions.

---

**Fun fact.** Roy Fielding's 2000 dissertation on REST named statelessness as one of its defining constraints, on purpose, specifically so no server had to remember anything about a client between requests. A session is the layer every stateful app bolts back on top to get that memory back.
