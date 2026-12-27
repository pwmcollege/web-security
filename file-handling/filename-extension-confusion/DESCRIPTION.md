When you upload a file, an app often checks its extension to confirm it's harmless text or an image. That check only works if the validator and web server agree on which part counts as the extension.

An unanchored search accepts an allowed substring anywhere in the name, not just at the end. Give it `report.txt.html` and it spots `.txt`, so the upload slips through. Over HTTP, the web server reads the trailing `.html` to choose a `Content-Type` header. Browsers render from that header (or sniff MIME types if `nosniff` isn't set). When a server hands trailing extensions to an interpreter like PHP-FPM, that same mismatch turns an upload into runnable code.

Storing uploads under random IDs like `c0ffee` outside executable web roots skips filename parsing entirely. If you must validate extensions, anchor strictly at the end of the name, normalize case, and match the server's routing rule.
