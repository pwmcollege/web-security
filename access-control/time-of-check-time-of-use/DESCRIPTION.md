Whenever a server checks a permission and then goes on to act on the result, there's always a gap sitting between those two steps, whether anyone designed it in on purpose or not. Most of the time that gap lasts a few milliseconds and nobody notices. Under other designs, it stretches across separate requests, or even whole seconds, which is plenty of time for the world to change before the server catches up.

If the object or the permission shifts during that window, the server ends up acting on an answer that's already gone stale by the time it's used. That's a *time-of-check to time-of-use* bug, or TOCTOU, and it's one of those bugs that sounds academic right up until it costs someone money.

A payout endpoint that checks a balance, pauses to go fetch some details, and then deducts without ever rechecking is a classic shape of it. People tend to picture two concurrent requests racing each other, but really any gap where the checked state can drift at all breaks the same guarantee, race or no race.

Closing a TOCTOU gap means binding the check and the action to the exact same state, not just a state that was true a moment ago. Do both inside one atomic transaction or lock, or pin the follow-up step to the precise immutable version of the data that passed the check in the first place.

---

**Fun fact.** The term predates the web by a couple of decades. It was coined for Unix file-permission races in the 1990s. A program would check a file's permissions, and then, in the gap before it acted, find the file swapped out from under it through a symlink.
