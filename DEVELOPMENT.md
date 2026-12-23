# Challenge development

## Before editing a challenge file

From the repo root, set `file` to the path. Inspect every link in the path,
then find all repo paths to the resolved inode, not just matching filenames:

```sh
namei -l -- "$file"
stat -Lc '%h hard link(s), inode %i, mode %a' -- "$file"
find -L . -path './.git' -prune -o -samefile "$file" -print
```

A regular file with multiple hard links shares its inode. Choose by scope:

- **One child only:** Replace its link with an independent regular copy before
  editing. Never write through a shared file or directory link. If others link
  through this child, use the divergence procedure first.

- **Root diverges:** Promote an unedited copy of the root to the nearest linked
  descendant. Repoint the remaining siblings/children to that copy. Confirm
  their targets and check for broken links (`find . -xtype l -print`) before
  editing the root.

- **All consumers:** Edit the shared root directly only if every linked challenge
  should change. Preserve hardlinks; an editor that replaces the inode splits
  them. Recheck the affected paths after editing.

## Challenge integrity

- Leave unrelated challenges alone. Limit edits to UI, markup, styles, or
  requested behavior. Change backend, auth, routing, query, or template
  rendering/escaping logic only by explicit request.
- Preserve DOM/API contracts: IDs, `data-*`, field names, and relative routes
  (`./api/...`, `../../login`). Keep runtime, proxy, and init mechanics intact.
- Do not attempt to bypass, trigger, or solve a challenge without the author's
  explicit request and approval.
- Register each new challenge in `module.yml` with `id`, `name`, and
  `type: challenge`; include non-empty `DESCRIPTION.md` files at both the
  module and challenge levels per [DESCRIPTIONS.md](DESCRIPTIONS.md). Add new
  modules to [dojo.yml](dojo.yml).
- Before finishing, verify the hosted challenge in the target Docker image per
  [INFRASTRUCTURE.md](INFRASTRUCTURE.md). Ask if Docker is unavailable.

## Executables and `.init`

Keep `.init` and all challenge shebang executables executable with intact
shebangs. Track regular files at Git mode `100755`. A symlink at mode `120000`
is valid if it is a real link in the checkout and resolves to a tracked
`100755` file with the required shebang. For flattened links, see
[GIT.md](GIT.md#before-staging-committing-or-pushing).

Use SGID only when the user explicitly requests it, including when combined with
SUID in modes such as `6xxx`.

Before committing any challenge change, check:

- After locking down `/challenge` (often to `0444`), `.init` must grant execute
  permission to each `/challenge` executable before invoking it.
- `.init` must set SUID (normally `4xxx`) on files with an `exec-suid` shebang;
  no other file may receive SUID or SGID.

On a permission or shebang mismatch, **warn and refuse to commit** unless the
user explicitly allows it.
