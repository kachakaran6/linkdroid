# LinkDroid

**Your Android. Your Desktop. Connected.**

- **Package ID:** `com.samyukt.linkdroid`
- **Target Platform:** Windows 10 and Windows 11 (Android phones over USB)
- **Repository:** https://github.com/kachakaran6/linkdroid

LinkDroid is a local-first Windows desktop utility built with **Tauri 2, Rust, React, TypeScript, and Vite** that connects to Android devices over USB (ADB) to provide low-latency screen mirroring, mouse/keyboard remote control, native floating window controls, Meeting Mode with annotations and privacy hide, and local-only screenshot/recording capture.

## Key Capabilities

- **USB Connection & Diagnostics:** Automatic ADB discovery, multi-device enumeration, USB debugging authorization status, driver/connection diagnostics, and disconnect/reconnect recovery.
- **Screen Mirroring:** First-party USB screen sharing (`com.linkdroid.flow` over `localabstract:linkdroid_stream`, zero third-party mirroring apps) with portrait/landscape orientation handling and configurable resolution/FPS/bitrate.
- **Native Windows Phone Window:** Real Tauri/Windows window management — drag, resize, minimize, maximize, restore, always-on-top, borderless/compact/PiP modes, multi-monitor positioning, and layout persistence.
- **Remote Control:** Mouse tap/drag/swipe, keyboard/text input, Back/Home/Recent/Volume/Rotation actions, and explicit user-triggered clipboard transfer.
- **Meeting Mode & Privacy:** Presentation-focused layout, compact hideable toolbar, annotation pen/highlighter/laser pointer, touch/click highlights, instant privacy hide / blank-screen mode, and visible user-confirmed local recording.
- **Local Capture Library:** User-initiated screenshots and recordings saved locally to a user-selected folder with duration/file-size metadata and no silent capture or cloud upload.

## Technology Stack

- **Desktop Shell & Native Bridge:** Tauri 2 + Rust
- **Frontend UI:** React 19 + TypeScript + Vite + Tailwind CSS + Lucide Icons + Zustand
- **Device Transport & Mirroring:** First-party Android companion (`MediaProjection` over ADB USB forward)

## Documentation

All product specifications, architecture decisions, engineering constraints, and handover logs live in [`docs/`](docs/):

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System overview, runtime modules, and IPC contracts
- [`docs/BRANDKIT.md`](docs/BRANDKIT.md) — Design tokens, typography, and UI principles
- [`docs/CONSTRAINTS.md`](docs/CONSTRAINTS.md) — Hard engineering and privacy boundaries
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Architecture Decision Records
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — Atomic task roadmap
- [`docs/HANDOVER.md`](docs/HANDOVER.md) — Living project context and status
- [`docs/TESTING.md`](docs/TESTING.md) — QA and device test matrix
- [`docs/SECURITY.md`](docs/SECURITY.md) — Security and privacy model
- [`docs/CHANGELOG.md`](docs/CHANGELOG.md) — Semantic version history

## Development

```bash
# Install frontend dependencies
npm install

# Run frontend checks
npm run lint
npm run typecheck
npm test

# Run Rust checks
cargo check --manifest-path src-tauri/Cargo.toml
cargo test --manifest-path src-tauri/Cargo.toml

# Run Tauri development app
npm run tauri dev

# Build production installer
npm run tauri build
```
