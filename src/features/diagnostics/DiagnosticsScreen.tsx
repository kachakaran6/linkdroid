import { useEffect } from "react";
import { Activity, CheckCircle2, Copy, RefreshCw, XCircle } from "lucide-react";
import { formatTimestamp } from "@/lib/utils";
import { useAppStore } from "@/stores/useAppStore";

export function DiagnosticsScreen() {
  const diagnostics = useAppStore((s) => s.diagnostics);
  const runDiagnostics = useAppStore((s) => s.runDiagnostics);

  useEffect(() => {
    void runDiagnostics();
  }, [runDiagnostics]);

  const copyReport = async () => {
    if (!diagnostics) return;
    await navigator.clipboard.writeText(JSON.stringify(diagnostics, null, 2)).catch(() => {});
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[var(--text-primary)]">Diagnostics</h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Verify ADB, scrcpy, USB device states, and local capture permissions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!diagnostics}
            onClick={() => void copyReport()}
            className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Report
          </button>
          <button
            type="button"
            onClick={() => void runDiagnostics()}
            className="flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-3.5 text-[12.5px] font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Run Checks
          </button>
        </div>
      </div>

      {!diagnostics ? (
        <div className="flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-12 text-[13px] text-[var(--text-secondary)]">
          <Activity className="mr-2 h-4 w-4" />
          Running native diagnostics...
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="text-[12px] text-[var(--text-secondary)]">Environment</div>
              <div className="mt-1 font-mono text-[13px] text-[var(--text-primary)]">
                {diagnostics.osInfo}
              </div>
              <div className="mt-1 text-[11.5px] text-[var(--text-secondary)]">
                Checked: {formatTimestamp(diagnostics.timestamp)}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="text-[12px] text-[var(--text-secondary)]">Capture Storage</div>
              <div className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-primary)]">
                {diagnostics.captureDirectoryWritable ? (
                  <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" />
                ) : (
                  <XCircle className="h-4 w-4 text-[var(--status-danger)]" />
                )}
                {diagnostics.captureDirectoryWritable ? "Writable" : "Not Writable"}
              </div>
              <div className="mt-1 truncate font-mono text-[11px] text-[var(--text-secondary)]">
                {diagnostics.captureDirectory}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
            <div className="text-[13px] font-semibold text-[var(--text-primary)]">
              Device Summary
            </div>
            <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
              <div className="rounded-lg bg-[var(--bg-app)] p-2.5">
                <div className="text-[18px] font-semibold text-[var(--status-success)]">
                  {diagnostics.connectedDeviceCount}
                </div>
                <div className="text-[11.5px] text-[var(--text-secondary)]">Connected</div>
              </div>
              <div className="rounded-lg bg-[var(--bg-app)] p-2.5">
                <div className="text-[18px] font-semibold text-[var(--status-warning)]">
                  {diagnostics.unauthorizedDeviceCount}
                </div>
                <div className="text-[11.5px] text-[var(--text-secondary)]">Unauthorized</div>
              </div>
              <div className="rounded-lg bg-[var(--bg-app)] p-2.5">
                <div className="text-[18px] font-semibold text-[var(--status-danger)]">
                  {diagnostics.offlineDeviceCount}
                </div>
                <div className="text-[11.5px] text-[var(--text-secondary)]">Offline</div>
              </div>
            </div>
          </div>

          {diagnostics.notes.length > 0 && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-1.5">
              <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                Diagnostic Notes
              </div>
              <ul className="list-disc space-y-1 pl-5 text-[12.5px] text-[var(--text-secondary)]">
                {diagnostics.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
