# Frontend design

Use these conventions across web tools. Preserve challenge mechanics as required
by [DEVELOPMENT.md](DEVELOPMENT.md).

## Hard rules

Use Tailwind CSS v4 stock utilities and existing theme utilities. **Get approval
before adding** any of the following:

- Custom CSS rules, `@utility` or `@layer` blocks, or arbitrary utility values
  in HTML (`w-[37rem]`). A state variant (`aria-[current=page]:font-semibold`)
  selects *when* a utility applies; it is not an arbitrary value. Put approved
  CSS-only primitives such as anchor positioning, forced colors, safe-area
  insets, and dialog bounds in theme CSS, not HTML brackets.
- New theme tokens, raw palette colors, or hardcoded hex values.
- Inline SVG or an icon library other than Lucide.

Write complete, static class names in templates and JS. Choose between whole
classes; never build a class from fragments. Name utilities, properties, and
containers by role, not product.

Committed CDN assets must load from `https://cdn.internal/` on internal hosts
and the relative `./assets/` proxy elsewhere. Append these paths to either base:

```text
fonts/geist.css
tailwind/tailwind.min.js
lucide/lucide.min.js
motion/motion.min.js
```

Public CDNs are for local prototypes only.

## Typography

Use Geist sans-serif and functional copy. No slogans, filler badges, or
decorative footers. Avoid middle-dot (`·`) separators in UI copy, metadata, and
titles; use natural phrasing, commas, spacing, or a plain hyphen (`-`) instead.

## Colors

- Use a white canvas and whitespace. Reserve shadows for floating surfaces.
- Palette: `ink`, `muted`, `field`, `edge`, `rule`, `danger`, `danger-surface`.
  Derive shades with opacity, e.g., `text-ink/75` or `hover:bg-field/55`.

- Include the theme partial in `<style type="text/tailwindcss">`: tokens in
  `@theme`, element defaults in `@layer base`, reusable components in the
  partial, layout utilities in markup. Do not load a parallel `:root` palette.
  Put `theme.css` in the challenge’s `templates` directory for a standalone UI
  or in `templates/<surface>` for each independent surface in one template root.
  Do not rename a shared theme to restyle an unrelated surface.

## Theme and shape

- Use `rem`/`em` and stock container variants. Put `@container` on the ancestor
  whose width governs the layout; apply `@max-3xl`, `@max-md`, `@max-xs`, or
  `@max-3xs` to its descendants, not to the container to query itself.

Match inner radius to outer radius minus padding, using stock steps:

- Floating panel: `rounded-3xl p-2` outside, `rounded-2xl` inside.
- Inset card or bordered preview: `rounded-2xl border border-edge p-1.5`
  outside, `rounded-xl` or `rounded-lg` inside. Standalone inputs: `rounded-2xl`.
- Compact fields and inline text links: `rounded-lg`. Reserve `rounded-full`
  for pill fields/buttons, badges, avatars, icon circles, and single-line toasts.

## Layouts

**Give the main task visual priority.** In a reading view, the entry leads; in a
creation tool, give the canvas or preview the most space. When entering data is
the task, the form leads. Search, pagination, and settings stay recognizable
and reachable without competing for attention. This concerns size, placement,
and contrast, not keyboard focus.

- **Narrow form:** Center a `max-w-80` column in a scrollable flex main with
  `px-5 py-8`: wordmark (`mb-6`), heading, stacked fields, then navigation.

- **Single column:** `mx-auto w-full max-w-2xl px-6`, `@max-md:px-4`;
  cap reading text at `max-w-prose`.

- **Split workspace:** Give the detail pane more space than the list and a
  `border-s border-rule` divider. Reuse the surface’s grid utility; keep custom
  column proportions in the theme. At `@max-3xl`, `data-reading` switches
  between list and detail. Opening a row focuses the detail heading; Back
  returns focus to that row or, if removed, a list navigation control. Selection
  is instant. Center a `size-7` icon and empty text in the visible mobile list
  or desktop detail pane.

- **Header:** On white, without a bar, pill, border, or shadow. Use `mt-4`,
  `min-h-11`, and `flex items-center justify-between gap-3`. Align wordmark,
  heading/tabs, and row text, not just their containers. Match the single-column
  width/padding or use `max-w-5xl px-8` plus the list text inset for a split.
  In collapsed views use `max-w-xl`; align to the active list or reading edge.
  Compact padding: `px-3` at `@max-3xl`, `px-2` plus `px-1.5` inner at
  `@max-md` (below `28rem`).

- **Header slots:** Left: wordmark with `-mx-1.5 px-1.5 py-1 rounded-lg`,
  `text-xl leading-none font-extrabold tracking-tight`, and a `size-1`
  `rounded-full bg-muted/50` dot (`CanvasText` in forced colors). Right: at
  most one main action, search, or account trigger; `size-11` for icons.

## Components

### Actions and navigation

- **Hover feedback:** Fade button and action-link colors both in and out. Put
  `motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out`
  on the element whose color changes, not on a `hover:` variant. For an
  icon trigger, this includes the inner disc if it changes color. Set the
  outline color at rest so keyboard focus appears immediately. Skip the fade
  when reduced motion is requested.

- **Primary pill:** `min-h-11 rounded-full px-4 text-sm font-medium`, `bg-ink`
  with white text and `hover:bg-ink/85`. One primary action per form or modal
  footer. Secondary: `bg-field hover:bg-edge`. Use `.destructive` for destructive
  buttons and menu items: `text-danger hover:bg-danger-surface`,
  `disabled:hover:bg-transparent`, and `focus-visible:outline-danger`.

- **Circular triggers:** `size-11` target around a centered `size-9` disc.
  Persistent actions use `bg-field hover:bg-edge`; contextual or Close actions
  are clear at rest and use `bg-field` on hover or expansion.

- **Menu items:** `flex min-h-11 w-full items-center gap-2.5 rounded-2xl px-3`
  with `text-sm/normal font-medium hover:bg-field`; use `.destructive` when
  applicable. Put them in a `rounded-3xl p-2` panel.

- **Inline links:** `rounded-lg px-1.5 py-0.5 -mx-1.5`,
  `text-muted hover:text-ink`; never pill-sized. Change the text color on hover,
  not the background, including for destructive inline actions. Keep a visible
  keyboard outline. Align repeated row actions to the same text edge as the
  header action. Truncate long filenames with an ellipsis before shrinking an
  action; keep the full name in the accessible text and download name.
  Do not use `enabled:` on anchors. For unavailable Previous/Next links, remove
  `href` and set `aria-disabled`. If one had focus, move it to the page field or
  results heading.

- **Section links:** `gap-x-5`, inline-link padding, `text-base font-medium`.
  Mark the current page with `aria-current`, semibold ink text, and a count pill
  (`rounded-full bg-field px-1.5 text-xs/5 tabular-nums`). In collapsed detail,
  put `.back-link` with a left chevron above the title (`rounded-lg px-1.5
  py-0.5 -ms-1.5 text-sm font-medium`). Deep breadcrumbs scroll on one line,
  current location last.

### Fields and search

Give each field a visible task label or instruction and a matching accessible
name. A placeholder can show an example, not replace the label. Keep `edge` and
`rule` subtle for decoration. If the boundary identifies the field, it must
reach **3:1 at rest** against its actual surroundings; `border-muted/75` works
on white. An identifiable icon need not have a prominent border too.

- **Boxed:** `rounded-2xl border border-muted/75 px-3.5 py-2.5`; label above
  with `mt-4 mb-1.5 text-sm text-ink/75`. Focus: `border-ink`. For color
  transitions use `motion-safe:transition-colors motion-safe:duration-150
  motion-safe:ease-out`.

- **Compact:** `min-h-7 rounded-lg border border-muted/75 px-1.5`. Fit the
  longest expected value; keep touch text readable and keyboard focus visible.

- **Pill:** `rounded-full border bg-white` for one-line fields with embedded
  actions or an expanding trigger. Keep one continuous surface: embedded actions
  use `text-muted hover:text-ink` without hover fill. Use a button to submit or
  dismiss, a link to navigate.

- **Composer:** Only inside `rounded-3xl` editor dialogs, use hairline
  `border-b border-rule` rows rather than nested boxes. On `focus-within`, use
  `-mb-px border-b-2 border-ink` with the color transition above. Borderless
  fields may suppress their own outline if the wrapper shows keyboard focus.

- **Header search:** Start with a tonal pill, magnifier, and “Search”; on narrow
  screens use a `size-11` icon labeled “Open search”. Expand to a pill field
  with an ink focus border. Animate width both ways at all sizes unless motion
  is reduced; clip contents without page overflow. Submit on magnifier or Enter.
  Collapse on Escape, Close, blur, or outside click without changing the URL.
  Restore trigger focus on Escape/Close, not when focus moves elsewhere.

- **Drop target:** `rounded-3xl border-dashed border-edge`, centered instructions,
  and a file picker.

### Lists and overlays

- **Rows:** divide `<li>` elements with `border-rule not-first:border-t`. Give the
  row anchor `rounded-2xl px-3.5 py-3 hover:bg-field/55` and an inset focus
  outline. Hide both adjacent dividers on hover; gate selection fill and divider
  hiding to `@3xl:` (`@3xl:aria-[current=true]:bg-field`). Do not override the
  active fill with a narrower transparent rule: it can override hover too.
  Use the shared color transition.

- **Dialogs:** `rounded-3xl border border-edge bg-white shadow-floating` and
  `backdrop:bg-ink/30`. Keep `width: calc(100vw - 1.5rem)` and
  `max-height: calc(100dvh - 1.5rem)` on the unlayered `dialog` rule. A
  `max-width` in `@layer base` loses to width utilities on narrow screens.
  Animate entry with `Motion.animate` unless reduced motion is active.

- Provide a `size-11` Close trigger plus Escape and backdrop dismissal. Focus
  inside on open and return to the opener on close. Never lose a draft silently:
  preserve it on reopen or confirm before discarding. Reserve Discard for the
  explicit action.

- **Popovers:** `rounded-3xl border border-edge bg-white p-2 shadow-floating`.
  Use CSS anchor positioning (`position-area: bottom span-left`) where available,
  with a centered dialog fallback. Close on outside click, focus loss, or Escape.

### Feedback

- **Status panels:** Keep the panel within the content column. Pair the
  message with a leading state icon aligned to the heading’s first line, not a
  trailing icon across the panel. Use `text-base/5 font-semibold` for the
  heading and `text-sm/normal` for supporting text. Avoid hero-sized headings
  and excess padding; convey the state with text and an icon, not just color.

- **Toast:** Text only; `role="status"`, bottom center, `rounded-full bg-ink
  px-4 py-2.5 text-center text-sm text-white`. Use `fixed inset-x-4 bottom-5`
  or position above the input bar. For transient notices, dismiss after about
  4.5s. Fade/slide with `@starting-style` and `[data-closing]`; respect reduced
  motion. An optional Retry/Undo link uses `-me-1 -my-0.5 ms-1 rounded-lg
  px-1.5 py-0.5 underline`, `hover:bg-white/15`, a white keyboard outline,
  and the shared color transition.

- **Generated output:** Keep the result inspectable. If meaning depends on
  appearance, provide a plain-language equivalent. Announce the outcome in a
  polite status region, not drawing characters or markup. Hide decorative
  output from assistive technology only if the equivalent carries its meaning.

- **Errors and loading:** Put recoverable errors by the failed action:
  `role="alert"`, `rounded-2xl bg-danger-surface px-3.5 py-2.5 text-sm/normal
  text-danger` (compact `text-danger` in dialogs). Use muted `role="status"`
  for neutral notices. Keep skeletons visible across retries.

## Accessibility and motion

- Lucide outline icons: `data-lucide` and `lucide.createIcons()`. Hide decorative
  icons from assistive technology and name icon-only buttons.

- Use `:focus-visible` with a solid two-unit ink outline (`outline-solid
  outline-2 outline-ink`). Offset by `2` for controls, `0` for padded links,
  `-2` in scrolling lists and popovers. Embedded buttons need their own focus
  indicator. In forced colors give tonal circular triggers a `ButtonText` border.

- Clicks and taps must not show the keyboard focus outline, including when a
  script moves focus. Keep actual focus, the caret, and the focused field border.
  Typing or moving the caret in a pointer-focused field must not bring the
  outline back. Restore it on keyboard navigation, including Tab and Shift+Tab.
  Use `[data-pointer]` where `:focus-visible` alone cannot distinguish these
  cases. Never blur a control or suppress keyboard focus to hide a ring.

- Measure contrast after opacity and compositing: **4.5:1** for ordinary text;
  **3:1** for large text and essential non-text cues. Decorative rules are exempt.

- Preserve specified transitions across breakpoints; fix clipping and focus
  without removing the transition. Under `prefers-reduced-motion: reduce`, make
  state changes immediate, including JS animation and scrolling. Keep feedback
  visible and list selection instant.

- Give user-triggered disclosures, including nested ones, motion consistent
  with their parent surface. Check opening and closing at desktop and narrow
  widths and verify both are instant with reduced motion. Animation must not
  delay focus return or leave closed controls reachable by keyboard.

## QA gate

### Template lint

1. Inventory templates, included partials, and JS that supplies classes. Inspect
   original `class`/`style` attributes, class construction, and all conditional
   branches. Grep hits on `[` or `#` are candidates, not failures.

2. In a disposable `node:26-alpine` lint directory use `oxlint`, `@shadcn/lint`,
   `tailwindcss@4`, a `package.json`, and a `theme.css` starting with
   `@import "tailwindcss";` followed by the actual surface theme and utilities.
   HTML/Jinja is not JSX: project complete literal class lists from each source
   and branch into `className` attributes in `surface.jsx`. Keep the source path
   for each group. This cannot check skipped branches, inline styles, or classes
   built at runtime; the original-source check is required.

3. Set `.oxlintrc.json` `jsPlugins` to `["@shadcn/lint"]`. Enable these
   `shadcn/` rules as errors: `no-arbitrary-values`, `no-raw-colors`,
   `no-inline-styles`, `no-unknown-classes`, and `require-static-classes`.
   Separate controls: `className="aria-[current=page]:font-semibold"` must pass;
   `className="w-[37rem]"` must fail `no-arbitrary-values`. Exclude controls
   when checking real samples:

   ```sh
   ./node_modules/.bin/oxlint -c .oxlintrc.json --deny-warnings surface.jsx
   ```

   Report covered/expected templates, contributing JS, fixture files linted,
   and diagnostics. Require **0 errors, 0 warnings**. Missing coverage, zero
   linted files, or no classes extracted from a styled surface is not a pass.

### Browser checks

Use live Chromium in the [target image](INFRASTRUCTURE.md); use headless
Chromium and Selenium for automation. Use ordinary inputs. Report observed
outcomes, distinguish absent components from checks you could not run.

- **Reflow:** At 100% zoom and 16px default text, test 1280px, 375px, and
  320px CSS viewports. Require 0px page-level horizontal overflow. Fixed-width
  content may scroll inside a named, keyboard-accessible preview. Check dialog
  margins and reachable actions.

- **Text size vs. zoom:** At 320px, set the browser default font to 32px, zoom
  still 100%. Separately hold the desktop window size fixed, reset the font to
  16px, and use real 200% browser zoom. Record effective viewports; check both
  for clipping, overflow, and unreachable controls. CSS root size and device
  scale factor are not browser zoom.

- **Hierarchy and states:** At each width, identify what draws the eye first.
  Check reachable secondary controls, radii, text axes, popover position, and
  centered empty states. Hover first/middle/last rows: dividers must disappear
  and return. Verify desktop selection fill, unchanged search-action/pagination
  hover surfaces, and the compact field’s longest value.

- **List and detail:** Test empty, single-item, and multi-item lists on first
  load, reload, and return from another section. Verify any state change caused
  by viewing an item against the detail actually visible, not just a selected
  row. A hidden mobile detail must have no side effects. A refresh must not
  immediately undo an explicit user action. Measure full-width controls against
  the list edges. At enlarged text sizes, check both edges of a row action's
  focus outline and its alignment with a wrapped header action. Double-click a
  Remove action: the row that moves under the pointer must survive.

- **Combined hover and selection:** Confirm the browser matches
  `(hover: hover)` before testing. Pointer movement alone can trigger `:hover`
  while headless Chromium still suppresses hover media rules. At desktop and
  narrow widths, hover a row next to a current or selected row, then swap
  their roles. Inspect both rows together after transitions settle: fills must
  stay within their rows, and the current indicator and keyboard focus must
  remain distinguishable. Capture the combined state when fixing a regression.

- **Status panel states:** Review all supported states side by side on desktop
  and mobile, not just the default state. Check type scale, leading-icon
  alignment, and wrapping with the longest real copy. Use browser fixtures
  rather than disturbing live services to show a failure state.

- **Focus:** Open a row by keyboard in single-pane view and go Back. Verify the
  detail heading and then the originating row receive focus. Open and dismiss
  search or a dialog; check focus return and draft handling. Click or tap a
  field, type, and move the caret. Verify the focused border without an extra
  outline. Tab away and Shift+Tab back; check both keyboard outlines. Compare
  pointer and keyboard activation of dialogs and destructive actions too.

- **Preferences:** Measure necessary control boundaries on actual backgrounds.
  Check indicators in forced colors. Repeat transitions with reduced motion:
  state and feedback must not wait for movement.

- **Accessible results:** Inspect names and status text in the accessibility
  tree before and after success and a recoverable error. Can someone understand
  the result without seeing it? When changing live regions, test announcements
  with a screen reader; a tree snapshot does not prove what was spoken.
