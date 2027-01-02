# Challenge development

## Dojo conventions

Use the directory names as IDs. Keep IDs stable when changing a display
name. Edit the `name` field for that purpose.

1. List each module by `id` in [dojo.yml](dojo.yml) in teaching order. Keep
   the shared workspace image there.
2. Put the module's `name` and ordered `resources` in `<module>/module.yml`.
   Register each challenge with `id`, `name` and `type: challenge`. Its files
   live in `<module>/<challenge>/`.
3. Provide [learner descriptions](DESCRIPTIONS.md#repository-formatting) for
   the module and every challenge.
4. Set [workspace tabs](INFRASTRUCTURE.md#yaml-precedence-and-interfaces)
   at the level shared by the challenges that need them. All challenges use
   the same [runtime privileges](INFRASTRUCTURE.md#runtime-privileges).

## Challenge integrity

Limit changes to the requested behavior, UI, markup and styles. Leave
unrelated challenges alone. Backend logic, authentication, routing, queries,
template rendering and escaping require an explicit request.

Preserve element IDs, `data-*` attributes, field names, API contracts and
relative routes such as `./api/...` and `../../login`. Keep startup, runtime
and proxy behavior intact unless the task specifically changes them.

Do not attempt to bypass, trigger or solve a challenge without the author's
explicit request and approval. This also applies to reviews and frontend
checks.

## Before editing a challenge file

From the repository root, set `file` to the path. Inspect each component
and find every path that resolves to the same inode. Check parent directory
links as well as the file itself.

```sh
namei -l -- "$file"
stat -Lc '%h hard link(s), inode %i, mode %a' -- "$file"
find -L . -path './.git' -prune -o -samefile "$file" -print
```

Choose the procedure that matches the intended scope.

- **All consumers change.** Edit the shared root directly. Preserve hard
  links by using an editor that keeps the inode. Recheck all affected paths.
- **One child changes.** Replace its link with an independent regular copy
  before editing. Never write through a shared file or directory link.
  If other challenges link through that child, first use the procedure below.
- **The shared root changes independently.** Promote an unedited copy to
  the nearest linked descendant. Repoint the remaining siblings and children
  to that copy. Verify each target and confirm `find . -xtype l -print`
  reports no broken links before editing the original.

## Executables and `.init`

Preserve the shebang and execute bits on `.init` and every challenge script.
Track regular executables at Git mode `100755`. A `120000` entry must be a
real symlink resolving to a tracked `100755` file with the required shebang.
See [Git checks](GIT.md#before-staging-committing-or-pushing) for flattened
links.

Before committing any challenge change, check the permissions that `.init`
actually applies.

- After restricting files in `/challenge`, often to `0444`, restore execute
  permission on each program before invoking it.
- Set SUID, normally `4xxx`, on scripts with an `exec-suid` shebang. No other
  file may receive SUID or SGID.
- SGID requires an explicit request, including when combined with SUID in
  modes such as `6xxx`.

On a permission or shebang mismatch, **warn and refuse to commit** unless
the user explicitly allows it.

## Verification

[Verify deployment](INFRASTRUCTURE.md#verify-deployment) for every affected
challenge, including consumers of shared files. Report what passed and which
checks the local runtime could not run.
