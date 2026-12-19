# LinkDroid v0.2.0 Release Notes

LinkDroid connects your Android phone to your Windows desktop over a USB cable — no account, no cloud, nothing uploaded.

## What's new in v0.2.0
- **Shared design system (Light & Dark):** Desktop and Android now share the exact same color tokens, glass surfaces, spacing, and typography.
- **One adaptive Home screen:** Replaces the old multi-page onboarding/devices flow with a single screen that tracks Cable, USB debugging, Allow on phone, and Start sharing automatically.
- **Simplified navigation:** Desktop sidebar now focuses on **Home**, **Live**, **Library**, and a **Settings** gear (with General, Shortcuts, Privacy, Diagnostics, and About sections).
- **Floating glass toolbar in Live:** One auto-hiding bottom pill with 9 quick controls (Navigate, Draw, Capture, Meeting mode, Privacy, and More menu) plus an always-visible red recording timer pill.
- **Desktop-driven setup:** Once your phone is authorized, the desktop installs and launches LinkDroid on the phone automatically, opening Android's screen-capture consent dialog.
- **Swipe & drag gestures:** Drag on the phone stage to scroll and swipe on your Android device.
- **Recording MP4 pull:** Stopping a recording pulls the finished MP4 from `/sdcard/Download/` into your desktop capture folder and shows it in **Library**.
- **Plain-language copy pass:** Centralized strings in `src/copy.ts` and `strings.xml`, removing technical jargon from main screens.
- **Release signing ready:** Android release signing now reads keystore credentials from environment variables or external `gradle.properties` (zero secrets in the repository).

## Known limits
- **Android only** (iOS is not supported).
- **USB debugging required** on the phone for this connection type.
- **Screen-capture consent** must be tapped (`Start now`) each sharing session; Android requires this.
- **Protected apps** (banking, DRM) may appear black on screen capture.
- **Unsigned builds:** No release keystore or Windows code-signing certificate is configured in this environment, so the Android APK and Windows NSIS installer built in this release are **unsigned**.
