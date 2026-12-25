One common response to sequential IDs is switching to random identifiers so users can't count activity or predict the next value. Suppose creating two records now gives you `314` and then `042`.

That stops you from telling how many records were created in between, though the leading zero on `042` gives away another detail about how the IDs are formatted.

If the application reserves a fixed three-digit format for its identifiers, every valid ID sits somewhere between `000` and `999`. Randomness still stops you from predicting which ID will be assigned next. What it doesn't do is make the overall space large enough to resist searching.

Trying every possible candidate in a small ID space is called *enumeration*. Checking a thousand values by hand in a browser would be miserable, yet a short loop in Python or bash can send them all in seconds.

Unless the ID space is genuinely large enough to make exhaustive searching impractical (or the endpoint properly checks authorization on every request), random-looking short IDs only slow someone down slightly.
