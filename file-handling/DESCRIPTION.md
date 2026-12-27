Web apps don't keep everything in a database. They accept filenames, organize folders, serve downloads, and unpack archives. That hands user input straight to the operating system.

Code often treats a path or archive entry as flat text, while the filesystem resolves hierarchy, links, special names, and permissions at the moment a file is opened or written.

Supporting layers like DNS, TLS, proxies, and storage backends stay out of the way here. Once a filename or archive hits the app, checking what the code expects against what Linux does with it exposes where file-handling bugs live.
