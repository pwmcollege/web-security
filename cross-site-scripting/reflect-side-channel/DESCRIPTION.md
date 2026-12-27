The victim's browser is isolated with no outbound network access, and the server doesn't log incoming requests. Even when code can read a secret inside the browser, there's no direct channel to send that value back out.

In situations like that, a [side channel](https://en.wikipedia.org/wiki/Side-channel_attack) can still leak the secret. Even when a program refuses to return data directly, any observable effect that changes depending on the secret carries information about it.

Timing is a reliable example. If your script makes the victim's browser spend noticeably longer when a guess about the secret is right than when it's wrong, the delay itself answers yes-or-no questions. Real runs carry background jitter from browser startup and rendering, so the delay distinguishing a match from a miss has to stand well above ordinary noise.
