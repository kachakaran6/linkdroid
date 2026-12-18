# SECURITY — Security and Privacy Model

LinkDroid (`com.samyukt.linkdroid`) is a **local-first** Windows desktop utility.

## 1. Core Security Principles

- **No cloud backend, accounts, or telemetry:** Device identifiers, screen frames, clipboard text, and recordings never leave the local machine unless the user explicitly shares a window in a third-party conferencing tool.
- **No silent capture:** Screenshots and recordings require explicit user action. Recording requires explicit confirmation and displays a persistent, unmistakable recording indicator.
- **No Android security bypasses:** LinkDroid never attempts to bypass USB debugging authorization, DRM/FLAG_SECURE protected screens, or device lock screens.
- **Protected content disclosure:** Android apps that set `FLAG_SECURE` (banking, password managers, DRM video) render as black/blank frames by Android OS design. LinkDroid surfaces this clearly to the user.

## 2. Native Boundary & Input Validation

- All Tauri commands validate arguments before invoking ADB or child processes:
  - Device serials are validated against strict safe character sets (no shell metacharacters).
  - Stream parameters (`maxSize`, `maxFps`, `videoBitrate`) are clamped to safe ranges.
  - Capture paths are validated and restricted to user-selected local directories.
- Child processes are spawned directly via `std::process::Command` with explicit argument arrays (never via `cmd /C` or shell interpolation).
- Child processes are tracked in a supervised registry and terminated cleanly on disconnect or application exit.

## 3. Logging Policy

- Diagnostic logs must never contain screen frame data, clipboard contents, or private credentials.
- Device serials are redacted or kept strictly local in diagnostics.

## 4. Reporting Vulnerabilities

Please report security issues privately via the repository's GitHub Security Advisories or directly to the repository owner rather than opening a public issue with exploit details.
