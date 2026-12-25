Popping an `alert()` dialog confirms that your JavaScript ran, though on its own it doesn't expose anything sensitive. What makes XSS a real threat is where the injected code executes. It runs on the target site's own origin, with whatever access the browser gives ordinary page JavaScript on that site.

Cookies are one of the first things attackers look for in that position. A session or secret cookie should carry the `HttpOnly` flag so client-side JavaScript can't read it. When a server leaves `HttpOnly` off, any script running on the page can read the cookie directly from `document.cookie`.

Your message is still reflected into the page body unescaped here, and this time the victim visits the page with a `flag` cookie set.
