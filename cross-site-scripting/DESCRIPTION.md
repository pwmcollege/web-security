A web page mixes instructions and data. HTML elements build structure, attributes adjust behavior, stylesheets handle layout, and JavaScript runs logic in the browser. Supporting layers like DNS, TLS, CDNs, caches, and proxies stay out of focus here.

*Cross-site scripting* (XSS) happens when untrusted input lands in that stream without encoding for its exact context. Once the browser loses track of where data ends and code begins, attacker-supplied script runs on the site's own origin. That script shares everything the real page can touch, including rendered data, logged-in actions, and readable cookies.

The flaw rarely looks the same twice. Input might bounce back in a response, live inside stored records, or squeeze past filters and policies. Knowing which parser runs when your input arrives makes both breaking and fixing defenses much clearer.
