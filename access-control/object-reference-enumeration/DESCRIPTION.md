Okay, so your friend caught on and started picking order numbers randomly. Now you get order `314`, and next week you get `042`. Can't track sales anymore!

Wait a second. Why is there a zero in front of `42`?

Because the store only uses three digits! Every possible order number lives somewhere between `000` and `999`. Sure, you can't predict the next one. There are only a thousand of them total, though! A quick loop in Python or bash can try all of them in seconds, which we call *enumeration*.
