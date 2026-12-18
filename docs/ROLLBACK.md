# ROLLBACK — Safe Git Recovery

Always inspect status and preserve user work before reverting. Never run destructive commands blindly.

## Inspect first

```bash
git status --short
git diff
git diff --staged
git log --oneline -10
```

## Discard unstaged changes in one known file

```bash
git restore -- path/to/file
```

This permanently discards unstaged edits to that file. Confirm the path and status first.

## Unstage a file but keep its edits

```bash
git restore --staged -- path/to/file
```

## Revert a committed change safely

```bash
git revert <commit-hash>
```

This creates a new commit that reverses the selected commit. Preferred for shared branches.

## Undo the latest local commit but keep changes staged

```bash
git reset --soft HEAD~1
```

Only use when the commit has not been pushed and the owner explicitly wants history rewritten.

## Undo the latest local commit and keep changes unstaged

```bash
git reset HEAD~1
```

Only use when not pushed and after confirming the worktree state.

## Restore a known file from a known commit

```bash
git restore --source=<commit-hash> -- path/to/file
```

## Recover a lost local commit

```bash
git reflog
```

Inspect the reflog and identify the correct prior commit before attempting recovery.

## Release rollback

- Do not delete a published tag casually.
- Prefer publishing a corrected patch release.
- If a release must be withdrawn, mark it as deprecated/yanked with an explanation where possible.
- For a bad installer, stop distribution and publish a corrected release.
- Preserve release assets and logs for audit.

## Never run without explicit owner approval
- `git reset --hard`
- `git clean -fd`
- force push (`git push --force`)
- deleting branches or tags
- rewriting shared history
