# CODING.md

Coding style, formatting, and line-ending rules for all source files.

## Python

- **Python 3.14+ Idioms:** Target Python 3.14+ syntax and stdlib idioms (f-strings, `pathlib`, `match`/`case` when clearer, `tomllib`).
- **No Typing Unless Explicitly Asked:** Omit type annotations and `typing` imports unless explicitly requested. When annotations are requested, use Python 3.14+ native syntax (`list[...]`, `dict[...]`, `X | Y`, native deferred annotations)—never legacy `typing` aliases or `from __future__ import annotations`.
- **Minimal Code:** Write the simplest direct implementation. Omit unnecessary defensive checks, redundant validation, boilerplate wrappers, and speculative error handling.
- **No `class` Without Approval:** Do not define classes unless strictly necessary and **explicitly approved**. Use functions, dicts, lists, and tuples.
- **No `global` Without Approval:** Do not use `global` unless unavoidable and **explicitly approved**.
- **Variables:** Do not add module-level variables unless referenced at least twice; prefer inline expressions or local variables.
- **Block Spacing:** Put a blank line between distinct logical steps and control-flow blocks (`if`/`else`, `for`, `while`, `with`, `try`/`except`, and `return` after multi-line setup).
- **Lint & Format (`ruff`):** Run `ruff check` and `ruff format` targeting `py314` on all modified or new Python files. Pass extensionless Python shebang executables explicitly by path, since `ruff check .` skips files without a `.py` suffix.

## Web Source Formatting (HTML / Jinja2 / CSS / JS)

- **HTML / Jinja2:** Separate major sections (`<header>`, `<main>`, `<dialog>`, `{% block %}`, `{% if %}`, `{% for %}`) with blank lines.
- **CSS:** Separate rule sets, `@layer`/`@utility` blocks, and `@media`/`@container` queries with blank lines.
- **JavaScript:** Separate functions, event listeners, and control-flow blocks (`if`/`else`, `for`, `try`/`catch`, `return` after setup) with blank lines. Prefer local state over top-level globals.

## Line Endings (LF Only — Windows Safety)

- **LF (`\n`) Mandatory:** Every file executed, built, or mounted on Linux (`.init`, `*.sh`, shebang executables, `Dockerfile`, `docker-compose*`, `.dockerignore`, `*.conf`, `*.py`, `*.yml`, templates, static assets) must use **LF**, never **CRLF (`\r\n`)**.
- Before finishing, verify modified or created files contain zero `\r\n` bytes.
