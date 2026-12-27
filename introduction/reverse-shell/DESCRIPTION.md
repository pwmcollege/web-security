A *reverse shell* flips who waits and who dials out. Your machine listens on a port, and the target opens the outbound TCP connection to you. Because the target initiated the connection, stateful firewalls allow traffic both ways while still dropping unsolicited inbound connections.

Once the handshake finishes, direction doesn't matter. TCP moves bytes both ways, so the remote process attaches its shell's standard input, output, and error to that outbound socket just like an incoming one. Your terminal sends commands and prints whatever comes back.

Because nobody is waiting if your listener isn't started first, a target that gets refused right away will usually retry after a short pause. Make sure your listener matches the target's address and port, and notice whether it exits after one session or keeps accepting new ones.
