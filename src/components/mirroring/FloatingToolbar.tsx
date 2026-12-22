import { useEffect, useRef } from "react";
import {
  Camera,
  ChevronLeft,
  Circle,
  ClipboardPaste,
  Crosshair,
  Disc,
  Eraser,
  Eye,
  EyeOff,
  Highlighter,
  Keyboard,
  MoreHorizontal,
  Pen,
  PictureInPicture2,
  Presentation,
  Settings,
  Square,
  Volume1,
  Volume2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/useAppStore";
import type { AnnotationTool } from "@/types/linkdroid";

interface FloatingToolbarProps {
  visible: boolean;
  moreOpen: boolean;
  onMoreOpenChange: (open: boolean) => void;
  meetingMode: boolean;
  onToggleMeetingMode: () => void;
  onSendKey: (keycode: number) => void;
  onOpenTextInput: () => void;
  onClipboardPush: () => void;
  onClearDrawings: () => void;
}

const KEYCODE_BACK = 4;
const KEYCODE_HOME = 3;
const KEYCODE_APP_SWITCH = 187;
const KEYCODE_VOLUME_UP = 24;
const KEYCODE_VOLUME_DOWN = 25;

export function FloatingToolbar({
  visible,
  moreOpen,
  onMoreOpenChange,
  meetingMode,
  onToggleMeetingMode,
  onSendKey,
  onOpenTextInput,
  onClipboardPush,
  onClearDrawings,
}: FloatingToolbarProps) {
  const annotationTool = useAppStore((s) => s.annotationTool);
  const setAnnotationTool = useAppStore((s) => s.setAnnotationTool);
  const privacyHidden = useAppStore((s) => s.privacyHidden);
  const togglePrivacyHidden = useAppStore((s) => s.togglePrivacyHidden);
  const takeScreenshot = useAppStore((s) => s.takeScreenshot);
  const isRecording = useAppStore((s) => s.isRecording);
  const openRecordingConfirm = useAppStore((s) => s.openRecordingConfirm);
  const stopRecording = useAppStore((s) => s.stopRecording);
  const openFloatingWindow = useAppStore((s) => s.openFloatingWindow);
  const setScreen = useAppStore((s) => s.setScreen);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onMoreOpenChange(false);
      }
    };
    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, [moreOpen, onMoreOpenChange]);

  const toggleTool = (tool: AnnotationTool) => {
    setAnnotationTool(annotationTool === tool ? "none" : tool);
  };

  const iconBtnClass = (active = false, danger = false) =>
    cn(
      "flex h-11 w-11 items-center justify-center rounded-full transition-all duration-[var(--ld-dur-state)] ease-[var(--ld-ease)] active:scale-[.98] active:duration-[var(--ld-dur-press)]",
      danger
        ? "bg-[color-mix(in_srgb,var(--ld-danger)_18%,transparent)] text-[var(--ld-danger)]"
        : active
          ? "bg-[color-mix(in_srgb,var(--ld-accent)_16%,transparent)] text-[var(--ld-accent)]"
          : "text-[var(--ld-text)] hover:bg-[color-mix(in_srgb,var(--ld-text)_8%,transparent)]"
    );

  const menuItemClass =
    "flex w-full items-center gap-2.5 rounded-[var(--ld-r-control)] px-3 py-2 text-left text-[13px] font-medium text-[var(--ld-text)] transition-colors duration-[var(--ld-dur-state)] ease-[var(--ld-ease)] hover:bg-[color-mix(in_srgb,var(--ld-text)_8%,transparent)]";

  return (
    <div
      ref={menuRef}
      className={cn(
        "relative flex flex-col items-center transition-all duration-[var(--ld-dur-state)] ease-[var(--ld-ease)]",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      )}
    >
      {/* More popover glass menu */}
      {moreOpen && (
        <div
          role="menu"
          aria-label="More controls"
          className="ld-glass ld-glass-strong absolute bottom-14 right-0 z-30 w-52 rounded-[var(--ld-r-card)] p-1.5"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onSendKey(KEYCODE_APP_SWITCH);
              onMoreOpenChange(false);
            }}
            className={menuItemClass}
          >
            <Square className="h-4 w-4 text-[var(--ld-text-muted)]" />
            Recents
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              toggleTool("highlighter");
              onMoreOpenChange(false);
            }}
            className={menuItemClass}
          >
            <Highlighter
              className={cn(
                "h-4 w-4",
                annotationTool === "highlighter"
                  ? "text-[var(--ld-accent)]"
                  : "text-[var(--ld-text-muted)]"
              )}
            />
            Highlighter
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void openFloatingWindow();
              onMoreOpenChange(false);
            }}
            className={menuItemClass}
          >
            <PictureInPicture2 className="h-4 w-4 text-[var(--ld-text-muted)]" />
            Float window
          </button>

          <div className="my-1 h-px bg-[var(--ld-glass-edge)]" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onSendKey(KEYCODE_VOLUME_UP);
              onMoreOpenChange(false);
            }}
            className={menuItemClass}
          >
            <Volume2 className="h-4 w-4 text-[var(--ld-text-muted)]" />
            Volume up
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onSendKey(KEYCODE_VOLUME_DOWN);
              onMoreOpenChange(false);
            }}
            className={menuItemClass}
          >
            <Volume1 className="h-4 w-4 text-[var(--ld-text-muted)]" />
            Volume down
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpenTextInput();
              onMoreOpenChange(false);
            }}
            className={menuItemClass}
          >
            <Keyboard className="h-4 w-4 text-[var(--ld-text-muted)]" />
            Text input
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClipboardPush();
              onMoreOpenChange(false);
            }}
            className={menuItemClass}
          >
            <ClipboardPaste className="h-4 w-4 text-[var(--ld-text-muted)]" />
            Clipboard push
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClearDrawings();
              onMoreOpenChange(false);
            }}
            className={menuItemClass}
          >
            <Eraser className="h-4 w-4 text-[var(--ld-text-muted)]" />
            Clear drawings
          </button>

          <div className="my-1 h-px bg-[var(--ld-glass-edge)]" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setScreen("settings");
              onMoreOpenChange(false);
            }}
            className={menuItemClass}
          >
            <Settings className="h-4 w-4 text-[var(--ld-text-muted)]" />
            Settings
          </button>
        </div>
      )}

      {/* Floating glass pill: 9 visible icon controls grouped with hairlines */}
      <div
        role="toolbar"
        aria-label="Live controls"
        className="ld-glass ld-glass-strong flex items-center gap-1 rounded-[var(--ld-r-pill)] px-2 py-1.5"
      >
        {/* Group 1: Navigate (Back, Home) */}
        <button
          type="button"
          onClick={() => onSendKey(KEYCODE_BACK)}
          title="Back"
          aria-label="Back"
          className={iconBtnClass()}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => onSendKey(KEYCODE_HOME)}
          title="Home"
          aria-label="Home"
          className={iconBtnClass()}
        >
          <Circle className="h-5 w-5" />
        </button>

        <div className="mx-1 h-6 w-px bg-[var(--ld-glass-edge)]" />

        {/* Group 2: Draw (Pen, Laser) */}
        <button
          type="button"
          onClick={() => toggleTool("pen")}
          title="Pen"
          aria-label="Pen"
          aria-pressed={annotationTool === "pen"}
          className={iconBtnClass(annotationTool === "pen")}
        >
          <Pen className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => toggleTool("laser")}
          title="Laser"
          aria-label="Laser"
          aria-pressed={annotationTool === "laser"}
          className={iconBtnClass(annotationTool === "laser")}
        >
          <Crosshair className="h-5 w-5" />
        </button>

        <div className="mx-1 h-6 w-px bg-[var(--ld-glass-edge)]" />

        {/* Group 3: Capture (Screenshot, Record) */}
        <button
          type="button"
          onClick={() => void takeScreenshot()}
          title="Screenshot"
          aria-label="Screenshot"
          className={iconBtnClass()}
        >
          <Camera className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            if (isRecording) void stopRecording();
            else openRecordingConfirm();
          }}
          title={isRecording ? "Stop recording" : "Record"}
          aria-label={isRecording ? "Stop recording" : "Record"}
          aria-pressed={isRecording}
          className={iconBtnClass(false, isRecording)}
        >
          <Disc className="h-5 w-5" />
        </button>

        <div className="mx-1 h-6 w-px bg-[var(--ld-glass-edge)]" />

        {/* Group 4: View (Meeting mode) */}
        <button
          type="button"
          onClick={onToggleMeetingMode}
          title="Meeting mode"
          aria-label="Meeting mode"
          aria-pressed={meetingMode}
          className={iconBtnClass(meetingMode)}
        >
          <Presentation className="h-5 w-5" />
        </button>

        <div className="mx-1 h-6 w-px bg-[var(--ld-glass-edge)]" />

        {/* Group 5: Privacy */}
        <button
          type="button"
          onClick={togglePrivacyHidden}
          title={privacyHidden ? "Show phone screen" : "Hide phone screen"}
          aria-label={privacyHidden ? "Show phone screen" : "Hide phone screen"}
          aria-pressed={privacyHidden}
          className={iconBtnClass(privacyHidden)}
        >
          {privacyHidden ? (
            <Eye className="h-5 w-5" />
          ) : (
            <EyeOff className="h-5 w-5" />
          )}
        </button>

        <div className="mx-1 h-6 w-px bg-[var(--ld-glass-edge)]" />

        {/* Group 6: More menu */}
        <button
          type="button"
          onClick={() => onMoreOpenChange(!moreOpen)}
          title="More"
          aria-label="More"
          aria-expanded={moreOpen}
          aria-haspopup="menu"
          className={iconBtnClass(moreOpen)}
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
