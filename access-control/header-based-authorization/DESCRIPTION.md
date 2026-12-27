A couple of challenges back, swapping one ID for another pulled a whole record that wasn't yours. Ownership checks catch that, as long as there's only one pool of records to check against. Once an account can work across multiple contexts, say a personal workspace sitting beside a shared one, just knowing *who* you are stops being enough. The server also needs to know which context you're asking about right now.

A common place to carry that choice is a custom HTTP request header, sent alongside the session cookie.

```http
GET /api/items HTTP/1.1
Host: example.invalid
Cookie: session=c0ffee1337...
X-Workspace: team
```

That design holds up fine as long as the server treats the header as a *request* and nothing more, never as proof of permission by itself. Headers come from the client, same as cookies and URL parameters, and a client can put anything it wants in one. If a handler takes that header at face value to decide what data to load, without separately checking whether you're allowed into that context, trouble follows. You can reach workspaces that were never yours to begin with.
