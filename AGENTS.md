# Repository instructions

Read this file and **every guide below that applies to the task in full**
before planning, editing, or running checks, including for reviews. Read once
per working context, not once per message. An unchanged guide already present
in full counts; a summary, filename, or another agent’s read does not.

- [CODING.md](CODING.md): code, templates, guides, formatting, and lint.
- [DESIGN.md](DESIGN.md): minimal frontend standard and checks.
- [MIGRATION.md](MIGRATION.md): converting challenge frontends to the minimal standard.
- [DESCRIPTIONS.md](DESCRIPTIONS.md): learner-facing descriptions and hints.
- [DEVELOPMENT.md](DEVELOPMENT.md): challenge files, shared links, and `.init`.
- [INFRASTRUCTURE.md](INFRASTRUCTURE.md): runtime, deployment, and routing.
- [GIT.md](GIT.md): staging, signing, and push checks.
- [WRITEUPS.md](WRITEUPS.md): solution writeup format and local solve verification.

On follow-ups, reuse the guides you still have. If the checkout or working
files may have changed, compare working-file hashes or reread. After a handoff
or context compaction, reload any guide whose full, current text is missing.
If a required guide is unavailable, stop rather than guessing its rules.

## Apply the rules at the point of action

- Before a change, identify its scope, shared consumers, and required approvals.
  **Stop before an approval-gated action**, not after it.
- Run the checks for the work actually done. Report observed results and any
  blocked checks; reading a guide is not verification.
- Keep each rule in its owning guide. Root Markdown describes reusable roles
  and behavior, never an individual app as the reference or a path into its
  implementation. Keep app-specific notes with the app.
