import { useEffect } from "react";
import { listen } from "@tauri-apps/api/event";
import { Sidebar } from "@/components/layout/Sidebar";
import { isTauriRuntime } from "@/services/native-api";
import { StatusBanner } from "@/components/layout/StatusBanner";
import { RecordingConfirmModal } from "@/components/recording/RecordingConfirmModal";
import { AboutScreen } from "@/features/about/AboutScreen";
import { CaptureLibraryScreen } from "@/features/captures/CaptureLibraryScreen";
import { DeviceConnectionScreen } from "@/features/devices/DeviceConnectionScreen";
import { DeviceDashboardScreen } from "@/features/devices/DeviceDashboardScreen";
import { DiagnosticsScreen } from "@/features/diagnostics/DiagnosticsScreen";
import { MeetingModeScreen } from "@/features/meeting-mode/MeetingModeScreen";
import { UsbSetupScreen } from "@/features/onboarding/UsbSetupScreen";
import { WelcomeScreen } from "@/features/onboarding/WelcomeScreen";
import { FloatingPhoneWindow } from "@/features/session/FloatingPhoneWindow";
import { MirroringWorkspaceScreen } from "@/features/session/MirroringWorkspaceScreen";
import { SettingsScreen } from "@/features/settings/SettingsScreen";
import { ShortcutsScreen } from "@/features/settings/ShortcutsScreen";
import { useAppStore } from "@/stores/useAppStore";

export function App() {
  const screen = useAppStore((s) => s.screen);
  const theme = useAppStore((s) => s.preferences.theme);
  const loadPreferences = useAppStore((s) => s.loadPreferences);
  const refreshAdbAndDevices = useAppStore((s) => s.refreshAdbAndDevices);
  const setScreen = useAppStore((s) => s.setScreen);
  const togglePrivacyHidden = useAppStore((s) => s.togglePrivacyHidden);
  const toggleAlwaysOnTop = useAppStore((s) => s.toggleAlwaysOnTop);
  const takeScreenshot = useAppStore((s) => s.takeScreenshot);
  const openFloatingWindow = useAppStore((s) => s.openFloatingWindow);
  const isRecording = useAppStore((s) => s.isRecording);
  const openRecordingConfirm = useAppStore((s) => s.openRecordingConfirm);
  const stopRecording = useAppStore((s) => s.stopRecording);

  const isPhoneWindow =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("window") === "phone-view";

  // Theme application
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      const shouldBeDark = theme === "dark" || (theme === "system" && prefersDark);
      root.classList.toggle("dark", shouldBeDark);
    };
    apply();

    if (theme === "system" && typeof window.matchMedia === "function") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", apply);
      return () => mq.removeEventListener("change", apply);
    }
  }, [theme]);

  // Initial load & first-party USB frame listener
  useEffect(() => {
    void loadPreferences();
    void refreshAdbAndDevices();

    if (!isTauriRuntime()) return;
    const unlistenPromise = listen<{ jpegBase64: string }>("linkdroid://frame", (event) => {
      useAppStore.setState({ previewFrameBase64: event.payload.jpegBase64 });
    });
    return () => {
      void unlistenPromise.then((fn) => fn());
    };
  }, [loadPreferences, refreshAdbAndDevices]);

  // Global keyboard shortcuts
  useEffect(() => {
    if (isPhoneWindow) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        void toggleAlwaysOnTop();
      } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "r") {
        e.preventDefault();
        if (isRecording) void stopRecording();
        else openRecordingConfirm();
      } else if (e.ctrlKey && e.key.toLowerCase() === "m") {
        e.preventDefault();
        setScreen("meeting");
      } else if (e.ctrlKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        togglePrivacyHidden();
      } else if (e.ctrlKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void takeScreenshot();
      } else if (e.ctrlKey && e.key.toLowerCase() === "f") {
        e.preventDefault();
        void openFloatingWindow();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isPhoneWindow,
    isRecording,
    openFloatingWindow,
    openRecordingConfirm,
    setScreen,
    stopRecording,
    takeScreenshot,
    toggleAlwaysOnTop,
    togglePrivacyHidden,
  ]);

  if (isPhoneWindow) {
    return <FloatingPhoneWindow />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <StatusBanner />
        <main className="flex-1 overflow-y-auto p-6">
          {screen === "welcome" && <WelcomeScreen />}
          {screen === "usb-setup" && <UsbSetupScreen />}
          {screen === "devices" && <DeviceDashboardScreen />}
          {screen === "connection" && <DeviceConnectionScreen />}
          {screen === "mirroring" && <MirroringWorkspaceScreen />}
          {screen === "meeting" && <MeetingModeScreen />}
          {screen === "screenshots" && <CaptureLibraryScreen kind="screenshot" />}
          {screen === "recordings" && <CaptureLibraryScreen kind="recording" />}
          {screen === "settings" && <SettingsScreen />}
          {screen === "shortcuts" && <ShortcutsScreen />}
          {screen === "diagnostics" && <DiagnosticsScreen />}
          {screen === "about" && <AboutScreen />}
        </main>
      </div>
      <RecordingConfirmModal />
    </div>
  );
}
