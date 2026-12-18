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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[var(--text-primary)]">
            Device Dashboard
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Connect an Android phone over USB to inspect status and launch mirroring.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void restartAdbServer()}
            className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
            title="Restart the local ADB daemon"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart ADB
          </button>
          <button
            type="button"
            onClick={() => void refreshAdbAndDevices()}
            disabled={devicesLoading}
            className="flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-3.5 text-[12.5px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", devicesLoading && "animate-spin")} />
            Scan USB Devices
          </button>
        </div>
      </div>

      {/* Toolchain Status Row */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[var(--text-secondary)]">
              Android Debug Bridge (ADB)
            </span>
            <span
              className={cn(
                "rounded px-2 py-0.5 text-[11px] font-medium",
                adbStatus?.available
                  ? "bg-[var(--status-success)]/15 text-[var(--status-success)]"
                  : "bg-[var(--status-danger)]/15 text-[var(--status-danger)]"
              )}
            >
              {adbStatus?.available ? "Available" : "Missing"}
            </span>
          </div>
          <div className="mt-1.5 truncate font-mono text-[12px] text-[var(--text-primary)]">
            {adbStatus?.version || "Not detected"}
          </div>
          {adbStatus?.path && (
            <div className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
              {adbStatus.path}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[var(--text-secondary)]">
              Mirroring Engine (scrcpy)
            </span>
            <span
              className={cn(
                "rounded px-2 py-0.5 text-[11px] font-medium",
                adbStatus?.scrcpyAvailable
                  ? "bg-[var(--status-success)]/15 text-[var(--status-success)]"
                  : "bg-[var(--status-warning)]/15 text-[var(--status-warning)]"
              )}
            >
              {adbStatus?.scrcpyAvailable ? "Ready" : "Not Installed"}
            </span>
          </div>
          <div className="mt-1.5 truncate font-mono text-[12px] text-[var(--text-primary)]">
            {adbStatus?.scrcpyVersion || "Install scrcpy for 60 FPS live mirroring"}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
            {adbStatus?.scrcpyPath || "ADB snapshot preview & remote control remain available"}
          </div>
        </div>
      </div>

      {/* Missing ADB State */}
      {adbStatus && !adbStatus.available && (
        <div className="rounded-lg border border-[var(--status-danger)]/40 bg-[var(--status-danger)]/10 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-danger)]" />
            <div>
              <div className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                ADB Not Found on Windows
              </div>
              <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">
                LinkDroid requires Android Platform-Tools (<code className="font-mono">adb.exe</code>).
                Install Android Studio Platform-Tools or run{" "}
                <code className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11.5px]">
                  winget install Google.PlatformTools
                </code>{" "}
                and click Scan USB Devices.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Device List */}
      {devicesLoading ? (
        <div className="flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-12 text-[13px] text-[var(--text-secondary)]">
          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          Scanning USB buses for Android devices...
        </div>
      ) : devices.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <Usb className="mb-3 h-9 w-9 text-[var(--text-secondary)]" />
          <div className="text-[14px] font-semibold text-[var(--text-primary)]">
            No Android Devices Connected
          </div>
          <p className="mt-1 max-w-md text-[12.5px] text-[var(--text-secondary)]">
            Plug your Android phone into your Windows PC with a USB data cable and ensure USB debugging is enabled.
          </p>
          <button
            type="button"
            onClick={() => setScreen("usb-setup")}
            className="mt-4 h-8 rounded-md border border-[var(--border-subtle)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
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
                  "flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-[var(--bg-surface)] p-4 transition-colors",
                  isSelected
                    ? "border-[var(--accent-primary)]"
                    : "border-[var(--border-subtle)] hover:border-[var(--text-secondary)]/40"
                )}
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-app)] text-[var(--text-primary)]">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                        {device.manufacturer ? `${device.manufacturer} ` : ""}
                        {device.model || "Android Device"}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium",
                          device.status === "connected"
                            ? "bg-[var(--status-success)]/15 text-[var(--status-success)]"
                            : device.status === "unauthorized"
                              ? "bg-[var(--status-warning)]/15 text-[var(--status-warning)]"
                              : "bg-[var(--status-danger)]/15 text-[var(--status-danger)]"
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
                    <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[12px] text-[var(--text-secondary)] tabular-nums">
                      <span className="font-mono">{device.id}</span>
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
                    className="h-8 rounded-md border border-[var(--border-subtle)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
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
                    className="flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-3.5 text-[12.5px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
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
