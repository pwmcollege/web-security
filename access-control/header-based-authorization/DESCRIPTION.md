When each user owns only one set of records, a session cookie tells the server everything it needs. That gets more complicated when your logged-in account can work inside more than one context, such as a personal account alongside a shared resource.

At that point, knowing *who* you are isn't enough. The server also needs to know *which* context you're targeting.

One common way to carry that selection is inside a custom HTTP request header, alongside the session cookie:

```http
GET /api/items HTTP/1.1
Cookie: session=c0ffee1337...
X-Workspace: team
```

That design works cleanly as long as the server treats the header as a *request*, not as proof of permission. Like cookies and URL parameters, HTTP request headers are controlled by the client and can be edited to any value.

If the server uses that header to pick what data to load without verifying you're allowed to access it, you can reach contexts you have no business touching.
