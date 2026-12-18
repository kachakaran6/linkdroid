import { FolderOpen, RotateCcw } from "lucide-react";
import { nativeApi } from "@/services/native-api";
import { useAppStore } from "@/stores/useAppStore";
import type { ThemeMode } from "@/types/linkdroid";

export function SettingsScreen() {
  const preferences = useAppStore((s) => s.preferences);
  const savePreferences = useAppStore((s) => s.savePreferences);
  const resetPreferences = useAppStore((s) => s.resetPreferences);

  const updateStream = (patch: Partial<typeof preferences.defaultStreamConfig>) => {
    void savePreferences({
      ...preferences,
      defaultStreamConfig: { ...preferences.defaultStreamConfig, ...patch },
    });
  };

  const handleBrowseFolder = async () => {
    const dir = await nativeApi.pickDirectory();
    if (dir) {
      await savePreferences({ ...preferences, captureDirectory: dir });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[18px] font-semibold text-[var(--text-primary)]">Settings</h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Preferences are stored locally on your Windows PC.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void resetPreferences()}
          className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </button>
      </div>

      {/* Appearance */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="text-[14px] font-semibold text-[var(--text-primary)]">Appearance</div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[13px] font-medium text-[var(--text-primary)]">Theme</div>
            <div className="text-[12px] text-[var(--text-secondary)]">
              Match Windows system appearance or choose Light / Dark
            </div>
          </div>
          <select
            value={preferences.theme}
            onChange={(e) =>
              void savePreferences({ ...preferences, theme: e.target.value as ThemeMode })
            }
            aria-label="Theme selection"
            className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 text-[12.5px] text-[var(--text-primary)]"
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </div>

      {/* Stream Defaults */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="text-[14px] font-semibold text-[var(--text-primary)]">
          Mirroring Quality Defaults
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1">
            <span className="text-[12px] font-medium text-[var(--text-secondary)]">
              Max Resolution
            </span>
            <select
              value={preferences.defaultStreamConfig.maxSize}
              onChange={(e) => updateStream({ maxSize: Number(e.target.value) })}
              className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 text-[12.5px] text-[var(--text-primary)] tabular-nums"
            >
              <option value={1024}>1024 px</option>
              <option value={1280}>1280 px</option>
              <option value={1920}>1920 px (1080p)</option>
              <option value={2560}>2560 px</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-[12px] font-medium text-[var(--text-secondary)]">Max FPS</span>
            <select
              value={preferences.defaultStreamConfig.maxFps}
              onChange={(e) => updateStream({ maxFps: Number(e.target.value) })}
              className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 text-[12.5px] text-[var(--text-primary)] tabular-nums"
            >
              <option value={30}>30 FPS</option>
              <option value={60}>60 FPS</option>
              <option value={90}>90 FPS</option>
              <option value={120}>120 FPS</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-[12px] font-medium text-[var(--text-secondary)]">
              Video Bitrate
            </span>
            <select
              value={preferences.defaultStreamConfig.videoBitrateMbps}
              onChange={(e) => updateStream({ videoBitrateMbps: Number(e.target.value) })}
              className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 text-[12.5px] text-[var(--text-primary)] tabular-nums"
            >
              <option value={4}>4 Mbps</option>
              <option value={8}>8 Mbps</option>
              <option value={16}>16 Mbps</option>
              <option value={24}>24 Mbps</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-4 pt-1">
          <label className="flex items-center gap-2 text-[12.5px] text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={preferences.defaultStreamConfig.stayAwake}
              onChange={(e) => updateStream({ stayAwake: e.target.checked })}
            />
            Keep phone awake while plugged in
          </label>

          <label className="flex items-center gap-2 text-[12.5px] text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={preferences.defaultStreamConfig.showTouches}
              onChange={(e) => updateStream({ showTouches: e.target.checked })}
            />
            Show Android touch points
          </label>

          <label className="flex items-center gap-2 text-[12.5px] text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={preferences.startInMeetingMode}
              onChange={(e) =>
                void savePreferences({ ...preferences, startInMeetingMode: e.target.checked })
              }
            />
            Launch directly into Meeting Mode
          </label>
        </div>
      </div>

      {/* Capture Folder */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="text-[14px] font-semibold text-[var(--text-primary)]">
          Local Capture Directory
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={preferences.captureDirectory}
            aria-label="Capture directory path"
            className="h-8 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 font-mono text-[12px] text-[var(--text-primary)]"
          />
          <button
            type="button"
            onClick={() => void handleBrowseFolder()}
            className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Choose Folder
          </button>
        </div>
      </div>
    </div>
  );
}
