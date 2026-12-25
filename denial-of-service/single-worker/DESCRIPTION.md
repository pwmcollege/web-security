An HTTP request arrives over TCP (and TLS in this setup) as a stream of bytes. Before the application code ever runs, the server has to finish reading the request headers from the client. An ordinary browser sends those bytes right away, yet the client completely controls how fast or when it sends them.

Here, Gunicorn runs a single synchronous worker process, which can only handle one client at a time. While that worker waits for more bytes from a slow or silent connection, it can't start serving anyone else.

Even with CPU near zero and plenty of memory free, `/health` still waits behind that client until it finishes sending its headers, disconnects, or times out.
