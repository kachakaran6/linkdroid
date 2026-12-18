import { useEffect, useState } from "react";
import { AlertTriangle, CircleDot, Square, X } from "lucide-react";
import { formatDuration } from "@/lib/utils";
import { useAppStore } from "@/stores/useAppStore";

export function StatusBanner() {
  const lastError = useAppStore((s) => s.lastError);
  const clearError = useAppStore((s) => s.clearError);
  const isRecording = useAppStore((s) => s.isRecording);
  const recordingStartedAt = useAppStore((s) => s.recordingStartedAt);
  const stopRecording = useAppStore((s) => s.stopRecording);

  const [elapsedSecs, setElapsedSecs] = useState(0);

  useEffect(() => {
    if (!isRecording || !recordingStartedAt) {
      setElapsedSecs(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSecs(Math.floor((Date.now() - recordingStartedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording, recordingStartedAt]);

  if (!lastError && !isRecording) return null;

  return (
    <div className="space-y-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-2.5">
      {isRecording && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between rounded-md border border-[var(--status-danger)] bg-[var(--status-danger)]/10 px-3 py-2 text-[13px]"
        >
          <div className="flex items-center gap-2 font-medium text-[var(--status-danger)]">
            <CircleDot className="h-4 w-4 animate-pulse" />
            <span>Recording active (local only)</span>
            <span className="tabular-nums font-semibold">{formatDuration(elapsedSecs)}</span>
          </div>
          <button
            type="button"
            onClick={() => void stopRecording()}
            className="flex h-7 items-center gap-1.5 rounded bg-[var(--status-danger)] px-2.5 text-[12px] font-medium text-white hover:opacity-90"
          >
            <Square className="h-3 w-3 fill-current" />
            Stop Recording
          </button>
        </div>
      )}

      {lastError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-md border border-[var(--status-warning)] bg-[var(--status-warning)]/10 px-3 py-2 text-[13px]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]" />
            <div>
              <div className="font-medium text-[var(--text-primary)]">
                {lastError.message}{" "}
                <span className="ml-1 rounded bg-[var(--bg-app)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  {lastError.code}
                </span>
              </div>
              {lastError.details && (
                <div className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                  {lastError.details}
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={clearError}
            aria-label="Dismiss error"
            title="Dismiss"
            className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-app)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
