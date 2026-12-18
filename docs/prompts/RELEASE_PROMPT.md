# RELEASE READINESS PROMPT

Prepare a release-readiness report; do not publish or push anything.

Read `RELEASE.md`, `CHECKLIST.md`, `BUGS.md`, `DIFFS.md`, and `HANDOVER.md`.

Inspect:
- Current branch, working tree, tags and latest commits.
- Actual build/test/lint scripts.
- Installer artifacts and signing state.
- Dependency notices and licenses.
- Supported Windows and Android test matrix.
- Known bugs and release notes.

Return:
- Go / No-Go recommendation.
- Exact evidence for every passed gate.
- Missing gates and risks.
- Proposed version and release notes.
Never invent a successful build, device test, signature, or installer.
