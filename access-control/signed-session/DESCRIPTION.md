Signed cookies only protect against tampering when the server refuses unverified tokens. A common format for carrying signed claims is a *JSON Web Token* (JWT), which packs three base64url-encoded parts separated by dots.

```text
<header>.<payload>.<signature>
```

Before checking the signature, the server decodes the header and payload to see what it received. A typical header names the signing algorithm (such as `{"alg":"HS256","typ":"JWT"}`), and the payload carries claims like `{"user":"alice"}`. Anyone can decode those first two parts and read them without knowing the secret key.

That becomes dangerous when verification trusts metadata inside the unverified header. If a verifier picks how to check a token based on the caller's `alg` field, a client can steer the security check itself, requesting a weaker scheme or bypassing signature checking altogether.

Always pin the expected algorithm on the server side instead of honoring the header. Reject any token whose signature fails to verify under that fixed algorithm and key.

---

**Fun fact.** RFC 7515 included the `"none"` algorithm so libraries could represent unsigned objects using the same JSON format as signed ones. Real-world authentication bugs followed whenever servers forgot to disable it.
