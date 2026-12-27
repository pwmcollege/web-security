Deleting an account looks clean enough on the surface. Remove the user row, drop everything that visibly depended on it, and a fresh registration of that same username starts out with a nice empty slate.

Permissions, though, rarely live in just one table. Apps like to copy grants into a separate cached allowlist, or a denormalized permissions table, so an ordinary read stays fast and doesn't have to pay for an expensive join every time. Every write, every role change, and every account deletion then has to remember to keep both copies in sync, which is a lot of places for one small oversight to hide.

Miss a single cleanup path and stale grants quietly survive long after the primary record is gone. Removing a user, or just downgrading someone's role, can leave old rows still pointing at resources that very much still exist. Anyone who happens to match that leftover entry keeps their access, even while their main account looks brand new.

That failure has a name, *permission invalidation*, and the fix has less to do with any one table than with discipline. Revoking access has to mean clearing every cached or copied grant too, not just the row everyone remembers to check.
