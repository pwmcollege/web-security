HTTP forgets who you are the moment a login response finishes. `alice` signs in with the right password and lands on her saved notes. A second later, her browser asks for a note with zero built-in memory of that login.

Apps bridge that gap with a *session*. The server issues an unpredictable stored token or a signed value the client can't forge. A shortcut skips that step and puts the username in the URL path instead, reading the name straight from the route.

```http
GET /accounts/alice/notes HTTP/1.1
Host: example.invalid
```

Checking a password at login only proves who you were during that login request. If later routes trust the username in the path with no session check, swapping `alice` for `pwn` pulls `pwn`'s records. That skips authentication completely (an *authentication bypass*). URL identity also leaks into browser history, server logs, and `Referer` headers.

Usernames in paths work fine for public profiles. Private account data needs a verified credential outside the URL, checked on every request.
