# Frontend migration

The project is moving every challenge's frontend to the minimal standard in
[DESIGN.md](DESIGN.md). This guide is for an agent converting an existing
challenge, or building a new one next to older styled ones: it says what to
strip, what to keep, and which modules to leave alone for now.

## Default: strip to minimal

When a challenge's lesson is server-side — authorization, injection logic,
request or file handling, session and token handling — the page is scaffolding.
Convert it to the [DESIGN.md](DESIGN.md) shape:

- Remove the styling layer: CSS files and `<style>` blocks, theme tokens,
  Tailwind and any CDN or committed UI asset, icon libraries, and web fonts.
- Remove decorative markup and any feature the lesson never exercises: extra
  pages, unused mail or drive features, filters, widgets, and the JavaScript
  that only drove them.
- Keep the backend in the challenge's own `server`; do not pull in shared app
  machinery the lesson does not need.

## Keep the mechanic byte for byte

Trimming is a refactor, not a rewrite. The solve must still pass unchanged in
meaning. Preserve:

- Routes and their methods, status codes, and redirects.
- Session, cookie, and token handling, and any signing or secret.
- The `data-*` hooks and element names a solve, victim, or test relies on.
- Any exact byte a lesson turns on, such as a quote character, an unescaped
  value, or a dropped attribute. When a challenge marks such a spot, for
  example with a `djlint:off` fence, leave it.

Verify by running the solve locally before and after (see
[WRITEUPS.md](WRITEUPS.md)), and check shared and linked files first (see
[DEVELOPMENT.md](DEVELOPMENT.md)).

## Leave the UI-as-surface modules for later

Some lessons live in the rendered page itself, where the markup around an
injection point, a clobbering surface, or a realistic multi-page app is the
thing being attacked. `cross-site-scripting` is the clearest case;
`dom-clobbering`, `file-handling`, `server-side-exploitation`, and
`denial-of-service` still ship styled surfaces too.

Do not minimize these one challenge at a time. When a module is converted, do
it as one deliberate pass so its variants stay comparable, starting from the
canonical copy and letting its linked challenges follow (see
[DEVELOPMENT.md](DEVELOPMENT.md)), and preserving the per-challenge deltas each
`DESCRIPTION.md` calls out. Until that pass, leave the existing pages as they
are, and do not restyle them toward any retired design system either.

## For agents: default to less

A plain page is the finished state, not a first draft. Do not add a stylesheet,
a framework, an icon, a font, or JavaScript to make a challenge look polished,
and do not reintroduce them while editing one. When you build or convert a
challenge, match the minimal conventions in [DESIGN.md](DESIGN.md) rather than a
remembered picture of a full web app.
