import { MonitorSmartphone, ShieldCheck } from "lucide-react";

export function AboutScreen() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white">
            <MonitorSmartphone className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-[18px] font-semibold text-[var(--text-primary)]">LinkDroid</h1>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Your Android. Your Desktop. Connected.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 text-[13px]">
          <div className="rounded-lg bg-[var(--bg-app)] p-3">
            <div className="text-[11.5px] text-[var(--text-secondary)]">Version</div>
            <div className="font-mono font-medium text-[var(--text-primary)]">0.1.0-alpha.1</div>
          </div>
          <div className="rounded-lg bg-[var(--bg-app)] p-3">
            <div className="text-[11.5px] text-[var(--text-secondary)]">Package Identity</div>
            <div className="font-mono font-medium text-[var(--text-primary)]">
              com.samyukt.droidflow
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--status-success)]" />
            Privacy & Android Security Disclosures
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[12.5px] text-[var(--text-secondary)]">
            <li>LinkDroid runs local-first with zero telemetry, analytics, or cloud uploads.</li>
            <li>Recordings require explicit confirmation and display a persistent indicator.</li>
            <li>
              Android apps with <code className="font-mono">FLAG_SECURE</code> block screen capture by
              OS design. LinkDroid never attempts to bypass protected screens.
            </li>
            <li>
              Uses Android Debug Bridge (ADB) and scrcpy-compatible USB mirroring under their
              respective open-source licenses.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
