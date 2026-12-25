Sending a short string through a URL is easy enough with percent-encoding. What if you need to send an entire ELF executable, complete with null bytes and other non-printable data?

You could still percent-encode every non-printable byte, though each encoded byte expands into three characters. For larger binary payloads, base64 is much more compact and convenient because every group of three bytes turns into four printable characters.

Standard base64 uses `+` and `/`, and query parsers like Flask's decode a literal `+` as a space, which would force you to percent-encode every `+` as `%2B`. URL-safe base64 avoids that extra step by swapping `+` and `/` for `-` and `_`:

```pycon
>>> import base64
>>> base64.b64encode(b"\xfb\xff")
b'+/8='
>>> base64.urlsafe_b64encode(b"\xfb\xff")
b'-_8='
```
