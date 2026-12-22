import { CircleDot, X } from "lucide-react";
import { COPY } from "@/copy";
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--ld-bg)_55%,transparent)] p-4 backdrop-blur-sm"
    >
      <div className="ld-glass ld-glass-strong w-full max-w-md rounded-[var(--ld-r-sheet)] p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--ld-danger)_14%,transparent)] text-[var(--ld-danger)]">
              <CircleDot className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="rec-confirm-title"
                className="text-[16px] font-semibold text-[var(--ld-text)]"
              >
                {COPY["rec.confirm.title"]}
              </h2>
              <p className="mt-0.5 text-[13px] font-normal text-[var(--ld-text-muted)]">
                {COPY["rec.confirm.body"]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Cancel recording"
            className="rounded-lg p-1.5 text-[var(--ld-text-muted)] transition-transform duration-[var(--ld-dur-press)] ease-[var(--ld-ease)] hover:text-[var(--ld-text)] active:scale-[.98]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-[var(--ld-r-button)] border border-[var(--ld-glass-edge)] bg-[var(--ld-surface)]/60 px-3 py-2 text-[12px] font-normal text-[var(--ld-text-muted)]">
          {captureDirectory}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={close}
            className="h-9 rounded-[var(--ld-r-button)] border border-[var(--ld-glass-stroke)] bg-[var(--ld-glass-fill)] px-3.5 text-[13px] font-medium text-[var(--ld-text)] transition-transform duration-[var(--ld-dur-press)] ease-[var(--ld-ease)] hover:border-[var(--ld-border)] active:scale-[.98]"
          >
            {COPY["rec.confirm.cancel"]}
          </button>
          <button
            type="button"
            onClick={() => void confirm()}
            className="h-9 rounded-[var(--ld-r-button)] bg-[var(--ld-danger)] px-4 text-[13px] font-semibold text-[var(--ld-on-accent)] transition-transform duration-[var(--ld-dur-press)] ease-[var(--ld-ease)] hover:opacity-90 active:scale-[.98]"
          >
            {COPY["rec.confirm.btn"]}
          </button>
        </div>
      </div>
    </div>
  );
}
