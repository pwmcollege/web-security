When you call PHP's `include` or `require`, PHP doesn't dump bytes into the response. It hands them to the interpreter. Anything inside PHP tags (`<?php`, `<?=`, or `<?` when `short_open_tag` is on) executes, while everything outside passes through untouched. Reading a script's source through `include` just runs it and hides the PHP source code.

PHP's file functions also understand *stream wrappers* using URI-like prefixes, not just disk paths. With `php://filter`, you can pass a file through conversion, string, or compression filters before `include` parses it. Encoding a script as Base64 removes every recognizable PHP tag before parsing begins. The encoded source comes back as text you can decode locally.

Disabling `allow_url_include` cuts off remote URLs, while local stream filters keep working within limits like `open_basedir`. Passing request data into `include` stays risky even if you never intend to run remote code.
