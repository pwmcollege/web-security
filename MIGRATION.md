# Frontend migration

Use [Frontend design](DESIGN.md) for new pages, even when nearby challenges
still use styled templates. For existing pages, first decide whether the task
includes a frontend conversion. A workspace, image or proxy migration alone
leaves the page and its asset delivery intact.

## Choose the scope

Convert server-side lessons to minimal HTML by default when working on their
frontends. This includes lessons about authorization, injection, request
handling, files, sessions and tokens. The module exceptions below take
precedence.

Defer conversions in these modules until a coordinated pass over the entire
module. Keep their existing pages and assets in place. Avoid reviving a
retired design system.

- `cross-site-scripting`
- `dom-clobbering`
- `file-handling`
- `server-side-exploitation`
- `denial-of-service`

Some lessons depend on the surrounding markup or on the interactions between
pages. For a module conversion, start with the canonical copy and check all
linked variants together. Preserve the differences described in each
challenge's `DESCRIPTION.md`.

## Before editing

Inspect [shared files and links](DEVELOPMENT.md) and identify every affected
challenge. Check the [approval requirements](DEVELOPMENT.md#challenge-integrity)
before testing. When the author explicitly requests and approves a local
solve, run it before and after the conversion using [WRITEUPS.md](WRITEUPS.md).

Record what the page must preserve.

- Keep routes, HTTP methods, status codes and redirects.
- Preserve session, cookie and token handling, including signing and secrets.
- Keep field names, element IDs and `data-*` hooks used by tests, victims or
  solves.
- Preserve every byte that affects the lesson, including specific quotes,
  unescaped values and intentional omissions. Keep `djlint:off` fences
  around sensitive markup.

## Convert and verify

Remove the [styling layer](DESIGN.md#browser-defaults) from the pages in
scope. Drop decorative markup, extra pages, unused mail or drive features,
filters, widgets and their scripts only where the lesson has no use for
them. Keep backend logic in the challenge's own `server`. Avoid introducing
shared backend machinery for a frontend conversion.

Run the [frontend checks](DESIGN.md#checks) for every affected challenge.
Compare the result with the behavior recorded before editing. The same
solution must still work without changes. Report any verification that
remains outstanding.
