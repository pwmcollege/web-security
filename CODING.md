# Coding rules

## General style

Write for someone reading the file from top to bottom. Follow PEP 8 and
Ruff for Python, PER Coding Style and PSR-12 for PHP, and modern browser
conventions for JavaScript.

- Use names from the problem domain. Keep functions focused and nesting
  shallow. Return early when a guard fails.
- Skip speculative abstractions, boilerplate wrappers, dead fallbacks and
  unused fields. Avoid repeating checks already covered by a regular
  expression, a standard library call or an internal contract. Move a guard
  into a small helper when it recurs several times.
- Inline single-use values or keep them local. A constant or top-level
  variable needs at least two references.
- Pass state explicitly. Prefer plain functions, dictionaries, arrays, lists
  and tuples. Use `class` or `global` **only when necessary and explicitly
  approved**.

## Spacing

Use generous spacing in every language and file type. Separate logical steps
with blank lines so readers can scan the file.

## Source comments

Preserve existing comments, commented-out code and required directives such
as shebangs. Update a comment or commented-out block only when a change makes
it inaccurate. Adding or removing comments or commented-out code requires an
explicit request. Choose clear names and put explanations in documentation.

## Python

Use Python 3.14+ syntax and standard library features, including f-strings,
`pathlib`, `tomllib` and `match`/`case` when they improve clarity.

Omit annotations and `typing` imports unless requested explicitly. When
requested, use deferred annotations and native forms such as `list[...]`,
`dict[...]` and `X | Y`. Never use legacy `typing` aliases or
`from __future__ import annotations`.

For each new or changed Python file, set `file` to its path and run both
commands. Include extensionless Python shebang executables by path because
directory discovery skips them.

```sh
ruff check --target-version py314 "$file"
ruff format --target-version py314 "$file"
```

### Flask challenges

Organize the module in execution order.

1. After imports, create `app` at module scope. For a shebang beginning with
   `#!/usr/bin/exec-suid`, use `Flask(__name__, root_path="/challenge")`
   so templates and static files resolve under `/challenge`. Otherwise omit
   `root_path` and normally use `app = Flask(__name__)`. Keep only app
   construction and variables used by application functions above the
   definitions.
2. Define routes on module-level functions with `@app.route(...)` or method
   decorators such as `@app.get(...)`. Keep app creation and routes out of
   `create_app()` and `main()`.
3. Put other setup below the definitions. Assign each `app.config[...]` key
   separately. Do not use `app.config.update(...)`. For direct execution, set
   `app.config["SECRET_KEY"]` to at least 64 cryptographically random bytes
   using a source such as `os.urandom(64)` or `secrets.token_bytes(64)`.
4. For direct execution, finish with `app.run(...)` without a `__main__`
   guard. For WSGI, configure the app on import and export the callable the
   runner expects, such as `application = app` for `wsgi:application`. Move
   setup earlier only if an import-time dependency requires it. Never call
   `app.run()` on WSGI import.

## PHP

Use PHP 8.x with consistent indentation, idiomatic `match`, strict comparisons
(`===`, `!==`) and short early returns. Omit docblocks and boilerplate that
merely repeat a function's name or behavior.

Apply [General style](#general-style) to `const`, `define()`, top-level
variables, `global` and `class`. Keep single-use values inline and pass state
to functions explicitly.

Run `php -l` on every new or changed PHP file. If PHP is unavailable on the
host, run it in the [target workspace image](INFRASTRUCTURE.md#verify-deployment).

## Page and API routes

Render HTML on page routes such as `GET /items`. Omit the `/api/` prefix
and pass initial data into the template when useful.

Put data endpoints and actions under `/api/`.

| Purpose | Example |
| --- | --- |
| Fetch JSON | `GET /api/items` |
| Download a file | `GET /api/items/<id>/download` |
| Create an item | `POST /api/items` |

Use [workspace-relative URLs](INFRASTRUCTURE.md#workspace-proxy-and-nginx)
in links, form actions and `fetch` calls.

## Web sources

Prepare display strings and flags in the route or controller. Keep display
logic and nested ternaries out of templates.

Format HTML and Jinja with the [project djLint settings](.djlintrc). Run
`djlint --check path/to/template.html` from the repository root to review the
formatting diff. Running `--lint` alone skips formatting. Check
[shared files](DEVELOPMENT.md#before-editing-a-challenge-file) and review
whitespace-sensitive content before applying the diff with `--reformat`.

In JavaScript, prefer local state. If you use a DOM element only once, look
it up where you attach the handler. Skip redundant type checks on markup
the page always provides and on responses guaranteed by the application's
own API.

## Markdown

Run `markdownlint-cli2` with the paths of all changed guides. Check the
diagnostics and confirm the reported file count matches the intended set.
A run that matches zero files fails the check.

## Line endings

Use LF for every file executed, built or mounted on Linux. This includes
`.init`, `*.sh`, shebang executables, `Dockerfile`, `docker-compose*`,
`.dockerignore`, `*.conf`, `*.py`, `*.yml`, templates and static assets.
Before finishing, verify that every new or changed file contains zero CRLF
(`\r\n`) byte pairs.
