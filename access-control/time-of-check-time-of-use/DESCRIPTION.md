Whenever a server checks permission and then acts on the result, there's a gap between those two steps. Most of the time it lasts milliseconds. Under other designs, it stretches across separate requests or even whole seconds.

If the object or permission shifts during that window, the server acts on an answer that's already stale. That's a *time-of-check to time-of-use* (TOCTOU) bug. A payout endpoint that checks a balance, pauses to fetch details, and then deducts without rechecking is one example. People usually picture overlapping concurrent requests, yet any gap where checked state can drift breaks the guarantee.

Closing TOCTOU means binding the check and the action to the same state. Perform both inside one atomic transaction or lock, or pin the follow-up step to the exact immutable version that passed the check.
