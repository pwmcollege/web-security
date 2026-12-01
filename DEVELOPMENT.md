# DEVELOPMENT.md

Rules for safely modifying challenge files and preserving links across challenges.

## Pre-Edit Link Inspection

Before editing any file inside a challenge directory:

1. Check whether it is a symlink or hardlink (`ls -li` / `stat`; link count `> 1` means shared inode).
2. Find all inbound links across the repo (`find . -lname "*<filename>*"` and `find . -samefile <path>`).

## Editing Shared vs. Challenge-Specific Files

1. **Child Challenge-Specific Edit:** Never mutate a symlink target or hardlink if the change is only for that child. Remove the link, copy the original file in as a regular file, and edit the copy.
2. **Diverging Root/Source Edit:** Before modifying a shared root in a way that must not affect linked children:
   - Copy the **unedited** root file into the nearest downstream linked challenge.
   - Relink all remaining sibling/child challenges to that promoted copy.
   - Verify no broken symlinks remain (`find . -type l ! -exec test -e {} \; -print`), then edit the root file.
3. **Intentional Shared Edit:** Only edit a shared root directly when every linked challenge should receive the change.

## Scope & Challenge Integrity

- Never modify unrelated challenges.
- **Preserve existing logic:** Do not modify backend, auth, routing, query, or template-rendering/escaping logic unless explicitly asked; limit changes to UI, markup, styles, or requested behavior.
- **Never attempt to solve challenges:** Do not attempt to bypass, trigger, or solve any challenge in any form without explicit approval and only upon request.
- **Preserve DOM/API & relative paths:** Keep element IDs, `data-*` attributes, form field names, runtime/proxy/init mechanics, and relative routes (`./api/...`, `../../login`) intact.
- **Preserve executable permissions (`100755`):** `.init` and all challenge shebang executables must keep executable bits and their `#!` shebang intact.
- **Verify hosted challenge:** Before finishing, verify hosting the challenge in `pwmcollege/challenge-web` (`linux/amd64`) per [INFRASTRUCTURE.md](INFRASTRUCTURE.md) (prompt the author if Docker is unavailable).
- **New Challenges & Modules:** Register new challenges in `module.yml` (`id`, `name`, `type: challenge`) with a `DESCRIPTION.md`, and add new modules to [dojo.yml](dojo.yml).

## `.init` Permissions & `exec-suid` Gate

Before committing any challenge change (warn and **refuse to commit unless explicitly allowed** on mismatch):

- **Restore execute bits before calling:** Most `.init` scripts start by locking down `/challenge` (e.g., `find -L /challenge -type f -exec chmod 0444 {} +`). Any `/challenge/*` executable invoked later in `.init` must first be granted an execute bit (`chmod 544`, `4555`, etc.).
- **Match `exec-suid` shebangs to SUID/SGID:**
  - If a file's shebang uses `exec-suid` (`#!/usr/bin/exec-suid ...`), `.init` **must** set SUID or SGID (`4xxx` / `2xxx` / `6xxx`, e.g., `chmod 4555`).
  - If a file's shebang does **not** use `exec-suid`, it **must not** be given SUID or SGID.
