Getting a web app to run commands gives you a foothold. Sending one HTTP request per follow-up command gets awkward fast, though. A *bind shell* avoids that by opening a TCP port, waiting for a caller, and attaching an interactive shell to the connection so the target waits while your client dials in.

Unix makes that wiring direct. Programs read standard input on file descriptor `0`, write output on `1`, and send errors on `2`. When a connection arrives, the forked child process duplicates that socket onto all three descriptors before launching `/bin/bash`. The shell sees nothing unusual, yet every command and line of output travels over the wire.

Forking one child per connection keeps a single session from blocking or killing the accept loop. Closing the parent's copy of the client socket drops its reference so the connection tears down cleanly when the child exits.

A raw TCP socket isn't a full TTY like SSH, so arrow keys, resizing, and job-control shortcuts behave oddly. Firewalls and NAT also block unsolicited inbound ports, which stops a bind shell cold when the target isn't directly reachable. And if the port has no authentication, anyone who can reach it gets the same shell.
