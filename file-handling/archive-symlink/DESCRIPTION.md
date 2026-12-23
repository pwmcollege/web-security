Shipping a folder full of files is clumsy when you send them one by one. An *archive* bundles the files and their directory structure into a single file. Extract it somewhere else, and the whole layout comes back intact.

Formats like `zip` and `tar` store more than raw file bytes. Each entry includes a path and metadata about the file itself, so the extractor knows what to recreate on disk.

---

**Fun fact.** Archives can preserve things you don't see inside the file contents. Executable scripts stay executable because their permission bits are saved too. Modification timestamps make the trip as well, and some archive formats can even record symbolic links pointing to another path.
