# DEPENDENCIES — Approved Technology and Package Policy

This is an approval policy, not a claim that all packages are already installed.

## Approved stack choices

| Responsibility | Approved choice | Notes |
|---|---|---|
| Desktop shell | Tauri 2 | Do not add Electron |
| UI framework | React | Use existing scaffold version |
| Language | TypeScript | Strict mode preferred |
| Build tool | Vite | |
| Styling | Tailwind CSS | Use semantic tokens |
| UI primitives | shadcn/ui | Add only components actually needed |
| Icons | Lucide **or** Phosphor | Choose one and standardize |
| State | Zustand | Do not add another global state library |
| Device bridge | ADB | Pin/document version |
| Mirroring | scrcpy-compatible engine | Pin version and review license |
| Native integration | Rust | Tauri-native boundary |
| Android companion (optional) | Kotlin + Android SDK | Only if approved feature requires it |

## Approval required before adding
- Any package not listed above.
- Any analytics, telemetry, crash reporting or update service.
- Any cloud SDK, backend client or database driver.
- Any native video/audio library.
- Any package that executes shell commands.
- Any package with native binaries or install scripts.

## Required review for a new dependency
1. Exact package name and official source.
2. Current maintained version and release date.
3. License compatibility.
4. Security/advisory status.
5. Bundle size and native binary impact.
6. Why existing approved tools are insufficient.
7. Alternative considered.
8. Lockfile diff and reproducible install.
9. Owner approval recorded in `DECISIONS.md`.

## Package-manager rules
- Detect the existing package manager from lockfiles; do not switch it.
- Commit the matching lockfile.
- Never hand-edit lockfiles.
- Pin native tools and binaries.
- Do not use floating `latest` versions in production workflows.
- Do not download executable binaries from random file hosts.

## License notice
scrcpy and other third-party components have their own licenses. Review the exact version distributed, include required notices, and consult qualified counsel if distribution obligations are unclear.
