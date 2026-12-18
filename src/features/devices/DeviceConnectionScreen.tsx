import { CheckCircle2, Info, MonitorSmartphone, ShieldAlert, Volume2, VolumeX } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";

export function DeviceConnectionScreen() {
  const devices = useAppStore((s) => s.devices);
  const selectedDeviceId = useAppStore((s) => s.selectedDeviceId);
  const capabilities = useAppStore((s) => s.capabilities);
  const startMirroring = useAppStore((s) => s.startMirroring);
  const setScreen = useAppStore((s) => s.setScreen);

  const device = devices.find((d) => d.id === selectedDeviceId);

  if (!device) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
        <div className="text-[14px] font-semibold text-[var(--text-primary)]">
          No Device Selected
        </div>
        <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">
          Select an Android device from the Device Dashboard to inspect capabilities and connect.
        </p>
        <button
          type="button"
          onClick={() => setScreen("devices")}
          className="mt-4 h-8 rounded-md bg-[var(--accent-primary)] px-3.5 text-[12.5px] font-medium text-white"
        >
          Go to Devices
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-[18px] font-semibold text-[var(--text-primary)]">
          Device Connection & Capabilities
        </h1>
        <p className="text-[13px] text-[var(--text-secondary)]">
          Verified transport capabilities for {device.model || device.id}.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="text-[11.5px] uppercase tracking-wider text-[var(--text-secondary)]">
              Device Model
            </div>
            <div className="mt-0.5 text-[14px] font-semibold text-[var(--text-primary)]">
              {device.manufacturer ? `${device.manufacturer} ` : ""}
              {device.model || "Unknown"}
            </div>
          </div>
          <div>
            <div className="text-[11.5px] uppercase tracking-wider text-[var(--text-secondary)]">
              ADB Serial
            </div>
            <div className="mt-0.5 font-mono text-[13px] text-[var(--text-primary)]">
              {device.id}
            </div>
          </div>
          <div>
            <div className="text-[11.5px] uppercase tracking-wider text-[var(--text-secondary)]">
              Android Version
            </div>
            <div className="mt-0.5 text-[13.5px] text-[var(--text-primary)] tabular-nums">
              {device.androidVersion ? `Android ${device.androidVersion}` : "Unknown"}{" "}
              {device.sdkInt ? `(API ${device.sdkInt})` : ""}
            </div>
          </div>
          <div>
            <div className="text-[11.5px] uppercase tracking-wider text-[var(--text-secondary)]">
              Authorization State
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--text-primary)]">
              {device.status === "connected" ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" />
                  Authorized
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4 text-[var(--status-warning)]" />
                  {device.status}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Capability Matrix */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="text-[14px] font-semibold text-[var(--text-primary)]">
          Capability Detection
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3">
          {capabilities?.audioForwardingSupported ? (
            <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" />
          ) : (
            <VolumeX className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
          )}
          <div>
            <div className="text-[13px] font-medium text-[var(--text-primary)]">
              Phone Audio Forwarding:{" "}
              {capabilities?.audioForwardingSupported ? "Supported (Android 11+)" : "Gated / Unavailable"}
            </div>
            <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
              {capabilities?.audioSupportReason ||
                "Audio forwarding depends on Android 11+ (API 30+) and scrcpy 2.0+. Microphone and phone playback are handled separately."}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
          <div className="text-[12px] text-[var(--text-secondary)]">
            Android apps using <code className="font-mono">FLAG_SECURE</code> (banking, password managers, DRM video) block screen capture by OS design and will render blank.
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            disabled={device.status !== "connected"}
            onClick={() => {
              void startMirroring();
              setScreen("mirroring");
            }}
            className="flex h-9 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-[13px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            <MonitorSmartphone className="h-4 w-4" />
            Start Mirroring & Open Workspace
          </button>
        </div>
      </div>
    </div>
  );
}
