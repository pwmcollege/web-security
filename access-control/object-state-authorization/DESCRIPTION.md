So far, every bug we've looked at has been about *whose* stuff you're grabbing. Ownership isn't the only rule that matters, though!

Your professor grades your final exam on Monday. A few classmates take a makeup on Thursday, so grades stay hidden until Friday. On Tuesday, you open the portal. It's *your* exam, and the score is already in the database. Should you get to see it? No! Access here depends on the record's *state* (released vs. unreleased), not just who owns it.

In general, deciding whether a user can perform a given action on a given object is *object-level authorization*. (That covers ownership, roles, state, all of it.) IDORs are one slice of that, and getting these checks wrong is *broken object-level authorization* (BOLA).
