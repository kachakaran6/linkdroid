# CHANGELOG — LinkDroid

All notable changes to LinkDroid (`com.samyukt.linkdroid`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-12-19

### Added
- Shared design tokens across Desktop (`src/styles/tokens.css`, Tailwind v4 `@theme inline`) and Android (`LinkDroidTheme.kt`) with light/dark/system parity.
- Reusable Android glass components (`PrimaryButton`, `TonalButton`, `StatusPill`, `GlassCard`, `ChecklistRow`, `StatusRing`, `Sheet`) and root `LdBackdrop`.
- Adaptive single-screen Desktop Home with pure `deriveHomeState()` logic, 4-step auto-advancing checklist, inline 20 s help guide, and dev state switcher.
- Consolidated Desktop navigation (`Home`, `Live`, `Library`, and `Settings` gear) and unified `Library` filter (`All`, `Screenshots`, `Recordings`).
- Floating glass toolbar in Desktop Live (9 visible controls, auto-hide after 3 s, `Ctrl+Shift+H` restore, always-visible recording timer pill, one-time Meeting guide sheet).
- Desktop-driven companion setup (`src-tauri/src/companion_setup.rs`): checks installed package, runs `adb install -r` with bundled APK, and launches `MainActivity` with `EXTRA_AUTO_REQUEST_CAPTURE` consent extra.
- Drag/swipe gesture forwarding in `PhoneStage.tsx` using validated `adb shell input swipe`.
- Recording MP4 pull on `stop_device_recording` from `/sdcard/Download/` to local `captureDirectory` with plain-language missing-file / disk-full errors.
- Centralized `COPY-DECK` strings in `src/copy.ts` (Desktop) and `res/values/strings.xml` (Android); removed stale `"ADB + scrcpy (Desktop-controlled)"` label.
- Env-var / external `gradle.properties` Android release signing config (no secrets committed).
- `THIRD_PARTY_NOTICES.md` and `RELEASE_NOTES_v0.2.0.md`.

### Changed
- Bumped version to `0.2.0` (`versionCode = 2` on Android).
- Enforced 44 px minimum touch targets on Desktop Live toolbar buttons and reserved a stable primary-button slot on Home to prevent layout jumps.

## [0.1.0-alpha.1] - 2026-12-18

### Added
- Initial repository governance, architecture, brand kit, and product specification starter pack.
