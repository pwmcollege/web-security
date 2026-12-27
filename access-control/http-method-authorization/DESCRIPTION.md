A single REST route often handles several HTTP methods at once, like `GET` to read, `POST` to create, `PATCH` to edit, and `DELETE` to remove. When those verbs share one handler, each branch is its own action and needs the right privilege check.

As endpoints evolve, new verbs get added onto routes that already existed. If the original guard only lists the methods that shipped first (or middleware wraps only some verbs), a newer branch can fall through to a weaker check or miss authorization altogether.

Defaulting to deny closes that gap cleanly. Enforce the required role before branching on the HTTP method, or use explicit per-method guards with no permissive fallback, so future verbs can't slip around the check.
