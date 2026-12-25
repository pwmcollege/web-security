When an application guarantees that usernames are "unique," it usually means no two active accounts can hold the same name at the same time. That guarantee makes sense while an account exists, yet things get trickier once accounts can be deleted and recreated later.

Suppose an old account is removed and a brand-new user registers the same username afterward. To a human, those are obviously two different people. To the application, that depends entirely on how it tracks identity internally.

If the app keyed permissions, ownership, or leftover private data to the username string instead of a permanent internal ID that never gets reused, the database can't tell the new account apart from the old one.

Unless old records tied to a deleted account are cleaned up on deletion, or referenced through a non-recycled internal ID, you can get *identity recycling*, where whoever claims that username next inherits whatever access or data was left attached to it.
