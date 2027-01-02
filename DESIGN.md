# Frontend design

Build the smallest page that makes the challenge mechanic reachable and legible.
The frontend is scaffolding for the lesson, not the lesson itself: a learner
should see the request, form, or response the challenge is about, with nothing
competing for attention. Preserve challenge mechanics as required by
[DEVELOPMENT.md](DEVELOPMENT.md).

A few modules are the exception, where the rendered page is itself the attack
surface. Do not minimize those ad hoc; see [MIGRATION.md](MIGRATION.md).

## No styling layer

- No CSS: no stylesheet, no `<style>` block, no inline `style` attribute. Rely
  on the browser's default rendering, which is already legible and which
  reflows and scales on its own.
- No framework or design system: no Tailwind, no theme tokens, no CDN or
  committed UI asset, no icon library, no web font.
- No decoration: no wordmark, badge, spinner, toast, or dialog added for looks.
  A control exists because the mechanic needs it.

## Document shape

Start every standalone page with these lines, in this order:

```html
<!DOCTYPE html>
<meta charset="utf-8">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>...</title>
```

The empty-data favicon stops the browser's default `/favicon.ico` request,
which would otherwise show up as noise in logs and solves. Give every page a
real `<title>`.

## Semantic markup

- Use real landmarks and headings: `main`, `header`, `article`, `section`, and
  `h1`–`h3` in order. Let structure, not styling, carry the page.
- Give every input a visible `<label>` tied by `for`/`id`, plus `autocomplete`
  and `required` where they apply. A single `<button>` submits a form.
- Announce errors and status with `role="alert"` and `role="status"`, not with
  color or placement.
- Open a secondary form, such as compose or upload, from a `popover` button
  rather than leaving it on the page. Keep the trigger and the form reachable
  by keyboard.

## Templates

- Share a surface with Jinja inheritance: a `layout.html` with named blocks, a
  per-surface template that fills them, and a thin per-challenge template that
  overrides only what differs. Keep display logic and string building in the
  route, not the template (see [CODING.md](CODING.md)).
- Point browser links, form actions, and fetches at workspace-relative `./`
  paths, split between page and `/api/` routes per [CODING.md](CODING.md).
- Expose the hooks a solve, victim, or test depends on as `data-*` attributes,
  and keep their names stable.

## JavaScript

Ship none unless the mechanic needs it. When it does, keep it to a single small
`defer` script, or one inline `<script>` for a self-contained widget, and load
it only on the pages that use it. Query elements where you wire them and avoid
top-level global state (see [CODING.md](CODING.md)).

## Checks

- The page is valid HTML and passes `djlint` (see [CODING.md](CODING.md)).
- It renders in the target image's browser
  (see [INFRASTRUCTURE.md](INFRASTRUCTURE.md)) with no console errors, and every
  form posts to the route it should.
- The challenge mechanic still works end to end: run the solve locally
  (see [WRITEUPS.md](WRITEUPS.md)).
- No CSS, framework asset, icon, font, or unused script slipped back in.
