Checking a permission and acting on it are two separate steps with a gap in between. That gap might only be a couple of milliseconds, or it might stretch out to whole seconds!

```text
Step 1   Server checks whether Alice can view a listing (yep!)
Step 2   The listing or its permission changes
Step 3   Server serves data using Step 1's answer
```

Even though the check genuinely passed, Alice still ended up with data she wasn't approved for! Because things changed between checking and acting, we call this a *time-of-check to time-of-use* (TOCTOU) bug. People often call it a race condition between overlapping requests, though *any* gap where checked state can shift before use hits the exact same flaw.
