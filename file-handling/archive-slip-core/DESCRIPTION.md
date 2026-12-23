Web apps don't have to hit the disk on every request. When a server starts up, it can read its templates and static files into memory once and serve them from there. That skips repeated filesystem reads and keeps responses snappy.

Once those files are in memory, the server never reads the copies on disk again until it restarts.
