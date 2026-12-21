# HANDOVER — LinkDroid Complete AI Context

**Last updated:** 2026-12-19 (v0.2.0 release hardening)  
**Product:** LinkDroid — *Your Android. Your Desktop. Connected.*  
**Repository:** `D:\linkdroid` (`https://github.com/kachakaran6/linkdroid.git`)  
**Branch:** `release/v0.2.0` (tagged `checkpoint-before-v0.2.0` at `b80bcd0`)  
**Identities:**
- Windows Desktop (`src-tauri/tauri.conf.json`): `com.samyukt.linkdroid`
- Android Mobile (`android/app/build.gradle.kts`): `com.linkdroid.flow` (`com.linkdroid.flow.debug` for debug builds)

---

## 1. Architecture Overview (100% First-Party, Zero Third-Party Mirroring)

Per **ADR-009**, LinkDroid uses **zero third-party mirroring executables** (`scrcpy` was removed and uninstalled). All screen capture, USB streaming, and desktop rendering are implemented first-party:

1. **Android (`com.linkdroid.flow`)** captures the display via `MediaProjection` + `VirtualDisplay` + `ImageReader` inside `CompanionSessionService` (`foregroundServiceType="connectedDevice|mediaProjection"`).
2. **USB Stream Protocol (`localabstract:linkdroid_stream`):**
   - `ScreenCaptureStreamer.kt` compresses frames to JPEG (`maxDim = 960px`, ~25 FPS, caches latest frame for instant delivery on client connect) and writes `[4-byte BE length][4-byte BE width][4-byte BE height][JPEG bytes]` over `LocalServerSocket("linkdroid_stream")`.
3. **Companion Status Protocol (`localabstract:linkdroid_companion`):**
   - `CompanionSocketServer.kt` accepts line-delimited JSON `{"type":"ping","protocolVersion":1}` and returns `CompanionStatusResponse` (appVersion, manufacturer, model, androidVersion, sdkInt, adbEnabled, sessionActive, displayWidth, displayHeight, refreshRateHz, supportsH264, supportsHevc).
4. **Windows Desktop (`src-tauri/` + `src/`):**
   - `mirroring.rs` runs `adb -s <serial> forward tcp:19876 localabstract:linkdroid_stream`, emits an immediate `adb exec-out screencap -p` preview frame, and streams live JPEG frames from `127.0.0.1:19876` to React via Tauri event `"linkdroid://frame"`.
   - Remote control (`input.rs`) sends validated `adb shell input tap/swipe/keyevent/text` commands.
   - Local-first privacy: no cloud backend, no database, no telemetry, no silent recording.

---

## 2. Design System, Theme & UI Rules

Both Desktop (`src/styles/index.css`) and Mobile (`android/.../core/designsystem/Theme.kt`) share the exact same **Linear / Raycast-inspired** minimal utility design system (`docs/BRANDKIT.md`):

- **Light Mode:** Background `#F6F7F9`, Surface/Elevated `#FFFFFF`, Primary Text `#171A21`, Secondary Text `#687080`, Border `#E4E7EC`, Primary Accent `#356AE6`
- **Dark Mode:** Background `#111318`, Surface `#1A1D24`, Elevated `#222630`, Primary Text `#F3F4F6`, Secondary Text `#A1A8B5`, Border `#303642`, Primary Accent `#7C9EFF`
- **Semantic Colors:** Success `#16845B`, Warning `#A96B12`, Danger `#C43D4B`
- **Theme Support:** `system`, `light`, `dark` persisted locally on both platforms.
- **Typography & Rules:** Inter / Segoe UI fallback, 4px spacing grid, `tabular-nums` for metrics/FPS/duration, Lucide icons on Desktop, Material Icons on Android, no neon/glow/excessive gradients/emoji icons.

---

## 3. Tech Stack & Design Patterns

### Windows Desktop (`src/` + `src-tauri/`)
- **Shell & Native:** Tauri 2 + Rust (`std::process::Command` without shell interpolation, `ProcessRegistry` with `RunEvent::Exit` cleanup, `validation.rs` strict serial/bounds checks).
- **Frontend:** React 19 + TypeScript (strict) + Vite 7 + Tailwind CSS v4 + Zustand (`useAppStore.ts`) + Lucide React.
- **IPC Pattern:** Typed Tauri commands in `src-tauri/src/commands.rs` mirrored by `src/services/native-api.ts` and `src/types/linkdroid.ts`.

### Android Mobile (`android/`)
- **Stack:** Kotlin 2.1.20, Jetpack Compose (BOM 2025.04.01), Material 3, Navigation Compose, Lifecycle ViewModel + `StateFlow`, DataStore Preferences, Kotlinx Serialization, Coroutines, Gradle Kotlin DSL (`minSdk = 26`, `targetSdk = 35`).
- **Architecture:** Clean Architecture (`core/` designsystem, navigation, permissions -> `domain/` models -> `data/` DataStore + `DeviceInspector` -> `service/` `CompanionSessionService`, `CompanionSocketServer`, `ScreenCaptureStreamer` -> `feature/` 9 screens + `MainViewModel`).

---

## 4. Implemented & Verified Features

### Windows Desktop (All 14 Screens/Views Implemented)
- **Onboarding & Setup:** Welcome screen, First-Time USB Setup Guide.
- **Device Management:** Device Dashboard (ADB check, multi-device enumeration, connected/unauthorized/offline/missing-ADB states), Device Connection & Capabilities screen.
- **Mirroring & Native Window:** Live Mirroring Workspace (`PhoneStage` rendering live JPEG/PNG frames), Native Floating Phone Window (`?window=phone-view` via `WebviewWindowBuilder`), Always-on-Top, Borderless, Compact PiP, Portrait/Landscape toggle.
- **Remote Control:** Click-to-tap, Back/Home/Recent/Vol+/Vol-, text input, explicit PC-clipboard push, enable/disable toggle.
- **Meeting Mode & Privacy:** Presentation layout presets (`Balanced`, `Compact PiP`, `Stage Focus`), hideable toolbar, Annotation Canvas (Pen, Highlighter, Laser Pointer, Clear), Touch Ripples, Privacy Hide / Blank-Screen overlay, Zoom/Meet/Teams window-sharing instructions.
- **Captures & System:** Screenshot capture (`adb exec-out screencap -p`), Recording confirmation modal + persistent recording indicator + `adb shell screenrecord`, Screenshot & Recording Libraries (open folder, delete), Settings (theme, resolution/FPS/bitrate defaults, capture directory picker), Keyboard Shortcuts, Diagnostics, About.

### Android Mobile (All 9 Screens Implemented)
- **Screens:** Onboarding, Home Dashboard, Connect to Windows (checks `ADB_ENABLED` & USB cable), Screen Sharing (`MediaProjection` consent + `localabstract:linkdroid_stream`), Permissions Manager (`POST_NOTIFICATIONS` on API 33+, `FOREGROUND_SERVICE_CONNECTED_DEVICE`, `FOREGROUND_SERVICE_MEDIA_PROJECTION`), Session Management (live timer + DataStore session history), Device Information (manufacturer, model, API level, resolution, refresh rate, H.264/HEVC codec support), Privacy & Security, Settings (theme, notifications, keep screen awake).

---

## 5. Build Toolchain & Verified Test Results

- **Windows Rust Toolchain:** Directory override in `D:\linkdroid` set to `stable-x86_64-pc-windows-gnu` paired with 64-bit WinLibs MinGW-w64 (`BrechtSanders.WinLibs.POSIX.MSVCRT` via `winget`).
- **Frontend Checks (Passed):** `npm run lint`, `npm run typecheck`, `npm test` (`6/6` Vitest), `npm run build` (`dist/`).
- **Rust Checks (Passed):** `cargo test --manifest-path src-tauri/Cargo.toml` (`8/8` tests passed).
- **Desktop Release Artifacts (Built):**
  - Executable: `D:\linkdroid\src-tauri\target\release\linkdroid.exe`
  - NSIS Installer: `D:\linkdroid\src-tauri\target\release\bundle\nsis\LinkDroid_0.1.0-alpha.1_x64-setup.exe`
- **Android Checks (Passed on physical `Vivo I2011`, Android 13, `3086027538000H5`):**
  - `.\gradlew.bat testDebugUnitTest` — Passed
  - `.\gradlew.bat connectedDebugAndroidTest` — `2/2` Compose UI tests passed
  - `.\gradlew.bat assembleDebug` & `installDebug` — Passed (`D:\linkdroid\android\app\build\outputs\apk\debug\app-debug.apk`)
  - `.\gradlew.bat assembleRelease` — Passed (`D:\linkdroid\android\app\build\outputs\apk\release\app-release-unsigned.apk`)
  - **Live USB Protocol Verified:** `adb forward tcp:19877 localabstract:linkdroid_companion` returned valid JSON status; `adb forward tcp:19876 localabstract:linkdroid_stream` streamed live `430x960` JPEG frames (`ffd8ff`, 40,145 bytes).

---

## 6. Known Limitations & Pending Work

1. **Interactive Desktop Verification:** Agent-launched GUI processes run in a non-interactive desktop session; the user must launch `linkdroid.exe` from their own Windows session to visually verify live frames and drag-resize performance in `PhoneStage` and `FloatingPhoneWindow`.
2. **Release Signing:** Android release signing config now reads `LINKDROID_KEYSTORE_PATH`, `LINKDROID_KEYSTORE_PASSWORD`, `LINKDROID_KEY_ALIAS`, and `LINKDROID_KEY_PASSWORD` from env vars / external `gradle.properties`. Until those secrets are provided, the APK (`app-release-unsigned.apk`) and Windows NSIS installer remain **unsigned**.
3. **OEM Install Prompts:** On Xiaomi (MIUI/HyperOS) and some Oppo (ColorOS) phones, users may still need to enable "Install via USB" or tap Allow on an extra prompt during desktop-driven setup.
4. **Timed Setup Test (Human QA):** Run `docs/ld-ux/UX-CHECKLIST.md` section A with 5 first-time users on a fresh phone.

---

## 7. Marketing Website (`website/`, Branch `website/landing`)

- **Stack:** Astro 7 (static output), Tailwind CSS v4, `@astrojs/sitemap`, GSAP 3.15.1 + ScrollTrigger, Lenis 1.3.32, self-hosted Geist & Geist Mono (`website/public/fonts/` with SIL OFL `LICENSE`).
- **Routes:** `/`, `/download`, `/guides/mirror-android-to-pc-usb`, `/guides/enable-usb-debugging`, `/guides/show-phone-screen-in-zoom-meet-teams`, `/guides/control-android-from-pc`, `/compare/scrcpy-alternative`, `/changelog`, `/privacy`, `/404`.
- **Design & Accessibility:** Shares exact `tokens.css` / `tokens.json` Light & Dark palette; 100/100/100/100 Lighthouse scores (mobile & desktop) on `/`, `/download`, and `/guides/mirror-android-to-pc-usb`; 0 serious/critical `axe-core` violations in both themes.
- **Deployment:** Includes `website/public/_headers` (Cloudflare Pages/Netlify CSP & cache), `website/Dockerfile` + `website/nginx.conf` (Coolify static serve), and `website/docs/LAUNCH-SEO.md`.
- **Pending Owner Inputs:** Final domain (`SITE_URL`), pricing (`{{PRICING}}`), support email, median setup time (`{{SETUP_TIME}}`), cookieless analytics origin, and real app screenshots/recordings per `website/README.md`.
