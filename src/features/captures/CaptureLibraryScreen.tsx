import { useEffect, useState } from "react";
import { Camera, Film, FolderOpen, RefreshCw, Trash2 } from "lucide-react";
import { cn, formatBytes, formatDuration, formatTimestamp } from "@/lib/utils";
import { nativeApi } from "@/services/native-api";
import { useAppStore } from "@/stores/useAppStore";

type LibraryFilter = "all" | "screenshot" | "recording";

interface CaptureLibraryScreenProps {
  kind?: "screenshot" | "recording";
}

const FILTERS: Array<{ id: LibraryFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "screenshot", label: "Screenshots" },
  { id: "recording", label: "Recordings" },
];

export function CaptureLibraryScreen({ kind }: CaptureLibraryScreenProps) {
  const captures = useAppStore((s) => s.captures);
  const refreshCaptures = useAppStore((s) => s.refreshCaptures);
  const deleteCapture = useAppStore((s) => s.deleteCapture);
  const captureDirectory = useAppStore((s) => s.preferences.captureDirectory);

  const [filter, setFilter] = useState<LibraryFilter>(kind ?? "all");

  useEffect(() => {
    if (kind) setFilter(kind);
  }, [kind]);

  useEffect(() => {
    void refreshCaptures();
  }, [refreshCaptures]);

  const filtered =
    filter === "all" ? captures : captures.filter((c) => c.kind === filter);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-[var(--ld-text)]">
            Library
          </h1>
          <p className="mt-0.5 text-[13px] font-normal text-[var(--ld-text-muted)]">
            Saved locally in {captureDirectory}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshCaptures()}
          className="flex h-8 items-center gap-1.5 rounded-[var(--ld-r-button)] border border-[var(--ld-glass-stroke)] bg-[var(--ld-glass-fill)] px-3 text-[12.5px] font-medium text-[var(--ld-text)] hover:border-[var(--ld-border)]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Filter Chips */}
      <div
        role="group"
        aria-label="Filter library"
        className="inline-flex rounded-[var(--ld-r-button)] bg-[color-mix(in_srgb,var(--ld-text)_6%,transparent)] p-1"
      >
        {FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={active}
              className={cn(
                "h-7 rounded-[var(--ld-r-control)] px-3 text-[12px] font-medium transition-colors",
                active
                  ? "bg-[var(--ld-surface)] text-[var(--ld-text)] shadow-[var(--ld-shadow-sm)]"
                  : "text-[var(--ld-text-muted)] hover:text-[var(--ld-text)]"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="ld-glass flex flex-col items-center justify-center py-14 text-center">
          {filter === "recording" ? (
            <Film className="mb-3 h-9 w-9 text-[var(--ld-text-muted)]" />
          ) : (
            <Camera className="mb-3 h-9 w-9 text-[var(--ld-text-muted)]" />
          )}
          <div className="text-[14px] font-semibold text-[var(--ld-text)]">
            {filter === "screenshot"
              ? "No screenshots yet"
              : filter === "recording"
                ? "No recordings yet"
                : "No captures yet"}
          </div>
          <p className="mt-1 max-w-md text-[12.5px] font-normal text-[var(--ld-text-muted)]">
            Screenshots and recordings are saved on this computer when you take them in Live.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="ld-glass flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="truncate text-[13.5px] font-semibold text-[var(--ld-text)]">
                  {item.fileName}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[12px] font-normal text-[var(--ld-text-muted)] tabular-nums">
                  <span>{item.kind === "screenshot" ? "Screenshot" : "Recording"}</span>
                  <span>{formatBytes(item.sizeBytes)}</span>
                  {item.durationSecs != null && (
                    <span>{formatDuration(item.durationSecs)}</span>
                  )}
                  <span>{formatTimestamp(item.createdAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void nativeApi.revealFileInExplorer(item.filePath)}
                  title="Open file location"
                  aria-label={`Open folder for ${item.fileName}`}
                  className="flex h-8 items-center gap-1.5 rounded-[var(--ld-r-button)] border border-[var(--ld-glass-stroke)] bg-[var(--ld-glass-fill)] px-2.5 text-[12px] text-[var(--ld-text)] hover:border-[var(--ld-border)]"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Show in Folder
                </button>
                <button
                  type="button"
                  onClick={() => void deleteCapture(item.filePath)}
                  title="Delete capture"
                  aria-label={`Delete ${item.fileName}`}
                  className="flex h-8 w-8 items-center justify-center rounded-[var(--ld-r-button)] bg-[color-mix(in_srgb,var(--ld-danger)_14%,transparent)] text-[var(--ld-danger)] hover:opacity-85"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
