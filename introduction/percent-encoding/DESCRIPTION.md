URLs reuse punctuation as structure. In a query string, `?` starts parameters, `&` splits pairs, and `=` separates names from values. Raw spaces aren't allowed in HTTP request lines, and `#` starts a client-side fragment. Browsers and higher-level HTTP clients (like `curl`) strip everything from `#` onward before sending the request.

*Percent-encoding* carries those characters as data instead of syntax. Write each UTF-8 byte as `%` followed by two hex digits (lowercase decodes the same as uppercase). A space (`0x20`) becomes `%20`, `&` becomes `%26`, `=` becomes `%3D`, and `#` becomes `%23`.

Two characters cause extra surprises in query strings. Under `application/x-www-form-urlencoded` rules, most web frameworks decode `+` as a space, so a literal plus has to travel as `%2B`. The `%` marker itself needs `%25`, because the decoder reads the two digits after `%` as hex.

To deliver a `note` parameter holding the exact text `c0ffee+1 50%`, the request line looks like this:

```http
GET /?note=c0ffee%2B1%2050%25 HTTP/1.1
Host: example.invalid
```

Check helper defaults before trusting them. In Python, `urllib.parse.quote` encodes spaces as `%20` and leaves `/` alone unless you pass `safe=""`. `urllib.parse.quote_plus` turns spaces into `+` and escapes `/` as `%2F`.
