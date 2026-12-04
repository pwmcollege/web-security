# Repository instructions

Read this file and **every guide below in full** before planning, editing, or
running checks, including for reviews. Read once per working context, not once
per message. An unchanged guide already present in full counts; a summary,
filename, or another agent’s read does not.

- [CODING.md](CODING.md): source style, approvals, formatting, and lint.
- [DESIGN.md](DESIGN.md): visual hierarchy, interaction, and frontend QA.
- [DEVELOPMENT.md](DEVELOPMENT.md): shared files and challenge integrity.
- [INFRASTRUCTURE.md](INFRASTRUCTURE.md): runtime, deployment, and routing.
- [GIT.md](GIT.md): staging, signing, and push checks.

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
