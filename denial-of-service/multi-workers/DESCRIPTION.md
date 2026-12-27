Tying up one worker doesn't take much, so production servers run a pool. Here, Gunicorn spawns 32 synchronous worker processes. Holding up one worker leaves 31 others free to answer `/health`. That absorbs isolated slow clients without stalling.

Each synchronous worker handles one client at a time. While waiting on a slow socket, it can't park that connection aside to serve another request. Blocking the pool means opening overlapping connections that keep all 32 slots busy at once, and refilling slots as connections close or time out keeps health checks from slipping through.
