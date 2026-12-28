A web page mixes instructions and data in the same stream. HTML elements build structure, attributes adjust behavior, stylesheets handle layout, and JavaScript runs the logic, all of it parsed by the same browser at once.

*Cross-site scripting* (XSS) happens when untrusted input lands in that stream without being encoded for its exact context. The instant the browser loses track of where data ends and code begins, attacker-supplied script runs on the site's own origin. From there it has access to everything the real page can touch: rendered data, logged-in actions, readable cookies.

The flaw rarely looks the same twice. Where the untrusted input enters, a URL, a stored record, something a page's own script pulls out of the DOM, and what stands between it and the browser, an encoder, a filter, a policy, both vary from one case to the next. Knowing exactly which parser runs when your input arrives is what makes both breaking and fixing these defenses click.
