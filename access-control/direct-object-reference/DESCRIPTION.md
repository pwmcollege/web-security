Suppose your account only has three items in it, yet clicking the second one asks the server for record `1337` instead of `2`. That usually looks a little odd the first time you notice it, because there aren't anywhere near a thousand items in your view.

Most applications store everyone's records together in the same database table and assign each row a unique identifier as it gets created. Your second item simply happened to be the 1337th record added to the system overall.

Because `1337` points straight at that internal database record instead of using a position relative to your own account, we call it a *direct object reference*. From a developer's perspective, it's easy to see how the check gets skipped. The list page already filtered the table to show only your records.

Repeating that check a moment later when the browser asks for one of those links can feel redundant. The difference is that the web page only shows links to your three items, while a client can ask the server for any ID it wants, like replacing `1337` with `42`.

When the server returns another user's record without verifying ownership, you've found an *insecure direct object reference* (IDOR).
