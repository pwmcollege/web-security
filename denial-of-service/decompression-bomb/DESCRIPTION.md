Storing a million copies of the letter `A` doesn't have to take a million bytes. Lossless compression looks for repetition and structure in data, encodes it more compactly, and reconstructs the exact original bytes when unpacked later.

A *decompression bomb* takes advantage of that ratio. A small compressed upload can require a huge amount of CPU time, storage, and (depending on the archive format) memory once the server unpacks what's inside. People usually call them "ZIP bombs," though compressed TAR archives can cause the same kind of damage.

If an upload check measures only the *compressed* size, a tiny file can slip past the limit. When unpacked, it expands far beyond what the server can handle.
