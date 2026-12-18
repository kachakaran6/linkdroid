# LinkDroid Mobile (`com.linkdroid.flow`)

Official Android companion application for **LinkDroid Desktop**.

## Architecture

LinkDroid Mobile complements LinkDroid Desktop's USB ADB + `scrcpy` mirroring engine (Architecture A, see [`../docs/ANDROID-ARCHITECTURE.md`](../docs/ANDROID-ARCHITECTURE.md)):

- **No duplicate video capture pipeline:** Screen capture and input forwarding stay on ADB/`scrcpy` over USB.
- **Companion Session Service:** Runs a visible Foreground Service (`connectedDevice` type) with a `localabstract:linkdroid_companion` socket reachable only over USB (`adb forward`).
- **Device & Capability Inspection:** Reports manufacturer, model, Android/SDK version, display resolution/refresh rate, hardware H.264/HEVC encoder support, and `ADB_ENABLED` status.

## Build & Test

```powershell
cd android
.\gradlew.bat testDebugUnitTest
.\gradlew.bat assembleDebug
.\gradlew.bat installDebug
```
