Developers often collapse `.` and `..` in a path string, then check whether the result starts with the user's base directory, trusting that combination to lock requests inside one folder. Yet lexical normalization doesn't resolve symlinks on disk, and a raw prefix check hides a second trap.

On Linux, `/srv/data/bob-backup/budget.csv` begins with the exact characters `/srv/data/bob`. Even though that backup folder sits beside the user's directory as a separate sibling, stepping up once lets you enter it. Character-by-character matching sees a valid prefix because nothing checks for a `/` boundary after the folder name.

Real containment starts by resolving symlinks alongside `.` and `..`, so you're judging the target Linux will open. After that, compare whole path segments with a path-aware helper, or verify the resolved path equals the base directory or begins with it plus `/`.
