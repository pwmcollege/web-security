Switching from sequential numbers to random-looking text stops people from counting activity. A short hex string like `42f` looks far harder to guess than `42` at a glance, so it's easy to skip ownership checks and trust obscurity.

Guessability depends on the size of the search space, not how scrambled one ID looks. Hex characters have 16 possibilities (`0` to `9`, `a` to `f`). Three hex digits only cover `4,096` IDs (`000` to `fff`).

Walking a few thousand candidates by hand is miserable, though a script doesn't mind at all. Testing every candidate in a small space is *enumeration*, and without rate limits or authorization checks, a short loop sweeps the whole range in seconds.

Full-length random identifiers carry much more entropy. A version 4 UUID has 122 random bits, putting brute force out of reach. Short random tokens trade away that margin, and checking ownership against the signed-in account stays essential at any ID length.
