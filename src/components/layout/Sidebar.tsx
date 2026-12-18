import {
  Activity,
  Camera,
  Film,
  HelpCircle,
  Info,
  Keyboard,
  MonitorSmartphone,
  Presentation,
  Settings,
  Smartphone,
  Sparkles,
  Sun,
  Moon,
  Monitor,
  Usb,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/useAppStore";
import type { AppScreen, ThemeMode } from "@/types/linkdroid";

interface NavItem {
  id: AppScreen;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "start" | "workspace" | "library" | "system";
}

const NAV_ITEMS: NavItem[] = [
  { id: "welcome", label: "Welcome", icon: Sparkles, group: "start" },
  { id: "usb-setup", label: "USB Setup Guide", icon: Usb, group: "start" },
  { id: "devices", label: "Devices", icon: Smartphone, group: "workspace" },
  { id: "connection", label: "Connection", icon: MonitorSmartphone, group: "workspace" },
  { id: "mirroring", label: "Live Mirroring", icon: Smartphone, group: "workspace" },
  { id: "meeting", label: "Meeting Mode", icon: Presentation, group: "workspace" },
  { id: "screenshots", label: "Screenshots", icon: Camera, group: "library" },
  { id: "recordings", label: "Recordings", icon: Film, group: "library" },
  { id: "settings", label: "Settings", icon: Settings, group: "system" },
  { id: "shortcuts", label: "Shortcuts", icon: Keyboard, group: "system" },
  { id: "diagnostics", label: "Diagnostics", icon: Activity, group: "system" },
  { id: "about", label: "About", icon: Info, group: "system" },
];

const GROUPS: Array<{ key: NavItem["group"]; label: string }> = [
  { key: "start", label: "Getting Started" },
  { key: "workspace", label: "Workspace" },
  { key: "library", label: "Captures" },
  { key: "system", label: "System" },
];

export function Sidebar() {
  const screen = useAppStore((s) => s.screen);
  const setScreen = useAppStore((s) => s.setScreen);
  const devices = useAppStore((s) => s.devices);
  const selectedDeviceId = useAppStore((s) => s.selectedDeviceId);
  const session = useAppStore((s) => s.session);
  const theme = useAppStore((s) => s.preferences.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  const cycleTheme = () => {
    const order: ThemeMode[] = ["system", "light", "dark"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    void setTheme(next);
  };

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      {/* Brand Header */}
      <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 py-3.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white">
          <MonitorSmartphone className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[14px] font-semibold tracking-tight text-[var(--text-primary)]">
            LinkDroid
          </div>
          <div className="truncate text-[11px] text-[var(--text-secondary)]">
            Your Android. Your Desktop.
          </div>
        </div>
      </div>

      {/* Active Device Pill */}
      <div className="border-b border-[var(--border-subtle)] px-3 py-2.5">
        <button
          type="button"
          onClick={() => setScreen("devices")}
          className="flex w-full items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 py-2 text-left transition-colors hover:border-[var(--accent-primary)]"
          title="View connected Android devices"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-block h-2 w-2 rounded-full",
                  session?.status === "active"
                    ? "bg-[var(--accent-primary)]"
                    : selectedDevice?.status === "connected"
                      ? "bg-[var(--status-success)]"
                      : selectedDevice?.status === "unauthorized"
                        ? "bg-[var(--status-warning)]"
                        : "bg-[var(--text-secondary)]"
                )}
              />
              <span className="truncate text-[12px] font-medium text-[var(--text-primary)]">
                {selectedDevice?.model || selectedDevice?.id || "No device selected"}
              </span>
            </div>
            <div className="mt-0.5 pl-3.5 text-[11px] text-[var(--text-secondary)]">
              {session?.status === "active"
                ? "Mirroring"
                : selectedDevice
                  ? selectedDevice.status === "connected"
                    ? "Connected"
                    : selectedDevice.status === "unauthorized"
                      ? "Waiting for authorization"
                      : selectedDevice.status
                  : "Disconnected"}
            </div>
          </div>
          <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-2.5 py-3">
        {GROUPS.map((group) => (
          <div key={group.key} className="mb-4 last:mb-0">
            <div className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((item) => item.group === group.key).map((item) => {
                const Icon = item.icon;
                const active = screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScreen(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors",
                      active
                        ? "bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-app)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Theme Switcher */}
      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-3 py-2.5">
        <span className="text-[11px] text-[var(--text-secondary)]">v0.1.0-alpha.1</span>
        <button
          type="button"
          onClick={cycleTheme}
          aria-label={`Theme: ${theme}. Click to switch`}
          title={`Theme: ${theme}`}
          className="flex h-7 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] px-2 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          {theme === "light" ? (
            <Sun className="h-3.5 w-3.5" />
          ) : theme === "dark" ? (
            <Moon className="h-3.5 w-3.5" />
          ) : (
            <Monitor className="h-3.5 w-3.5" />
          )}
          <span className="capitalize">{theme}</span>
        </button>
      </div>
    </aside>
  );
}
