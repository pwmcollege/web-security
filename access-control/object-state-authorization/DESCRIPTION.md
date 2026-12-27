Ownership isn't the only rule behind access control. A record can already list your account and still sit off-limits because of its current *state*.

Take a university grading portal. A student's row already carries their ID while an instructor is entering scores, yet it shouldn't be readable until grades are officially published. A pending invoice or locked submission follows the same pattern. Checking only the associated user ignores whether the workflow cleared that record for viewing.

Deciding whether a specific user may take a specific action on a specific object is *object-level authorization*. It combines ownership, roles, and state. When those checks are missing or incomplete, the wider bug class is *broken object-level authorization* (BOLA).
