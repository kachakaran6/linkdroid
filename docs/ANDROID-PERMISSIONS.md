# ANDROID-PERMISSIONS — Runtime & Manifest Permission Policy

LinkDroid Mobile (`com.linkdroid.flow`) follows minimal-privilege permission principles.

## Manifest Permissions

| Permission | API Level | Why Needed |
|---|---|---|
| `android.permission.POST_NOTIFICATIONS` | Android 13+ (API 33+) | Display the visible Foreground Service notification when a desktop companion session is active. |
| `android.permission.FOREGROUND_SERVICE` | Android 9+ (API 28+) | Run `CompanionSessionService` reliably while USB-connected to Windows. |
| `android.permission.FOREGROUND_SERVICE_CONNECTED_DEVICE` | Android 14+ (API 34+) | Required foreground service type for USB/companion-device session coordination. |

## Permissions Intentionally NOT Requested

- `READ_EXTERNAL_STORAGE` / `MANAGE_EXTERNAL_STORAGE`: Not needed; LinkDroid Mobile does not store or upload screen recordings.
- `RECORD_AUDIO`: Not requested; audio forwarding (when enabled) is handled by `scrcpy` on Android 11+ via ADB shell privileges.
- `ACCESS_FINE_LOCATION` / `CAMERA` / `READ_CONTACTS`: Never requested.
- `INTERNET`: Not requested! LinkDroid Mobile is 100% offline/USB-local and makes zero network requests.
