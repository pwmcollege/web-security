When you send data inside a URL, the query parser can mistake part of your value for URL syntax. Suppose you want the `order` parameter to hold `fish&chips`.

If you request `/?order=fish&chips`, a typical query parser treats `&` as the separator starting a second parameter, leaving `order` set to just `fish`.

*Percent-encoding* solves that by representing a byte as `%` followed by two hexadecimal digits. Writing `&` as `%26` gives `/?order=fish%26chips`. The parser splits parameters before decoding values, so `order` comes out as `fish&chips`.

A few other characters need special handling in URLs too:

- `%`: encode a literal percent sign as `%25`.
- `+`: query parsers decode `+` as a space, so encode a literal plus as `%2B` (spaces can also be `%20`).
- `#`: starts a URL fragment that browsers and typical HTTP clients don't send to the server, so encode it as `%23`.
