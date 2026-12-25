Every valid `POST /log` request finishes by writing its output to a temporary file. Writing data isn't free, and running more requests at once doesn't increase the host's underlying CPU or storage capacity.

This time, Gunicorn runs a single process with 64 request-handling threads sharing one process memory space, one Python runtime, and the same filesystem. When heavy `POST /log` traffic hits the server, threads spend their time parsing JSON, serializing it, and writing temp files, competing directly for those shared resources.

Once enough threads are busy waiting to finish, even a quick `GET /health` check has to queue up for a free thread.
