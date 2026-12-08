# Coding rules

## Source comments

Do not put comments or commented-out code in source files. Use clear names and
keep explanations in documentation. Preserve required directives such as
shebangs.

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

### Flask challenges

- Create `app` at module scope. Register routes on module-level functions
  with `@app.route(...)` or method decorators such as `@app.get(...)`. Do not
  wrap app construction or route definitions in `create_app()` or `main()`.

- Use `app = Flask(__name__)` when Flask can find resources beside the module.
  For an `exec-suid` entry point, use
  `app = Flask(__name__, root_path="/challenge")` so templates and static files
  resolve under `/challenge`. Other launchers may need the explicit root too.

- A directly executed server calls `app.run(...)` after registering routes.
  A `__main__` guard may wrap startup, not app construction. For a WSGI runner,
  export the callable it expects (e.g., `application = app` for
  `wsgi:application`); do not call `app.run()` on import.

## Page and API routes

Use routes without an `/api/` prefix for rendering HTML templates, such as
`GET /items`. A page route can pass initial data into its template. Put data
endpoints and actions under `/api/`, such as `GET /api/items` for JSON,
`GET /api/items/<id>/download` for a file, or `POST /api/items` to create an item.
Use workspace-relative URLs in browser links, form actions, and fetch calls;
see [Workspace proxy and nginx](INFRASTRUCTURE.md#workspace-proxy-and-nginx).

## Web sources

For HTML/Jinja formatting, follow the project’s [djLint config](.djlintrc),
including its DOCTYPE spelling. From the repo root, run
`djlint --check path/to/template.html` to see the formatting diff. `--lint`
alone does not check formatting. Use `--reformat` to apply the diff after
checking shared-file scope and reviewing whitespace-sensitive content.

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
