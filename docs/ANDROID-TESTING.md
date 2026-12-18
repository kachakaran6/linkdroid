# ANDROID-TESTING — LinkDroid Mobile Verification Matrix

## 1. Automated Commands

```powershell
cd android
.\gradlew.bat testDebugUnitTest
.\gradlew.bat assembleDebug
.\gradlew.bat assembleRelease
.\gradlew.bat connectedDebugAndroidTest
```

## 2. Device Verification Matrix

| Test Case | Device / Android Version | Status | Notes |
|---|---|---|---|
| Debug APK build (`assembleDebug`) | N/A | **Passed** | `BUILD SUCCESSFUL` |
| Release APK build (`assembleRelease` + R8 + `lintVitalRelease`) | N/A | **Passed** | `BUILD SUCCESSFUL` |
| JVM unit tests (`testDebugUnitTest`) | JVM | **Passed** | `CompanionProtocolTest` passed |
| Compose UI tests (`connectedDebugAndroidTest`) | `I2011` / Android 13 (`3086027538000H5`) | **Passed** | 2/2 tests passed, 0 skipped, 0 failed |
| APK install & first launch (`installDebug` + `am start`) | `I2011` / Android 13 (`3086027538000H5`) | **Passed** | Installed and launched `com.linkdroid.flow.debug` |
| Manual UI walkthrough (Notification permission, `CompanionSessionService` notification, `adb forward` handshake) | `I2011` / Android 13 (`3086027538000H5`) | Pending manual tap | Ready for interactive tap on device |
