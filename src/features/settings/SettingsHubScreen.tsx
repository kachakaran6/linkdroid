import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { AboutScreen } from "@/features/about/AboutScreen";
import { DiagnosticsScreen } from "@/features/diagnostics/DiagnosticsScreen";
import { SettingsScreen } from "@/features/settings/SettingsScreen";
import { ShortcutsScreen } from "@/features/settings/ShortcutsScreen";

export type SettingsSection =
  | "general"
  | "shortcuts"
  | "privacy"
  | "diagnostics"
  | "about";

const SECTIONS: Array<{ id: SettingsSection; label: string }> = [
  { id: "general", label: "General" },
  { id: "shortcuts", label: "Shortcuts" },
  { id: "privacy", label: "Privacy" },
  { id: "diagnostics", label: "Diagnostics" },
  { id: "about", label: "About" },
];

interface SettingsHubScreenProps {
  initialSection?: SettingsSection;
}

export function SettingsHubScreen({
  initialSection = "general",
}: SettingsHubScreenProps) {
  const [section, setSection] = useState<SettingsSection>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center gap-1.5 rounded-[var(--ld-r-button)] bg-[color-mix(in_srgb,var(--ld-text)_6%,transparent)] p-1">
        {SECTIONS.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "h-8 rounded-[var(--ld-r-control)] px-3 text-[12.5px] font-medium transition-colors",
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

      {section === "general" && <SettingsScreen />}
      {section === "shortcuts" && <ShortcutsScreen />}
      {section === "privacy" && (
        <div className="ld-glass max-w-3xl space-y-3 p-5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[var(--ld-success)]" />
            <h2 className="text-[16px] font-semibold text-[var(--ld-text)]">
              Privacy
            </h2>
          </div>
          <p className="text-[14px] font-normal text-[var(--ld-text-muted)]">
            Only your screen, only over the cable. Nothing is uploaded, no account is
            required, and recordings are saved strictly on this computer.
          </p>
        </div>
      )}
      {section === "diagnostics" && <DiagnosticsScreen />}
      {section === "about" && <AboutScreen />}
    </div>
  );
}
