Writing an arbitrary file through an archive lets you overwrite files on disk, yet overwriting a file doesn't always change a running web server right away. Servers don't have to read templates, configs, or static assets from disk on every request.

Instead, an app often loads those files into memory once at startup and serves every request from those copies. That skips repeated disk lookups and splits what sits on disk from what the running process uses.

Changing an already-loaded file won't affect the server until a restart or reload. Pay attention to what the running system *does* read fresh from disk.
