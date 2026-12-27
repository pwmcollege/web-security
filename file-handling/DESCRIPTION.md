Web apps don't keep everything in a database. They accept filenames, organize folders, serve downloads, and unpack archives, and every one of those operations hands user input straight to the operating system.

Code tends to treat a path or archive entry as flat text, while the filesystem itself resolves hierarchy, links, special names, and permissions the moment a file is opened or written.

I'm glossing over supporting layers like DNS, TLS, proxies, and storage backends here. They're all still doing real work, just not work this module is about. Once a filename or archive hits the app, checking what the code expects against what Linux does with it is where file-handling bugs tend to live.
