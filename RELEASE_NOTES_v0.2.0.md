# LinkDroid v0.2.0

**Your Android. Your Desktop. Connected.**

LinkDroid connects your Android phone to your Windows PC over a USB cable for smooth screen sharing, remote control, presentations, and local screenshots/recordings — **no account, no cloud, nothing uploaded.**

---

## Downloads

| File | Platform | Description |
|---|---|---|
| `LinkDroid_0.2.0_x64-setup.exe` | Windows 10 / 11 (64-bit) | Desktop app installer (bundles the Android companion APK) |
| `LinkDroid_0.2.0_android-unsigned.apk` | Android 8.0+ (API 26+) | Standalone Android companion APK *(only needed for manual install)* |
| `SHA256SUMS.txt` | All | SHA-256 checksums to verify both downloads |

> **Unsigned pre-release notice:** Neither a Windows code-signing certificate nor an Android release keystore is configured for this build. On Windows you may see a SmartScreen warning (*More info → Run anyway*). On Android, allow installation from unknown sources if installing the APK manually.

---

## Requirements

- **Windows:** Windows 10 or Windows 11 (64-bit)
- **Android:** Android 8.0 or newer
- **Cable:** A **USB data cable** (charge-only cables will not detect the phone)

---

## Quick Start — First-Time Setup (~90 seconds)

### Step 1 — Install & open LinkDroid on Windows
1. Download and run `LinkDroid_0.2.0_x64-setup.exe`.
2. Open **LinkDroid** from the Start menu or desktop shortcut.

### Step 2 — Connect your phone with a USB cable
Plug your Android phone into your PC using a USB cable that supports data transfer. If your phone asks what to use the USB connection for, choose **File transfer (MTP)** instead of *Charging only*.

### Step 3 — Turn on USB debugging (one-time)
1. Open **Settings** on your phone.
2. Search for **"Build number"** and tap it **7 times** until Developer options turns on.
3. Search for **"USB debugging"** and switch it **on**.

*(If LinkDroid is already installed on your phone, tap **Open settings** on its Home screen to jump straight there.)*

### Step 4 — Allow your computer
Unlock your phone. When the **Allow USB debugging** prompt appears:
1. Tick **"Always allow from this computer"**.
2. Tap **Allow**.

### Step 5 — Automatic phone setup
Once authorized, LinkDroid Desktop **automatically** installs and opens LinkDroid on your phone. *(If your phone blocks USB installs, see Troubleshooting below — or install `LinkDroid_0.2.0_android-unsigned.apk` manually.)*

### Step 6 — Start sharing
1. When Android asks to share your screen, tap **Start now**.
2. Your phone screen appears live in LinkDroid Desktop.

> **Repeat connections (~10 seconds):** Next time, just plug in the USB cable, open LinkDroid on Windows, and tap **Start now** on your phone.

---

## How to Use LinkDroid

### Desktop Navigation
- **Home:** Tracks your connection automatically across 4 steps (*Cable*, *USB debugging*, *Allow on phone*, *Start sharing*).
- **Live:** Your phone screen with a floating bottom toolbar (auto-hides after 3 seconds; move the mouse or press `Ctrl+Shift+H` to show it).
- **Library:** View, open, or delete your local **Screenshots** and **Recordings**.
- **Settings (gear icon):** Theme (*System / Light / Dark*), capture folder, shortcuts, privacy, diagnostics, and about.

### Live View Controls & Shortcuts
| Action | Control / Shortcut |
|---|---|
| Tap & scroll/swipe | Click or click-and-drag on the phone screen |
| Back / Home / Recents | Floating toolbar (or `More` menu) |
| Draw (Pen / Highlighter / Laser) | Floating toolbar (`More → Clear drawings` to reset) |
| Screenshot | Toolbar camera icon or `Ctrl+S` |
| Record screen (local MP4) | Toolbar record icon or `Ctrl+Shift+R` |
| Hide phone screen (Privacy) | Toolbar eye icon or `Ctrl+H` |
| Meeting mode | Toolbar presentation icon or `Ctrl+M` |
| Float always-on-top window | `Ctrl+F` (pin/unpin with `Ctrl+Shift+P`) |
| Show / hide toolbar | `Ctrl+Shift+H` |

### Android App
The Android companion uses a clean **2-screen** layout:
- **Home:** Shows connection readiness (*Cable*, *USB debugging*, *Computer allowed*), **Start sharing**, and a live **Sharing · mm:ss** timer with a **Stop** button (plus a persistent notification).
- **Settings (gear icon):** Theme (*System / Light / Dark*), Privacy summary, Device details, recent session History, and version info.

---

## Troubleshooting

- **Phone not detected:** Try another USB port or a different cable (many included cables are charge-only). Ensure **USB debugging** is enabled and the phone screen is unlocked.
- **No "Allow USB debugging" prompt:** Unplug and replug the cable, or toggle **USB debugging** off and back on.
- **Xiaomi (MIUI / HyperOS) install blocked:** Turn on **Install via USB** in *Developer options* (Xiaomi may require a signed-in Mi Account + SIM card), or install the APK manually.
- **Oppo / Realme (ColorOS) install blocked:** Approve the extra *Install via USB* prompt, or toggle *Disable permission monitoring* in Developer options.
- **Black screen on certain apps:** Banking, payment, and DRM video apps intentionally block screen capture in Android. This is expected security behavior.

---

## What's New in v0.2.0

- **Shared design system (Light / Dark / System):** Matching glass surfaces, tokens, radii, and status colors on Windows and Android.
- **Single adaptive Home screen (Desktop & Android):** Auto-advancing checklist replaces multi-page setup wizards and the old 5-tab mobile bar.
- **Floating glass toolbar in Live:** 9 quick controls with auto-hide, always-visible recording timer pill, and one-time Meeting mode share guide.
- **Desktop-driven phone setup:** Automatically checks, installs, and launches the companion app to Android's screen-capture consent dialog.
- **Drag & swipe gestures:** Click-and-drag directly on the desktop phone stage.
- **Automatic recording MP4 pull:** Stopping a recording pulls the finished MP4 from `/sdcard/Download/` into your desktop Library folder.
- **Plain-language copy pass:** Centralized strings in `src/copy.ts` and `res/values/strings.xml`.
- **Release signing support:** Android Gradle release signing reads keystore credentials from environment variables or external `gradle.properties` (no secrets in repo).

---

## Privacy & Known Limits

- **100% local over USB:** No cloud servers, no account required, no telemetry, and no silent recording.
- **Android only** (iOS is not supported).
- **USB debugging is required** by Android for this connection method.
- **Fresh screen-capture consent** (`Start now`) is required by Android for each sharing session.
- **Protected apps** (banking, DRM) may appear black during screen capture.
- **Unsigned builds:** Windows installer and Android APK are unsigned in this release.
