Suppose an application handles account deletion cleanly on the surface. Removing an account deletes its main record and everything directly visible under it. If someone registers that same username later, they start out looking at an empty account.

Permissions rarely live in just one place, though. Think of a separate shared spreadsheet or cached allowlist copied from the main user directory so lookups stay fast. Removing the primary user record (or changing a role) doesn't clear out those copied entries, so someone holding that username can still open the spreadsheet even though their main account looks completely fresh.

This is *permission invalidation*. Once authorization state is stored in more than one place, revoking access means cleaning up every stale copy too, not just the main account row.
