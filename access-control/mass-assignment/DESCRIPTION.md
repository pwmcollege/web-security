Object-level and function-level checks still leave one boundary open, which is deciding which *fields* of a record a caller may modify. Failing to enforce that boundary is *broken object property-level authorization* (BOPLA).

To avoid copying parameters one by one, handlers sometimes map submitted fields straight onto columns of an existing database row. Checking `WHERE id = :id AND owner = :owner` only guarantees you're touching your own row, not which values you're allowed to change inside it.

Patching that with a denylist rarely holds up over time. A handler updating a `comments` table might block `id` and `owner`, yet forget a foreign-key column like `post_id` or a flag like `approved` sitting in the same row. Slipping an unexpected field into an ordinary update is *mass assignment* (also called *over-posting*).

```http
PATCH /api/comments/42 HTTP/1.1
Host: example.invalid
Content-Type: application/x-www-form-urlencoded

body=hello&post_id=1337
```

Use an explicit allowlist instead of stripping columns you remembered to block. Map each permitted API parameter to its target column directly, and ignore or reject everything else.
