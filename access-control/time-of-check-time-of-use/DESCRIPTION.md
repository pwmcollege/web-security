Whenever a server checks a permission and then acts on the result, those are two separate steps with a gap of time between them. Usually that gap lasts only a few milliseconds, so it feels instant when you click around in a browser. Under other designs, it can stretch across separate requests or even whole seconds.

If the underlying object or the permission protecting it changes after the check passes and before the server finishes using the result, the server ends up acting on an answer that's no longer valid. That's a *time-of-check to time-of-use* (TOCTOU) bug, where what the server verified isn't what it actually served or modified.

People most often describe TOCTOU as a race condition between two overlapping requests, where the outcome depends on which one happens to arrive first. Overlapping requests are a common case, though the underlying flaw is broader. Any window where checked state can shift before it gets used breaks the guarantee that the check was supposed to provide.
