# CONSTRAINTS — Hard Engineering Boundaries

These rules override convenience and AI-generated assumptions. If a task conflicts with a rule, stop and ask for approval.

## 1. Protected areas

Until an owner explicitly approves a change, do not:
- Rewrite, delete, rename, or bulk-format repository governance documents.
- Replace the mirroring engine or change the ADB/scrcpy protocol implementation.
- Change the Tauri/Rust command boundary or IPC contract.
- Change package identity `com.samyukt.droidflow`.
- Change app identity, signing configuration, release workflow, update signing, or installer identity.
- Add a cloud service, account system, telemetry, analytics, crash uploader, or remote-control server.
- Add a database or sync user data to a remote service.
- Change recording defaults or privacy behavior.
- Add automatic recording, hidden capture, stealth mode, or bypasses for Android secure-screen restrictions.
- Store screen frames, recordings, clipboard content, or device identifiers outside the user-selected local destination.
- Modify generated lockfiles manually.

## 2. Security and privacy blacklist

Never implement:
- Silent screen recording or screenshots.
- Hidden persistence, startup behavior, or background capture without explicit opt-in.
- Credential extraction, notification scraping, OTP interception, or private-data collection.
- ADB authorization bypasses.
- Rooting, bootloader unlocking, or privilege escalation as a product requirement.
- Capture bypasses for DRM, banking, secure, or protected Android screens.
- Network exposure of the ADB bridge or mirroring service by default.
- Uploading device screen contents or recordings without explicit user action and clear consent.

## 3. Dependency blacklist

Do not:
- Install packages because an AI model suggested them without checking `DEPENDENCIES.md`.
- Use abandoned, unmaintained, typosquatted, or unverifiable packages.
- Add multiple libraries for the same responsibility.
- Add Electron alongside Tauri.
- Add a second state-management library without an ADR.
- Add a backend framework/database to the MVP without written approval.
- Pull binaries from unofficial mirrors or unpinned URLs.
- Disable TLS, code signing, Windows security controls, or dependency verification to make a build pass.

## 4. Architecture boundaries

- React UI must not implement ADB protocol or high-throughput video decoding.
- Keep device transport and media processing outside ordinary UI components.
- UI components must not directly shell out to arbitrary commands.
- Validate all arguments crossing the Tauri/native boundary.
- Use typed request/response contracts and explicit error states.
- A disconnected phone must not crash or freeze the UI.
- The app must not assume every Android device supports the same audio or capture features.

## 5. UI and brand boundaries

- No neon, glow, gaming-dashboard aesthetic, excessive gradients, or emoji as interface icons.
- No inconsistent accent colors or arbitrary one-off hex values.
- No fake progress, fake connection states, or fabricated device information.
- No inaccessible icon-only controls.
- No controls placed over the mirrored phone content unless the user invokes the toolbar.
- Follow `BRANDKIT.md`.

## 6. Change discipline

For every task:
1. State the exact files expected to change.
2. Do not touch unrelated files.
3. Preserve existing public interfaces unless the task explicitly changes them.
4. Add or update tests.
5. Run relevant checks and report exact results.
6. Summarize risks and rollback steps.
7. Never claim tests passed unless they were actually run.

If a protected change is genuinely required, explain why and request explicit approval before editing.
