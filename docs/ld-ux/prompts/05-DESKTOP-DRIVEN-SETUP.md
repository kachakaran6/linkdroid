# UX-08 · Desktop installs and launches the phone app (the 90-second trick)

```
[paste 00-CONTEXT-BLOCK]

TASK UX-08. Reduce phone-side setup to: enable USB debugging, tap Allow, tap Start now.

Do, in Rust (validation.rs rules apply; std::process::Command, no shell, argument arrays only):
1. After a device reaches the authorized state, check whether com.linkdroid.flow is installed (adb shell pm list packages com.linkdroid.flow).
2. If missing or older than the bundled APK, run adb install -r with the APK bundled in the desktop installer resources. Emit state "Installing" to the UI.
3. Launch the phone app with an explicit intent that opens the capture-consent flow (adb shell am start -n <component> --ez <extra> true; use the extra defined in UX-06).
4. Emit state "WaitingAllow/Share" until the stream connects, then connect automatically if enabled.
5. Handle failures with COPY-DECK error copy: install blocked (some phones show an extra "Install via USB" prompt, tell the user to tap Allow), storage full, user declined.

Before coding, tell me: how the APK will be bundled (tauri resource config), what exact component name/extra you found in the Android manifest, and the permission/prompt differences you expect on Vivo/Xiaomi/Oppo.
Notes: the release APK must be signed for distribution (existing pending task). Dev builds can use the debug APK.
Tests: unit-test command construction and state transitions; no real-device assumptions in unit tests. Then run the live USB test on the Vivo phone and give me timings per step.
```
