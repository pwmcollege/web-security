Percent-encoding works fine for text with a few reserved characters, though binary data gets messy fast. Bytes like `0x80`, `0xde`, and `0xff` aren't valid UTF-8 on their own, and encoding them expands each byte into three characters. Base64 packs every 3 bytes (24 bits) into 4 printable ASCII characters (6 bits each), keeping overhead near a third.

Standard Base64 uses `A-Z`, `a-z`, `0-9`, `+`, and `/`, plus `=` padding. All three symbols collide with URL syntax. A `/` splits paths, `+` becomes a space in form-encoded queries, and `=` separates names from values. *URL-safe Base64* (RFC 4648 Section 5) swaps `+` for `-` and `/` for `_` so the alphabet survives URLs without extra escaping.

Python's `base64.urlsafe_b64encode` performs that swap. It returns `bytes` and keeps trailing `=` padding by default:

```pycon
>>> import base64
>>> data = bytes.fromhex("deadbeefc0ffee")
>>> base64.b64encode(data)
b'3q2+78D/7g=='
>>> base64.urlsafe_b64encode(data)
b'3q2-78D_7g=='
>>> base64.urlsafe_b64encode(data).rstrip(b"=")
b'3q2-78D_7g'
```

Padding rounds the length up to a multiple of 4. Because the missing count is obvious from the length modulo 4, URL-safe formats often drop `=`. Receivers disagree on that. Some restore missing padding automatically, while stricter decoders reject unpadded strings unless you keep `=` (or escape it as `%3D`).
