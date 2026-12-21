# ROADMAP — Atomic, Reviewable Tasks

Do one task per AI prompt. A task should be small enough to review independently.

## Milestone 0 — Repository foundation
- [x] DF-001 Create Tauri 2 + React + TypeScript scaffold.
- [x] DF-002 Add lint, type-check, formatting and test scripts.
- [x] DF-003 Add semantic design tokens and base typography.
- [x] DF-004 Add app shell and navigation.
- [x] DF-005 Add CI workflow for checks.

## Milestone 1 — Device discovery
- [x] DF-010 Add native ADB availability check.
- [x] DF-011 Implement USB device enumeration.
- [x] DF-012 Model device states and typed errors.
- [x] DF-013 Build adaptive Home UI (UX-02).
- [x] DF-014 Add inline USB debugging guide.
- [x] DF-015 Test unauthorized, offline and disconnected states.

## Milestone 2 — First-party mirroring (ADR-009)
- [x] DF-020 Replace third-party scrcpy with first-party `com.linkdroid.flow` streaming.
- [x] DF-021 Desktop-driven install & consent-dialog launch (UX-08).
- [x] DF-022 Establish USB tunnel (`localabstract:linkdroid_stream`) and receive frames.
- [x] DF-023 Render stream in `PhoneStage` with floating glass toolbar (UX-04).
- [x] DF-024 Handle orientation and resize.
- [ ] DF-025 Validate latency/FPS and 5-user timed setup test (UX-10).

## Milestone 3 — Control and desktop behavior
- [x] DF-030 Add mouse tap & swipe/drag input forwarding.
- [x] DF-031 Add keyboard/text input forwarding.
- [x] DF-032 Add Back/Home/Recent/Volume controls.
- [x] DF-033 Implement always-on-top.
- [x] DF-034 Implement floating and compact window.
- [x] DF-035 Persist window layout preferences.

## Milestone 4 — Meeting workflow
- [x] DF-040 Implement Meeting Mode toggle & one-time share guide sheet.
- [x] DF-041 Add touch/click indicator.
- [x] DF-042 Add annotation tools.
- [x] DF-043 Add privacy hide/blank action.
- [ ] DF-044 Document and test window/desktop sharing in target meeting apps.

## Milestone 5 — Capture
- [x] DF-050 Implement screenshot save destination.
- [x] DF-051 Implement local recording & MP4 pull from `/sdcard/Download/`.
- [x] DF-052 Add visible recording state and confirmation modal (COPY-DECK).
- [x] DF-053 Add unified Library with filter chips and file actions (UX-03).

## Milestone 6 — Advanced, gated by proof of concept
- [ ] DF-060 Evaluate phone audio forwarding.
- [ ] DF-061 Evaluate virtual camera output.
- [ ] DF-062 Evaluate multiple connected phones.
- [ ] DF-063 Add enterprise deployment options if required.

## Milestone 7 — Marketing Website (`website/`)
- [x] WEB-001 Scaffold Astro 7 + Tailwind v4 + LinkDroid tokens + self-hosted Geist fonts.
- [x] WEB-002 Build home landing page, guide pages, scrcpy comparison, changelog, privacy, and build-time GitHub release cards.
- [x] WEB-003 Add GSAP + ScrollTrigger + Lenis motion with reduced-motion and mobile fallbacks.
- [x] WEB-004 Add JSON-LD structured data, sitemap, `robots.txt`, `og-image.png`, and `LAUNCH-SEO.md`.
- [x] WEB-005 Verify Lighthouse (100s), `axe-core` (0 violations), responsive Light/Dark screenshots, and deployment configs (`_headers`, `Dockerfile`).
- [ ] WEB-006 Replace capture placeholders with real app screenshots/recordings and fill owner domain/pricing/support/setup-time values.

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
