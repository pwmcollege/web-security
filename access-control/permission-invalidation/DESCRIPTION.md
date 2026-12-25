Let's tweak that university example! This time, when `jdoe` graduates and gets deleted, the course site cleans up properly. When the new `jdoe` logs in, their class list and grading queue are completely empty.

Back when you were a TA, though, your professor kept grades in a shared spreadsheet. On day one, they copied every TA's username onto the sheet's own share list. Deleting your account in the main app never touched that copy! So the new `jdoe` still gets into the spreadsheet.

That's the headache with *permission invalidation*. Anytime permissions get copied into another table, cache, or service, you have to revoke *those* copies too when access goes away!
