Single-file uploads are easy to keep contained. The server ignores the client's filename and stores bytes under a random ID like `deadbeef`. Archive extraction breaks that habit by joining an extraction root with each member's stored path to preserve nested folders.

Archive headers don't keep member names inside the destination folder. Even when an extractor rejects links or leading slashes, a relative name carrying `..` segments can climb out when joined and written.

That makes unpacking an *arbitrary file write*, known as *Zip Slip*. Unlike read-only traversal, writing lets attacker-controlled bytes create or overwrite files wherever the server process has write permission. Any file read back later can be modified.

---

**Fun fact.** Despite the name, Zip Slip isn't unique to ZIP files. TAR and its compressed variants expose the same flaw whenever an extractor trusts member paths without checking where the resolved write lands.
