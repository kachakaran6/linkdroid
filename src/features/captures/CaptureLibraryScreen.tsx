import { useEffect } from "react";
import { Camera, Film, FolderOpen, RefreshCw, Trash2 } from "lucide-react";
import { formatBytes, formatDuration, formatTimestamp } from "@/lib/utils";
import { nativeApi } from "@/services/native-api";
import { useAppStore } from "@/stores/useAppStore";

interface CaptureLibraryScreenProps {
  kind: "screenshot" | "recording";
}

export function CaptureLibraryScreen({ kind }: CaptureLibraryScreenProps) {
  const captures = useAppStore((s) => s.captures);
  const refreshCaptures = useAppStore((s) => s.refreshCaptures);
  const deleteCapture = useAppStore((s) => s.deleteCapture);
  const captureDirectory = useAppStore((s) => s.preferences.captureDirectory);

  useEffect(() => {
    void refreshCaptures();
  }, [refreshCaptures]);

  const filtered = captures.filter((c) => c.kind === kind);
  const title = kind === "screenshot" ? "Screenshot Library" : "Recording Library";

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[var(--text-primary)]">{title}</h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Saved locally in <code className="font-mono text-[12px]">{captureDirectory}</code>
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshCaptures()}
          className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14 text-center">
          {kind === "screenshot" ? (
            <Camera className="mb-3 h-9 w-9 text-[var(--text-secondary)]" />
          ) : (
            <Film className="mb-3 h-9 w-9 text-[var(--text-secondary)]" />
          )}
          <div className="text-[14px] font-semibold text-[var(--text-primary)]">
            No {kind === "screenshot" ? "Screenshots" : "Recordings"} Yet
          </div>
          <p className="mt-1 max-w-md text-[12.5px] text-[var(--text-secondary)]">
            Captures are only created when you explicitly trigger them from Live Mirroring or Meeting Mode.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3"
            >
              <div className="min-w-0">
                <div className="truncate text-[13.5px] font-medium text-[var(--text-primary)]">
                  {item.fileName}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[12px] text-[var(--text-secondary)] tabular-nums">
                  <span>{formatBytes(item.sizeBytes)}</span>
                  {item.durationSecs != null && <span>{formatDuration(item.durationSecs)}</span>}
                  <span>{formatTimestamp(item.createdAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void nativeApi.revealFileInExplorer(item.filePath)}
                  title="Open file location"
                  aria-label={`Open folder for ${item.fileName}`}
                  className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] px-2.5 text-[12px] text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Show in Folder
                </button>
                <button
                  type="button"
                  onClick={() => void deleteCapture(item.filePath)}
                  title="Delete capture"
                  aria-label={`Delete ${item.fileName}`}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--status-danger)] hover:bg-[var(--status-danger)]/10"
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
