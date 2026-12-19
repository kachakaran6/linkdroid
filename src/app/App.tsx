import { useEffect } from "react";
import { listen } from "@tauri-apps/api/event";
import { Sidebar } from "@/components/layout/Sidebar";
import { isTauriRuntime } from "@/services/native-api";
import { StatusBanner } from "@/components/layout/StatusBanner";
import { RecordingConfirmModal } from "@/components/recording/RecordingConfirmModal";
import { CaptureLibraryScreen } from "@/features/captures/CaptureLibraryScreen";
import { HomeScreen } from "@/features/home/HomeScreen";
import { LiveScreen } from "@/features/live/LiveScreen";
import { FloatingPhoneWindow } from "@/features/session/FloatingPhoneWindow";
import { SettingsHubScreen } from "@/features/settings/SettingsHubScreen";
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

  // Theme application: Light/Dark set data-theme on <html>; System removes it.
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      if (theme === "system") {
        root.removeAttribute("data-theme");
      } else {
        root.setAttribute("data-theme", theme);
      }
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
    const unlistenSetupPromise = listen<{
      deviceId: string;
      state: "checking" | "installing" | "launching" | "waitingConsent" | "ready" | "failed";
      message?: string | null;
    }>("linkdroid://setup-state", (event) => {
      const { state, message } = event.payload;
      if (state === "installing" || state === "launching") {
        useAppStore.setState({ isInstalling: true });
      } else if (state === "waitingConsent" || state === "ready" || state === "checking") {
        useAppStore.setState({ isInstalling: false });
      } else if (state === "failed") {
        useAppStore.setState({
          isInstalling: false,
          lastError: {
            code: "SERVER_START_FAILED",
            message:
              message ||
              "Something interrupted setup on your phone. We're ready when you are.",
            recoverable: true,
          },
        });
      }
    });
    return () => {
      void unlistenPromise.then((fn) => fn());
      void unlistenSetupPromise.then((fn) => fn());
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
    <div className="ld-base ld-backdrop flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <StatusBanner />
        <main className="flex-1 overflow-y-auto p-6">
          {(screen === "home" ||
            screen === "welcome" ||
            screen === "usb-setup" ||
            screen === "devices" ||
            screen === "connection") && <HomeScreen />}
          {(screen === "live" || screen === "mirroring") && <LiveScreen />}
          {screen === "meeting" && <LiveScreen initialMeetingMode />}
          {screen === "library" && <CaptureLibraryScreen />}
          {screen === "screenshots" && <CaptureLibraryScreen kind="screenshot" />}
          {screen === "recordings" && <CaptureLibraryScreen kind="recording" />}
          {screen === "settings" && <SettingsHubScreen initialSection="general" />}
          {screen === "shortcuts" && <SettingsHubScreen initialSection="shortcuts" />}
          {screen === "diagnostics" && <SettingsHubScreen initialSection="diagnostics" />}
          {screen === "about" && <SettingsHubScreen initialSection="about" />}
        </main>
      </div>
      <RecordingConfirmModal />
    </div>
  );
}
