# DroidFlow

**Package ID:** `com.samyukt.droidflow`  
**Product:** Android-to-Windows USB screen sharing and presentation utility  
**Repository status:** Documentation and repository-governance starter pack  
**Initial release target:** `v0.1.0-alpha.1`

DroidFlow is planned as a Windows desktop application that mirrors and controls an Android phone over USB, with a polished floating window and meeting/presentation workflow.

> This repository starter contains product specifications, engineering rules, AI-agent instructions, brand guidance, release workflows, and quality gates. It is **not** the finished mirroring application. The USB/video pipeline must be implemented and validated as separate engineering work.

## Product scope

- Android phones + Windows 10/11.
- USB connection using Android Debug Bridge (ADB).
- scrcpy-compatible screen mirroring foundation.
- Resizable, minimizable, maximizable, always-on-top and floating phone view.
- Mouse/keyboard control, meeting mode, annotations, screenshots and recording.
- Audio forwarding and virtual camera are advanced features requiring proof-of-concept validation.

## Recommended stack

- Desktop shell: Tauri 2
- UI: React + TypeScript + Vite
- Styling: Tailwind CSS + shadcn/ui
- State: Zustand
- Device transport: ADB over USB
- Mirroring foundation: scrcpy-compatible implementation
- Native media/device service: Rust/Tauri commands or a separately supervised native service
- Android companion: Kotlin only if a later feature truly requires one. Basic ADB/scrcpy mirroring should not require a permanently installed companion app.

No database is required for the first release. Store user preferences locally. Do not add a cloud backend without an approved product decision.

## Start here

1. Read `HANDOVER.md`.
2. Read `CONSTRAINTS.md` and `AGENTS.md`.
3. Read `ARCHITECTURE.md` and `DECISIONS.md`.
4. Pick exactly one atomic task from `ROADMAP.md`.
5. Follow `CHECKLIST.md` before proposing a diff.
6. Record approved changes in `DIFFS.md`; record defects in `BUGS.md`.

## Repository docs

| File | Purpose |
|---|---|
| `CONSTRAINTS.md` | Hard boundaries and protected areas |
| `ARCHITECTURE.md` | Stack, modules, data structures and boundaries |
| `DECISIONS.md` | Architecture decision record |
| `FLOW.md` | Data/control flow diagrams |
| `AGENTS.md`, `CODEX.md`, `CLAUDE.md` | AI coding-agent instructions |
| `HANDOVER.md` | Current project context for new sessions |
| `CHECKLIST.md` | Verification gates |
| `BUGS.md` | Defect and hallucination ledger |
| `ROADMAP.md` | Atomic scoped tasks |
| `ROLLBACK.md` | Git recovery recipes |
| `DEPENDENCIES.md` | Approved dependency policy |
| `DIFFS.md` | Change audit log |
| `ENV.template.md` | Environment variable and secret policy |
| `MODELS.md` | AI/model contribution log |
| `MENTAL-MODEL.md` | Plain-English system model |
| `BRANDKIT.md` | Brand, color, typography and UI rules |
| `prompts/` | Copy-paste AI prompts |
| `brand/` | Starter SVG brand assets |
| `.github/` | Pull request, issue and release templates |

## Initial GitHub release

Recommended first tag: `v0.1.0-alpha.1`

This first release should be described as **DroidFlow repository and product-specification preview**, not as a working screen-mirroring build. Only call it a functional alpha after the acceptance criteria in `CHECKLIST.md` have passed on real Android devices and Windows machines.

See `RELEASE.md` for the complete release procedure.
