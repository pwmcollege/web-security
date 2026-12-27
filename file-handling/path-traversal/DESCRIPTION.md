Many apps give each account its own folder and check filenames tightly on upload, so `notes.txt` lands right where it belongs. Downloads don't always get the same care. An endpoint often reads a path string from the request and joins it onto the account's folder before opening the file.

On a POSIX filesystem, a path is navigation, not a flat label. The segment `.` means the current directory, and `..` means the parent. From `/srv/data/alice`, appending `reports/../notes.txt` resolves to `/srv/data/alice/notes.txt` (assuming `reports` exists). Repeating `..` walks right out of `alice`'s folder toward `/`. That escape is a *path traversal* vulnerability.

Check who opens the file, because Linux evaluates permissions against the *server's* account, not yours. Safe handlers either map opaque IDs like `deadbeef` to stored files, or resolve the full canonical path and verify it stays inside the intended directory (comparing path components, not raw string prefixes).

---

**Fun fact.** On traditional Unix filesystems, `.` and `..` are real links inside every directory. At `/`, `..` points back to `/` itself, so extra `..` segments past the top of the tree keep resolving from `/`.
