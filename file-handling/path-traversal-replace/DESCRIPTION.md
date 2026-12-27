Rejecting bad paths outright isn't always what developers do. Some strip traversal substrings out of the input before joining it onto a base directory, hoping ordinary filenames keep working.

A single non-recursive replacement edits text instead of checking what the result means. Removing a substring pulls the characters on either side of it together. That can create a fresh match the filter already passed.

Consider a toy filter that removes `pwn` once from a string. Hand it `ppwnwn`, and removing the middle `pwn` snaps the leftover edges together into `pwn`, untouched. When a rewritten path goes straight to disk without another check, the OS opens whatever string came out the other end.
