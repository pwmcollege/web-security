With cookies, a session proves *who* you are. Often that's plenty. What if one account can switch between contexts, like your own workspace and a shared team workspace? Now the server also needs to know *which* workspace you want!

One common approach is a custom HTTP request header:

```http
GET /api/notes HTTP/1.1
Cookie: session=c0ffee1337...
X-Workspace: billing
```

Sounds fine! Just remember where headers come from: the client. Anyone can stick whatever they want into `X-Workspace`. If the server forgets to check whether the logged-in user can actually access `billing`, you can wander right into someone else's workspace!
