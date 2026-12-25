Spawning dozens of separate worker processes isn't the only way to handle multiple clients concurrently. A *thread pool* lets a single worker process juggle several requests at once, so one slow client doesn't stall the rest of the service. In this setup, Gunicorn runs one worker process with 4 request-handling threads.

Even with threads, Gunicorn still has to finish reading a request's HTTP headers before handing it to Flask. A classic "slow read" drains a large response slowly, but the response here is tiny, so the bottleneck is slow *request* headers instead.

Once a client starts sending headers and drips them out slowly, it pins a thread while using almost no bandwidth. Keep all 4 threads waiting at the same time, and incoming health checks have no free thread left to run on.
