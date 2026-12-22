import { useEffect, useState } from "react";
import { AlertTriangle, CircleDot, Square, X } from "lucide-react";
import { formatDuration } from "@/lib/utils";
import { isTauriRuntime } from "@/services/native-api";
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

  const isPreviewMode = !isTauriRuntime();
  const isPreviewError = lastError?.code === "UNSUPPORTED_FEATURE" && isPreviewMode;
  const visibleError = isPreviewError ? null : lastError;
  const showPreviewNote = import.meta.env.DEV && isPreviewMode;

  if (!visibleError && !isRecording && !showPreviewNote) return null;

  return (
    <div className="space-y-2 border-b border-[var(--ld-glass-edge)] bg-[var(--ld-surface)]/45 px-6 py-2">
      {showPreviewNote && (
        <div
          role="note"
          className="flex items-center justify-between text-[12px] font-normal text-[var(--ld-text-muted)]"
        >
          <span>Browser preview mode — native desktop actions are disabled.</span>
        </div>
      )}

      {isRecording && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between rounded-xl bg-[color-mix(in_srgb,var(--ld-danger)_14%,transparent)] px-3 py-2 text-[13px]"
        >
          <div className="flex items-center gap-2 font-medium text-[var(--ld-danger)]">
            <CircleDot className="h-4 w-4 animate-pulse" />
            <span>Recording active (local only)</span>
            <span className="tabular-nums font-semibold">{formatDuration(elapsedSecs)}</span>
          </div>
          <button
            type="button"
            onClick={() => void stopRecording()}
            className="flex h-7 items-center gap-1.5 rounded-lg bg-[var(--ld-danger)] px-2.5 text-[12px] font-medium text-[var(--ld-on-accent)] hover:opacity-90"
          >
            <Square className="h-3 w-3 fill-current" />
            Stop Recording
          </button>
        </div>
      )}

      {visibleError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl bg-[color-mix(in_srgb,var(--ld-warning)_14%,transparent)] px-3 py-2 text-[13px]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ld-warning)]" />
            <div>
              <div className="font-semibold text-[var(--ld-text)]">
                {visibleError.message}
              </div>
              {visibleError.details && (
                <div className="mt-0.5 text-[12px] font-normal text-[var(--ld-text-muted)]">
                  {visibleError.details}
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={clearError}
            aria-label="Dismiss error"
            title="Dismiss"
            className="rounded-lg p-1 text-[var(--ld-text-muted)] hover:text-[var(--ld-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
