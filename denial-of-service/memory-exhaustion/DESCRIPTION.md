Slow-arriving headers aren't the only way to stall a server. Even when a request arrives right away, parsing and processing it can consume far more memory than the raw request size suggests.

The `POST /log` endpoint expects JSON containing a `message` field, and handles each request in a few steps:

1. Read the request body and parse it into Python objects.
2. Shallow-copy the top-level object.
3. Serialize it back into JSON and write the result to a temporary file.

Raw request bytes, parsed objects, and the serialized string can all coexist in memory during that handler, so actual memory use grows well past the body size on the wire. On a single synchronous Gunicorn worker, a request forcing big allocations can tie up or stall the process and leave `/health` waiting.
