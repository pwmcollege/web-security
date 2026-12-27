Passing command arguments as an array skips the shell, so `;`, `|`, and `$` can't launch extra commands. Even so, the target binary receives every string in `argv`. It decides for itself which entries look like options.

On Linux, GNU utilities permute options across the command line unless `POSIXLY_CORRECT` is set, so a leading `-` can be parsed as a flag even after earlier arguments. If you search for `pwn` with `grep` using a filename like `-r` or `--help`, GNU `grep` treats it as an option instead of opening a file. Strict POSIX and BSD tools stop flag parsing at the first non-option operand. When a command offers flags that invoke helpers or write chosen paths, *argument injection* (or *option injection*) lets a filename control the tool.

Insert `--` before untrusted filenames whenever the tool supports it, or prefix relative names with `./` so leading dashes won't parse as flags.

---

**Fun fact.** POSIX filenames allow almost any byte except `/` and a null byte, making `-r` completely legal on disk. Because the kernel passes raw `argv` strings to the process, every program decides for itself how to separate flags from filenames.
