Ownership isn't the only rule behind access control, as satisfying as it would be if it were. A record can belong to your account, sit right there with your ID on it, and still be off-limits because of its current *state*.

Pending invoices and unapproved payouts follow exactly that pattern. Your account ID is already sitting on the row while it waits for review or finalization, and yet you shouldn't be able to read it, let alone change it, until its status moves forward. Checking only who owns a row ignores a separate question entirely, which is whether the workflow has cleared that row for this particular action yet.

Deciding whether a user may take a specific action on a specific object, right now, is what *object-level authorization* really means. It combines ownership, role, and state all at once. When any of those checks goes missing or half-finished, you get the wider bug class this module keeps circling back to, *broken object-level authorization* (BOLA).
