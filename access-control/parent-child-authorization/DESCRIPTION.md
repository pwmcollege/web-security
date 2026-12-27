Managing permissions per item doesn't scale once records nest. Apps attach access rules to a *parent* container instead, so each *child* inside inherits rights from its parent. Access to one folder covers everything inside it.

That adds a relationship check whenever a request names both IDs. Say `alice` owns project `1337`, while another user owns a private project holding comment `42`. When `alice` requests comment `42` under project `1337`, a flawed handler splits the check in two, verifying that `alice` owns project `1337` and that comment `42` exists somewhere in the table.

Neither step asked whether comment `42` belongs to project `1337`. Bind both checks into one condition, verifying ownership and the parent-child link together. You can also skip trusting the caller's parent ID altogether and derive ownership straight from the child record.
