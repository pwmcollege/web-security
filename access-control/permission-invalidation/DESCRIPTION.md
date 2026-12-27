Deleting an account looks clean on the surface. Remove the user row, drop everything visible under it, and a fresh registration of that username starts out empty.

Permissions rarely live in just one table, though. Apps copy grants into a separate cached allowlist or denormalized permissions table so reads stay fast without expensive joins. Every write, role change, or account deletion then has to keep both copies in sync.

Miss one cleanup path and stale grants survive after the primary record disappears. Removing a user or downgrading a role can leave old rows pointing at resources that still exist, so anyone matching that entry keeps access even when their main account looks brand new.

That failure is *permission invalidation*. Revoking access means clearing every cached or copied grant too, not just the primary account row.
