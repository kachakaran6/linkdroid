# CONTRIBUTING — LinkDroid

Thank you for contributing to LinkDroid (`com.samyukt.linkdroid`).

## Before You Start

1. Read `docs/HANDOVER.md`, `docs/CONSTRAINTS.md`, `docs/ARCHITECTURE.md`, and `docs/BRANDKIT.md`.
2. Pick one atomic task from `docs/ROADMAP.md`.
3. Follow `docs/CHECKLIST.md` for code quality, accessibility, error handling, and testing.

## Development Rules

- **Scope:** Keep changes focused on a single atomic task. Do not bundle unrelated refactors.
- **Architecture:** Keep ADB, process supervision, and media/stream handling in Rust (`src-tauri/`), never in React components.
- **Dependencies:** Do not add npm or Cargo dependencies without checking `docs/DEPENDENCIES.md` and recording the decision if required.
- **UI & Brand:** Follow `docs/BRANDKIT.md` (semantic color tokens, Lucide icons, Inter/Segoe UI, 4px spacing grid, accessible labels and tooltips).
- **Truthfulness:** Never claim a feature or device test passed unless it was actually executed.

## Pull Request Process

1. Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and `cargo test --manifest-path src-tauri/Cargo.toml`.
2. Update `docs/HANDOVER.md`, `docs/ROADMAP.md`, and `docs/CHANGELOG.md` as appropriate.
3. Fill out `.github/PULL_REQUEST_TEMPLATE.md` with exact commands run and test results.
