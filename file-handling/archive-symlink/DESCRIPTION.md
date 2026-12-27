Archives store more than file bytes. Alongside names and permissions, formats like ZIP and TAR can carry *symbolic links* (symlinks). A symlink is a directory entry whose payload is a target path, either relative or absolute. They're genuinely useful. An entry named `current` can alias `release-42` right beside it without storing two copies.

Upload handlers often validate every entry's own name strictly, rejecting leading slashes, backslashes, `..`, and reserved names. The link target is a second path sitting inside that entry, and name checks never inspect it. Some extractors block links in one format while accepting them in another.

Once a symlink lands on disk unchecked, opening it without refusing links tells Linux to follow the stored target automatically. That target can point to another file in the same directory or somewhere else on the filesystem entirely.
