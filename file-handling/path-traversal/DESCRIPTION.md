Suppose a web app serves files out of a folder like `/srv/notes`. Someone asks for `recipes/soup.txt`. The app joins the two together and asks Linux to open `/srv/notes/recipes/soup.txt`. Simple enough!

On Linux, a folder path can also contain `..`, which names the directory above the current one. That's handy in a terminal when you want to step up a level. It's less handy when the path came from a visitor! If user input can walk out of the folder an app meant to serve, that's a *path traversal* vulnerability.

Notice who actually opens the file. Linux checks the *server's* account permissions, not the visitor's. Anything the server can read is fair game if a path can reach it.
