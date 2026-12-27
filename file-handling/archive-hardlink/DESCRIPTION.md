Files on a POSIX filesystem live behind an *inode*, while directories map names to inode numbers. A symbolic link holds a path string and redirects on open. A *hard link* is a peer directory entry pointing directly at the exact same inode.

TAR archives support hard-link entries beside regular files and symlinks. Per the format's intent, a hard link's target names another archive member inside the extraction root. Vulnerable extractors hand that target directly to the OS without validating it. Even if an extractor blocks symlinks in ZIP and TAR and checks every member's destination path, that second field slips past name-only checks.

Once created on disk, `O_NOFOLLOW` and regular-file checks let a hard link right through. It truly *is* a regular file, and only the inode's `st_nlink` count increments. Hard links can't cross filesystems or normally target directories, limiting extraction links to files on the same mount when permissions allow.

---

**Fun fact.** The Unix call to remove a file is named `unlink`, not `delete`, for this exact reason. Removing one entry only decrements the inode's link count. Linux frees the data blocks once the last link is gone and nothing holds the file open.
