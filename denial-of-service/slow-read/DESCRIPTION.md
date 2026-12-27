A *thread pool* lets one worker process juggle several clients without spawning dozens of separate processes. In this setup, Gunicorn runs 1 threaded worker (`gthread`) with 4 threads. Both `timeout` and `keepalive` (which governs idle gaps between requests on a persistent connection) are set to 60 seconds.

A classic "slow read" drains a large response slowly, yet `/health` returns a tiny body. The bottleneck here is slow *request* headers instead. Once a client starts sending bytes and drips headers out slowly, it pins a thread using almost no bandwidth.
