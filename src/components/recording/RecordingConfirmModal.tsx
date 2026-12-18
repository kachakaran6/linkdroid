import { AlertCircle, CircleDot, X } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";

export function RecordingConfirmModal() {
  const open = useAppStore((s) => s.recordingConfirmOpen);
  const close = useAppStore((s) => s.closeRecordingConfirm);
  const confirm = useAppStore((s) => s.confirmStartRecording);
  const captureDirectory = useAppStore((s) => s.preferences.captureDirectory);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rec-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-elevated)]">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--status-danger)]/15 text-[var(--status-danger)]">
              <CircleDot className="h-5 w-5" />
            </div>
            <div>
              <h2 id="rec-confirm-title" className="text-[15px] font-semibold text-[var(--text-primary)]">
                Start Local Screen Recording?
              </h2>
              <p className="text-[12px] text-[var(--text-secondary)]">
                Explicit consent & visible indicator required
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Cancel recording"
            className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-app)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-[13px] text-[var(--text-secondary)]">
          <p>
            LinkDroid will record your mirrored Android screen to a local file in:
          </p>
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 font-mono text-[12px] text-[var(--text-primary)]">
            {captureDirectory}
          </div>
          <div className="flex items-start gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] p-2.5 text-[12px]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]" />
            <span>
              No audio or screen frames are uploaded. Apps protected by Android{" "}
              <code className="font-mono">FLAG_SECURE</code> (banking, DRM) will appear blank.
            </span>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={close}
            className="h-8 rounded-md border border-[var(--border-subtle)] px-3 text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void confirm()}
            className="h-8 rounded-md bg-[var(--status-danger)] px-3.5 text-[13px] font-medium text-white hover:opacity-90"
          >
            Start Recording
          </button>
        </div>
      </div>
    </div>
  );
}
