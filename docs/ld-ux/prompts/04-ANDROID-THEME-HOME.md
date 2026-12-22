# UX-05 + UX-06 + UX-07 · Android theme, one-screen Home, consolidated Settings

```
[paste 00-CONTEXT-BLOCK]

TASK UX-05. Build custom components on top of LinkDroidTheme: PrimaryButton (52dp, press-scale .98 spring, light haptic), TonalButton, StatusPill, GlassCard (uses Modifier.ldGlass), ChecklistRow, StatusRing, Sheet. Root of every screen uses LdBackdrop. Use the system font unless I have added Inter to res/font.

TASK UX-06. Collapse Onboarding, Home Dashboard, Connect to Windows, Screen Sharing, Permissions Manager and Session Management into ONE Home screen with five states (spec §5.3): NeedsDebugging | NoCable | Waiting | Ready | Sharing.
- State comes from a pure function over existing signals (ADB_ENABLED, USB attached, companion connection, service running). Unit-test it.
- NeedsDebugging button opens Developer options (ACTION_APPLICATION_DEVELOPMENT_SETTINGS). If developer options are hidden, fall back to About phone (ACTION_DEVICE_INFO_SETTINGS) with the "tap Build number 7 times" copy.
- Primary button only in NeedsDebugging, Ready, Sharing(Stop).
- Permissions asked just in time: notifications right before first Start sharing (one-sentence rationale), screen capture via the system dialog. No permissions screen.
- Sharing shows live timer (tabular numerals); keep the required foreground notification with a single Stop action.
- Support an intent extra so the desktop can launch the app and open the capture consent immediately (needed by UX-08). Do not bypass consent.

TASK UX-07. Merge Privacy & Security, Device Info, Settings and Session history into one Settings screen of grouped GlassCards. Remove the stale label "ADB + scrcpy (Desktop-controlled)" from HomeDashboardScreen.kt (there is no scrcpy).

Constraints: do not touch ScreenCaptureStreamer, CompanionSocketServer, or CompanionSessionService behavior except the launch extra above.
Acceptance: UX-CHECKLIST B–E for Android. connectedDebugAndroidTest and testDebugUnitTest pass. Test on the Vivo I2011 (Android 13) and report jank.
```
