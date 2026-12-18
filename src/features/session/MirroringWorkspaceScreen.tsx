import { useState } from "react";
import {
  ArrowLeft,
  Camera,
  CircleDot,
  ClipboardPaste,
  Eye,
  EyeOff,
  Home,
  Layers,
  Maximize2,
  MousePointerClick,
  PictureInPicture2,
  Pin,
  PinOff,
  Play,
  Presentation,
  RotateCw,
  Send,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PhoneStage } from "@/components/mirroring/PhoneStage";
import { cn } from "@/lib/utils";
import { nativeApi } from "@/services/native-api";
import { useAppStore } from "@/stores/useAppStore";

export function MirroringWorkspaceScreen() {
  const selectedDeviceId = useAppStore((s) => s.selectedDeviceId);
  const devices = useAppStore((s) => s.devices);
  const session = useAppStore((s) => s.session);
  const preferences = useAppStore((s) => s.preferences);
  const savePreferences = useAppStore((s) => s.savePreferences);
  const startMirroring = useAppStore((s) => s.startMirroring);
  const stopMirroring = useAppStore((s) => s.stopMirroring);
  const remoteControlEnabled = useAppStore((s) => s.remoteControlEnabled);
  const toggleRemoteControl = useAppStore((s) => s.toggleRemoteControl);
  const privacyHidden = useAppStore((s) => s.privacyHidden);
  const togglePrivacyHidden = useAppStore((s) => s.togglePrivacyHidden);
  const takeScreenshot = useAppStore((s) => s.takeScreenshot);
  const openRecordingConfirm = useAppStore((s) => s.openRecordingConfirm);
  const isRecording = useAppStore((s) => s.isRecording);
  const stopRecording = useAppStore((s) => s.stopRecording);
  const floatingWindowOpen = useAppStore((s) => s.floatingWindowOpen);
  const openFloatingWindow = useAppStore((s) => s.openFloatingWindow);
  const closeFloatingWindow = useAppStore((s) => s.closeFloatingWindow);
  const toggleAlwaysOnTop = useAppStore((s) => s.toggleAlwaysOnTop);
  const toggleBorderless = useAppStore((s) => s.toggleBorderless);
  const toggleCompact = useAppStore((s) => s.toggleCompact);
  const setScreen = useAppStore((s) => s.setScreen);

  const [textInput, setTextInput] = useState("");
  const device = devices.find((d) => d.id === selectedDeviceId);
  const isConnected = device?.status === "connected";

  const sendKey = (keycode: number) => {
    if (!selectedDeviceId || !isConnected || !remoteControlEnabled) return;
    void nativeApi.sendKeyevent(selectedDeviceId, keycode).catch(() => {});
  };

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeviceId || !isConnected || !textInput.trim()) return;
    await nativeApi.sendText(selectedDeviceId, textInput.trim()).catch(() => {});
    setTextInput("");
  };

  const handleClipboardPush = async () => {
    if (!selectedDeviceId || !isConnected || !remoteControlEnabled) return;
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        await nativeApi.sendText(selectedDeviceId, clip);
      }
    } catch {
      // Clipboard read may be denied by browser/OS focus
    }
  };

  const toggleOrientation = () => {
    const next =
      preferences.defaultStreamConfig.orientation === "portrait" ? "landscape" : "portrait";
    void savePreferences({
      ...preferences,
      defaultStreamConfig: {
        ...preferences.defaultStreamConfig,
        orientation: next,
      },
    });
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 lg:flex-row">
      {/* Left: Phone Stage */}
      <div className="flex flex-1 flex-col items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-semibold text-[var(--text-primary)]">
              {device?.model || device?.id || "Phone Stage"}
            </span>
            <span className="tabular-nums rounded bg-[var(--bg-app)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
              {preferences.defaultStreamConfig.maxSize}p · {preferences.defaultStreamConfig.maxFps} FPS ·{" "}
              {preferences.defaultStreamConfig.videoBitrateMbps} Mbps
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleOrientation}
              title="Toggle Portrait / Landscape orientation"
              aria-label="Toggle Portrait or Landscape orientation"
              className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] px-2.5 text-[12px] text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span className="capitalize">{preferences.defaultStreamConfig.orientation}</span>
            </button>
            <button
              type="button"
              onClick={togglePrivacyHidden}
              title={privacyHidden ? "Restore phone screen" : "Privacy Hide (blank screen)"}
              aria-label={privacyHidden ? "Restore phone screen" : "Hide phone screen for privacy"}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px]",
                privacyHidden
                  ? "border-[var(--accent-primary)] bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                  : "border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
              )}
            >
              {privacyHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {privacyHidden ? "Show Screen" : "Privacy Hide"}
            </button>
          </div>
        </div>

        <PhoneStage />
      </div>

      {/* Right: Controls Sidebar */}
      <div className="w-full space-y-4 lg:w-80">
        {/* Session Controls */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="text-[13px] font-semibold text-[var(--text-primary)]">
            Mirroring & Window
          </div>
          <div className="flex gap-2">
            {session?.status === "active" ? (
              <button
                type="button"
                onClick={() => void stopMirroring()}
                className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md bg-[var(--status-danger)] text-[12.5px] font-medium text-white"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                Stop Mirroring
              </button>
            ) : (
              <button
                type="button"
                disabled={!isConnected}
                onClick={() => void startMirroring()}
                className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md bg-[var(--accent-primary)] text-[12.5px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Start Mirroring
              </button>
            )}
            <button
              type="button"
              onClick={() => setScreen("meeting")}
              title="Enter Meeting Mode"
              className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
            >
              <Presentation className="h-3.5 w-3.5" />
              Meeting
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                void (floatingWindowOpen ? closeFloatingWindow() : openFloatingWindow())
              }
              className={cn(
                "flex h-8 items-center justify-center gap-1.5 rounded-md border px-2 text-[12px] font-medium",
                floatingWindowOpen
                  ? "border-[var(--accent-primary)] bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                  : "border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
              )}
            >
              <PictureInPicture2 className="h-3.5 w-3.5" />
              {floatingWindowOpen ? "Close Float" : "Float Window"}
            </button>

            <button
              type="button"
              onClick={() => void toggleAlwaysOnTop()}
              className={cn(
                "flex h-8 items-center justify-center gap-1.5 rounded-md border px-2 text-[12px] font-medium",
                preferences.phoneWindowLayout.alwaysOnTop
                  ? "border-[var(--accent-primary)] bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                  : "border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
              )}
            >
              {preferences.phoneWindowLayout.alwaysOnTop ? (
                <Pin className="h-3.5 w-3.5" />
              ) : (
                <PinOff className="h-3.5 w-3.5" />
              )}
              Always on Top
            </button>

            <button
              type="button"
              onClick={() => void toggleBorderless()}
              className={cn(
                "flex h-8 items-center justify-center gap-1.5 rounded-md border px-2 text-[12px] font-medium",
                preferences.phoneWindowLayout.borderless
                  ? "border-[var(--accent-primary)] bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                  : "border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
              )}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Borderless
            </button>

            <button
              type="button"
              onClick={() => void toggleCompact()}
              className={cn(
                "flex h-8 items-center justify-center gap-1.5 rounded-md border px-2 text-[12px] font-medium",
                preferences.phoneWindowLayout.compact
                  ? "border-[var(--accent-primary)] bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                  : "border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
              )}
            >
              <Layers className="h-3.5 w-3.5" />
              Compact PiP
            </button>
          </div>
        </div>

        {/* Remote Control */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[var(--text-primary)]">
              Remote Control
            </span>
            <button
              type="button"
              onClick={toggleRemoteControl}
              className={cn(
                "flex h-7 items-center gap-1 rounded px-2 text-[11.5px] font-medium",
                remoteControlEnabled
                  ? "bg-[var(--status-success)]/15 text-[var(--status-success)]"
                  : "bg-[var(--bg-app)] text-[var(--text-secondary)]"
              )}
            >
              <MousePointerClick className="h-3.5 w-3.5" />
              {remoteControlEnabled ? "Enabled" : "Disabled"}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={!isConnected || !remoteControlEnabled}
              onClick={() => sendKey(4)}
              title="Android Back (KEYCODE_BACK)"
              className="flex h-8 items-center justify-center gap-1 rounded-md border border-[var(--border-subtle)] text-[12px] text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-45"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              disabled={!isConnected || !remoteControlEnabled}
              onClick={() => sendKey(3)}
              title="Android Home (KEYCODE_HOME)"
              className="flex h-8 items-center justify-center gap-1 rounded-md border border-[var(--border-subtle)] text-[12px] text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-45"
            >
              <Home className="h-3.5 w-3.5" />
              Home
            </button>
            <button
              type="button"
              disabled={!isConnected || !remoteControlEnabled}
              onClick={() => sendKey(187)}
              title="Recent Apps (KEYCODE_APP_SWITCH)"
              className="flex h-8 items-center justify-center gap-1 rounded-md border border-[var(--border-subtle)] text-[12px] text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-45"
            >
              <Layers className="h-3.5 w-3.5" />
              Recent
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!isConnected || !remoteControlEnabled}
              onClick={() => sendKey(24)}
              className="flex h-8 items-center justify-center gap-1.5 rounded-md border border-[var(--border-subtle)] text-[12px] text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-45"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Vol +
            </button>
            <button
              type="button"
              disabled={!isConnected || !remoteControlEnabled}
              onClick={() => sendKey(25)}
              className="flex h-8 items-center justify-center gap-1.5 rounded-md border border-[var(--border-subtle)] text-[12px] text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-45"
            >
              <VolumeX className="h-3.5 w-3.5" />
              Vol -
            </button>
          </div>

          <form onSubmit={(e) => void handleSendText(e)} className="flex gap-1.5">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Send text to phone..."
              disabled={!isConnected || !remoteControlEnabled}
              className="h-8 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
            />
            <button
              type="submit"
              disabled={!isConnected || !remoteControlEnabled || !textInput.trim()}
              aria-label="Send text"
              title="Send text to phone"
              className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent-primary)] text-white disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          <button
            type="button"
            disabled={!isConnected || !remoteControlEnabled}
            onClick={() => void handleClipboardPush()}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-[var(--border-subtle)] text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-45"
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            Paste PC Clipboard to Phone
          </button>
        </div>

        {/* Capture Controls */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
          <div className="text-[13px] font-semibold text-[var(--text-primary)]">
            Capture (Local Only)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!isConnected}
              onClick={() => void takeScreenshot()}
              className="flex h-8 items-center justify-center gap-1.5 rounded-md border border-[var(--border-subtle)] text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-45"
            >
              <Camera className="h-3.5 w-3.5" />
              Screenshot
            </button>

            {isRecording ? (
              <button
                type="button"
                onClick={() => void stopRecording()}
                className="flex h-8 items-center justify-center gap-1.5 rounded-md bg-[var(--status-danger)] text-[12px] font-medium text-white"
              >
                <Square className="h-3 w-3 fill-current" />
                Stop Rec
              </button>
            ) : (
              <button
                type="button"
                disabled={!isConnected}
                onClick={openRecordingConfirm}
                className="flex h-8 items-center justify-center gap-1.5 rounded-md border border-[var(--border-subtle)] text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-45"
              >
                <CircleDot className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                Record
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
