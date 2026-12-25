You buy a shirt from a friend's store and get order `1337`. A week later, you buy another one and get order `1340`.

Without ever seeing their sales dashboard, you just learned they made two other sales that week. That works because the store uses *sequential identifiers*, basically counting `1, 2, 3, ...` for every new order.

By itself, leaking sales volume is just slightly embarrassing. What if those order endpoints also have an IDOR? Now an attacker doesn't have to guess a thing. Orders `1338` and `1339` are sitting right there in order!
