# ROADMAP — Atomic, Reviewable Tasks

Do one task per AI prompt. A task should be small enough to review independently.

## Milestone 0 — Repository foundation
- [x] DF-001 Create Tauri 2 + React + TypeScript scaffold.
- [x] DF-002 Add lint, type-check, formatting and test scripts.
- [x] DF-003 Add semantic design tokens and base typography.
- [x] DF-004 Add app shell and navigation.
- [x] DF-005 Add CI workflow for checks.

## Milestone 1 — Device discovery
- [ ] DF-010 Add native ADB availability check.
- [ ] DF-011 Implement USB device enumeration.
- [ ] DF-012 Model device states and typed errors.
- [ ] DF-013 Build device dashboard UI.
- [ ] DF-014 Add first-time USB debugging guide.
- [ ] DF-015 Test unauthorized, offline and disconnected states.

## Milestone 2 — Mirroring proof of concept
- [ ] DF-020 Pin and review selected scrcpy-compatible version/license.
- [ ] DF-021 Start and supervise mirroring process.
- [ ] DF-022 Establish USB tunnel and receive stream.
- [ ] DF-023 Render stream in dedicated surface/window.
- [ ] DF-024 Handle orientation and resize.
- [ ] DF-025 Validate latency/FPS on named devices.

## Milestone 3 — Control and desktop behavior
- [ ] DF-030 Add mouse input forwarding.
- [ ] DF-031 Add keyboard/text input forwarding.
- [ ] DF-032 Add Back/Home/Recent controls where supported.
- [ ] DF-033 Implement always-on-top.
- [ ] DF-034 Implement floating and compact window.
- [ ] DF-035 Persist window layout preferences.

## Milestone 4 — Meeting workflow
- [ ] DF-040 Implement Meeting Mode layout.
- [ ] DF-041 Add touch/click indicator.
- [ ] DF-042 Add annotation tools.
- [ ] DF-043 Add privacy hide/blank action.
- [ ] DF-044 Document and test window/desktop sharing in target meeting apps.

## Milestone 5 — Capture
- [ ] DF-050 Implement screenshot save dialog/destination.
- [ ] DF-051 Implement local recording.
- [ ] DF-052 Add visible recording state and confirmation.
- [ ] DF-053 Add capture history and file actions.

## Milestone 6 — Advanced, gated by proof of concept
- [ ] DF-060 Evaluate phone audio forwarding.
- [ ] DF-061 Evaluate virtual camera output.
- [ ] DF-062 Evaluate multiple connected phones.
- [ ] DF-063 Add enterprise deployment options if required.

## Task prompt format

```text
Work only on task DF-XXX from ROADMAP.md.
Read AGENTS.md and CONSTRAINTS.md first.
Inspect the current repository and Git status.
Acceptance criteria:
- ...
Expected files:
- ...
Do not implement adjacent tasks.
Run relevant checks and report exact results.
Do not commit or push.
```
