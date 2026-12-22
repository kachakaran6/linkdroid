import {
  AlertTriangle,
  CheckCircle2,
  MonitorSmartphone,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Usb,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/useAppStore";

export function DeviceDashboardScreen() {
  const adbStatus = useAppStore((s) => s.adbStatus);
  const devices = useAppStore((s) => s.devices);
  const selectedDeviceId = useAppStore((s) => s.selectedDeviceId);
  const devicesLoading = useAppStore((s) => s.devicesLoading);
  const refreshAdbAndDevices = useAppStore((s) => s.refreshAdbAndDevices);
  const restartAdbServer = useAppStore((s) => s.restartAdbServer);
  const selectDevice = useAppStore((s) => s.selectDevice);
  const setScreen = useAppStore((s) => s.setScreen);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[20px] font-semibold tracking-tight text-[var(--ld-text)]">
            Device Dashboard
          </h1>
          <p className="mt-0.5 text-[13.5px] font-normal text-[var(--ld-text-muted)]">
            Connect an Android phone over USB to inspect status and launch mirroring.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => void restartAdbServer()}
            className="flex h-9 items-center gap-1.5 rounded-[var(--ld-r-button)] border border-[var(--ld-glass-stroke)] bg-[var(--ld-glass-fill)] px-3.5 text-[13px] font-medium text-[var(--ld-text)] transition-transform hover:border-[var(--ld-border)] active:scale-[.98]"
            title="Restart the local ADB daemon"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart ADB
          </button>
          <button
            type="button"
            onClick={() => void refreshAdbAndDevices()}
            disabled={devicesLoading}
            className="flex h-9 items-center gap-1.5 rounded-[var(--ld-r-button)] bg-[var(--ld-accent)] px-4 text-[13px] font-semibold text-[var(--ld-on-accent)] shadow-[var(--ld-shadow-sm)] transition-transform hover:opacity-95 active:scale-[.98] disabled:opacity-60"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", devicesLoading && "animate-spin")} />
            Scan USB Devices
          </button>
        </div>
      </div>

      {/* Toolchain Status Row */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="ld-glass p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[var(--ld-text)]">
              Android Debug Bridge (ADB)
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11.5px] font-medium",
                adbStatus?.available
                  ? "bg-[color-mix(in_srgb,var(--ld-success)_14%,transparent)] text-[var(--ld-success)]"
                  : "bg-[color-mix(in_srgb,var(--ld-danger)_14%,transparent)] text-[var(--ld-danger)]"
              )}
            >
              {adbStatus?.available ? "Available" : "Missing"}
            </span>
          </div>
          <div className="mt-1.5 truncate text-[13px] font-normal text-[var(--ld-text-muted)]">
            {adbStatus?.version || "Not detected"}
          </div>
          {adbStatus?.path && (
            <div className="mt-0.5 truncate text-[12px] font-normal text-[var(--ld-text-muted)]">
              {adbStatus.path}
            </div>
          )}
        </div>

        <div className="ld-glass p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[var(--ld-text)]">
              Mirroring Engine
            </span>
            <span className="rounded-full bg-[color-mix(in_srgb,var(--ld-success)_14%,transparent)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--ld-success)]">
              First-Party
            </span>
          </div>
          <div className="mt-1.5 truncate text-[13px] font-semibold text-[var(--ld-text)]">
            LinkDroid USB Stream
          </div>
          <div className="mt-0.5 text-[12px] font-normal text-[var(--ld-text-muted)]">
            Built-in MediaProjection over USB — zero third-party mirroring apps
          </div>
        </div>
      </div>

      {/* Missing ADB State */}
      {adbStatus && !adbStatus.available && (
        <div className="rounded-2xl bg-[color-mix(in_srgb,var(--ld-danger)_14%,transparent)] p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ld-danger)]" />
            <div>
              <div className="text-[13.5px] font-semibold text-[var(--ld-text)]">
                ADB Not Found on Windows
              </div>
              <p className="mt-1 text-[12.5px] font-normal text-[var(--ld-text-muted)]">
                LinkDroid requires Android Platform-Tools (adb.exe).
                Install Android Studio Platform-Tools or run{" "}
                <span className="rounded bg-[var(--ld-surface)]/80 px-1.5 py-0.5 text-[12px] text-[var(--ld-text)]">
                  winget install Google.PlatformTools
                </span>{" "}
                and click Scan USB Devices.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Device List */}
      {devicesLoading ? (
        <div className="ld-glass flex items-center justify-center py-12 text-[13px] font-normal text-[var(--ld-text-muted)]">
          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          Scanning USB buses for Android devices...
        </div>
      ) : devices.length === 0 ? (
        <div className="ld-glass flex flex-col items-center justify-center px-6 py-12 text-center">
          <Usb className="mb-3 h-9 w-9 text-[var(--ld-text-muted)]" />
          <div className="text-[15px] font-semibold text-[var(--ld-text)]">
            No Android Devices Connected
          </div>
          <p className="mt-1 max-w-md text-[13px] font-normal text-[var(--ld-text-muted)]">
            Plug your Android phone into your Windows PC with a USB data cable and ensure USB debugging is enabled.
          </p>
          <button
            type="button"
            onClick={() => setScreen("usb-setup")}
            className="mt-4 h-9 rounded-[var(--ld-r-button)] border border-[var(--ld-glass-stroke)] bg-[var(--ld-glass-fill)] px-3.5 text-[12.5px] font-medium text-[var(--ld-text)] transition-transform hover:border-[var(--ld-border)] active:scale-[.98]"
          >
            Open First-Time USB Setup Guide
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {devices.map((device) => {
            const isSelected = device.id === selectedDeviceId;
            return (
              <div
                key={device.id}
                className={cn(
                  "ld-glass flex flex-wrap items-center justify-between gap-4 p-4 transition-colors",
                  isSelected && "ring-1 ring-[var(--ld-accent)]/60"
                )}
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--ld-accent)_12%,transparent)] text-[var(--ld-accent)]">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-semibold text-[var(--ld-text)]">
                        {device.manufacturer ? `${device.manufacturer} ` : ""}
                        {device.model || "Android Device"}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium",
                          device.status === "connected"
                            ? "bg-[color-mix(in_srgb,var(--ld-success)_14%,transparent)] text-[var(--ld-success)]"
                            : device.status === "unauthorized"
                              ? "bg-[color-mix(in_srgb,var(--ld-warning)_14%,transparent)] text-[var(--ld-warning)]"
                              : "bg-[color-mix(in_srgb,var(--ld-danger)_14%,transparent)] text-[var(--ld-danger)]"
                        )}
                      >
                        {device.status === "connected" && <CheckCircle2 className="h-3 w-3" />}
                        {device.status === "unauthorized" && <ShieldAlert className="h-3 w-3" />}
                        {device.status === "offline" && <WifiOff className="h-3 w-3" />}
                        {device.status === "connected"
                          ? "Connected"
                          : device.status === "unauthorized"
                            ? "Waiting for authorization"
                            : device.status}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[12px] font-normal text-[var(--ld-text-muted)] tabular-nums">
                      <span>{device.id}</span>
                      {device.androidVersion && <span>Android {device.androidVersion}</span>}
                      {device.sdkInt && <span>API {device.sdkInt}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void selectDevice(device.id);
                      setScreen("connection");
                    }}
                    className="h-8 rounded-[var(--ld-r-button)] border border-[var(--ld-glass-stroke)] bg-[var(--ld-glass-fill)] px-3 text-[12.5px] font-medium text-[var(--ld-text)] transition-transform hover:border-[var(--ld-border)] active:scale-[.98]"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    disabled={device.status !== "connected"}
                    onClick={() => {
                      void selectDevice(device.id);
                      setScreen("mirroring");
                    }}
                    className="flex h-8 items-center gap-1.5 rounded-[var(--ld-r-button)] bg-[var(--ld-accent)] px-3.5 text-[12.5px] font-semibold text-[var(--ld-on-accent)] shadow-[var(--ld-shadow-sm)] transition-transform hover:opacity-95 active:scale-[.98] disabled:opacity-50"
                  >
                    <MonitorSmartphone className="h-3.5 w-3.5" />
                    Open Workspace
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
