Object-level and function-level checks still leave one boundary wide open, which is deciding which *fields* of a record a caller is allowed to touch. Leaving that boundary unenforced is its own bug class, *broken object property-level authorization* (BOPLA), and it's a sneakier one than the other two.

To avoid copying parameters one at a time, handlers will sometimes map whatever fields got submitted straight onto the columns of an existing database row. Checking `WHERE id = :id AND owner = :owner` only guarantees you're touching your own row. It says nothing at all about which values inside that row you're allowed to change.

Patching that with a denylist rarely holds up for long, because a denylist is really just a list of everything the author remembered to worry about on the day they wrote it. A handler updating a `comments` table might carefully block `id` and `owner`, and still forget a foreign-key column like `post_id`, or a flag like `approved` sitting quietly in the same row. Slipping an unexpected field into an otherwise ordinary update is called *mass assignment*, or *over-posting* if you prefer the older name.

```http
PATCH /api/comments/42 HTTP/1.1
Host: example.invalid
Content-Type: application/x-www-form-urlencoded

body=hello&post_id=1337
```

Use an explicit allowlist instead of stripping out columns you happened to remember to block. Map each permitted API parameter straight to its intended column, name by name, and ignore or reject everything that isn't on the list, reasonable-looking or not.
