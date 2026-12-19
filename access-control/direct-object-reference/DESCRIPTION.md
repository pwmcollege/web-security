You only have three emails in your inbox, but when you click on the second one, your browser asks the server for message number `731`. Where'd that number come from?

Suppose the server keeps everyone's email in the same database and assigns each message a number as it arrives. In that case, your second email could easily have been the 731st to arrive at the server. We call `731` a *direct object reference* because it points straight to the record for that message in the database.

When the server put together your inbox, it checked which messages you were allowed to read, so it might seem silly to repeat that check a moment later when you ask for one of the three messages it just showed you.

The problem is, you can only *click on* those three messages, but you can *ask for* any message you like. If the server takes the message number you give it and returns the email without checking whether you're allowed to read it, you've found an *insecure direct object reference* (IDOR).
