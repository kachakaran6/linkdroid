# ANDROID-INTEGRATION — Mobile-Desktop Integration Contract

This document defines the explicit integration contract between **LinkDroid Desktop** (Windows) and **LinkDroid Mobile** (`com.linkdroid.flow`).

## 1. Primary Transport (USB + ADB)

- **Mirroring & Control:** Handled directly over USB by ADB + `scrcpy` from LinkDroid Desktop. LinkDroid Mobile is **not** required for basic mirroring, and installing LinkDroid Mobile does **not** grant or bypass ADB USB debugging authorization.
- **Companion Detection:** Desktop checks whether the companion app is installed via:
  ```text
  adb -s <serial> shell pm list packages com.linkdroid.flow
  ```

## 2. Companion USB-Forwarded Local Socket (`linkdroid_companion`)

When LinkDroid Mobile's companion session service is active, it binds a **local UNIX abstract socket** named `linkdroid_companion` (`LocalServerSocket("linkdroid_companion")`).
- **Security:** An abstract UNIX socket is not reachable over Wi-Fi or cellular networks. LinkDroid Desktop accesses it strictly over USB using:
  ```text
  adb -s <serial> forward tcp:<local_port> localabstract:linkdroid_companion
  ```
- **Protocol:** Line-delimited JSON (`\n`-terminated) over the USB-forwarded socket.

### Handshake & Status Payload

Request from Desktop:
```json
{ "type": "ping", "protocolVersion": 1, "desktopVersion": "0.1.0-alpha.1" }
```

Response from Mobile:
```json
{
  "type": "status",
  "protocolVersion": 1,
  "packageId": "com.linkdroid.flow",
  "appVersion": "0.1.0-alpha.1",
  "manufacturer": "Google",
  "model": "Pixel 8",
  "androidVersion": "15",
  "sdkInt": 35,
  "adbEnabled": true,
  "sessionActive": true,
  "displayWidth": 1080,
  "displayHeight": 2400,
  "refreshRateHz": 120,
  "supportsH264": true,
  "supportsHevc": true
}
```

## 3. Error Handling & Version Compatibility

- **Protocol Version:** `protocolVersion = 1`. Desktop treats unknown or missing companion responses as non-fatal (mirroring continues via ADB/scrcpy).
- **Privacy Guarantee:** The companion socket never transmits screen frames, notifications, contacts, or clipboard contents.
