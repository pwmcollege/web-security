Tying up a single worker doesn't take much, so production servers run more than one. Here, Gunicorn spawns 32 separate synchronous worker processes. Holding up one worker leaves 31 others free to keep answering `/health`, which handles isolated slow clients without stalling.

Each worker still handles one client at a time until that client finishes, disconnects, or times out. A waiting worker can't set a slow socket aside to serve another request. To keep health checks blocked across the whole pool, your connections have to overlap so all 32 workers stay occupied at the same time.

Whenever a connection closes or times out, a worker frees up again and a health check can slip through.
