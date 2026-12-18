const SHORTCUTS = [
  { keys: "Ctrl + M", action: "Switch to Meeting Mode" },
  { keys: "Ctrl + H", action: "Toggle Privacy Hide / Blank Screen" },
  { keys: "Ctrl + Shift + P", action: "Toggle Always-on-Top" },
  { keys: "Ctrl + S", action: "Capture Screenshot" },
  { keys: "Ctrl + Shift + R", action: "Start / Stop Local Recording" },
  { keys: "Ctrl + F", action: "Pop-out Floating Phone Window" },
  { keys: "Escape", action: "Restore Hidden Screen / Clear Active Tool" },
];

export function ShortcutsScreen() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-[18px] font-semibold text-[var(--text-primary)]">
          Keyboard Shortcuts
        </h1>
        <p className="text-[13px] text-[var(--text-secondary)]">
          Fast keyboard control for mirroring, privacy, and presentations.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-app)] text-[11.5px] uppercase tracking-wider text-[var(--text-secondary)]">
            <tr>
              <th className="px-4 py-2.5 font-medium">Shortcut</th>
              <th className="px-4 py-2.5 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {SHORTCUTS.map((s) => (
              <tr key={s.keys}>
                <td className="px-4 py-3">
                  <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 py-0.5 font-mono text-[12px] text-[var(--text-primary)]">
                    {s.keys}
                  </kbd>
                </td>
                <td className="px-4 py-3 text-[var(--text-primary)]">{s.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
