Unpacking a stranger's archive sounds harmless when you give it a scratch folder. Do the work, grab the files, and delete the folder later. Any mess stays in the box!

An archive doesn't just list bare filenames, though. Every entry carries a *path*, and the extractor resolves that path to decide where to write the bytes. When an entry writes outside the extraction folder, unpacking turns into an *arbitrary file write*. That flaw is called *Zip Slip*. (Despite the name, it hits `tar` archives too!)
