The victim's browser is still isolated with no outbound network access, and now the server isn't logging incoming requests either. You can run JavaScript inside the victim's browser and read the `flag` cookie, yet you no longer have a direct channel to send that value back to yourself.

In situations like that, a [side channel](https://en.wikipedia.org/wiki/Side-channel_attack) can still leak the secret. Even when a program refuses to return data directly, any observable effect that changes depending on the secret carries information about it.

Timing is a reliable example. If your script makes the victim's browser spend noticeably longer when a guess about the secret is right than when it's wrong, the delay itself answers yes-or-no questions.
