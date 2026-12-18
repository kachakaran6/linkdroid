# AGENTS — Global AI Coding Instructions

You are contributing to DroidFlow, an Android-to-Windows USB screen sharing application.

## Mandatory reading
Before editing, read:
1. `HANDOVER.md`
2. `CONSTRAINTS.md`
3. `ARCHITECTURE.md`
4. `DECISIONS.md`
5. `DEPENDENCIES.md`
6. `CHECKLIST.md`

## Product truth
- Android + Windows 10/11 only for the initial scope.
- USB is the primary connection.
- ADB authorization is required.
- The core mirroring engine is based on a scrcpy-compatible implementation.
- The UI must never pretend a device is connected when it is not.
- Audio forwarding and virtual camera are not guaranteed until validated.
- This repository may initially contain documentation only. Inspect files before assuming implementation exists.

## Working rules
- Work on exactly one atomic task per prompt.
- Inspect the repository and current Git diff before editing.
- State the intended files to change before making changes.
- Do not create speculative files or dependencies.
- Preserve existing conventions.
- Prefer small, typed, testable functions.
- Keep device/media operations outside React presentation components.
- Add loading, empty, error, unauthorized, disconnected, and success states.
- Never swallow errors silently.
- Do not invent API responses, test results, files, or command output.
- Never claim a build works unless you ran it successfully.
- Do not modify lockfiles by hand.
- Do not commit or push unless explicitly requested by the repository owner.

## UI rules
Follow `BRANDKIT.md`. Use semantic tokens. Use one icon library. Make keyboard focus visible. Provide tooltips for icon-only actions. Do not cover the mirrored screen with persistent controls.

## Required response after a coding task
1. Summary of implementation.
2. Exact files changed.
3. Dependencies added/removed (or “none”).
4. Commands run and actual results.
5. Tests not run and why.
6. Known limitations and risks.
7. Suggested next atomic task.
