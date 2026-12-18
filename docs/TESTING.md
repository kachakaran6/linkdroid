# TESTING — QA and Device Verification Matrix

This document defines the automated checks and manual/device verification matrix for LinkDroid (`com.samyukt.droidflow`).

> **Rule:** Never mark a test or device as verified unless it was actually executed after the latest relevant change.

## 1. Automated Verification Commands

```bash
# Frontend
npm run lint
npm run typecheck
npm test
npm run build

# Native / Rust
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
```

## 2. Automated Test Coverage Areas

- **Frontend unit & component tests (Vitest + Testing Library):**
  - Store state transitions (device list, connection status, session state, meeting mode, privacy hide, recording confirmation, preferences).
  - Error mapping and user-actionable diagnostic messages (`ADB_NOT_FOUND`, `DEVICE_UNAUTHORIZED`, `DEVICE_OFFLINE`, `DEVICE_DISCONNECTED`, etc.).
  - Screen rendering for loading, empty, error, unauthorized, disconnected, and active states.
  - Keyboard shortcut parsing and annotation canvas state.
- **Rust / Native unit tests (`cargo test`):**
  - `adb devices -l` output parser (connected, unauthorized, offline, multiple devices, malformed lines).
  - Input validation at the Tauri command boundary (device serial sanitization, numeric bounds for FPS/bitrate/maxSize, path validation).
  - Process supervision and cleanup state machine.
  - Settings persistence serialization/deserialization.

## 3. Physical Device & Windows Matrix

| Test Case | Windows 10/11 | Device / Android Version | USB Type | Status | Notes |
|---|---|---|---|---|---|
| ADB detection & missing-ADB fallback | Windows 11 (10.0.26300) | N/A | N/A | Pending | Verify `adb version` & fallback UI |
| USB device discovery & model info | — | — | USB 2 / 3 | Not run | Requires physical Android device |
| Unauthorized device prompt & recovery | — | — | USB | Not run | Requires physical Android device |
| Live mirroring & orientation change | — | — | USB | Not run | Requires scrcpy + device |
| Disconnect & reconnect recovery | — | — | USB | Not run | Requires physical Android device |
| Mouse & keyboard input forwarding | — | — | USB | Not run | Requires physical Android device |
| Floating window, PiP, multi-monitor DPI | — | — | N/A | Pending | Test on Windows desktop |
| Meeting Mode share (Zoom/Meet/Teams) | — | — | N/A | Not run | Requires conferencing app test |
| Screenshot & local recording | — | — | N/A | Pending | Verify local folder output |
| App shutdown process cleanup | — | — | N/A | Pending | Verify zero leaked child processes |
