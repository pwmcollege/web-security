An app doesn't have to show you a link to hand over a record. When a handler skips ownership checks, the only barrier left is figuring out which identifier to ask for.

That barrier drops fast with *sequential identifiers*, where each new row gets the next integer in line. Databases generate them effortlessly and they read nicely in logs. Create one record to get `1337` and another a week later to get `1340`, and you already know `1338` and `1339` sit right between them.

Sequential IDs aren't broken by themselves. When every route verifies ownership, guessing `1338` only earns a refusal. Teams still avoid exposing them in public URLs when they don't want to leak activity counts. Authorization is what keeps records private, linked or not.
