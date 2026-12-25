Web applications deal with files constantly. A site might serve a document back to a browser, save an uploaded file to disk, unpack an archive someone submitted, or load a file straight into a page. When the path comes strictly from the application itself, that usually behaves just as expected.

Things become risky as soon as the filename, path, or location comes from user input. The operating system has no idea which folder or file the application *meant* to use. It simply opens, writes, or loads whatever target the server passes along, using the server process's own permissions.

When that trust is misplaced, a file-handling bug can expose private files from elsewhere on the system, overwrite files that were never supposed to change, or influence what code the application loads and runs.
