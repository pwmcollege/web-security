Before you hop in the shower, you text your roommate to ask if they've fed the cat. They reply “Nope” and, now that you've reminded them, go feed the cat.

By the time you get out of the shower, the bowl is empty again, the cat is meowing at you, and you've got a text from your roommate saying she hasn't eaten. Naturally, you give her breakfast.

Had you asked on your way *out* of the shower instead of on your way *in*, the cat would've had to settle for one breakfast.

A web server can run into the same problem in the fraction of a second it takes to handle a request. Suppose you click on a photo just as its owner decides to make it private. The server checks that the photo is public, the owner changes the setting, and the server sends you the photo.

Whether you get to see the photo depends on when those two requests overlap. We call this a *time-of-check to time-of-use* (TOCTOU) race condition because the permission changed between the moment the server checked it and the moment it acted on the result.
