In the last level, you could connect straight to a port the target was listening on. Now suppose a firewall only permits new incoming connections to the web port (`443`), while still allowing the server to open outgoing connections.

The website itself stays reachable, yet a bind shell listening on another port can't be reached from outside. A *reverse shell* flips the direction of the connection.

You start a listener yourself, and the target connects out to you with its shell attached. Because the target initiated the connection, a stateful firewall allows traffic in both directions over it while still blocking new incoming connections to other ports.
