Turning off uploads closes the obvious way to plant bytes on disk, yet web servers keep logging incoming requests automatically. Standard access logs (like nginx's `combined` format) store the request line, `Referer`, and `User-Agent`, while error logs record bad paths and runtime warnings.

Since a log file is just text on disk, feeding it to `include` makes PHP scan every line for executable tags, and that's *log poisoning*. Even if traversal outside the log folder is blocked, unescaped request data turns a log you can't upload to directly into runnable code.

Working with logs gets messy, since nginx's default escaping rewrites double quotes, backslashes, bytes below `0x20`, and bytes at or above `0x7F` as `\xNN`. Single quotes and common header punctuation pass through untouched. Worse, one malformed PHP snippet stays appended to the file and can trigger parse errors every time that log is included afterward.
