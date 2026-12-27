When an app promises unique usernames, it usually means no two *active* accounts can hold the same name at once. That holds while an account exists. It gets murkier once accounts can be deleted and re-created.

Many account systems pair an immutable internal ID (like user `7` or a UUID) with a human-facing handle like `c0ffee`. Delete that old account, and its handle returns to the pool. A newcomer registers `c0ffee` and gets fresh internal ID `42`. To any human, those are two different people.

If leftover ownership or permission rows stayed keyed to the reusable handle instead of the internal ID, the database can't tell the two accounts apart. Without cleanup on deletion or a non-recycled key, you get *identity recycling*, handing the newcomer whatever stayed attached to the old handle.
