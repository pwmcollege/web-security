# Learner descriptions

Use this guide to write, revise, or review learner-facing `DESCRIPTION.md`
files, hints, and module and dojo introductions. Solutions, writeups,
implementation notes, and internal docs fall outside its scope.

## Read the surrounding lessons

For a new level, read the lead-in and two or three nearby descriptions.
Check titles, emphasis, code fences, and how each lesson ends. Use the
author's sketch to understand the intent. Keep any wording they explicitly
ask you to preserve.

Check display order and dependencies before referring to an earlier lesson.
Drop any callback you cannot verify.

| Phrase | When it applies |
| --- | --- |
| “You've seen” | An earlier lesson explained it. A link alone doesn't count. |
| “You used” | A prior task required that work. |
| “Last time” | The immediately preceding lesson covered it. |

## Decide what to teach

For a **new idea**, start with the obvious approach. Show the smallest case
that breaks it, explain the fix, and discuss any relevant tradeoff. Introduce
each term in the sentence that explains what it does.

For a **follow-up**, explain only what changes in scale, tools, rules, or
combinations. Sometimes the point is practice. Skip old derivations and
recaps like “still X,” “again,” “back in the page,” “from the previous level,”
and “unchanged.”

### Starting facts

Give learners the entry point, environment, observable goal, and any tool the
grader requires. State constraints they cannot infer, such as isolated
networking or disabled logging. Match how neighboring levels end. Where
they stop at the concept, skip unrequested URLs, credentials, launch steps,
directions to read `/challenge/...`, and references to the challenge title.
Leave out deployment and proxy details unless the lesson teaches them.

### Examples and assessment

Explain why the convention holds. Show concrete syntax in one complete
example using a different input. Leave the assessed decision to the learner.

- Keep payload shapes, exact bypasses, and side-channel paths out of the text.
  Avoid naming a specific technique an earlier challenge already solved.
- Avoid copying the server's exact library calls, syntax, role names, or
  routes. Changing names in the real solution still gives away its sequence.
- Run the **substitution test**. Replace the example's nouns and numbers
  with the real ones. Would learners still have to do the intended thinking?

### Lesson formats

- **Escalating series.** Use consistent openings and endings. Give each
  level's exact scope in a standalone paragraph in the same place. Expand
  only the rules and runtime constraints that actually escalate. Specify
  exact or partial matches and inclusive or exclusive bounds accurately.
  Omit the implementation details that enforce them.
- **Interactive drills.** Teach the idea and let the program explain its
  prompts and formats.
- **Code-writing tasks.** Specify the file, exports, inputs, outputs, edge
  cases, order, and check command. Leave the recipe and gotcha for the learner.
- **Hints.** Point to the obstacle. Check that all required facts are present
  without the hint and the intended thinking remains with it.

### Introductions

A module introduction explains the shared problem, how it works, and why
the sequence is worth following. Ask only questions the module addresses.
Avoid inventories and fixed topic counts that age as lessons change. Skip
disclaimers about technologies the module never uses.

A dojo introduction tells learners what they'll do, where to start, and
what experience they need, including when none is required. Preserve notes
on skipping lessons or coming back later.

## Voice and rhythm

Write like a professor teaching the room. Address the learner as “you” and
use “we” to reason together. Use “I” for a real aside, opinion, or memory
of the bug. Use contractions and brief parentheticals. Take enough room to
explain why a design works and where an assumption breaks. Avoid clipped
summaries of 40 to 60 words.

Let warmth, dry humor, and genuine enthusiasm come through occasionally.
Keep the technical point clear. Drop forced punchlines, cheerleading, and
exclamations like “Neat, right?”, “Sounds fine!”, “Great!”, or “Nope!”

Explain the mechanism directly through accounts, records, requests, headers,
or parent and child containers. A concrete detail can help. Skip invented
people, settings, and plots, even when they sound technical. Use one or two
playful values like `1337`, `31337`, `42`, `deadbeef`, `c0ffee`, `pwn`, or
`alice` per short description. Avoid bland placeholders and clusters of toy
values in a paragraph or URL.

- Aim for a median of 14 to 16 words per sentence. Break up tangles around
  35 words and paragraphs around 95 words. Avoid consecutive sentences of
  nine words or fewer.
- Use plain transitions. Cut “The catch is,” “doesn't tell the whole story,”
  “The problem is,” “The trouble is,” and parallel aphorisms at the end.
- Watch for repeated “Suppose,” “Imagine,” “Think of,” “Here,” “actually,”
  “simply,” “silently,” “far more,” “underneath,” “on its own,” and
  “at the cost of.”
- Avoid semicolons and em or en dashes. Reserve colons for list headings
  and introductions to code fences.

## Repository formatting

- Provide nonempty `<module>/DESCRIPTION.md` and
  `<module>/<challenge>/DESCRIPTION.md` files. An empty inline `description:`
  field hides the corresponding file.
- Omit app names so the text survives renames and reskins. Say “the flag”
  without assuming or stating a fixed byte length.
- Write each paragraph on one Markdown source line. Leave blank lines between
  paragraphs. Match nearby emphasis (`*asterisks*` or `_underscores_`) and
  code-fence language tags.
- Reserve code blocks for wire formats, headers, and REPL output when the
  syntax is the lesson. Skip decorative ASCII diagrams for invented scenarios.
- A historical or technical aside that adds context may follow one `---`
  separator in a paragraph beginning with `**Fun fact.**`.
- Follow [CODING.md](CODING.md) for LF endings and
  [DEVELOPMENT.md](DEVELOPMENT.md) for shared files and challenge integrity.

## Edit and verify

Draft rewrites from the concept and verified facts. Starting fresh helps
remove stale recaps and repetitive rhythms. Cut announcements like “In this
challenge, you'll learn…”, mastery promises, generic warnings, and ceremonial
endings. Name who reads each value and what happens next. If a paragraph
would fit five other lessons with different nouns, add the missing detail.
Vary the structure across a batch.

Verify names, limits, units, and outputs against supplied facts, source, or
a small independent test. Never solve or exploit a challenge to check a claim.
Never invent transcripts, paths, or randomized values. Check example names
and paths for collisions with unrelated routes, proxies, and assets. Repeat
the substitution test across the title, prose, examples, and hints together.

For new batches and rewrites, complete these checks before finishing.

1. **Automated scan.** Check LF endings, single-line paragraphs, banned
   punctuation and stock phrases, repeated words and toy values across
   siblings, and spoilers drawn from the source. Measure median and maximum
   sentence length and flag consecutive sentences of nine words or fewer.
2. **Independent blind review.** Have a fresh reviewer who did not draft the
   text check every technical claim against source and configuration, repeat
   the substitution test, verify callbacks in display order, and flag dry
   prose or repetitive paragraph templates across the batch.
3. **Blind A/B review for rewrites.** Shuffle the old and new drafts without
   labels. Score both for accuracy, clarity, voice, and restraint. Keep only
   verified improvements. Fix flagged defects and score again.
