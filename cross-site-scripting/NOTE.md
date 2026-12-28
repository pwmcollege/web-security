# App design variants in this module

Maintainer note for restyling this module. It records which challenges share a
surface, which file is the canonical copy, and which differences are the lesson
and must survive any redesign. It is not learner-facing and states no rules of
its own. Follow [DESIGN.md](../DESIGN.md) for visual conventions,
[DEVELOPMENT.md](../DEVELOPMENT.md) before touching a shared or linked file, and
[CODING.md](../CODING.md) for formatting.

## The two apps

Every challenge here renders one of two surfaces.

**Incognito** is a single-page ephemeral messenger. One `msg` input, one bubble
that displays it, one share affordance. The reflected, DOM, mutation, and filter
tracks all use it, because a one-field app makes the injection point obvious.

**pwnpost** is a multi-page feed with accounts, drafts, and publishing. It needs
`layout.html`, `login.html`, and `register.html` alongside `index.html`, and it
carries a victim that logs in rather than one that only visits. The stored track
and `inject-dangling` use it, because those lessons need a second user.

## Canonical copies

A restyle should start from the canonical file and let the links follow.

- **Incognito, server-rendered bubble.**
  `inline-reflect-alert/templates/index.html`, linked from
  `inline-reflect-cookie`, `reflect-log`, and `reflect-side-channel`.
- **Incognito, blocklist variant.**
  `filter-encoding/templates/index.html`, linked from `filter-style`,
  `filter-animation`, `filter-dom`, `filter-apis`, `filter-unicode`, and
  `filter-mismatch`.
- **Incognito, nonce-styled variant.**
  `filter-stylesheet/templates/index.html`, linked from `filter-shadow`,
  `filter-mini-boss`, and `filter-boss`.
- **Incognito, sanitized variant.** `mxss-table/templates/index.html`, linked
  from `mxss-namespace` and `filter-sanitizer`.
- **pwnpost.** `stored-post/templates/*.html`, linked from `stored-keylogger`.
- **Generic reflect server.** `inline-reflect-cookie/server`, linked from
  `dom-hash`, `dom-query`, `dom-postmessage`, `inline-reflect-unquoted`,
  `inline-reflect-textarea`, and `inline-reflect-href`.
- **Nonce and CSP server.** `reflect-script/server`, linked from
  `reflect-script-literal` and `reflect-json-parse`.
- **Flag-cookie victim.** `inline-reflect-cookie/victim`, linked from most of
  the Incognito track.
- **Admin-login victim.** `stored-post/victim`, linked from the stored track.

`stored-svg` keeps its own copy of all four pwnpost templates. Treat it as a
third pwnpost instance when restyling rather than assuming it tracks
`stored-post`.

Two `.init` variants decide whether the victim browser can reach the outside
world. `inline-reflect-cookie/.init` leaves networking open; `inline-reflect-alert/.init`
and `reflect-side-channel/.init` put the victim in an isolated namespace. Which
one a challenge links is part of its lesson, so never swap one for the other
while restyling.

## Deltas that are the lesson

Each challenge's `DESCRIPTION.md` is the source of truth for what it teaches.
The items below only flag the template or server details a restyle must not
normalize away; they say nothing about how a challenge is solved. When in doubt,
preserve the exact byte and read the description.

- Whether the reflected value is marked `|safe`, and where it lands (a quoted
  `value`, an unquoted one, raw-text content, an `href`), varies per challenge
  and is fixed. Keep each as it is; do not unify them.
- `inline-reflect-unquoted` drops `disabled` on that field. Keep it dropped.
- The unquoted `value` in `inline-reflect-unquoted` sits inside a
  `{# djlint:off #}` fence, because `djlint --reformat` would re-quote it. Leave
  the fence and do not hand-tidy that element.
- The quote character wrapping the reflected value in `reflect-script`,
  `reflect-script-literal`, and `reflect-json-parse` is fixed per challenge.
  Keep each exactly.
- `inject-dangling` keeps the search field, the token panel, and the trailing
  single-quoted attribute adjacent and on one physical line, inside a
  `{# djlint:off #}` fence. That exact layout is load-bearing: `djlint --reformat`
  would split those attributes across lines, so leave the fence and do not
  reorder, reindent, or switch that attribute to double quotes. Match the
  pre-trim original. It is also the only pwnpost page whose inline script carries
  a nonce, which is why its `layout.html` is an independent copy.
- `dom-hash`, `dom-query`, and `dom-postmessage` share a shell and differ only in
  the sink. Keep `#messageBox`, `#emptyState`, `#bubbleRow`, and `#craftForm`
  wired as they are.
- `inline-reflect-href` and `filter-sanitizer` have victims that act on a link,
  by `#messageLink` and `#messageBox a`. Renaming either selector or removing
  the link breaks them.
- The filter servers describe their own rules in `DESCRIPTION.md`. Changing the
  markup around the reflected value can invalidate a published rule list.

Four of the Incognito templates still carry `method="GET"` on the compose form,
which `djlint` wants lowercase. That is inherited from
`inline-reflect-alert/templates/index.html` rather than deliberate. Fix it
across the family in one pass instead of one challenge at a time, so the copies
stay comparable.

## Code fences in descriptions

The eight original descriptions in the Reflected XSS section carry no fenced
example at all, while `dom-hash`, `dom-query`, and `mxss-table` each open with
one. The newer reflected challenges add fences selectively, under one rule: a
fence earns its place when it shows parser or browser behavior on an input that
is not the answer, and it is dropped when it would reproduce the shape of the
server's own line.

That is why `inline-reflect-textarea` and `inline-reflect-href` have fences
(inert markup, and a scheme that is not the one wanted) while
`inline-reflect-unquoted` carries its example inline instead: a fenced block
there would reproduce the live template's own structure too closely.

## Styling debt

Both apps predate the current [DESIGN.md](../DESIGN.md). They use a zinc palette
with hardcoded arbitrary values such as `max-w-[37.5rem]` and
`text-[0.9375rem]`, they have no `theme.css`, and they load Tailwind from the
CDN shim rather than a theme partial. Other modules have started moving to the
`ink` / `muted` / `field` tokens with a `theme.css` under `templates`.

New challenges in this module intentionally match the existing apps instead of
the newer convention, so that one pass can convert every variant together. When
that pass happens, convert a canonical file first, verify its linked challenges,
then move to the next row of the table above.
