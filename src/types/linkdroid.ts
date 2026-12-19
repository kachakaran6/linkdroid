export type ErrorCode =
  | "ADB_NOT_FOUND"
  | "NO_DEVICE"
  | "DEVICE_UNAUTHORIZED"
  | "DEVICE_OFFLINE"
  | "USB_DRIVER_MISSING"
  | "SCRCPY_NOT_FOUND"
  | "SERVER_START_FAILED"
  | "STREAM_START_FAILED"
  | "DECODER_UNAVAILABLE"
  | "DEVICE_DISCONNECTED"
  | "UNSUPPORTED_FEATURE"
  | "RECORDING_WRITE_FAILED"
  | "INVALID_INPUT"
  | "INTERNAL_ERROR";

export interface AppError {
  code: ErrorCode;
  message: string;
  details?: string | null;
  recoverable: boolean;
}

export type DeviceStatus =
  | "disconnected"
  | "connecting"
  | "unauthorized"
  | "offline"
  | "connected"
  | "streaming"
  | "error";

export interface AndroidDevice {
  id: string;
  model?: string | null;
  manufacturer?: string | null;
  androidVersion?: string | null;
  sdkInt?: number | null;
  transportId?: string | null;
  product?: string | null;
  status: DeviceStatus;
}

export interface AdbStatus {
  available: boolean;
  path?: string | null;
  version?: string | null;
  scrcpyAvailable: boolean;
  scrcpyPath?: string | null;
  scrcpyVersion?: string | null;
  error?: string | null;
}

export interface StreamConfig {
  maxSize: number;
  maxFps: number;
  videoBitrateMbps: number;
  codec: "h264" | "h265" | "av1";
  orientation: "auto" | "portrait" | "landscape";
  showTouches: boolean;
  stayAwake: boolean;
  turnScreenOff: boolean;
  audioEnabled: boolean;
}

export type SessionStatus =
  | "starting"
  | "active"
  | "paused"
  | "stopping"
  | "stopped"
  | "error";

export interface SessionState {
  sessionId: string;
  deviceId: string;
  status: SessionStatus;
  startedAt: number;
  streamConfig: StreamConfig;
  engineMode: string;
  message?: string | null;
}

export interface WindowLayout {
  x?: number | null;
  y?: number | null;
  width: number;
  height: number;
  alwaysOnTop: boolean;
  borderless: boolean;
  compact: boolean;
}

export type ThemeMode = "system" | "light" | "dark";

export interface UserPreferences {
  theme: ThemeMode;
  alwaysOnTop: boolean;
  startInMeetingMode: boolean;
  captureDirectory: string;
  defaultStreamConfig: StreamConfig;
  phoneWindowLayout: WindowLayout;
  onboardingCompleted: boolean;
}

export interface DeviceCapabilities {
  deviceId: string;
  adbControl: boolean;
  scrcpyMirroring: boolean;
  audioForwardingSupported: boolean;
  audioSupportReason: string;
  androidSdk?: number | null;
}

export interface CaptureItem {
  id: string;
  kind: "screenshot" | "recording";
  fileName: string;
  filePath: string;
  sizeBytes: number;
  durationSecs?: number | null;
  createdAt: number;
  deviceModel?: string | null;
}

export interface DiagnosticReport {
  timestamp: number;
  osInfo: string;
  adbStatus: AdbStatus;
  connectedDeviceCount: number;
  unauthorizedDeviceCount: number;
  offlineDeviceCount: number;
  captureDirectory: string;
  captureDirectoryWritable: boolean;
  notes: string[];
}

export type AppScreen =
  | "home"
  | "live"
  | "library"
  | "welcome"
  | "usb-setup"
  | "devices"
  | "connection"
  | "mirroring"
  | "meeting"
  | "recordings"
  | "screenshots"
  | "settings"
  | "shortcuts"
  | "diagnostics"
  | "about";

export type AnnotationTool = "none" | "pen" | "highlighter" | "laser";

export type PresentationPreset = "balanced" | "compact-pip" | "stage-focus";
