# CLAUDE — Instructions for Claude Code

Read `AGENTS.md`, `CONSTRAINTS.md`, `HANDOVER.md`, and `DEPENDENCIES.md` before work. These instructions apply to every task.

Operate in small, reviewable increments. Do not perform broad refactors, mass formatting, dependency upgrades, or unrelated cleanup. Inspect the current code before relying on this documentation.

Respect the Android + Windows scope, USB/ADB connection model, local-first privacy, native media boundary, and design tokens in `BRANDKIT.md`. Do not invent dependencies, commands, files, test results, or product capabilities.

For each task, state scope, edit only the necessary files, run relevant checks, summarize actual outcomes, and provide rollback guidance. Never commit, push, publish a release, or change signing secrets without explicit authorization.
