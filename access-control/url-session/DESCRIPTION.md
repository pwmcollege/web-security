When you type a username into a login form, you're only claiming an identity. The server needs evidence before it believes you, so it performs *authentication* first, usually by checking that the password you sent matches the one stored for that account.

Once your identity checks out, the server knows who is asking and can start deciding what you're allowed to see and do.

The password check doesn't carry over on its own, because HTTP is stateless and forgets who you are from one request to the next. To connect all of your later requests to that login, applications normally create a *session*.

After verifying your password, the server issues a session token, either an unpredictable ID stored on the server or a signed value a client can't forge. Your client sends that token along on subsequent requests, giving the server a reliable way to look up your account.

Sometimes a developer skips that step after login and reads the user's identity directly from the URL instead. If logging in as `alice` sends you to something like `https://example.com/?user=alice`, the page assumes you passed through `/login` to get there.

In practice, neither a browser nor a tool like `curl` has to follow links in order, and nothing stops someone from changing `alice` to another username. When a server trusts a claimed identity without checking a real session, anyone can skip the password check completely, which is an *authentication bypass*.
