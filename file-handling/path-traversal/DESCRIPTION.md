Suppose a web app serves files out of a directory like `/srv/files`, and someone requests `docs/notes.txt`. The server joins the base directory with the requested path and asks Linux to open `/srv/files/docs/notes.txt`. For normal paths, that does exactly what the developer intended.

On Linux, though, `..` refers to the parent directory, one level above the current one. That's handy in a terminal, and dangerous when the path comes from an untrusted HTTP request. If user input can step upward out of the folder the app meant to expose, that's a *path traversal* vulnerability.

Remember who actually opens the file. Linux checks permissions against the *server's* account, not the visitor's. Anything the server process can read on disk can become reachable if a crafted path can walk to it.
