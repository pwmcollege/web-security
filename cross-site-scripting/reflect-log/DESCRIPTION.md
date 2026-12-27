Getting JavaScript to run in a victim's browser is only part of stealing data. You also need a way to get that data back out where you can read it. Normally you might have the injected script send the value to a server you control.

Here, the victim's browser is isolated on a network that can only talk to the challenge server itself, with no outbound access to external hosts. What you do have are the server's own logs, which record incoming HTTP requests (including their full URL and query string) and can be read from your terminal.
