# Learner descriptions

Use these rules when writing, revising, or reviewing learner-facing
`DESCRIPTION.md` files, hints, module introductions, and dojo introductions.
Exclude solutions, writeups, implementation notes, and internal docs.

## Voice and rhythm

Write like a professor teaching the room, not a manual spitting out steps.
Talk straight to the person at the keyboard (`you`; `we` for reasoning
together), and let `I` carry a real aside, a stated opinion, or a quick memory
of chasing this exact bug, rather than staying rare on principle. Use
contractions, brief parentheticals, and unhurried explanations that take
enough room to show *why* a design works and *where* an assumption breaks,
never clipped 40–60-word telegrams.

Let some warmth and dry humor through, the way a good lecturer keeps a room
awake: a wry aside, a knowing "of course it does," a little enthusiasm for a
clever bypass. Keep it light and occasional, never a punchline chase, and
never let a joke blur the technical point it's making.

Give the mechanism itself, not a narrative about it. Prefer situation-neutral
explanations (accounts, records, requests, headers, parent/child containers)
over invented fables like a friend's store, a college TA, or a wedding invite,
whether the fable is folksy or dressed up in technical-sounding trappings. A
concrete, situation-neutral detail named in passing costs the reader nothing
extra to hold in their head and is fine, often clarifying even; a scene with
invented people, places, or plot beats is not, because it makes them track a
story just to extract one fact.
Use 1–2 playful classic toy values (`1337`, `31337`,
`42`, `deadbeef`, `c0ffee`, `pwn`, `alice`) per short description instead of
bland placeholders or stuffing several into one paragraph or URL.

Keep code blocks for concrete wire formats, headers, or REPL outputs where the
syntax itself is the lesson. Skip decorative ASCII diagrams for fictional
scenarios.

Avoid fake enthusiasm, cheerleading exclamation marks (`Neat, right?`, `Sounds
fine!`, `Great!`, `Nope!`), GPT contrast clichés (`The catch is`, `doesn't tell
the whole story`, parallel aphorism closers), semicolons, unnecessary inline
prose colons (save colons for list headers and code-fence lead-ins), and em- or
en-dashes. Also cut repeated AI/stock crutches (`Suppose`, `Imagine`, `Think
of`, `Here,`, `The problem is`, `actually`, `simply`, `silently`, `far more`,
`underneath`, `on its own`, `at the cost of`). Aim for roughly a 14–16-word
median sentence length, breaking up `~35+`-word tangles and `~95+`-word
paragraphs while avoiding back-to-back short (`≤9`-word) staccato pairs.

## Context, callbacks, and scope

1. **Read local context.** For a new level, read the lead-in and 2–3 nearby
   descriptions (titles, emphasis, fence tags, endings). Treat an author's
   sketch as intent, not finished prose; preserve wording they explicitly
   asked to keep.
2. **Earn every callback.** Check display order and dependencies before
   referencing earlier lessons. Use "You've seen" only after an explanation
   (not a link), "You used" only when a prior task required it, and "Last
   time" only for the immediate predecessor. If unsure, drop the callback.
3. **Find the smallest delta.**
   - *New idea:* show the obvious approach, pick the smallest breaking case,
     then introduce the fix and any tradeoff that matters. Introduce terms in
     the sentence explaining what they do.
   - *Follow-up:* state only what changed—new scale, new tool, changed rule,
     new combination, or plain practice. Do not re-derive old rules or add
     status recaps (`"still X"`, `"again"`, `"back in the page"`, `"from the
     previous level"`, `"unchanged"`).

## Facts, teaching, and assessment

Keep these three distinct:

1. **Facts to begin:** entry point, environment, required tool (if graded),
   observable goal, and constraints the learner cannot infer (such as isolated
   networking or disabled logging). Match sibling concept-only vs. task-bearing
   endings; do not append unrequested URLs, credentials, launch instructions,
   `"Read /challenge/..."` orders, or meta references (`"the challenge's title"`)
   when nearby levels stop after the concept. Skip deployment-only proxy
   infrastructure that isn't part of the concept being taught.
2. **The idea being taught:** concrete syntax and one complete example on a
   different input, plus why a convention holds. Do not leak payload shapes,
   exact bypasses, or side-channel paths. Don't name a specific technique an
   earlier challenge already solved, reskin a server's exact exploit flow or
   role/route names into the example, or mirror an exact library call or
   syntactic structure from the server.
3. **The work being assessed:** stop before deciding for the student. Run the
   **substitution test**: swap the example's nouns and numbers for the real
   ones—would the student still have to do the intended thinking?

- **Escalating series:** use one clean, uniform intro/outro mold across a
  series of challenges that share a mechanism, letting only the rule set and
  runtime constraints that genuinely escalate expand from level to level. Put
  each level's exact scope in the same standalone paragraph, without naming
  the implementation detail that enforces it, and state boundary rules (such
  as exact vs. partial matching, inclusive vs. exclusive ranges) accurately
  for that level.

- **Interactive drills:** teach the concept, then hand off; let the program
  narrate its prompts and formats.
- **Code-writing tasks:** give the exact contract (file, exports, inputs,
  outputs, edge cases, order, check command) without giving away the recipe or
  gotcha.
- **Hints:** point at the obstacle. Check once *without* the hint (required
  facts must already be present) and once *with* it (the thinking must remain).

## Introductions

- **Module:** explain the shared problem or theme and why the sequence is worth
  working through. Describe the underlying mechanism or question space, not an
  enumeration of the module's present challenge categories, and never claim the
  module only covers a fixed number of topics—new challenges can always be
  added, and a list that happens to match today's lineup will need editing the
  moment it doesn't. When simplifying how the web works, note briefly that you're
  glossing over supporting technologies (such as DNS, TLS, CDNs, caches, or
  proxies) for simplicity. Only tease questions the module actually addresses.
- **Dojo:** state what learners will do, where to start, and real
  prerequisites (or that zero prior experience is fine). Preserve notes on
  skipping or returning.

## Repository formatting

- Omit app names from learner-facing prose so descriptions survive renames and
  reskins.
- Put one Markdown source line per paragraph, with blank lines between
  paragraphs.
- Match sibling emphasis (`*asterisks*` vs. `_underscores_`) and code-fence
  language tags.
- Prefer plain prose transitions over catchphrases (including "The problem
  is" or "The trouble is.").
- Optional historical or technical side notes may appear as a `**Fun fact.**`
  paragraph after a single `---` separator when they add real context.
- Provide a non-empty `DESCRIPTION.md` at both the module level
  (`<module>/DESCRIPTION.md`) and challenge level
  (`<module>/<challenge>/DESCRIPTION.md`). Do not leave an empty inline
  `description:` field, which hides `DESCRIPTION.md`.
- Never assume or state a fixed flag byte length; say "the flag".
- Follow [CODING.md](CODING.md) for LF line endings and
  [DEVELOPMENT.md](DEVELOPMENT.md) for shared-file and challenge-integrity
  checks.

## Edit pass and verification

When rewriting an existing description, draft from the concept and verified
facts instead of paraphrasing old paragraphs in place (which carries over stale
recaps and cadence). Trim filler announcements ("In this challenge, you'll
learn…"), mastery promises, generic warnings, and ceremonial endings. Replace
passive fog with concrete actors showing who reads which value and what happens
next. If a paragraph fits five other challenges with swapped nouns, add the
missing concrete detail. Vary structures across a batch instead of repeating
the same template.

Verify names, limits, units, and outputs against supplied facts, source, or a
small independent test—never solve or exploit a challenge to verify a claim.
Never invent transcripts, paths, or randomized values. Pick example paths and
names that do not collide with unrelated routes, proxies, or assets in the
challenge config. Re-run the substitution test across title, prose, examples,
and hints together before finishing.

For new batches and rewrites, pair three checks before wrapping up:

1. **Automated batch scan:** check LF endings, single-line paragraphs, banned
   punctuation and crutches, repeated words or toy values across sibling files,
   sentence-length stats (median, max, and consecutive `≤9`-word pairs), and
   source-derived spoiler tokens.
2. **Independent blind review:** have a fresh reviewer that did not draft the
   text verify every technical claim against the challenge source and config,
   re-run the substitution test, check display-order callbacks, and flag dry
   voice or repetitive paragraph templates across the batch.
3. **Blind A/B comparison (for rewrites):** randomize the order of old and new
   drafts without labeling which is which, grade both on accuracy, clarity,
   voice, and restraint, and merge only verified wins. Fix flagged defects and
   re-score before finishing.
