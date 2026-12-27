Switching from sequential numbers to something random-looking stops anyone from counting your activity just by watching the IDs go by. A short hex string like `42f` looks a lot harder to guess than `42` at a glance, and that glance is exactly why teams sometimes stop checking ownership and start trusting obscurity instead.

Guessability comes down to the size of the search space, not how scrambled any one ID happens to look. Hex digits only have 16 possible values, `0` through `9` and `a` through `f`. Three of them together cover a grand total of `4,096` IDs, from `000` to `fff`, which sounds like a lot until you remember what computers are for.

Walking a few thousand candidates by hand would be miserable, I'll grant you that. A script doesn't mind in the slightest. Trying every candidate in a space that small is called *enumeration*, and without a rate limit or an authorization check standing in the way, a short loop sweeps the entire range in seconds.

A full-length random identifier is a different animal. A version 4 UUID carries 122 random bits, which puts brute force out of reach for anyone without a very patient data center. Short random tokens trade away most of that margin for a shorter URL, and at any length, long or short, checking ownership against the signed-in account is still the thing doing the work.

---

**Fun fact.** In 2018, security researchers found they could pull millions of Venmo payment records just by walking sequential transaction IDs through a public API, no scrambling, no rate limit, no login required. It's the same bug class covered here, just running at a much bigger scale.
