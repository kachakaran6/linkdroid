import { AlertCircle, CheckCircle2, RefreshCw, ShieldCheck, Usb } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";

const STEPS = [
  {
    title: "1. Enable Developer Options on Android",
    detail:
      "Open Settings -> About phone -> tap Build number 7 times until your phone confirms Developer mode is enabled.",
  },
  {
    title: "2. Turn on USB Debugging",
    detail:
      "Open Settings -> System -> Developer options -> enable USB debugging.",
  },
  {
    title: "3. Connect via USB Data Cable",
    detail:
      "Plug your phone into a Windows USB port using a data-capable USB cable (avoid charge-only cables). If prompted for USB mode, select File Transfer / MTP.",
  },
  {
    title: "4. Allow USB Debugging Authorization",
    detail:
      "Unlock your phone and tap Allow on the 'Allow USB debugging?' RSA fingerprint dialog. Check 'Always allow from this computer' for faster reconnects.",
  },
];

export function UsbSetupScreen() {
  const adbStatus = useAppStore((s) => s.adbStatus);
  const devices = useAppStore((s) => s.devices);
  const refreshAdbAndDevices = useAppStore((s) => s.refreshAdbAndDevices);
  const devicesLoading = useAppStore((s) => s.devicesLoading);
  const setScreen = useAppStore((s) => s.setScreen);

  const hasAuthorizedDevice = devices.some((d) => d.status === "connected");

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[18px] font-semibold text-[var(--text-primary)]">
            First-Time USB Setup
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Follow these steps to authorize your Android phone with Windows ADB.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refreshAdbAndDevices()}
          className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${devicesLoading ? "animate-spin" : ""}`} />
          Check Connection
        </button>
      </div>

      {/* Live Prerequisite Check */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          {adbStatus?.available ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--status-success)]" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 text-[var(--status-warning)]" />
          )}
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-[var(--text-primary)]">
              ADB Bridge: {adbStatus?.available ? "Detected" : "Not detected"}
            </div>
            <div className="truncate text-[11.5px] text-[var(--text-secondary)]">
              {adbStatus?.version || adbStatus?.error || "Click Check Connection to scan"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          {hasAuthorizedDevice ? (
            <ShieldCheck className="h-5 w-5 shrink-0 text-[var(--status-success)]" />
          ) : (
            <Usb className="h-5 w-5 shrink-0 text-[var(--text-secondary)]" />
          )}
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-[var(--text-primary)]">
              Phone Status: {hasAuthorizedDevice ? "Authorized & Ready" : "Waiting for device"}
            </div>
            <div className="truncate text-[11.5px] text-[var(--text-secondary)]">
              {devices.length > 0
                ? `${devices.length} device(s) detected`
                : "No USB devices detected yet"}
            </div>
          </div>
        </div>
      </div>

      {/* Step Cards */}
      <div className="space-y-2.5">
        {STEPS.map((step) => (
          <div
            key={step.title}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          >
            <div className="text-[13.5px] font-semibold text-[var(--text-primary)]">
              {step.title}
            </div>
            <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">{step.detail}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="text-[12.5px] text-[var(--text-secondary)]">
          Windows USB driver missing? Use Windows Update Optional Updates or your phone manufacturer's USB driver (Google, Samsung, Xiaomi, OnePlus).
        </div>
        <button
          type="button"
          onClick={() => setScreen("devices")}
          className="ml-4 shrink-0 rounded-md bg-[var(--accent-primary)] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          Open Device Dashboard
        </button>
      </div>
    </div>
  );
}
