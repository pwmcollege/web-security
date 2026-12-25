Suppose you create a record on a web app and get ID `1337`. Create another one a week later and you get `1340`. That already tells you something the app never meant to share. Even without internal statistics, two other records were created between yours.

That happens whenever an application uses *sequential identifiers*, assigning each new record the next integer in line (`1, 2, 3, ...`). They're easy for databases to generate automatically and convenient to read while debugging, which is why they show up everywhere.

On its own, leaking how busy an application is might only be mildly sensitive. The bigger problem appears when those same endpoints are vulnerable to an IDOR. With sequential IDs, an attacker doesn't have to guess what identifier to try next or spend time searching an enormous space of possibilities.

In the example above, IDs `1338` and `1339` are sitting right between the two records you already received.
