import { create } from "zustand";
import { nativeApi, normalizeAppError } from "@/services/native-api";
import type {
  AdbStatus,
  AndroidDevice,
  AnnotationTool,
  AppError,
  AppScreen,
  CaptureItem,
  DeviceCapabilities,
  DiagnosticReport,
  PresentationPreset,
  SessionState,
  StreamConfig,
  ThemeMode,
  UserPreferences,
  WindowLayout,
} from "@/types/linkdroid";

export const DEFAULT_STREAM_CONFIG: StreamConfig = {
  maxSize: 1920,
  maxFps: 60,
  videoBitrateMbps: 8,
  codec: "h264",
  orientation: "auto",
  showTouches: false,
  stayAwake: true,
  turnScreenOff: false,
  audioEnabled: false,
};

export const DEFAULT_WINDOW_LAYOUT: WindowLayout = {
  x: null,
  y: null,
  width: 420,
  height: 820,
  alwaysOnTop: false,
  borderless: false,
  compact: false,
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "system",
  alwaysOnTop: false,
  startInMeetingMode: false,
  captureDirectory: "C:\\Users\\Public\\Pictures\\LinkDroid",
  defaultStreamConfig: DEFAULT_STREAM_CONFIG,
  phoneWindowLayout: DEFAULT_WINDOW_LAYOUT,
  onboardingCompleted: false,
};

interface LinkDroidStore {
  screen: AppScreen;
  adbStatus: AdbStatus | null;
  devices: AndroidDevice[];
  selectedDeviceId: string | null;
  capabilities: DeviceCapabilities | null;
  session: SessionState | null;
  previewFrameBase64: string | null;
  previewLoading: boolean;
  devicesLoading: boolean;
  isInstalling: boolean;
  lastError: AppError | null;
  preferences: UserPreferences;
  captures: CaptureItem[];
  diagnostics: DiagnosticReport | null;

  // Remote control & presentation state
  remoteControlEnabled: boolean;
  privacyHidden: boolean;
  meetingToolbarHidden: boolean;
  annotationTool: AnnotationTool;
  annotationColor: string;
  touchHighlightsEnabled: boolean;
  presentationPreset: PresentationPreset;
  isRecording: boolean;
  recordingStartedAt: number | null;
  recordingConfirmOpen: boolean;
  floatingWindowOpen: boolean;

  // Actions
  setScreen: (screen: AppScreen) => void;
  clearError: () => void;
  setTheme: (theme: ThemeMode) => Promise<void>;
  refreshAdbAndDevices: () => Promise<void>;
  selectDevice: (deviceId: string) => Promise<void>;
  restartAdbServer: () => Promise<void>;
  startMirroring: (config?: StreamConfig) => Promise<void>;
  stopMirroring: () => Promise<void>;
  refreshPreviewFrame: () => Promise<void>;
  toggleRemoteControl: () => void;
  togglePrivacyHidden: () => void;
  toggleMeetingToolbar: () => void;
  setAnnotationTool: (tool: AnnotationTool) => void;
  setAnnotationColor: (color: string) => void;
  setTouchHighlightsEnabled: (enabled: boolean) => void;
  setPresentationPreset: (preset: PresentationPreset) => void;
  takeScreenshot: () => Promise<CaptureItem | null>;
  openRecordingConfirm: () => void;
  closeRecordingConfirm: () => void;
  confirmStartRecording: () => Promise<void>;
  stopRecording: () => Promise<void>;
  refreshCaptures: () => Promise<void>;
  deleteCapture: (filePath: string) => Promise<void>;
  loadPreferences: () => Promise<void>;
  savePreferences: (prefs: UserPreferences) => Promise<void>;
  resetPreferences: () => Promise<void>;
  runDiagnostics: () => Promise<void>;
  openFloatingWindow: () => Promise<void>;
  closeFloatingWindow: () => Promise<void>;
  toggleAlwaysOnTop: () => Promise<void>;
  toggleBorderless: () => Promise<void>;
  toggleCompact: () => Promise<void>;
}

function getInitialScreen(): AppScreen {
  if (import.meta.env.DEV && typeof window !== "undefined") {
    const param = new URLSearchParams(window.location.search).get("screen");
    if (param === "live" || param === "library" || param === "settings" || param === "home") {
      return param;
    }
  }
  return "home";
}

export const useAppStore = create<LinkDroidStore>((set, get) => ({
  screen: getInitialScreen(),
  adbStatus: null,
  devices: [],
  selectedDeviceId: null,
  capabilities: null,
  session: null,
  previewFrameBase64: null,
  previewLoading: false,
  devicesLoading: false,
  isInstalling: false,
  lastError: null,
  preferences: DEFAULT_PREFERENCES,
  captures: [],
  diagnostics: null,

  remoteControlEnabled: true,
  privacyHidden: false,
  meetingToolbarHidden: false,
  annotationTool: "none",
  annotationColor: "var(--ld-accent)",
  touchHighlightsEnabled: true,
  presentationPreset: "balanced",
  isRecording: false,
  recordingStartedAt: null,
  recordingConfirmOpen: false,
  floatingWindowOpen: false,

  setScreen: (screen) => set({ screen }),
  clearError: () => set({ lastError: null }),

  setTheme: async (theme) => {
    const updated = { ...get().preferences, theme };
    set({ preferences: updated });
    try {
      await nativeApi.updatePreferences(updated);
    } catch {
      // Browser preview mode: local state still updates cleanly.
    }
  },

  refreshAdbAndDevices: async () => {
    set({ devicesLoading: true, lastError: null });
    try {
      const adbStatus = await nativeApi.getAdbStatus();
      set({ adbStatus });
      if (!adbStatus.available) {
        set({ devices: [], devicesLoading: false });
        return;
      }
      const devices = await nativeApi.listDevices();
      const currentSelected = get().selectedDeviceId;
      const nextSelected =
        currentSelected && devices.some((d) => d.id === currentSelected)
          ? currentSelected
          : devices[0]?.id ?? null;

      set({ devices, selectedDeviceId: nextSelected, devicesLoading: false });

      if (nextSelected) {
        const dev = devices.find((d) => d.id === nextSelected);
        if (dev && dev.status === "connected") {
          try {
            const caps = await nativeApi.getCapabilities(dev.id, dev.sdkInt);
            set({ capabilities: caps });
          } catch {
            // Non-fatal
          }
        }
      }
    } catch (err) {
      set({ lastError: normalizeAppError(err), devicesLoading: false });
    }
  },

  selectDevice: async (deviceId) => {
    set({ selectedDeviceId: deviceId, previewFrameBase64: null });
    const dev = get().devices.find((d) => d.id === deviceId);
    if (dev && dev.status === "connected") {
      try {
        const caps = await nativeApi.getCapabilities(dev.id, dev.sdkInt);
        set({ capabilities: caps });
      } catch {
        // Non-fatal
      }
    }
  },

  restartAdbServer: async () => {
    set({ lastError: null });
    try {
      await nativeApi.restartAdb();
      await get().refreshAdbAndDevices();
    } catch (err) {
      set({ lastError: normalizeAppError(err) });
    }
  },

  startMirroring: async (config) => {
    const deviceId = get().selectedDeviceId;
    if (!deviceId) {
      set({
        lastError: {
          code: "NO_DEVICE",
          message: "Select a connected Android device before starting mirroring.",
          recoverable: true,
        },
      });
      return;
    }
    const effectiveConfig = config ?? get().preferences.defaultStreamConfig;
    set({ lastError: null });
    try {
      const session = await nativeApi.startMirroring(deviceId, effectiveConfig);
      set({ session });
    } catch (err) {
      set({ lastError: normalizeAppError(err) });
    }
  },

  stopMirroring: async () => {
    const session = get().session;
    if (!session) return;
    try {
      await nativeApi.stopMirroring(session.sessionId);
      set({ session: null });
    } catch (err) {
      set({ lastError: normalizeAppError(err) });
    }
  },

  refreshPreviewFrame: async () => {
    const deviceId = get().selectedDeviceId;
    if (!deviceId) return;
    set({ previewLoading: true });
    try {
      const b64 = await nativeApi.getPreviewFrameBase64(deviceId);
      set({ previewFrameBase64: b64, previewLoading: false });
    } catch (err) {
      set({ lastError: normalizeAppError(err), previewLoading: false });
    }
  },

  toggleRemoteControl: () =>
    set((s) => ({ remoteControlEnabled: !s.remoteControlEnabled })),

  togglePrivacyHidden: () => set((s) => ({ privacyHidden: !s.privacyHidden })),

  toggleMeetingToolbar: () =>
    set((s) => ({ meetingToolbarHidden: !s.meetingToolbarHidden })),

  setAnnotationTool: (annotationTool) => set({ annotationTool }),
  setAnnotationColor: (annotationColor) => set({ annotationColor }),
  setTouchHighlightsEnabled: (touchHighlightsEnabled) => set({ touchHighlightsEnabled }),
  setPresentationPreset: (presentationPreset) => set({ presentationPreset }),

  takeScreenshot: async () => {
    const deviceId = get().selectedDeviceId;
    if (!deviceId) {
      set({
        lastError: {
          code: "NO_DEVICE",
          message: "Connect and select a device to take a screenshot.",
          recoverable: true,
        },
      });
      return null;
    }
    const device = get().devices.find((d) => d.id === deviceId);
    try {
      const item = await nativeApi.captureScreenshot(deviceId, device?.model ?? null);
      set((s) => ({ captures: [item, ...s.captures] }));
      return item;
    } catch (err) {
      set({ lastError: normalizeAppError(err) });
      return null;
    }
  },

  openRecordingConfirm: () => set({ recordingConfirmOpen: true }),
  closeRecordingConfirm: () => set({ recordingConfirmOpen: false }),

  confirmStartRecording: async () => {
    const deviceId = get().selectedDeviceId;
    if (!deviceId) {
      set({
        recordingConfirmOpen: false,
        lastError: {
          code: "NO_DEVICE",
          message: "Connect and select a device before recording.",
          recoverable: true,
        },
      });
      return;
    }
    const { maxFps, videoBitrateMbps } = get().preferences.defaultStreamConfig;
    try {
      const item = await nativeApi.startRecording(deviceId, maxFps, videoBitrateMbps);
      set({
        recordingConfirmOpen: false,
        isRecording: true,
        recordingStartedAt: Date.now(),
        captures: [item, ...get().captures],
      });
    } catch (err) {
      set({
        recordingConfirmOpen: false,
        lastError: normalizeAppError(err),
      });
    }
  },

  stopRecording: async () => {
    const deviceId = get().selectedDeviceId;
    if (!deviceId) {
      set({ isRecording: false, recordingStartedAt: null });
      return;
    }
    try {
      await nativeApi.stopRecording(deviceId);
      set({ isRecording: false, recordingStartedAt: null });
      await get().refreshCaptures();
    } catch (err) {
      set({ lastError: normalizeAppError(err), isRecording: false, recordingStartedAt: null });
    }
  },

  refreshCaptures: async () => {
    try {
      const captures = await nativeApi.listCaptureHistory();
      set({ captures });
    } catch {
      // Non-fatal in browser preview
    }
  },

  deleteCapture: async (filePath) => {
    try {
      await nativeApi.removeCaptureItem(filePath);
      set((s) => ({
        captures: s.captures.filter((c) => c.filePath !== filePath),
      }));
    } catch (err) {
      set({ lastError: normalizeAppError(err) });
    }
  },

  loadPreferences: async () => {
    try {
      const prefs = await nativeApi.getPreferences();
      set({
        preferences: prefs,
        screen: prefs.onboardingCompleted
          ? prefs.startInMeetingMode
            ? "meeting"
            : "devices"
          : "welcome",
      });
    } catch {
      // Browser preview fallback
    }
  },

  savePreferences: async (prefs) => {
    set({ preferences: prefs });
    try {
      const saved = await nativeApi.updatePreferences(prefs);
      set({ preferences: saved });
    } catch (err) {
      set({ lastError: normalizeAppError(err) });
    }
  },

  resetPreferences: async () => {
    try {
      const defaults = await nativeApi.resetPreferences();
      set({ preferences: defaults });
    } catch {
      set({ preferences: DEFAULT_PREFERENCES });
    }
  },

  runDiagnostics: async () => {
    try {
      const report = await nativeApi.runDiagnostics();
      set({ diagnostics: report });
    } catch (err) {
      set({ lastError: normalizeAppError(err) });
    }
  },

  openFloatingWindow: async () => {
    try {
      await nativeApi.openFloatingPhoneWindow(get().preferences.phoneWindowLayout);
      set({ floatingWindowOpen: true });
    } catch (err) {
      set({ lastError: normalizeAppError(err) });
    }
  },

  closeFloatingWindow: async () => {
    try {
      await nativeApi.closeFloatingPhoneWindow();
      set({ floatingWindowOpen: false });
    } catch (err) {
      set({ lastError: normalizeAppError(err) });
    }
  },

  toggleAlwaysOnTop: async () => {
    const next = !get().preferences.phoneWindowLayout.alwaysOnTop;
    const updated: UserPreferences = {
      ...get().preferences,
      alwaysOnTop: next,
      phoneWindowLayout: {
        ...get().preferences.phoneWindowLayout,
        alwaysOnTop: next,
      },
    };
    set({ preferences: updated });
    try {
      await nativeApi.updatePreferences(updated);
      const targetLabel = get().floatingWindowOpen ? "phone-view" : "main";
      await nativeApi.setWindowAlwaysOnTop(targetLabel, next);
    } catch {
      // Ignore in browser preview
    }
  },

  toggleBorderless: async () => {
    const next = !get().preferences.phoneWindowLayout.borderless;
    const updated: UserPreferences = {
      ...get().preferences,
      phoneWindowLayout: {
        ...get().preferences.phoneWindowLayout,
        borderless: next,
      },
    };
    set({ preferences: updated });
    try {
      await nativeApi.updatePreferences(updated);
      if (get().floatingWindowOpen) {
        await nativeApi.setWindowBorderless("phone-view", next);
      }
    } catch {
      // Ignore in browser preview
    }
  },

  toggleCompact: async () => {
    const next = !get().preferences.phoneWindowLayout.compact;
    const updated: UserPreferences = {
      ...get().preferences,
      phoneWindowLayout: {
        ...get().preferences.phoneWindowLayout,
        compact: next,
        width: next ? 340 : 440,
        height: next ? 660 : 840,
      },
    };
    set({ preferences: updated });
    try {
      await nativeApi.updatePreferences(updated);
      if (get().floatingWindowOpen) {
        await nativeApi.setWindowCompact("phone-view", next);
      }
    } catch {
      // Ignore in browser preview
    }
  },
}));
