That cookie from the last challenge fixed the address-bar problem, but left the value exactly as editable as it always was, free for anyone to open up and change by hand. Signing it only protects against tampering if the server refuses the ones that don't verify, which sounds obvious until you see how easy it is to get backwards. A common format for carrying signed claims is a *JSON Web Token* (JWT), which packs three base64url-encoded parts together, separated by dots.

```text
<header>.<payload>.<signature>
```

Before it ever checks the signature, the server has to decode the header and payload just to see what it's holding. A typical header names the signing algorithm, something like `{"alg":"HS256","typ":"JWT"}`, and the payload carries claims like `{"user":"alice"}`. Anyone can decode those first two parts and read every word of them without knowing the secret key, because base64url is an encoding, not encryption.

That becomes a real problem once verification starts trusting metadata that came from inside the unverified part of the token. If a verifier picks how to check a signature based on the caller's own `alg` field, you've handed the client the keys to its own security check. It can ask for a weaker algorithm, or ask for none at all, and depending on how carelessly that's implemented, the server might just go along with it.

Pin the expected algorithm on the server side, always, and never take the header's word for it. Reject any token whose signature doesn't verify under that one fixed algorithm and key, no matter how convincingly the rest of it reads.

---

**Fun fact.** RFC 7515 included a `"none"` algorithm so libraries could represent an unsigned object in the same JSON shape as a signed one. Real-world authentication bugs followed almost immediately, every time a server forgot to turn that option off.
