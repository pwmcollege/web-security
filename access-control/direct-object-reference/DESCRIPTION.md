You have three support tickets open on some site. You click the second one, and your browser requests `/tickets/1337`. Wait, `1337`? Why isn't it `2`?

Most apps dump everyone's tickets in one database table and number each row as it arrives. Your second ticket just happened to be number `1337` overall! Since `1337` points straight at that internal record, we call it a *direct object reference*.

Now think about how a developer builds that page. They already filtered the ticket list to only show *yours*. When you click a link a second later, it's easy to forget to check ownership again! You can only click those three links, sure, until you change `1337` to `42` and ask directly. Returning someone else's record without checking ownership is an *insecure direct object reference* (IDOR).
