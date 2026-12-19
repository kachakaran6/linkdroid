import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { revealItemInDir } from "@tauri-apps/plugin-opener";
import type {
  AdbStatus,
  AndroidDevice,
  AppError,
  CaptureItem,
  DeviceCapabilities,
  DiagnosticReport,
  SessionState,
  StreamConfig,
  UserPreferences,
  WindowLayout,
} from "@/types/linkdroid";

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function normalizeAppError(err: unknown): AppError {
  if (typeof err === "object" && err !== null && "code" in err && "message" in err) {
    return err as AppError;
  }
  if (err instanceof Error) {
    return {
      code: "INTERNAL_ERROR",
      message: err.message,
      recoverable: true,
    };
  }
  return {
    code: "INTERNAL_ERROR",
    message: typeof err === "string" ? err : "Unexpected native error.",
    recoverable: true,
  };
}

async function safeInvoke<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  if (!isTauriRuntime()) {
    throw {
      code: "UNSUPPORTED_FEATURE",
      message: "Native desktop runtime is not active in browser preview mode.",
      details: `Command '${command}' requires the Tauri desktop shell.`,
      recoverable: true,
    } satisfies AppError;
  }
  return invoke<T>(command, args);
}

export const nativeApi = {
  getAdbStatus: (): Promise<AdbStatus> => safeInvoke("get_adb_status"),
  listDevices: (): Promise<AndroidDevice[]> => safeInvoke("list_devices"),
  restartAdb: (): Promise<void> => safeInvoke("restart_adb"),
  setupCompanionApp: (deviceId: string): Promise<{
    deviceId: string;
    packageName: string;
    component: string;
    installedNow: boolean;
    checkMs: number;
    installMs: number;
    launchMs: number;
    totalMs: number;
  }> => safeInvoke("setup_companion_app", { deviceId }),
  getCapabilities: (deviceId: string, sdkInt?: number | null): Promise<DeviceCapabilities> =>
    safeInvoke("get_capabilities", { deviceId, sdkInt: sdkInt ?? null }),
  startMirroring: (deviceId: string, config: StreamConfig): Promise<SessionState> =>
    safeInvoke("start_mirroring", { deviceId, config }),
  stopMirroring: (sessionId: string): Promise<boolean> =>
    safeInvoke("stop_mirroring", { sessionId }),
  getPreviewFrameBase64: (deviceId: string): Promise<string> =>
    safeInvoke("get_preview_frame_base64", { deviceId }),
  sendTap: (deviceId: string, x: number, y: number): Promise<void> =>
    safeInvoke("send_device_tap", { deviceId, x, y }),
  sendSwipe: (
    deviceId: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    durationMs: number
  ): Promise<void> => safeInvoke("send_device_swipe", { deviceId, x1, y1, x2, y2, durationMs }),
  sendKeyevent: (deviceId: string, keycode: number): Promise<void> =>
    safeInvoke("send_device_keyevent", { deviceId, keycode }),
  sendText: (deviceId: string, text: string): Promise<void> =>
    safeInvoke("send_device_text", { deviceId, text }),
  captureScreenshot: (deviceId: string, deviceModel?: string | null): Promise<CaptureItem> =>
    safeInvoke("capture_screenshot", { deviceId, deviceModel: deviceModel ?? null }),
  startRecording: (
    deviceId: string,
    maxFps: number,
    bitrateMbps: number
  ): Promise<CaptureItem> =>
    safeInvoke("start_device_recording", { deviceId, maxFps, bitrateMbps }),
  stopRecording: (deviceId: string): Promise<boolean> =>
    safeInvoke("stop_device_recording", { deviceId }),
  listCaptureHistory: (): Promise<CaptureItem[]> => safeInvoke("list_capture_history"),
  removeCaptureItem: (filePath: string): Promise<void> =>
    safeInvoke("remove_capture_item", { filePath }),
  getPreferences: (): Promise<UserPreferences> => safeInvoke("get_preferences"),
  updatePreferences: (preferences: UserPreferences): Promise<UserPreferences> =>
    safeInvoke("update_preferences", { preferences }),
  resetPreferences: (): Promise<UserPreferences> => safeInvoke("reset_preferences"),
  runDiagnostics: (): Promise<DiagnosticReport> => safeInvoke("run_diagnostics"),
  openFloatingPhoneWindow: (layout: WindowLayout): Promise<void> =>
    safeInvoke("open_floating_phone_window", { layout }),
  closeFloatingPhoneWindow: (): Promise<void> => safeInvoke("close_floating_phone_window"),
  setWindowAlwaysOnTop: (label: string, alwaysOnTop: boolean): Promise<void> =>
    safeInvoke("set_window_always_on_top", { label, alwaysOnTop }),
  setWindowBorderless: (label: string, borderless: boolean): Promise<void> =>
    safeInvoke("set_window_borderless", { label, borderless }),
  setWindowCompact: (label: string, compact: boolean): Promise<void> =>
    safeInvoke("set_window_compact", { label, compact }),

  pickDirectory: async (): Promise<string | null> => {
    if (!isTauriRuntime()) return null;
    const selected = await open({ directory: true, multiple: false });
    return typeof selected === "string" ? selected : null;
  },

  revealFileInExplorer: async (filePath: string): Promise<void> => {
    if (!isTauriRuntime()) return;
    await revealItemInDir(filePath);
  },
};
