# Coding rules

## Python

- Target Python 3.14+ syntax and stdlib: f-strings, `pathlib`, `tomllib`, and
  `match`/`case` when clearer.

- Omit annotations and `typing` imports unless explicitly requested. If asked,
  use native `list[...]`, `dict[...]`, `X | Y`, and deferred annotations; never
  use legacy `typing` aliases or `from __future__ import annotations`.

- Use the simplest direct implementation. Skip speculative error handling,
  redundant validation, unnecessary defensive checks, and boilerplate wrappers.

- Both `class` and `global` require **necessity and explicit approval**. Prefer
  functions, dicts, lists, and tuples. Inline values or keep them local unless
  a module-level variable is referenced at least twice.

- Separate logical steps and control-flow blocks (`if`/`else`, `for`, `while`,
  `with`, `try`/`except`) with blank lines, including before `return` after
  multi-line setup.

- Run both `ruff check` and `ruff format` with `--target-version py314` on all
  new or changed Python files. Pass extensionless Python shebang executables by
  path; directory discovery skips them.

## Web sources

Use blank lines between:

- **HTML/Jinja:** major sections (`header`, `main`, `dialog`, template blocks,
  conditionals, loops).
- **CSS:** rule sets, `@layer`/`@utility` blocks, and `@media`/`@container`
  queries.
- **JS:** functions, event listeners, and control-flow blocks (including before
  `return` after setup). Prefer local state over top-level globals.

## Markdown

Run `markdownlint-cli2` on the changed guides by path. Check the file count as
well as the diagnostics: a run that matched no files is not a pass.

## Line endings

Use LF for every file executed, built, or mounted on Linux, including `.init`,
`*.sh`, shebang executables, `Dockerfile`, `docker-compose*`, `.dockerignore`,
`*.conf`, `*.py`, `*.yml`, templates, and static assets. Before finishing,
verify all new or changed files contain zero CRLF (`\r\n`) byte pairs.
