Now the filter doesn't try to clean up a path. If it spots a reference to a parent directory, it rejects the request completely.

A normal request like `docs/readme.txt` still works. That's a *relative* path: it names a location starting from a base folder the server already picked. As long as the lookup begins inside that folder, a path without parent-directory jumps walks downward from there.
