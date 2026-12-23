Web apps deal with files constantly. A site might serve a document, save an upload, unpack an archive, or load a file straight into a page. Usually that's fine. Things get interesting when the filename, path, or location comes from you!

The operating system doesn't know what an app *meant* to do. It just opens, writes, or loads whatever target the app passes along. When that trust is misplaced, file handling can expose private data, overwrite files that shouldn't change, or steer what the app runs.
