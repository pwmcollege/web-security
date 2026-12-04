# DESIGN.md

Repository-wide frontend rules for web tools and apps (except where specific challenge mechanics require otherwise per [DEVELOPMENT.md](DEVELOPMENT.md)). Keep all rules, tokens, and class names app-agnostic.

## Hard Rules (Stop & Request Approval First)

1. **Tailwind CSS v4 Only:** Use stock Tailwind utilities directly in templates (`rem`/`em` scale required so UI scales across screens and `16px`/`32px` browser zoom).
2. **Explicit Approval Required For:**
   - New custom CSS rules, `@utility`/`@layer` blocks, or inline arbitrary `[...]` values in HTML (CSS-only primitives Tailwind cannot express—`anchor-name`, `forced-colors`, `safe-area-inset-*`, `<dialog>` bounds—belong in theme CSS, not HTML class brackets).
   - New `@theme` colors/tokens, raw palette classes (`zinc-*`, `red-*`), or hardcoded hex values.
   - Any inline `<svg>` or icon library other than Lucide.
3. **App-Agnostic Naming:** Never name CSS classes, custom properties, container names, or rules after specific apps. Use generic role names (`site-header`, `brand-dot`, `workspace`, `action-menu`, `list-row`).
4. **Internal CDN in Committed Code:** Local prototypes may use public CDNs, **but committed code must load assets exclusively from the internal CDN** (`https://cdn.internal/` on internal hosts, falling back to the relative `./assets/` proxy for `fonts/geist.css`, `tailwind/tailwind.min.js`, `lucide/lucide.min.js`, `motion/motion.min.js`).

## Tokens & Typography

- **Canvas & Font:** White canvas (`bg-white`), Geist sans-serif, generous whitespace, functional copy; no decorative footers, slogans, or filler badges.
- **Approved `@theme` Palette:** `ink`, `muted`, `field`, `edge`, `rule`, `danger`, `danger-surface`. Derive tints/shades via opacity (`text-ink/75`, `hover:bg-ink/85`, `hover:bg-field/55`, `bg-muted/50`). Compile theme CSS via `<style type="text/tailwindcss">` following the reference `@theme` + `@layer base` setup in [theme.css](authentication-access-control/session-in-url/static/style/theme.css)—do not leave legacy `:root` CSS in `<link href="./static/style.css">` alongside Tailwind v4.
- **Theme Structure & Paths:** Keep tokens, base rules, and reusable component rules in an included CSS partial; put layout-specific Tailwind utilities in the template. Use `templates/theme.css` for a standalone UI. When independent UIs share a template root, scope each theme under `templates/<surface>/theme.css` using a stable role name, not a product name. Keep class and token names app-agnostic. Do not rename an existing shared theme just to restyle a different surface.
- **Reject on Sight:** Pill/background/shadowed `<header>` chrome, `shadow-floating` on grounded inputs/bars (reserve shadows for floating overlays/menus), raw hexes/palette colors, arbitrary HTML `[...]` brackets, `min-h-11 rounded-full` on inline anchors, and `enabled:` on `<a>`.
- **Static Class Names Only:** Always write complete static Tailwind utility names in templates and JS (`shadcn/require-static-classes`)—never concatenate dynamic class strings (e.g., `` `bg-${kind}-50` ``).
- **Destructive Actions:** Use `.destructive` (`text-danger hover:bg-danger-surface disabled:hover:bg-transparent focus-visible:outline-danger`) so destructive buttons and anchors share identical styling while disabled buttons stay inactive.
- **Breakpoints & Units:** Use `rem`/`em` and stock container variants (`@max-3xl`, `@max-md`, `@max-xs`, `@max-3xs`).

## Concentric Rounding Scale

Match inner radii to container padding ($r_{\text{inner}} \approx r_{\text{outer}} - \text{padding}$) using stock Tailwind radii. Use `rounded-full` only for circular icon triggers/avatars, badges/pills, single-line toasts, filled pill buttons (`min-h-11`), and pill textfields:

| Surface | Outer Radius | Padding | Inner Radius |
| :--- | :--- | :--- | :--- |
| Floating dialogs, popovers, drop panels | `rounded-3xl` (`1.5rem`) | `p-2` (`0.5rem`) | `rounded-2xl` (`1rem`) |
| Inset cards, bordered containers, list items | `rounded-2xl` (`1rem`) | `p-1.5` (`0.375rem`) | `rounded-xl` (`0.75rem`) or `rounded-lg` (`0.5rem`) |
| Standalone boxed form inputs & nested previews | `rounded-2xl` (`1rem`) | — | — |
| Compact inline fields | `rounded-lg` (`0.5rem`) | `px-1.5` | — |
| Pill textfields | `rounded-full` | — | — |
| Clickable text anchors (`<a>`) & inline nav text links | `rounded-lg` (`0.5rem`) | `px-1.5 py-0.5 -mx-1.5` | — |
| Filled CTA/action buttons, pills, badges, avatars, icon circles, toasts | `rounded-full` | — | `rounded-full` |

## Layouts

### Page Shells & Grids
- **Centered Auth / Narrow Form:** `<main class="flex flex-1 overflow-y-auto px-5 py-8">` centering a `max-w-80` column (`wordmark` with `mb-6`, `h1`, stacked form, trailing nav link). Use for login, registration, and single-step gates.
- **Single-Column Tool:** `mx-auto w-full max-w-2xl px-6` (`@max-md:px-4`); cap reading prose at `max-w-prose`. Use for uploaders, file browsers, editors, dashboards, or feed/settings pages without split detail panes.
- **Two-Pane Split Workspace:** `mx-auto mt-3 mb-8 grid min-h-0 w-full max-w-5xl flex-1 px-8 grid-cols-[minmax(0,0.89fr)_minmax(0,1.55fr)]`, right pane divided by `border-s border-rule`. Below `@max-3xl`, collapse to single-pane via `data-reading` and a `← Section` back link, keeping empty-state parity (centered `size-7` icon + empty text inside the expanded list pane at `@max-3xl`, hidden at `@3xl:` where the split detail pane centers its own `h-full min-h-72` empty state). Detail updates on selection must be instant (no entrance/pull-up animation). Use for master-detail views (lists/viewers, editors, logs).

### Shared Header (No-Bar Minimal Chrome)
- Render directly on `bg-white` (`mt-4 flex min-h-11 items-center justify-between gap-3`)—never wrap in a pill, background fill, border, or shadow.
- Match horizontal container width and left padding to the layout below (`max-w-5xl px-8` + list-item `ps-*` offset for two-pane workspaces so wordmark, section tabs, and row text share one left axis; `max-w-2xl px-6` for single-column tools). In collapsed `@max-3xl` views, keep reading panes at matching `@max-3xl:max-w-xl` with aligned header padding (`ps-*` matching the active list or reading edge when `[data-reading]` is active) and use compact root padding on narrow screens (`px-3` at `@max-3xl`, `px-2` + `px-1.5` at `@max-md` `<28rem`).
- **Left slot:** `wordmark` (`-mx-1.5 px-1.5 py-1 rounded-lg text-xl leading-none font-extrabold tracking-tight`) with a `size-1 rounded-full bg-muted/50` dot (`CanvasText` in `forced-colors`).
- **Right slot:** At most one primary utility (e.g., `Expandable Header Search`, primary action pill) or `Account Menu` trigger (`min-h-11`, `size-11` for circles/icons).

---

## Components

### Buttons & Interactive Triggers
- **Primary CTA Pill:** `min-h-11 rounded-full bg-ink px-4 text-sm font-medium text-white hover:bg-ink/85`. Pair with `outline-offset-2` focus ring; one primary submit/action per form or modal footer.
- **Secondary / Destructive Pill:** `min-h-11 rounded-full px-4 text-sm font-medium` (tonal `bg-field hover:bg-edge` for secondary actions, or `.destructive` ghost in modal footers).
- **Circular Icon Triggers (`size-11 rounded-full` hit target + centered `size-9 rounded-full` disc):**
  - **Tonal (`bg-field` -> `hover:bg-edge`):** Top-level/persistent anchors (primary create action, account avatar).
  - **Ghost (`transparent` -> `hover:bg-field`, `aria-expanded:bg-field`):** Contextual/chrome actions (overflow menu, modal `Close`)—quiet at rest, circular hover fill on interaction.
- **Menu / Popover Item:** `flex min-h-11 w-full items-center gap-2.5 rounded-2xl px-3 text-sm/normal font-medium hover:bg-field` (`.destructive` for destructive actions) inside `rounded-3xl p-2` popovers/action dialogs.

### Anchors & Navigation
- **Inline Text Anchor (`<a>`):** `rounded-lg px-1.5 py-0.5 -mx-1.5` with `text-muted hover:text-ink` and `outline-offset-0`—**never `min-h-11 rounded-full`**—so the focus box hugs text cleanly.
- **Pagination:** Previous and Next are navigation links styled as inline text anchors, without hover fill. An unavailable direction has no `href` and is marked `aria-disabled`; if it had focus when the page changed, move focus to the page field or the results heading.
- **Section / Nav Tabs:** Horizontal nav (`gap-x-5`) of tab links (`rounded-lg px-1.5 py-0.5 -mx-1.5 text-base font-medium`, `aria-[current=page]:font-semibold text-ink`), pairing the active tab with a count pill (`rounded-full bg-field px-1.5 text-xs/5 tabular-nums`).
- **Back Link & Breadcrumbs:** Use `.back-link` (`rounded-lg px-1.5 py-0.5 -ms-1.5 text-sm font-medium` + `chevron-left`) above detail titles in collapsed `@max-3xl` view; use single-line horizontally scrollable breadcrumbs with active location last for deep hierarchies.

### Form Fields & Drop Targets
- **Boxed Fields (Default):** `rounded-2xl border border-edge px-3.5 py-2.5` with `focus:border-ink motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out`. Use with standalone `<label>` stacked above (`mt-4 mb-1.5 text-sm text-ink/75`) in auth/settings/single-input forms.
- **Compact Inline Fields:** Use `min-h-7 rounded-lg border border-edge px-1.5` for short values alongside labels or controls, such as a page number. Size to the longest expected value rather than giving a standalone field’s height and width to a small value. Keep keyboard focus and a readable touch text size.
- **Pill Textfields:** Use `rounded-full border border-edge bg-white` around a one-line input with embedded actions or an input that expands from a pill trigger. The field is one surface; embedded controls use `text-muted hover:text-ink` with **no hover background**. Keep a visible keyboard focus ring and native semantics (`<button>` for submit/dismiss, `<a>` for navigation).
- **Composer Hairline Rows:** `border-b border-rule` wrapper with `focus-within:-mb-px focus-within:border-b-2 focus-within:border-ink motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out` and borderless `focus-visible:outline-none` `<input>` / `<textarea>`. Use strictly inside `rounded-3xl` compose/editor modals for key-value rows (e.g., recipient/title/body fields) to avoid boxed-inside-boxed clutter.
- **Expandable Header Search:** When a header needs search, collapse to a `bg-field hover:bg-edge rounded-full` trigger with Lucide magnifier + `Search` (or `size-11` icon-only `aria-label="Open search"` at narrow widths). Expand into a pill textfield with an `ink` focus border. Animate the width in both directions on desktop and mobile unless reduced motion is active; clipped controls must not cause overflow during the transition. Submit on magnifier/`Enter`; collapse on `Escape`, close button, blur, or outside click without mutating the URL. Restore trigger focus on `Escape` or explicit close; on blur or outside click, don't steal it from the destination.
- **Drop Targets:** `rounded-3xl` container with dashed border (`border-dashed border-edge`), centered instructions, and file-picker trigger for upload workflows.

### Lists, Rows & Containers
- **Selectable List Rows:** `<li class="border-rule not-first:border-t ...">` containing a `rounded-2xl px-3.5 py-3` row anchor (`<a>`, `@3xl:aria-[current=true]:bg-field hover:bg-field/55 focus-visible:-outline-offset-2`; never use `enabled:hover:` on `<a>`, which never matches `:enabled`). Hide both adjacent `border-rule` dividers on `:hover` everywhere, and gate `[aria-current]` divider hiding + active fill to `@3xl:` (instead of overriding with `@max-3xl:aria-[current]:bg-transparent`, which beats `hover:` specificity and breaks hover on the active row in cursor-capable mobile views); transition colors cleanly (`motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out`).
- **Inset Containers / Previews:** `rounded-2xl border border-edge p-1.5` framing `rounded-xl` or `rounded-lg` nested previews/code/cards.

### Overlays, Menus & Modals
- **Modal `<dialog>`:** `rounded-3xl border border-edge bg-white shadow-floating backdrop:bg-ink/30` (with inner `rounded-2xl` row buttons or hairline composer inputs); always include a `Close` (`size-11`) icon trigger and support `Escape` + backdrop dismissal. Keep viewport bounds unlayered as `dialog { width: calc(100vw - 1.5rem); max-height: calc(100dvh - 1.5rem); }`—never set `max-width` in `@layer base`, where utility `max-w-lg` overrides it and causes full-bleed edge-to-edge modals on mobile. Animate entry with `Motion.animate` unless reduced-motion is active.
- **Anchored Popover / Action Menu:** `rounded-3xl border border-edge bg-white p-2 shadow-floating` containing `rounded-2xl` menu items (`min-h-11 px-3 gap-2.5 text-sm/normal font-medium focus-visible:-outline-offset-2`, pairing CSS anchor positioning `position-area: bottom span-left` where supported with centered `<dialog>` fallback). Close on outside click, focus loss, or `Escape`.

### Feedback (Toasts, Skeletons & Inline Errors)
- **Single-Line Toast:** Text-only (no icon) bottom-center `rounded-full bg-ink px-4 py-2.5 text-center text-sm text-white` (`role="status"`, auto-dismissing after `~4.5s` when transient; `fixed inset-x-4 bottom-5` or positioned cleanly above any bottom input bar; animate entry/exit via `.toast` `@starting-style` + `[data-closing]` fade/slide honoring `prefers-reduced-motion: reduce`), optionally paired with one `-me-1 -my-0.5 ms-1 rounded-lg px-1.5 py-0.5 underline hover:bg-white/15 focus-visible:outline-white motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out` inline anchor (`Retry` / `Undo`).
- **Inline Error & Skeletons:** Render recoverable inline errors (`rounded-2xl bg-danger-surface px-3.5 py-2.5 text-sm/normal text-danger`, `role="alert"`—or compact `text-danger role="alert"` inside modals) near the failed action, distinct from neutral `text-muted role="status"` notices; keep loading skeletons visible across retries rather than flashing blank states.

---

## Icons, Motion & Accessibility

- **Icons:** Lucide outline icons via `data-lucide` + `lucide.createIcons()` only (`aria-hidden="true"` when decorative; `aria-label` on icon-only buttons).
- **Motion:** When a component calls for a transition, treat it as part of the interaction, not optional decoration. Preserve it across breakpoints and refactors; fix clipping, overflow, and focus during the transition rather than removing it. Use `Motion.animate` for overlays where helpful, and keep list selection instant.
- **Reduced Motion:** Strictly honor `prefers-reduced-motion: reduce` (`motion-safe:*`, `Motion`, scroll behavior)—apply state changes immediately and keep feedback visible.
- **Focus & Contrast:** Reserve the outer focus ring (`outline-solid outline-2 outline-ink outline-offset-2` on buttons/controls; `outline-offset-0` on padded inline anchors; `-outline-offset-2` inside scrolling lists and popovers) for keyboard/accessibility selection (`:focus-visible`); suppress click-triggered `:focus-visible` rings on `<input>`/`<textarea>` via `[data-pointer]` so normal focus fades smoothly to a solid `ink` border (`focus:border-ink`). Verify `forced-colors: active` (`ButtonText` borders on all tonal circular triggers).

## QA Gate

Verify every check below on a live desktop + mobile (`<=24rem`) preview before finishing:

1. **Static Grep & `@shadcn/lint`:** Grep templates for raw `#` hexes and arbitrary `[...]` brackets (`grep -rnE "#[0-9a-fA-F]{3}|\[[^]]*\]" templates/`), then run `oxlint` + `@shadcn/lint` (`tailwindcss@4` in `node:22-alpine`, importing `theme.css`) to confirm `0 errors, 0 warnings` on `no-arbitrary-values`, `no-raw-colors`, `no-inline-styles`, `no-unknown-classes`, and `require-static-classes`.
2. **Concentric Radii & Control States:** Match the rounding scale; reserve `rounded-full` for pills (including pill textfields), circles, and single-line toasts. Hover embedded search actions and pagination links: the icon or text may change color, but the surface must stay unchanged. Check that compact page fields fit their longest value and stay visibly smaller than standalone inputs.
3. **Axis Alignment & Dividers:** Wordmark, headings/tabs, and row text share one left axis; first/middle/last row dividers hide on select and hover and return afterward.
4. **Live Chromium UX QA (Focus, Zoom & Mobile):** Verify inside the target challenge container per [INFRASTRUCTURE.md](INFRASTRUCTURE.md) (using headless Chromium + Selenium) across `1280px`, `375px`, and `320px` + `32px` zoom: pointer vs. keyboard focus (`border-ink` vs. `:focus-visible` ring), rose focus rings on destructive actions, `forced-colors: active`, `0px` horizontal overflow, modal margins `w < vw`, active-row cursor hover, centered mobile empty state, and aligned popovers/empty lists.
