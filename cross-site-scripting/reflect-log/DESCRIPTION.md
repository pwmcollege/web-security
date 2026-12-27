Normally an XSS payload sends stolen data out to a server you control. When outbound traffic is blocked, you have to look for another place where a request leaves a trace inside the network you can reach.

Even a simple same-origin fetch leaves footprints on the server handling it, regardless of whether the requested path exists. The victim's browser here runs inside an isolated network that can only reach the challenge server itself, with no outbound access to external hosts. The server's own request logs remain readable from your terminal and record incoming HTTP requests.
