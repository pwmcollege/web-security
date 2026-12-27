Most web apps serve more than one user, and they shouldn't share the same reach. An ordinary account should only see its own data, admins manage the wider app, and unauthenticated visitors shouldn't touch private records. We're keeping supporting pieces like DNS, TLS, CDNs, caches, and proxies out of the picture to look straight at the app checks.

Two separate jobs keep those boundaries intact. *Authentication* verifies who sent a request, while *authorization* decides what that identity may do. Both belong on the server, because hiding buttons, disabling fields, or omitting links only tidies the UI and anyone can send HTTP requests straight to an endpoint with modified parameters, headers, or paths.

Once a server trusts an unverified claim or skips a permission check on one path, those boundaries break. Two questions catch most of them. Where did the server read the caller's identity, and where did it verify permission on the requested object?
