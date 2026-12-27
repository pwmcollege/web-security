Popping an `alert()` dialog proves your JavaScript ran, without exposing anything sensitive. What makes XSS dangerous is *where* that code executes. It runs on the site's own origin, with whatever access ordinary page scripts hold there.

Cookies are one of the first targets in that position. A session or secret cookie should carry `HttpOnly` so JavaScript can't read it. Leave `HttpOnly` off, and any script on the page reads the value straight from `document.cookie`.

Because injected code executes inside the victim's browser instead of yours, reading a cookie is only step one. The script still has to ship that value back to you, such as issuing an outbound HTTP request to your listener with a marker like `42` in the URL.
