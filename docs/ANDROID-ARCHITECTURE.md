# ANDROID-ARCHITECTURE — LinkDroid Mobile

**Package Identity:** `com.linkdroid.flow`  
**Minimum SDK:** API 26 (Android 8.0)  
**Target SDK:** API 35 (Android 15)  
**UI Stack:** Kotlin, Jetpack Compose, Material 3, Navigation Compose, Coroutines/StateFlow, DataStore, Kotlinx Serialization

## 1. Architectural Choice: Complementing ADB/scrcpy (Architecture A)

LinkDroid Desktop (`src-tauri/`) already implements USB device discovery via ADB and high-FPS screen mirroring via `scrcpy`.  
Accordingly, **LinkDroid Mobile does not duplicate a second video-capture or streaming pipeline.**

### Responsibility Split

| Capability | Windows Desktop (`src-tauri/`) | Android Mobile (`android/`) |
|---|---|---|
| USB transport & device enumeration | ADB (`adb devices -l`) | Read-only USB & `ADB_ENABLED` status check |
| Screen capture & H.264/H.265 stream | `scrcpy` server over ADB USB tunnel | Reports hardware `MediaCodec` & display capabilities |
| Remote mouse/keyboard injection | `scrcpy` / `adb shell input` | N/A (handled by ADB/scrcpy) |
| Session & privacy awareness on phone | Desktop Meeting Mode & Privacy Hide | Foreground session notification, quick disconnect guidance, local session history |
| Onboarding & permissions | First-time USB guide | Interactive USB debugging check, runtime notification permission, battery optimization guidance |

## 2. Clean Architecture Layers

```text
android/app/src/main/java/com/linkdroid/flow/
  MainActivity.kt
  LinkDroidApplication.kt
  core/
    designsystem/      # LinkDroid Light/Dark color tokens, typography, components
    navigation/        # Typed Compose Navigation routes
    permissions/       # Runtime permission helpers (Android 13+ POST_NOTIFICATIONS)
  domain/
    model/             # DeviceInfo, StreamCapabilities, SessionRecord, PermissionItem, AppPreferences
    repository/        # Interfaces for DeviceRepository, SessionRepository, PreferencesRepository
  data/
    local/             # Preferences DataStore & Kotlinx Serialization session store
    device/            # Android Build, Display, MediaCodecList, Settings.Global.ADB_ENABLED inspector
    repository/        # Concrete repository implementations
  service/
    CompanionSessionService.kt  # Foreground service with visible status notification
    CompanionSocketServer.kt  # Local-only UNIX abstract socket (`linkdroid_companion`) for ADB forward
  feature/
    onboarding/
    home/
    connection/
    screensharing/
    permissions/
    sessions/
    deviceinfo/
    privacy/
    settings/
```
