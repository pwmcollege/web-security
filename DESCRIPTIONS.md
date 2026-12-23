# Learner descriptions

Use these rules when writing, revising, or reviewing learner-facing
`DESCRIPTION.md` files, hints, module introductions, and dojo introductions.
Exclude solutions, writeups, implementation notes, and internal docs.

## Voice and rhythm

Write in a direct, approachable instructional voice: talk straight to the
person at the keyboard (`you`; `we` for reasoning together; keep `I` rare unless
siblings use it). Keep contractions, dry humor, brief parentheticals, and
earned reactions.

Lead with a concrete artifact when one fits—a short `console` transcript, code
snippet, or diagram with playful toy values. Save everyday analogies for
genuinely abstract jumps.

Mix medium explanatory sentences (15–25 words) with plenty of short beats
(3–12 words). Target roughly a 14–16-word median with nearly half of sentences
at 12 words or fewer. Break long em-dash chains into separate sentences.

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
     new combination, or plain practice. Do not re-derive old rules.

## Facts, teaching, and assessment

Keep these three distinct:

1. **Facts to begin:** entry point, environment, required tool (if graded),
   observable goal, and constraints the learner cannot infer. Match sibling
   concept-only vs. task-bearing endings; do not append unrequested URLs,
   credentials, or launch instructions when nearby levels stop after the
   concept.
2. **The idea being taught:** concrete syntax and one complete example on a
   different input, plus why a convention holds.
3. **The work being assessed:** stop before deciding for the student. Run the
   **substitution test**: swap the example's nouns and numbers for the real
   ones—would the student still have to do the intended thinking?

- **Interactive drills:** teach the concept, then hand off; let the program
  narrate its prompts and formats.
- **Code-writing tasks:** give the exact contract (file, exports, inputs,
  outputs, edge cases, order, check command) without giving away the recipe or
  gotcha.
- **Hints:** point at the obstacle. Check once *without* the hint (required
  facts must already be present) and once *with* it (the thinking must remain).

## Introductions

- **Module:** explain the shared problem or theme and why the sequence is worth
  working through. Only tease questions the module actually answers.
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
- Prefer "The problem is" over "The trouble is." when it fits naturally; do
  not force it into a catchphrase.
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

Trim filler announcements ("In this challenge, you'll learn…"), mastery
promises, generic warnings, and ceremonial endings. Replace passive fog with
concrete actors showing who reads which value and what happens next. If a
paragraph fits five other challenges with swapped nouns, add the missing
concrete detail. Vary structures across a batch instead of repeating the same
template.

Verify names, limits, units, and outputs against supplied facts, source, or a
small independent test—never solve or exploit a challenge to verify a claim.
Never invent transcripts, paths, or randomized values. Re-run the substitution
test across title, prose, examples, and hints together before finishing.
