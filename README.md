# LinkDroid

**Your Android. Your Desktop. Connected.**

See and control your Android phone right on your Windows PC over a USB cable. Present in meetings, draw on the screen, take screenshots, and record locally — **no account, no cloud, nothing uploaded.**

**[Download LinkDroid v0.2.0](https://github.com/kachakaran6/linkdroid/releases/tag/v0.2.0)** · Windows 10/11 (64-bit) · Android 8.0+

---

## Requirements

- **Computer:** Windows 10 or Windows 11 (64-bit)
- **Phone:** Android 8.0 or newer *(iOS is not supported)*
- **Cable:** A **USB data cable** (charge-only cables will not detect your phone)

---

## First-Time Setup (~90 seconds)

### 1. Install LinkDroid on Windows
1. Go to the **[v0.2.0 Releases page](https://github.com/kachakaran6/linkdroid/releases/tag/v0.2.0)**.
2. Download and run **`LinkDroid_0.2.0_x64-setup.exe`**.
   *(The current pre-release is unsigned, so Windows SmartScreen may ask before running — click **More info → Run anyway**.)*
3. Open **LinkDroid** from the Start menu or desktop shortcut.

### 2. Connect your phone with a USB cable
Plug your phone into your PC using a USB data cable. If your phone asks what to use USB for, choose **File transfer (MTP)** instead of *Charging only*.

### 3. Turn on USB debugging (one-time)
1. Open **Settings** on your phone.
2. Search for **"Build number"** and tap it **7 times** to unlock Developer options.
3. Search for **"USB debugging"** and switch it **on**.

*(If the LinkDroid app is already installed on your phone, tap **Open settings** on its Home screen to jump straight there.)*

### 4. Allow your computer
Unlock your phone. When **"Allow USB debugging?"** pops up:
1. Tick **"Always allow from this computer"**.
2. Tap **Allow**.

### 5. Wait a few seconds for automatic phone setup
LinkDroid Desktop automatically installs and opens the LinkDroid app on your phone.
*(If your phone blocks USB installs, see Troubleshooting below or install `LinkDroid_0.2.0_android-unsigned.apk` manually from the Releases page.)*

### 6. Tap "Start now"
When Android asks if LinkDroid can share your screen, tap **Start now**. Your phone screen will appear live on your desktop.

> **Next time (~10 seconds):** Just plug in the USB cable, open LinkDroid on Windows, and tap **Start now** on your phone.

---

## How to Use LinkDroid

### Desktop App
- **Home:** Guides you through *Cable*, *USB debugging*, *Allow on phone*, and *Start sharing* automatically — no extra "Next" buttons.
- **Live:** Shows your phone screen with a floating bottom toolbar (auto-hides after 3 seconds; move your mouse or press `Ctrl+Shift+H` to bring it back).
- **Library:** Browse, open in folder, or delete your local **Screenshots** and **Recordings**.
- **Settings (gear icon):** Theme (*System / Light / Dark*), capture folder, shortcuts, privacy, diagnostics, and version info.

### Android App
- **Home:** Shows readiness (*Cable*, *USB debugging*, *Computer allowed*), **Start sharing**, and a live **Sharing · mm:ss** timer with a **Stop** button (plus a persistent notification while sharing).
- **Settings (gear icon):** Theme (*System / Light / Dark*), privacy summary, device details, recent session history, and version info.

### Controls & Keyboard Shortcuts
| Action | Control / Shortcut |
|---|---|
| Tap & scroll/swipe | Click or click-and-drag on the phone screen |
| Back / Home / Recents | Floating toolbar (or `More` menu) |
| Draw (Pen / Highlighter / Laser) | Floating toolbar (`More → Clear drawings` to reset) |
| Screenshot (local PNG) | Toolbar camera icon or `Ctrl+S` |
| Record screen (local MP4) | Toolbar record icon or `Ctrl+Shift+R` |
| Hide phone screen (Privacy) | Toolbar eye icon or `Ctrl+H` |
| Meeting mode (Zoom/Meet/Teams guide) | Toolbar presentation icon or `Ctrl+M` |
| Float always-on-top window | `Ctrl+F` (pin/unpin with `Ctrl+Shift+P`) |
| Show / hide toolbar | `Ctrl+Shift+H` |

---

## Troubleshooting

- **Phone not detected:** Try another USB port or a different cable (many cables are charge-only). Unlock the phone and confirm **USB debugging** is switched on.
- **No "Allow USB debugging" prompt:** Unplug and replug the cable, or toggle **USB debugging** off and back on.
- **Xiaomi (MIUI / HyperOS) blocks automatic install:** Enable **Install via USB** in *Developer options* (may require a Mi Account + SIM card), or install `LinkDroid_0.2.0_android-unsigned.apk` manually.
- **Oppo / Realme (ColorOS) blocks automatic install:** Approve the extra *Install via USB* prompt, or toggle *Disable permission monitoring* in *Developer options*.
- **Black screen on certain apps:** Banking, payment, and DRM video apps block screen capture in Android. This is expected security behavior.

---

## Privacy & Known Limits

- **100% local over USB:** No cloud servers, no account, no telemetry, and no silent recording.
- **Android only** (iOS is not supported).
- **USB debugging is required** by Android for this connection type.
- **Screen-capture consent** (`Start now`) must be tapped each sharing session; Android requires this.
- **Unsigned pre-release:** Windows installer and Android APK are currently unsigned.

---

## For Developers

Built with **Tauri 2, Rust, React 19, TypeScript, Vite, Tailwind CSS v4** (desktop) and **Kotlin, Jetpack Compose, Material 3** (Android).

```bash
# Desktop
npm install
npm run lint && npm run typecheck && npm test && npm run build
npm run tauri dev

# Rust backend
cargo test --manifest-path src-tauri/Cargo.toml

# Android companion
cd android && ./gradlew testDebugUnitTest assembleDebug
```

Documentation lives in [`docs/`](docs/): [`ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`HANDOVER.md`](docs/HANDOVER.md) · [`ROADMAP.md`](docs/ROADMAP.md) · [`SECURITY.md`](docs/SECURITY.md) · [`CHANGELOG.md`](docs/CHANGELOG.md) · [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
