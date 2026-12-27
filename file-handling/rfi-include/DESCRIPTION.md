PHP splits remote fetching from remote execution across two flags. `allow_url_fopen` lets file functions read HTTP URLs as data. Turning on `allow_url_include` (off by default and deprecated since PHP 7.4) goes further, letting `include` and `require` fetch a remote body and pass it into the interpreter.

When request input flows into `include` with both flags on, you have *remote file inclusion* (RFI). One quirk catches almost everyone the first time. Your own HTTP server shouldn't run PHP itself, because it would return finished output rather than source code. Serve raw tags as text over HTTP instead, and the target executes them inside its own process and permissions.

The sandbox has no outbound internet access, so an HTTP request here only reaches addresses inside this environment.
