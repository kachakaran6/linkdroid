import { getCurrentWindow } from "@tauri-apps/api/window";
import { ArrowLeft, Eye, EyeOff, Home, Layers, Minimize2, Pin, PinOff, X } from "lucide-react";
import { PhoneStage } from "@/components/mirroring/PhoneStage";
import { cn } from "@/lib/utils";
import { isTauriRuntime, nativeApi } from "@/services/native-api";
import { useAppStore } from "@/stores/useAppStore";

export function FloatingPhoneWindow() {
  const selectedDeviceId = useAppStore((s) => s.selectedDeviceId);
  const privacyHidden = useAppStore((s) => s.privacyHidden);
  const togglePrivacyHidden = useAppStore((s) => s.togglePrivacyHidden);
  const alwaysOnTop = useAppStore((s) => s.preferences.phoneWindowLayout.alwaysOnTop);
  const toggleAlwaysOnTop = useAppStore((s) => s.toggleAlwaysOnTop);

  const sendKey = (keycode: number) => {
    if (!selectedDeviceId) return;
    void nativeApi.sendKeyevent(selectedDeviceId, keycode).catch(() => {});
  };

  const handleMinimize = () => {
    if (isTauriRuntime()) void getCurrentWindow().minimize();
  };

  const handleClose = () => {
    if (isTauriRuntime()) void getCurrentWindow().close();
  };

  return (
    <div className="flex h-screen flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Native Drag Bar */}
      <div
        data-tauri-drag-region
        className="flex h-9 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 select-none"
      >
        <div data-tauri-drag-region className="text-[12px] font-semibold">
          LinkDroid — Phone View
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => void toggleAlwaysOnTop()}
            title={alwaysOnTop ? "Unpin always on top" : "Pin always on top"}
            aria-label="Toggle always on top"
            className={cn(
              "rounded p-1 hover:bg-[var(--bg-app)]",
              alwaysOnTop && "text-[var(--accent-primary)]"
            )}
          >
            {alwaysOnTop ? <Pin className="h-3.5 w-3.5" /> : <PinOff className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={togglePrivacyHidden}
            title={privacyHidden ? "Show screen" : "Privacy hide"}
            aria-label="Toggle privacy hide"
            className="rounded p-1 hover:bg-[var(--bg-app)]"
          >
            {privacyHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleMinimize}
            title="Minimize"
            aria-label="Minimize phone window"
            className="rounded p-1 hover:bg-[var(--bg-app)]"
          >
            <Minimize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            title="Close"
            aria-label="Close phone window"
            className="rounded p-1 hover:bg-[var(--status-danger)] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Stage */}
      <div className="flex flex-1 items-center justify-center overflow-hidden p-3">
        <PhoneStage compact />
      </div>

      {/* Compact Bottom Navigation */}
      <div className="flex h-10 shrink-0 items-center justify-center gap-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3">
        <button
          type="button"
          onClick={() => sendKey(4)}
          title="Back"
          aria-label="Android Back"
          className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-app)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => sendKey(3)}
          title="Home"
          aria-label="Android Home"
          className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-app)] hover:text-[var(--text-primary)]"
        >
          <Home className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => sendKey(187)}
          title="Recent Apps"
          aria-label="Android Recent Apps"
          className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-app)] hover:text-[var(--text-primary)]"
        >
          <Layers className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
