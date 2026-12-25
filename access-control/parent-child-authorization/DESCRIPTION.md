Once an application manages lots of related records, assigning permissions to every single item becomes difficult to maintain. Instead, apps often attach access rules to a *parent* container, so each *child* item inside inherits permissions from the parent it belongs to. Granting someone access to one parent automatically covers all of its children.

That model introduces an extra relationship to verify whenever a request names both a parent and a child. Suppose you have access to parent `42`, and a request names both parent `42` and child `31337`, where `31337` actually belongs to parent `99`.

- Can you access parent `42`? Yes.
- Does child `31337` exist? Yes.

If the server checks those two conditions separately and doesn't verify that `31337` actually belongs under `42`, parent authorization ends up exposing children that live somewhere else entirely.
