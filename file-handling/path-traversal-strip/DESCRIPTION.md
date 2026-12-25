Developers routinely trim unwanted characters off the start and end of a string before using it, like stripping stray spaces around a name. That same habit shows up in path filters, trimming disallowed characters off both ends before passing the result along.

Think of trimming `"x"` from both ends of `"xxhelloxx"`. You get `"hello"`, while `"hexxllo"` comes back untouched because the `"x"` characters sit in the middle, not on the edges.

Because ordinary names come out clean and obvious unwanted prefixes or suffixes disappear, the filter looks reasonable during casual testing. The filesystem, though, only cares about the final string it receives after trimming finishes.
