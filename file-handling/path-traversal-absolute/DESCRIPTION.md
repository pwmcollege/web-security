This time, the filter doesn't try to rewrite or clean up the path at all. If it spots `..` anywhere in the input, it rejects the entire request before touching the filesystem. A normal request like `docs/readme.txt` still works because it's a *relative* path, meaning it names a location starting from a base directory the server already chose.

As long as the lookup truly starts inside that base directory, a relative path without parent-directory jumps can only walk downward into its subdirectories.

That guarantee depends on how the language and operating system actually join a base directory with a requested path. Passing an unexpected kind of path into a join function doesn't always stay anchored to the base directory.
