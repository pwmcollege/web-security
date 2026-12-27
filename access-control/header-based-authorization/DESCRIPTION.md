When each user owns only one set of records, a session cookie tells the server everything it needs. Once an account can work across multiple contexts (a personal workspace beside a shared one), knowing *who* you are isn't enough. The server also needs to know which context you're targeting.

A common place to carry that choice is a custom HTTP request header alongside the session cookie.

```http
GET /api/items HTTP/1.1
Host: example.invalid
Cookie: session=c0ffee1337...
X-Workspace: team
```

That design works as long as the server treats the header as a *request*, not proof of permission. Like cookies and URL parameters, HTTP headers come straight from the client and can hold any value. If a handler uses that header to pick what data to load without verifying access, you can reach contexts you shouldn't.
