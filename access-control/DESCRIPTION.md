Most web applications serve more than one user, and they shouldn't all have the same access. An ordinary account should touch only its own data, an admin manages the wider app, and unauthenticated visitors shouldn't reach private records belonging to either one.

Keeping those boundaries straight comes down to two separate jobs:

- *Authentication*: verifying who is making a request.
- *Authorization*: deciding what that identity is allowed to do.

Both decisions belong on the server, checked against the requests that actually arrive. A web page can hide buttons, disable form fields, or leave out links for a clean interface. On its own, though, the UI doesn't stop anyone from sending an HTTP request directly to the server with modified parameters, headers, or paths.

Once a server trusts a claim it never verified, or forgets to check permissions on a single operation, a normal user can cross those boundaries. That's what makes access control worth working through from simple identity bypasses up to subtler authorization flaws.

You'll trace what the server actually checks on every request, and spot where it assumed something it shouldn't have.
