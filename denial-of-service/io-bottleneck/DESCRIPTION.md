Threads keep a server responsive while requests wait on external work, right up until they compete for the same bottleneck. Once dozens of handlers run inside one process, they share one Python runtime, one memory space, and the same filesystem behind temporary file writes and disk caches.

Target `app.internal` runs 1 threaded worker (`gthread`) with 64 threads on the same `POST /log` endpoint alongside `/health`. With 64 threads ready to accept work at once, thread slots stop being scarce, and host resources take the brunt of concurrent traffic.
