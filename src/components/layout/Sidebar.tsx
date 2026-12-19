import {
  FolderKanban,
  Home,
  Monitor,
  MonitorSmartphone,
  Moon,
  Radio,
  Settings,
  Sun,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/useAppStore";
import type { AppScreen, ThemeMode } from "@/types/linkdroid";

interface NavItem {
  id: AppScreen;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  matches: AppScreen[];
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    icon: Home,
    matches: ["home", "welcome", "usb-setup", "devices", "connection"],
  },
  {
    id: "live",
    label: "Live",
    icon: Radio,
    matches: ["live", "mirroring", "meeting"],
  },
  {
    id: "library",
    label: "Library",
    icon: FolderKanban,
    matches: ["library", "screenshots", "recordings"],
  },
];

const SETTINGS_SCREENS: AppScreen[] = [
  "settings",
  "shortcuts",
  "diagnostics",
  "about",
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
  const isSettingsActive = SETTINGS_SCREENS.includes(screen);

  const cycleTheme = () => {
    const order: ThemeMode[] = ["system", "light", "dark"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    void setTheme(next);
  };

  return (
    <aside className="ld-glass flex h-full w-60 shrink-0 flex-col rounded-none border-y-0 border-l-0 border-r border-[var(--ld-glass-edge)]">
      {/* Brand Header */}
      <div className="flex items-center gap-2.5 border-b border-[var(--ld-glass-edge)] px-4 py-3.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--ld-accent)] text-[var(--ld-on-accent)]">
          <MonitorSmartphone className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[14px] font-semibold tracking-tight text-[var(--ld-text)]">
            LinkDroid
          </div>
          <div className="truncate text-[11px] font-normal text-[var(--ld-text-muted)]">
            Your Android. Your Desktop.
          </div>
        </div>
      </div>

      {/* Active Device Pill */}
      <div className="border-b border-[var(--ld-glass-edge)] px-3 py-2.5">
        <button
          type="button"
          onClick={() => setScreen("home")}
          className="flex w-full items-center justify-between rounded-lg border border-[var(--ld-glass-edge)] bg-[var(--ld-surface)]/55 px-2.5 py-2 text-left transition-colors hover:border-[var(--ld-accent)]/50"
          title="Go to Home"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-block h-2 w-2 shrink-0 rounded-full",
                  session?.status === "active"
                    ? "bg-[var(--ld-success)]"
                    : selectedDevice?.status === "connected"
                      ? "bg-[var(--ld-accent)]"
                      : selectedDevice?.status === "unauthorized"
                        ? "bg-[var(--ld-warning)]"
                        : "bg-[var(--ld-text-muted)]"
                )}
              />
              <span className="truncate text-[12px] font-semibold text-[var(--ld-text)]">
                {selectedDevice?.model || "No phone"}
              </span>
            </div>
            <div className="mt-0.5 pl-3.5 text-[11px] font-normal text-[var(--ld-text-muted)]">
              {session?.status === "active"
                ? "Live"
                : selectedDevice
                  ? selectedDevice.status === "connected"
                    ? "Ready"
                    : selectedDevice.status === "unauthorized"
                      ? "Waiting for Allow"
                      : "Disconnected"
                  : "Waiting for cable"}
            </div>
          </div>
        </button>
      </div>

      {/* Primary Navigation: Home, Live, Library */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-2.5 py-3">
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.matches.includes(screen);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] transition-colors",
                  active
                    ? "bg-[color-mix(in_srgb,var(--ld-accent)_14%,transparent)] font-semibold text-[var(--ld-accent)]"
                    : "font-normal text-[var(--ld-text-muted)] hover:bg-[color-mix(in_srgb,var(--ld-text)_5%,transparent)] hover:text-[var(--ld-text)]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Footer: Settings gear, version, theme switcher */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--ld-glass-edge)] px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setScreen("settings")}
            aria-label="Settings"
            title="Settings"
            aria-current={isSettingsActive ? "page" : undefined}
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
              isSettingsActive
                ? "bg-[color-mix(in_srgb,var(--ld-accent)_14%,transparent)] text-[var(--ld-accent)]"
                : "text-[var(--ld-text-muted)] hover:bg-[color-mix(in_srgb,var(--ld-text)_6%,transparent)] hover:text-[var(--ld-text)]"
            )}
          >
            <Settings className="h-4 w-4" />
          </button>
          <span className="shrink-0 whitespace-nowrap tabular-nums text-[11px] font-normal text-[var(--ld-text-muted)]">
            v0.1.0-alpha.1
          </span>
        </div>

        <button
          type="button"
          onClick={cycleTheme}
          aria-label={`Theme: ${theme}. Click to switch`}
          title={`Theme: ${theme}`}
          className="flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--ld-glass-edge)] bg-[var(--ld-surface)]/45 px-2 text-[11px] font-medium text-[var(--ld-text-muted)] transition-colors hover:border-[var(--ld-border)] hover:text-[var(--ld-text)]"
        >
          {theme === "light" ? (
            <Sun className="h-3.5 w-3.5 shrink-0" />
          ) : theme === "dark" ? (
            <Moon className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Monitor className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="capitalize">{theme}</span>
        </button>
      </div>
    </aside>
  );
}
