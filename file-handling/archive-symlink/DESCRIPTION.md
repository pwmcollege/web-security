Sending a folder full of files one request at a time is clumsy, so web apps often accept an *archive* instead. Formats like `zip` and `tar` bundle files and directory structure together into a single upload that the server unpacks on disk.

Archives store more than raw file bytes, too. Each entry includes a path and metadata describing whether it's a normal file, a directory, or a *symbolic link* (a special entry that points to another path on disk).

If an extractor recreates a symbolic link without checking where it points, later reads or writes through that link can escape the extraction folder. Executable permission bits and modification timestamps can make the trip inside archive metadata as well.
