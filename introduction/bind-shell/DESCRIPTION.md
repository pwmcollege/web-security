Getting a web application to execute commands gives you a foothold on the server. From there, you usually want to look around, check which account you're running as, inspect files, and see what else that access lets you do.

Sending a separate HTTP request for every command gets slow and awkward fast. A shell lets you work interactively and follow up on what you find.

With a *bind shell*, the target opens a TCP port and waits for a connection, attaching a shell as soon as a client connects. You type commands locally, they travel over the TCP connection to run on the target, and the output comes back to your terminal.
