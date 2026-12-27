Your account only holds three items, yet clicking the second one asks the server for record `1337` instead of `2`. Most apps keep everyone's rows in one database table and assign each new row a unique global ID. Your second item just happened to be row `1337` overall.

Because `1337` points straight at an internal database record rather than a slot inside your own account, it's a *direct object reference*. The list page already filtered the table to show only your rows, so repeating an ownership check on the follow-up request can look redundant.

The UI only links to your three items, yet an HTTP client can ask for any ID it wants, like swapping `1337` for `42`. When the server returns someone else's row without checking ownership, that's an *insecure direct object reference* (IDOR). Returning a generic not-found error on failure also avoids confirming whether another account's ID exists.
