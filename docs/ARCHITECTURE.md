# ARCHITECTURE — DroidFlow

## 1. System overview

DroidFlow is a Windows desktop host for an Android screen stream over USB. The first release is local-first and does not require a user account, remote backend, or database.

```mermaid
flowchart LR
  A[Android phone] <-->|USB + ADB| B[Device / Mirroring Service]
  B -->|Encoded video stream| C[Decode + Render Layer]
  C --> D[Phone View Window]
  D --> E[Meeting / Floating UI]
  F[React + TypeScript UI] <-->|Tauri commands / events| B
  F --> G[Local Settings]
  C --> H[Local Screenshot / Recording]
```

## 2. Technology stack

| Layer | Choice | Responsibility |
|---|---|---|
| Desktop shell | Tauri 2 | Windows window lifecycle, native bridge, packaging |
| UI | React + TypeScript + Vite | Screens, controls, settings and state |
| Styling | Tailwind CSS + shadcn/ui | Design system and accessible components |
| Icons | Lucide or Phosphor (choose one) | Consistent iconography |
| UI state | Zustand | Device/session/window UI state |
| Device transport | ADB | USB device discovery and tunnel |
| Mirroring | scrcpy-compatible engine | Android capture, encoding, protocol and input |
| Native boundary | Rust/Tauri commands or supervised native service | Process control, validation and media integration |
| Local persistence | Tauri Store or a small typed local config file | Preferences only |
| Android companion | Kotlin, optional | Only future companion-specific functions |

Do not mix Tauri and Electron. Do not put video decode in React state/render loops.

## 3. Runtime modules

```text
src/
  app/
    App.tsx
    routes/
    providers/
  components/
    ui/
    layout/
    device/
    mirroring/
    meeting/
    recording/
  features/
    onboarding/
    devices/
    session/
    meeting-mode/
    settings/
    captures/
  hooks/
  stores/
  services/
    device-api.ts
    session-api.ts
    settings-api.ts
  types/
  styles/
src-tauri/
  src/
    main.rs
    commands/
    device/
    mirroring/
    media/
    recording/
    settings/
  capabilities/
  tauri.conf.json
tests/
```

This is a target structure, not a claim that these files already exist. Adapt only after inspecting the actual repository.

## 4. Main domain types

```ts
type DeviceStatus =
  | "disconnected"
  | "connecting"
  | "unauthorized"
  | "connected"
  | "streaming"
  | "error";

interface AndroidDevice {
  id: string;              // ADB serial; keep local, do not upload
  model?: string;
  manufacturer?: string;
  androidVersion?: string;
  status: DeviceStatus;
}

interface StreamConfig {
  maxSize?: number;
  maxFps?: number;
  videoBitrate?: number;
  codec: "h264";
  orientation: "auto" | "portrait" | "landscape";
}

interface SessionState {
  deviceId: string;
  status: "starting" | "active" | "paused" | "stopping" | "error";
  startedAt: number;
  streamConfig: StreamConfig;
}

interface UserPreferences {
  theme: "system" | "light" | "dark";
  alwaysOnTop: boolean;
  startInMeetingMode: boolean;
  captureDirectory?: string;
  defaultStreamConfig: StreamConfig;
}
```

## 5. Persistence / database schema

**MVP database: none.** Do not introduce PostgreSQL, Supabase, SQLite, Firebase, or cloud storage without a documented decision.

Local preference records may contain:
- Theme and UI preferences.
- Window size/position.
- Stream quality defaults.
- User-selected capture folder.
- Shortcut preferences.

Do not persist:
- Screen frames or video buffers.
- Clipboard contents by default.
- Android authorization private keys in app-managed storage.
- Recording contents in app state.
- Device serials in telemetry or logs.

Screenshots and recordings are ordinary user files saved only to a user-selected or clearly disclosed local folder.

## 6. Native command contract (proposed)

All commands are proposals until implemented and tested.

| Command | Input | Output |
|---|---|---|
| `list_devices` | none | `AndroidDevice[]` |
| `connect_device` | device ID | connection result |
| `disconnect_device` | session ID | result |
| `start_mirroring` | device ID + `StreamConfig` | session ID |
| `stop_mirroring` | session ID | result |
| `send_input` | session ID + typed input | result |
| `take_screenshot` | session ID + destination | saved path |
| `start_recording` | session ID + destination + options | recording ID |
| `stop_recording` | recording ID | saved file metadata |
| `get_capabilities` | device ID | supported feature flags |

Every command must validate input, return typed errors, and avoid leaking sensitive values into logs.

## 7. Error model

Use explicit error codes such as:
- `ADB_NOT_FOUND`
- `NO_DEVICE`
- `DEVICE_UNAUTHORIZED`
- `DEVICE_OFFLINE`
- `USB_DRIVER_MISSING`
- `SERVER_START_FAILED`
- `STREAM_START_FAILED`
- `DECODER_UNAVAILABLE`
- `DEVICE_DISCONNECTED`
- `UNSUPPORTED_FEATURE`
- `RECORDING_WRITE_FAILED`

Show user-actionable messages; retain technical details in local diagnostic logs with secrets and screen content excluded.

## 8. Quality attributes

- Resilient disconnect/reconnect behavior.
- No blocking video work on the UI thread.
- Local-first privacy.
- Accessible keyboard navigation.
- Stable Windows DPI and multi-monitor handling.
- Measured latency and frame rate on a device test matrix.
- Explicit capability detection for audio and advanced features.
