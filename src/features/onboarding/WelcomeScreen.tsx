import { ArrowRight, CheckCircle2, MonitorSmartphone, ShieldCheck, Usb } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";

export function WelcomeScreen() {
  const setScreen = useAppStore((s) => s.setScreen);
  const preferences = useAppStore((s) => s.preferences);
  const savePreferences = useAppStore((s) => s.savePreferences);

  const handleGetStarted = async (target: "usb-setup" | "devices") => {
    await savePreferences({ ...preferences, onboardingCompleted: true });
    setScreen(target);
  };

  return (
    <div className="mx-auto max-w-3xl py-6">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-subtle)]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white">
            <MonitorSmartphone className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">
              Welcome to LinkDroid
            </h1>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Your Android. Your Desktop. Connected.
            </p>
          </div>
        </div>

        <p className="mt-4 text-[13.5px] text-[var(--text-secondary)]">
          Connect your Android phone over USB to mirror your full screen in a native Windows window,
          control apps with your mouse and keyboard, and present cleanly in Zoom, Google Meet, or Microsoft Teams.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
            <Usb className="h-5 w-5 text-[var(--accent-primary)]" />
            <h2 className="mt-2.5 text-[13.5px] font-semibold text-[var(--text-primary)]">
              USB-First Reliability
            </h2>
            <p className="mt-1 text-[12px] text-[var(--text-secondary)]">
              Low-latency ADB & scrcpy transport with automatic disconnect and rotation handling.
            </p>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
            <MonitorSmartphone className="h-5 w-5 text-[var(--accent-primary)]" />
            <h2 className="mt-2.5 text-[13.5px] font-semibold text-[var(--text-primary)]">
              Native Phone Window
            </h2>
            <p className="mt-1 text-[12px] text-[var(--text-secondary)]">
              Move, resize, pin always-on-top, or enter Meeting Mode with live annotations.
            </p>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
            <ShieldCheck className="h-5 w-5 text-[var(--status-success)]" />
            <h2 className="mt-2.5 text-[13.5px] font-semibold text-[var(--text-primary)]">
              Local-First Privacy
            </h2>
            <p className="mt-1 text-[12px] text-[var(--text-secondary)]">
              Zero cloud uploads or silent recording. Instant Privacy Hide during live calls.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleGetStarted("usb-setup")}
            className="flex h-9 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-[13px] font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            First-Time USB Setup
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => void handleGetStarted("devices")}
            className="flex h-9 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
          >
            <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" />
            Go to Device Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
