So far, the access control bugs we've looked at have centered on *whose* data or which context a request tries to reach. Ownership is one of the most common authorization rules, and it's easy to start treating "does this belong to the current user?" as the whole question.

Real applications have rules that go beyond ownership, though. A record can already be associated with your account and sitting in the database, yet still be off-limits to read or modify because of its current *state*.

Something that's pending, locked, archived, or not yet released shouldn't necessarily behave the same way as a record that's finalized and open for viewing, even when the same user is involved.

More broadly, deciding whether a specific user is allowed to perform a specific action on a specific object is called *object-level authorization*. That decision has to take ownership, roles, object state, and any other application rules into account together.

The IDORs you've seen earlier are one common way to get it wrong, and the wider family of bugs where object-level checks are missing or incomplete is known as *broken object-level authorization* (BOLA).
