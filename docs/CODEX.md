# CODEX — Instructions for OpenAI Codex

Follow `AGENTS.md` as the primary instruction file. `CONSTRAINTS.md` is a hard boundary.

Before editing:
- Inspect the actual repository, package manifests, lockfiles, and Git status.
- Do not assume the planned architecture is already implemented.
- Identify one atomic task and list expected files.
- Ask before changing protected files, architecture boundaries, app identity, dependencies, or release configuration.

Implementation:
- Keep diffs small and focused.
- Use existing approved dependencies only.
- Use TypeScript strictness and typed native command contracts.
- Do not implement ADB or video decoding inside React.
- Add tests for changed behavior.
- Never fabricate command output or claim tests passed without execution.

After editing, report changed files, dependency changes, actual checks, remaining risks, and rollback command. Do not commit or push unless asked.
