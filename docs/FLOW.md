# FLOW — Data and Control Flow

## 1. USB connection and stream

```mermaid
sequenceDiagram
  actor User
  participant UI as DroidFlow UI
  participant Native as Native Device Service
  participant ADB as ADB
  participant Phone as Android Phone
  User->>UI: Plug phone in and click Connect
  UI->>Native: list_devices()
  Native->>ADB: Enumerate USB devices
  ADB-->>Native: Device state / serial
  Native-->>UI: Device list + status
  UI->>Native: connect_device(deviceId)
  Native->>ADB: Check authorization
  ADB-->>Phone: USB debugging authorization request
  Phone-->>User: Ask to authorize this computer
  User->>Phone: Approve
  Native->>ADB: Start approved mirroring server
  ADB->>Phone: Launch server / establish tunnel
  Phone-->>Native: Encoded screen stream
  Native-->>UI: Stream-ready event / render surface
  UI-->>User: Live phone view
```

## 2. User input flow

```mermaid
flowchart TD
  A[Mouse / keyboard input] --> B[UI input handler]
  B --> C[Validate session and input]
  C --> D[Tauri command / IPC]
  D --> E[Native input adapter]
  E --> F[ADB / mirroring protocol]
  F --> G[Android input event]
  G --> H[Updated phone screen]
  H --> I[Video stream returns to renderer]
```

## 3. Screenshot and recording flow

```mermaid
flowchart TD
  A[User clicks Capture or Record] --> B{Explicit user action?}
  B -- No --> C[Do not capture]
  B -- Yes --> D[Show capture/recording state]
  D --> E[Native media pipeline]
  E --> F[Save locally to chosen destination]
  F --> G[Return file metadata]
  G --> H[Show success and open-folder action]
```

## 4. Data boundaries

- Screen content stays on the local Windows machine by default.
- ADB traffic is carried over the USB connection.
- UI state is in memory; user preferences are stored locally.
- Recording and screenshot files are written to a user-selected local directory.
- No authentication server or cloud API exists in the MVP.
- If future cloud features are proposed, document identity, consent, encryption, retention, deletion, and data-flow changes before implementation.
