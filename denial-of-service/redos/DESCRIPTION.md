Regular expressions (regexes) let you match text by pattern instead of searching for an exact string. Tools like `grep` use them to scan logs, and web apps use them to validate fields or filter searches.

Many regex engines evaluate patterns using *backtracking*. When part of a match fails, the engine backs up and tries another way of splitting the input. When a pattern lets the matcher split the same failing input in many different ways, the number of attempts can grow super-linearly (often exponentially) as the input gets longer.

That's a *regular expression denial of service* (ReDoS). Here, Gunicorn runs 4 synchronous worker processes. When a regex takes long enough to match or fail, it ties up a worker inside the matcher. Keep all 4 workers occupied, and ordinary requests pile up behind them.
