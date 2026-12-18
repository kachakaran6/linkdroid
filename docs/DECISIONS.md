# DECISIONS — Architecture Decision Record

Record the reason behind each important choice. Add new entries; do not silently rewrite history.

## ADR-001 — Windows-first, Android-only product scope
**Status:** Accepted  
**Decision:** Initial product supports Android phones and Windows 10/11 only.  
**Why:** The client's defined use case is USB phone-to-laptop sharing. Supporting iOS and macOS would add a separate capture and platform-integration problem before the core experience is proven.  
**Trade-off:** No iPhone or Mac support in the first product line.

## ADR-002 — Tauri 2 instead of Electron
**Status:** Proposed  
**Decision:** Use Tauri 2 with React and TypeScript for the desktop shell.  
**Why:** A lighter desktop footprint and Rust/native integration are attractive for a utility that must manage USB processes and media streams.  
**Trade-off:** Native integration and video rendering require more deliberate engineering than a pure web UI. Revisit if team expertise or media requirements make Qt a better fit.

## ADR-003 — scrcpy-compatible mirroring foundation
**Status:** Proposed  
**Decision:** Build on a maintained scrcpy-compatible engine and ADB transport rather than inventing a new Android capture protocol.  
**Why:** Screen capture, encoding, USB tunneling, and input injection are complex platform-specific work. Reusing a proven foundation reduces risk and development time.  
**Trade-off:** Must review license obligations, upstream compatibility, protocol changes, and distribution notices. Do not imply scrcpy endorsement.

## ADR-004 — No backend or database in MVP
**Status:** Accepted  
**Decision:** Keep the first release local-first with local settings only.  
**Why:** The core task is direct USB mirroring. Accounts, cloud sync, and remote APIs do not improve the basic use case and increase privacy and operational scope.  
**Trade-off:** No cross-device settings sync or cloud recording library.

## ADR-005 — Native media pipeline outside React
**Status:** Accepted  
**Decision:** Keep ADB, stream transport, decoding, and input forwarding in a native process/module.  
**Why:** High-throughput media and device processes should not be managed by ordinary React component lifecycles.  
**Trade-off:** Requires typed IPC, process supervision, and more integration testing.

## ADR-006 — Audio and virtual camera are gated features
**Status:** Accepted  
**Decision:** Do not promise universal phone audio forwarding or virtual camera output until a proof of concept passes on supported device and meeting-app matrices.  
**Why:** Android versions, vendor implementations, app restrictions, and Windows media integration vary.  
**Trade-off:** These features may ship after the initial mirroring release.

## ADR-007 — Package identifier
**Status:** Accepted  
**Decision:** Reserve `com.samyukt.linkdroid` for the Windows desktop bundle and `com.linkdroid.flow` for the Android mobile companion application.  
**Why:** Aligns the desktop and mobile identifiers cleanly with LinkDroid.  
**Trade-off:** Keep both identifiers documented across `tauri.conf.json` and `android/app/build.gradle.kts`.

## ADR-008 — Android companion complements ADB/scrcpy (Architecture A)
**Status:** Accepted  
**Decision:** LinkDroid Mobile (`com.linkdroid.flow`) complements the desktop ADB/scrcpy mirroring engine rather than implementing a duplicate MediaProjection video-streaming pipeline.  
**Why:** LinkDroid Desktop already manages USB discovery via ADB and high-FPS video/input via scrcpy. Duplicating a second screen-capture engine on Android would add battery drain, MediaProjection consent friction on every session, and maintenance overhead.  
**Trade-off:** Live video mirroring continues to rely on ADB + scrcpy; the Android app provides onboarding, USB debugging diagnostics, hardware/codec capability reporting, a visible Foreground Service session indicator, and a local USB-forwarded (`localabstract:linkdroid_companion`) status bridge.
