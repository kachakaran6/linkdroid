import { useCallback, useEffect, useRef, useState } from "react";
import { CircleDot, Send, X } from "lucide-react";
import { FloatingToolbar } from "@/components/mirroring/FloatingToolbar";
import { PhoneStage } from "@/components/mirroring/PhoneStage";
import { formatDuration } from "@/lib/utils";
import { nativeApi } from "@/services/native-api";
import { useAppStore } from "@/stores/useAppStore";

const MEETING_GUIDE_KEY = "linkdroid:meeting-guide-seen";

interface LiveScreenProps {
  initialMeetingMode?: boolean;
}

export function LiveScreen({ initialMeetingMode = false }: LiveScreenProps) {
  const devices = useAppStore((s) => s.devices);
  const selectedDeviceId = useAppStore((s) => s.selectedDeviceId);
  const session = useAppStore((s) => s.session);
  const annotationTool = useAppStore((s) => s.annotationTool);
  const isRecording = useAppStore((s) => s.isRecording);
  const recordingStartedAt = useAppStore((s) => s.recordingStartedAt);
  const stopRecording = useAppStore((s) => s.stopRecording);

  const [meetingMode, setMeetingMode] = useState(initialMeetingMode);
  const [meetingGuideOpen, setMeetingGuideOpen] = useState(() => {
    if (import.meta.env.DEV && typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("meetingGuide") === "1";
    }
    return false;
  });
  const [toolbarVisible, setToolbarVisible] = useState(() => {
    if (import.meta.env.DEV && typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("toolbarHidden") !== "1";
    }
    return true;
  });
  const [moreOpen, setMoreOpen] = useState(() => {
    if (import.meta.env.DEV && typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("moreOpen") === "1";
    }
    return false;
  });
  const [textInputOpen, setTextInputOpen] = useState(false);
  const [textValue, setTextValue] = useState("");
  const [elapsedSecs, setElapsedSecs] = useState(0);

  const devForcedRecording =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("recording") === "1";

  const showRecordingPill = isRecording || devForcedRecording;
  const isDrawing =
    annotationTool === "pen" || annotationTool === "highlighter";

  const hideTimerRef = useRef<number | null>(null);
  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);
  const deviceLabel = selectedDevice?.model || "Phone";
  const isLive = session?.status === "active";

  const resetHideTimer = useCallback(() => {
    setToolbarVisible(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    if (moreOpen || textInputOpen || isDrawing) {
      hideTimerRef.current = null;
      return;
    }
    hideTimerRef.current = window.setTimeout(() => {
      setToolbarVisible(false);
    }, 3000);
  }, [moreOpen, textInputOpen, isDrawing]);

  // Auto-hide after 3 s without pointer movement (never while menu open or drawing)
  useEffect(() => {
    const devHidden =
      import.meta.env.DEV &&
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("toolbarHidden") === "1";
    if (devHidden) return;

    if (moreOpen || textInputOpen || isDrawing) {
      setToolbarVisible(true);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      return;
    }

    resetHideTimer();
    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [moreOpen, textInputOpen, isDrawing, resetHideTimer]);

  // Ctrl+Shift+H toggles toolbar visibility back on/off
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        setToolbarVisible((prev) => {
          const next = !prev;
          if (next) resetHideTimer();
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [resetHideTimer]);

  // Live recording timer
  useEffect(() => {
    if (!showRecordingPill) {
      setElapsedSecs(0);
      return;
    }
    if (devForcedRecording && !recordingStartedAt) {
      setElapsedSecs(134);
      return;
    }
    if (!recordingStartedAt) return;
    const timer = window.setInterval(() => {
      setElapsedSecs(Math.floor((Date.now() - recordingStartedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [showRecordingPill, recordingStartedAt, devForcedRecording]);

  const handleToggleMeetingMode = () => {
    setMeetingMode((prev) => {
      const next = !prev;
      if (
        next &&
        typeof window !== "undefined" &&
        window.localStorage.getItem(MEETING_GUIDE_KEY) !== "true"
      ) {
        setMeetingGuideOpen(true);
        window.localStorage.setItem(MEETING_GUIDE_KEY, "true");
      }
      return next;
    });
  };

  const handleSendKey = (keycode: number) => {
    if (!selectedDeviceId || selectedDevice?.status !== "connected") return;
    void nativeApi.sendKeyevent(selectedDeviceId, keycode).catch(() => {});
  };

  const handleClipboardPush = () => {
    if (!selectedDeviceId || selectedDevice?.status !== "connected") return;
    void navigator.clipboard
      .readText()
      .then((text) => {
        if (text) return nativeApi.sendText(selectedDeviceId, text);
      })
      .catch(() => {});
  };

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeviceId || !textValue.trim()) return;
    await nativeApi.sendText(selectedDeviceId, textValue.trim()).catch(() => {});
    setTextValue("");
    setTextInputOpen(false);
  };

  const handleClearDrawings = () => {
    window.dispatchEvent(new CustomEvent("linkdroid:clear-annotations"));
  };

  return (
    <div
      className="relative flex min-h-full flex-col items-center justify-between gap-4 py-1"
      onPointerMove={resetHideTimer}
    >
      {/* Top chrome row (hidden in Meeting mode except recording pill) */}
      <div className="flex w-full max-w-5xl items-center justify-between gap-3">
        {!meetingMode ? (
          <div className="flex items-center gap-2.5">
            <h1 className="text-[16px] font-semibold text-[var(--ld-text)]">
              {deviceLabel}
            </h1>
            <span
              className={
                isLive
                  ? "ld-pill text-[var(--ld-success)]"
                  : "ld-pill text-[var(--ld-text-muted)]"
              }
            >
              {isLive ? "Live" : "Ready"}
            </span>
          </div>
        ) : (
          <div />
        )}

        {/* Always-visible red recording pill with timer */}
        {showRecordingPill && (
          <button
            type="button"
            onClick={() => void stopRecording()}
            aria-label="Stop recording"
            className="ld-glass ld-glass-strong inline-flex items-center gap-2 rounded-[var(--ld-r-pill)] bg-[color-mix(in_srgb,var(--ld-danger)_18%,transparent)] px-3.5 py-1.5 text-[12px] font-semibold text-[var(--ld-danger)] tabular-nums transition-transform duration-[var(--ld-dur-press)] ease-[var(--ld-ease)] active:scale-[.98]"
          >
            <CircleDot className="h-3.5 w-3.5 animate-pulse" />
            <span>Recording {formatDuration(elapsedSecs)}</span>
          </button>
        )}
      </div>

      {/* Hero PhoneStage (no glass over it) */}
      <div className="flex flex-1 items-center justify-center">
        <PhoneStage />
      </div>

      {/* Optional inline text input popover */}
      {textInputOpen && (
        <form
          onSubmit={(e) => void handleSendText(e)}
          className="ld-glass ld-glass-strong flex w-full max-w-sm items-center gap-2 rounded-[var(--ld-r-pill)] px-3 py-1.5"
        >
          <input
            type="text"
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            placeholder="Type text to send to phone…"
            autoFocus
            className="flex-1 bg-transparent text-[13px] text-[var(--ld-text)] placeholder:text-[var(--ld-text-muted)] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send text"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--ld-accent)] text-[var(--ld-on-accent)]"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setTextInputOpen(false)}
            aria-label="Close text input"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--ld-text-muted)] hover:text-[var(--ld-text)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </form>
      )}

      {/* Floating glass toolbar pill (bottom-center) */}
      <div className="sticky bottom-2 z-20 flex justify-center">
        <FloatingToolbar
          visible={toolbarVisible}
          moreOpen={moreOpen}
          onMoreOpenChange={setMoreOpen}
          meetingMode={meetingMode}
          onToggleMeetingMode={handleToggleMeetingMode}
          onSendKey={handleSendKey}
          onOpenTextInput={() => setTextInputOpen(true)}
          onClipboardPush={handleClipboardPush}
          onClearDrawings={handleClearDrawings}
        />
      </div>

      {/* One-time Meeting mode share guide sheet */}
      {meetingGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="meeting-guide-title"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[color-mix(in_srgb,var(--ld-bg)_50%,transparent)] p-4"
        >
          <div className="ld-glass ld-glass-strong w-full max-w-md rounded-[var(--ld-r-sheet)] p-6">
            <div className="flex items-start justify-between gap-3">
              <h2
                id="meeting-guide-title"
                className="text-[16px] font-semibold text-[var(--ld-text)]"
              >
                Share in your meeting
              </h2>
              <button
                type="button"
                onClick={() => setMeetingGuideOpen(false)}
                aria-label="Close share guide"
                className="rounded-lg p-1 text-[var(--ld-text-muted)] hover:text-[var(--ld-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-[14px] leading-[20px] font-normal text-[var(--ld-text-muted)]">
              In Zoom, Meet or Teams, choose &ldquo;Share window&rdquo; and pick
              LinkDroid. Or share your whole screen to show both.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setMeetingGuideOpen(false)}
                className="h-9 rounded-[var(--ld-r-button)] bg-[var(--ld-accent)] px-4 text-[13px] font-semibold text-[var(--ld-on-accent)] transition-transform duration-[var(--ld-dur-press)] ease-[var(--ld-ease)] active:scale-[.98]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
