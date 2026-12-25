Writing an arbitrary file through an archive lets you overwrite files on disk, yet overwriting a file doesn't always change a running web server right away. Web servers don't have to read templates, configuration, or static assets from disk on every incoming request.

Instead, an application often loads those files into memory once at startup and serves every future request from the in-memory copies. That skips repeated filesystem lookups and keeps responses fast and predictable.

It also splits what's sitting on disk from what the running process actually uses. Even if you modify an already-loaded file on disk, the server keeps serving its original in-memory copy until it restarts or explicitly reloads it. That makes it worth paying attention to what the running system *does* read fresh from disk.
