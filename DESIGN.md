# Frontend design

Build the smallest page that lets a learner see and use the request, form or
response the lesson covers. Apply this standard to new pages and to pages
being converted. Check [Frontend migration](MIGRATION.md) before changing
an existing surface. Some lessons depend on the rendered page itself.

## Document shape

Start every standalone page with these five lines in order.

```html
<!DOCTYPE html>
<meta charset="utf-8">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>...</title>
```

Replace `...` with a meaningful page title. The empty data URL prevents a
separate request for `/favicon.ico` from appearing in logs and test traffic.

## Browser defaults

Let the browser render, scale and reflow the page. Leave out stylesheets,
`<style>` blocks and inline `style` attributes. Skip frameworks, Tailwind,
theme tokens, UI assets from a CDN or the repo, icon libraries and web fonts.

Keep only controls the lesson needs. Omit decorative wordmarks, badges,
spinners, toasts and dialogs.

## Markup and forms

- Use `main`, `header`, `article` and `section` to group related content.
  Keep headings in order from `h1` through `h3`.
- Give each input a visible `<label>` with a `for` matching the input's `id`.
  Set `autocomplete` and `required` where applicable. Use one submit
  `<button>` per form.
- Open secondary forms such as compose or upload from a `popover` button.
  Make both the trigger and the form reachable by keyboard.
- Announce errors with `role="alert"` and updates with `role="status"`.
  Color and placement alone cannot communicate these changes reliably.

## Templates and scripts

Share layouts through Jinja inheritance. Define named blocks in `layout.html`,
fill them in a template for each shared page and override only the differences
in a thin challenge template. Prepare display values and strings in the route.

Use workspace-relative paths for links, form actions and fetches. Follow
[CODING.md](CODING.md) for page and API routes. Keep the `data-*` attributes
used by tests, victims and solves stable.

Only add JavaScript when the lesson needs it. Load one small script with
`defer` on the pages that use it, or one inline `<script>` for a self-contained
widget. Query elements where you wire them and keep state local.

## Checks

1. Validate the HTML and run the [djLint checks](CODING.md). Check for stray
   styles, UI assets, icons, fonts and unused scripts.
2. Follow [deployment verification](INFRASTRUCTURE.md#verify-deployment).
   In the image's Chromium, check for console errors and verify each form's
   method and destination within the
   [approved scope](DEVELOPMENT.md#challenge-integrity).
3. Verify end-to-end behavior with a [local solve](WRITEUPS.md) only when
   the author explicitly requests and approves it. Report any checks left
   unverified.
