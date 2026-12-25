When you type a username into a login form, you're just claiming to be that user. Naturally, the server shouldn't take your word for it! It does *authentication* first. Usually that means checking your password against the one stored for that account.

Here's the catch: HTTP forgets who you are between requests. So after login, an app needs a *session*. Usually it hands back an unpredictable token and remembers who owns it (or signs it so you can't forge one). Later requests send that token back with every click.

What if a developer skips that part and just trusts the URL? Say logging in as `alice` redirects you to `https://store.example/orders?customer=alice`. The developer assumes you only got there because you passed the login form. Of course not! Nothing forces a browser or `curl` to visit `/login` first. Reading `alice` straight from the URL without checking a session is an *authentication bypass*.
