# Coding rules

## Spacing

Use generous spacing and blank lines in all languages and file types to make
code easy to read and scan.

## Source comments

**Preserve existing comments and commented-out code.** Update them only when a
change makes them inaccurate, and remove them only when explicitly requested.

Do not add new comments or commented-out code unless explicitly requested. Use
clear names and keep explanations in documentation. Preserve required
directives such as shebangs.

## General style

- Write code for human readers using each ecosystem’s standard conventions
  (PEP 8 / `ruff` for Python, PER Coding Style / PSR-12 for PHP, standard
  modern browser JS).

- Keep code flat, direct, and easy to trace top to bottom: use descriptive
  domain names, shallow nesting with early returns, and focused functions.
  Skip speculative abstractions, boilerplate wrappers, dead fallbacks, unused
  fields, and redundant checks that duplicate an existing regex, stdlib call,
  or internal contract. Extract a small helper when the same guard repeats
  several times rather than copy-pasting it.

- Inline values or keep them local unless a constant or top-level variable is
  referenced at least twice. Both `class` and `global` require **necessity and
  explicit approval**; pass state explicitly and prefer plain functions,
  dicts/arrays, lists, and tuples.

## Python

- Target Python 3.14+ syntax and stdlib: f-strings, `pathlib`, `tomllib`, and
  `match`/`case` when clearer.

- Omit annotations and `typing` imports unless explicitly requested. If asked,
  use native `list[...]`, `dict[...]`, `X | Y`, and deferred annotations; never
  use legacy `typing` aliases or `from __future__ import annotations`.

- Run both `ruff check` and `ruff format` with `--target-version py314` on all
  new or changed Python files. Pass extensionless Python shebang executables by
  path; directory discovery skips them.

### Flask challenges

- Create `app` at module scope. Register routes on module-level functions
  with `@app.route(...)` or method decorators such as `@app.get(...)`. Do not
  wrap app construction or route definitions in `create_app()` or `main()`.

- If a Flask server's shebang starts with `#!/usr/bin/exec-suid`, construct the
  app with `root_path="/challenge"` so templates and static files resolve under
  `/challenge`. Otherwise omit `root_path`, normally using `app = Flask(__name__)`.

- Configure each directly executed Flask app's secret with
  `app.config["SECRET_KEY"]` and at least 64 cryptographically random bytes,
  such as `os.urandom(64)` or `secrets.token_bytes(64)`.

- After imports, keep only app construction and module-level variables used by
  application functions above the function definitions. Put other app setup,
  including individual `app.config[...]` assignments, at the bottom of the
  module, after the definitions and before `app.run(...)` when present. For WSGI,
  apply configuration on import; move setup earlier only when import-time
  dependencies require it. Use individual `app.config[...]` assignments, not
  `app.config.update(...)`.

- A directly executed server calls `app.run(...)` at the bottom after registering
  routes, without a `__main__` guard. For a WSGI runner, export the callable it
  expects (e.g., `application = app` for `wsgi:application`); do not call
  `app.run()` on import.

## PHP

- Follow PER Coding Style / PSR-12 on PHP 8.x: clean indentation, idiomatic
  `match`, strict comparisons (`===`, `!==`), and short early returns. Omit
  docblocks or boilerplate that only restate function names or behavior.

- Apply the same constant, top-level variable, `global`, and `class` rules as
  [General style](#general-style): inline single-use values instead of adding
  one-off `const`, `define()`, or top-level variables, and pass state into
  functions rather than using `global`.

- Run `php -l` on every new or changed PHP file (inside the target Docker image
  if PHP is unavailable on the host).

## Page and API routes

Use routes without an `/api/` prefix for rendering HTML templates, such as
`GET /items`. A page route can pass initial data into its template. Put data
endpoints and actions under `/api/`, such as `GET /api/items` for JSON,
`GET /api/items/<id>/download` for a file, or `POST /api/items` to create an item.
Use workspace-relative URLs in browser links, form actions, and fetch calls;
see [Workspace proxy and nginx](INFRASTRUCTURE.md#workspace-proxy-and-nginx).

## Web sources

For HTML/Jinja formatting, follow the project’s [djLint config](.djlintrc).
From the repo root, run `djlint --check path/to/template.html` to see the
formatting diff. `--lint` alone does not check formatting. Use `--reformat` to
apply the diff after checking shared-file scope and reviewing
whitespace-sensitive content.

Keep display logic and nested ternaries out of templates; prepare final strings
and flags in the route or controller.

In JavaScript, prefer local state over top-level globals, query single-use DOM
elements where they are wired rather than piling up top-level lookup constants,
and skip redundant type checks on always-present markup or the app’s own API
responses.

## Markdown

Run `markdownlint-cli2` on the changed guides by path. Check the file count as
well as the diagnostics: a run that matched no files is not a pass.

## Line endings

Use LF for every file executed, built, or mounted on Linux, including `.init`,
`*.sh`, shebang executables, `Dockerfile`, `docker-compose*`, `.dockerignore`,
`*.conf`, `*.py`, `*.yml`, templates, and static assets. Before finishing,
verify all new or changed files contain zero CRLF (`\r\n`) byte pairs.
