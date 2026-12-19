import {
  Camera,
  CircleDot,
  Crosshair,
  Eraser,
  Eye,
  EyeOff,
  Highlighter,
  Info,
  MousePointerClick,
  PanelTopClose,
  PanelTopOpen,
  Pen,
  PictureInPicture2,
  Pin,
  Square,
} from "lucide-react";
import { PhoneStage } from "@/components/mirroring/PhoneStage";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/useAppStore";
import type { AnnotationTool, PresentationPreset } from "@/types/linkdroid";

const PRESETS: Array<{ id: PresentationPreset; label: string }> = [
  { id: "balanced", label: "Balanced" },
  { id: "compact-pip", label: "Compact PiP" },
  { id: "stage-focus", label: "Stage Focus" },
];

const COLORS = [
  "var(--ld-accent)",
  "var(--ld-danger)",
  "var(--ld-success)",
  "var(--ld-warning)",
];

export function MeetingModeScreen() {
  const selectedDeviceId = useAppStore((s) => s.selectedDeviceId);
  const meetingToolbarHidden = useAppStore((s) => s.meetingToolbarHidden);
  const toggleMeetingToolbar = useAppStore((s) => s.toggleMeetingToolbar);
  const annotationTool = useAppStore((s) => s.annotationTool);
  const setAnnotationTool = useAppStore((s) => s.setAnnotationTool);
  const annotationColor = useAppStore((s) => s.annotationColor);
  const setAnnotationColor = useAppStore((s) => s.setAnnotationColor);
  const touchHighlightsEnabled = useAppStore((s) => s.touchHighlightsEnabled);
  const setTouchHighlightsEnabled = useAppStore((s) => s.setTouchHighlightsEnabled);
  const presentationPreset = useAppStore((s) => s.presentationPreset);
  const setPresentationPreset = useAppStore((s) => s.setPresentationPreset);
  const privacyHidden = useAppStore((s) => s.privacyHidden);
  const togglePrivacyHidden = useAppStore((s) => s.togglePrivacyHidden);
  const takeScreenshot = useAppStore((s) => s.takeScreenshot);
  const isRecording = useAppStore((s) => s.isRecording);
  const openRecordingConfirm = useAppStore((s) => s.openRecordingConfirm);
  const stopRecording = useAppStore((s) => s.stopRecording);
  const openFloatingWindow = useAppStore((s) => s.openFloatingWindow);
  const toggleAlwaysOnTop = useAppStore((s) => s.toggleAlwaysOnTop);
  const alwaysOnTop = useAppStore((s) => s.preferences.phoneWindowLayout.alwaysOnTop);

  const selectTool = (tool: AnnotationTool) => {
    setAnnotationTool(annotationTool === tool ? "none" : tool);
  };

  const clearCanvas = () => {
    window.dispatchEvent(new CustomEvent("linkdroid:clear-annotations"));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[var(--text-primary)]">
            Meeting Mode
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Presentation-ready phone stage with annotations, touch highlights, and instant privacy hide.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMeetingToolbar}
            className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
          >
            {meetingToolbarHidden ? (
              <PanelTopOpen className="h-3.5 w-3.5" />
            ) : (
              <PanelTopClose className="h-3.5 w-3.5" />
            )}
            {meetingToolbarHidden ? "Show Toolbar" : "Hide Toolbar"}
          </button>

          <button
            type="button"
            onClick={togglePrivacyHidden}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-md px-3 text-[12px] font-medium",
              privacyHidden
                ? "bg-[var(--accent-primary)] text-white"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            )}
          >
            {privacyHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {privacyHidden ? "Restore Screen" : "Privacy Hide"}
          </button>
        </div>
      </div>

      {/* Compact Presentation Toolbar */}
      {!meetingToolbarHidden && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
          {/* Annotation Tools */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => selectTool("pen")}
              title="Annotation Pen"
              aria-label="Annotation Pen"
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium",
                annotationTool === "pen"
                  ? "bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-app)] hover:text-[var(--text-primary)]"
              )}
            >
              <Pen className="h-3.5 w-3.5" />
              Pen
            </button>
            <button
              type="button"
              onClick={() => selectTool("highlighter")}
              title="Highlighter"
              aria-label="Highlighter"
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium",
                annotationTool === "highlighter"
                  ? "bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-app)] hover:text-[var(--text-primary)]"
              )}
            >
              <Highlighter className="h-3.5 w-3.5" />
              Highlight
            </button>
            <button
              type="button"
              onClick={() => selectTool("laser")}
              title="Laser Pointer"
              aria-label="Laser Pointer"
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium",
                annotationTool === "laser"
                  ? "bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-app)] hover:text-[var(--text-primary)]"
              )}
            >
              <Crosshair className="h-3.5 w-3.5" />
              Laser
            </button>
            <button
              type="button"
              onClick={clearCanvas}
              title="Clear Annotations"
              aria-label="Clear Annotations"
              className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-app)] hover:text-[var(--text-primary)]"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </button>

            <div className="mx-1 h-4 w-px bg-[var(--border-subtle)]" />

            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setAnnotationColor(c)}
                aria-label={`Annotation color ${c}`}
                style={{ backgroundColor: c }}
                className={cn(
                  "h-5 w-5 rounded-full border-2",
                  annotationColor === c ? "border-[var(--text-primary)] scale-110" : "border-transparent"
                )}
              />
            ))}
          </div>

          {/* Presenter Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTouchHighlightsEnabled(!touchHighlightsEnabled)}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium",
                touchHighlightsEnabled
                  ? "border-[var(--accent-primary)] bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
              )}
            >
              <MousePointerClick className="h-3.5 w-3.5" />
              Touch Ripples
            </button>

            <button
              type="button"
              onClick={() => void openFloatingWindow()}
              className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
            >
              <PictureInPicture2 className="h-3.5 w-3.5" />
              Pop-out Window
            </button>

            <button
              type="button"
              onClick={() => void toggleAlwaysOnTop()}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium",
                alwaysOnTop
                  ? "border-[var(--accent-primary)] bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                  : "border-[var(--border-subtle)] text-[var(--text-primary)]"
              )}
            >
              <Pin className="h-3.5 w-3.5" />
              Pin
            </button>

            <button
              type="button"
              disabled={!selectedDeviceId}
              onClick={() => void takeScreenshot()}
              className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-45"
            >
              <Camera className="h-3.5 w-3.5" />
              Snap
            </button>

            {isRecording ? (
              <button
                type="button"
                onClick={() => void stopRecording()}
                className="flex h-8 items-center gap-1.5 rounded-md bg-[var(--status-danger)] px-2.5 text-[12px] font-medium text-white"
              >
                <Square className="h-3 w-3 fill-current" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                disabled={!selectedDeviceId}
                onClick={openRecordingConfirm}
                className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-app)] disabled:opacity-45"
              >
                <CircleDot className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                Rec
              </button>
            )}
          </div>
        </div>
      )}

      {/* Presentation Stage & Presets */}
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <PhoneStage compact={presentationPreset === "compact-pip"} />
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
            <div className="text-[13px] font-semibold text-[var(--text-primary)]">
              Layout Presets
            </div>
            <div className="space-y-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresentationPreset(p.id)}
                  className={cn(
                    "flex h-8 w-full items-center justify-between rounded-md border px-3 text-[12.5px] font-medium",
                    presentationPreset === p.id
                      ? "border-[var(--accent-primary)] bg-[var(--accent-muted)] text-[var(--accent-primary)]"
                      : "border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
                  )}
                >
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)]">
              <Info className="h-4 w-4 text-[var(--accent-primary)]" />
              Sharing in Zoom / Meet / Teams
            </div>
            <p className="text-[12px] text-[var(--text-secondary)]">
              To share only your phone, click <strong>Pop-out Window</strong> and select{" "}
              <code className="font-mono">LinkDroid — Phone View</code> in your conferencing app's
              Share Window picker. To show your laptop slides and phone side-by-side, share your
              Windows Desktop and pin the Phone View always-on-top.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
