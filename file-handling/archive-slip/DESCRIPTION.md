Unpacking an uploaded archive into a temporary scratch folder feels safe at first glance. You create a fresh directory, extract the archive inside it, read whatever files you need, and delete the folder when you're done so nothing leaks into the rest of the server.

An archive doesn't just store bare filenames, though. Every entry carries a *path*, and the extractor resolves that path to decide where on disk to place each file entry. If the extractor doesn't confirm that the final destination stays inside the scratch folder, an entry can break out and write somewhere else entirely.

That turns ordinary unpacking into an *arbitrary file write*, a vulnerability known as *Zip Slip*. Despite the name, it isn't specific to `zip` files. The exact same flaw affects `tar` archives and other archive formats too.
