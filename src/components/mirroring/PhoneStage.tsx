import { useEffect, useRef, useState } from "react";
import {
  EyeOff,
  MonitorSmartphone,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { COPY } from "@/copy";
import { nativeApi } from "@/services/native-api";
import { useAppStore } from "@/stores/useAppStore";

interface PhoneStageProps {
  compact?: boolean;
}

interface TouchPulse {
  id: number;
  xPct: number;
  yPct: number;
}

export function PhoneStage({ compact = false }: PhoneStageProps) {
  const devices = useAppStore((s) => s.devices);
  const selectedDeviceId = useAppStore((s) => s.selectedDeviceId);
  const session = useAppStore((s) => s.session);
  const previewFrameBase64 = useAppStore((s) => s.previewFrameBase64);
  const previewLoading = useAppStore((s) => s.previewLoading);
  const refreshPreviewFrame = useAppStore((s) => s.refreshPreviewFrame);
  const remoteControlEnabled = useAppStore((s) => s.remoteControlEnabled);
  const privacyHidden = useAppStore((s) => s.privacyHidden);
  const togglePrivacyHidden = useAppStore((s) => s.togglePrivacyHidden);
  const annotationTool = useAppStore((s) => s.annotationTool);
  const annotationColor = useAppStore((s) => s.annotationColor);
  const touchHighlightsEnabled = useAppStore((s) => s.touchHighlightsEnabled);
  const orientation = useAppStore((s) => s.preferences.defaultStreamConfig.orientation);

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const pointerDownRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const [laserPos, setLaserPos] = useState<{ x: number; y: number } | null>(null);
  const [pulses, setPulses] = useState<TouchPulse[]>([]);

  const isLandscape = orientation === "landscape";

  // Sync canvas pixel resolution with container
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = stageRef.current;
    if (!canvas || !container) return;
    canvas.width = container.clientWidth || 360;
    canvas.height = container.clientHeight || 720;
  }, [isLandscape, compact]);

  const clearAnnotations = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Expose clear event via custom window event so toolbars can clear without prop drilling
  useEffect(() => {
    const handler = () => clearAnnotations();
    window.addEventListener("linkdroid:clear-annotations", handler);
    return () => window.removeEventListener("linkdroid:clear-annotations", handler);
  }, []);

  const spawnPulse = (clientX: number, clientY: number) => {
    if (!touchHighlightsEnabled || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const xPct = ((clientX - rect.left) / rect.width) * 100;
    const yPct = ((clientY - rect.top) / rect.height) * 100;
    const id = Date.now() + Math.random();
    setPulses((prev) => [...prev.slice(-4), { id, xPct, yPct }]);
    window.setTimeout(() => {
      setPulses((prev) => prev.filter((p) => p.id !== id));
    }, 550);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (privacyHidden) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (annotationTool === "pen" || annotationTool === "highlighter") {
      isDrawingRef.current = true;
      lastPointRef.current = { x, y };
      return;
    }

    if (annotationTool === "laser") {
      setLaserPos({ x, y });
      return;
    }

    spawnPulse(e.clientX, e.clientY);

    if (remoteControlEnabled && selectedDevice?.status === "connected") {
      pointerDownRef.current = { x, y, time: Date.now() };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (annotationTool === "laser") {
      setLaserPos({ x, y });
      return;
    }

    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    const resolvedColor = annotationColor.startsWith("var(")
      ? getComputedStyle(document.documentElement)
          .getPropertyValue(annotationColor.slice(4, -1).trim())
          .trim() || annotationColor
      : annotationColor;
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(x, y);
    ctx.strokeStyle = resolvedColor;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (annotationTool === "highlighter") {
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 14;
    } else {
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = 3;
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    lastPointRef.current = { x, y };
  };

  const handlePointerUp = (e?: React.PointerEvent<HTMLDivElement>) => {
    isDrawingRef.current = false;
    lastPointRef.current = null;

    const start = pointerDownRef.current;
    pointerDownRef.current = null;
    if (!start || !e || !stageRef.current || !remoteControlEnabled || selectedDevice?.status !== "connected") {
      return;
    }

    const rect = stageRef.current.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;
    const dx = endX - start.x;
    const dy = endY - start.y;
    const dist = Math.hypot(dx, dy);

    const targetW = isLandscape ? 1920 : 1080;
    const targetH = isLandscape ? 1080 : 1920;
    const sx1 = Math.round((start.x / rect.width) * targetW);
    const sy1 = Math.round((start.y / rect.height) * targetH);

    if (dist >= 12) {
      const sx2 = Math.round((endX / rect.width) * targetW);
      const sy2 = Math.round((endY / rect.height) * targetH);
      const durationMs = Math.max(50, Math.min(3000, Date.now() - start.time));
      void nativeApi
        .sendSwipe(selectedDevice.id, sx1, sy1, sx2, sy2, durationMs)
        .catch(() => {});
    } else {
      void nativeApi.sendTap(selectedDevice.id, sx1, sy1).catch(() => {});
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        ref={stageRef}
        data-theme="dark"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          handlePointerUp();
          setLaserPos(null);
        }}
        className={cn(
          "relative select-none overflow-hidden rounded-2xl border border-[var(--ld-border)] bg-[var(--ld-bg)] shadow-[var(--shadow-elevated)] transition-all",
          isLandscape
            ? compact
              ? "h-[240px] w-[420px]"
              : "h-[360px] w-[640px]"
            : compact
              ? "h-[520px] w-[265px]"
              : "h-[640px] w-[320px]",
          annotationTool !== "none" ? "cursor-crosshair" : remoteControlEnabled ? "cursor-pointer" : "cursor-default"
        )}
      >
        {/* Content Layer */}
        {privacyHidden ? (
          <div className="flex h-full flex-col items-center justify-center bg-[var(--ld-bg)] px-6 text-center text-white">
            <EyeOff className="mb-3 h-10 w-10 text-[var(--ld-text-muted)]" />
            <div className="text-[14px] font-semibold">{COPY["privacy.on"]}</div>
            <p className="mt-1 text-[12px] text-[var(--ld-text-muted)]">
              {COPY["privacy.body"]}
            </p>
            <button
              type="button"
              onClick={togglePrivacyHidden}
              className="mt-4 h-8 rounded-md bg-[var(--accent-primary)] px-3 text-[12px] font-medium text-white"
            >
              {COPY["privacy.restore"]}
            </button>
          </div>
        ) : !selectedDevice ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[var(--ld-text-muted)]">
            <WifiOff className="mb-3 h-9 w-9 opacity-70" />
            <div className="text-[14px] font-medium text-[var(--ld-text)]">{COPY["stage.nophone.title"]}</div>
            <p className="mt-1 text-[12px]">
              {COPY["stage.nophone.body"]}
            </p>
          </div>
        ) : selectedDevice.status === "unauthorized" ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[var(--ld-text-muted)]">
            <ShieldAlert className="mb-3 h-9 w-9 text-[var(--status-warning)]" />
            <div className="text-[14px] font-medium text-[var(--ld-text)]">{COPY["stage.unauthorized.title"]}</div>
            <p className="mt-1 text-[12px]">
              {COPY["stage.unauthorized.body"]}
            </p>
          </div>
        ) : previewFrameBase64 ? (
          <img
            src={`data:${previewFrameBase64.startsWith("iVBOR") ? "image/png" : "image/jpeg"};base64,${previewFrameBase64}`}
            alt="Connected phone screen"
            className="h-full w-full object-contain"
            draggable={false}
          />
        ) : session?.status === "active" ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[var(--ld-text-muted)]">
            <MonitorSmartphone className="mb-3 h-10 w-10 text-[var(--accent-primary)]" />
            <div className="text-[14px] font-semibold text-[var(--ld-text)]">
              {COPY["stage.live.title"]}
            </div>
            <p className="mt-1 text-[12px]">
              {COPY["stage.live.body"](selectedDevice.model || "Your phone")}
            </p>
            <button
              type="button"
              onClick={() => void refreshPreviewFrame()}
              className="mt-4 flex h-8 items-center gap-1.5 rounded-md border border-[var(--ld-border)] bg-[var(--ld-surface)] px-3 text-[12px] text-[var(--ld-text)] hover:border-[var(--accent-primary)]"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", previewLoading && "animate-spin")} />
              {COPY["stage.refresh"]}
            </button>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[var(--ld-text-muted)]">
            <Smartphone className="mb-3 h-9 w-9 text-[var(--status-success)]" />
            <div className="text-[14px] font-medium text-[var(--ld-text)]">
              {COPY["stage.ready.title"](selectedDevice.model || "Your phone")}
            </div>
            <p className="mt-1 text-[12px]">
              {COPY["stage.ready.body"]}
            </p>
            <button
              type="button"
              onClick={() => void refreshPreviewFrame()}
              className="mt-4 flex h-8 items-center gap-1.5 rounded-md border border-[var(--ld-border)] bg-[var(--ld-surface)] px-3 text-[12px] text-[var(--ld-text)] hover:border-[var(--accent-primary)]"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", previewLoading && "animate-spin")} />
              {COPY["stage.refresh"]}
            </button>
          </div>
        )}

        {/* Touch highlight ripples */}
        {pulses.map((p) => (
          <span
            key={p.id}
            style={{ left: `${p.xPct}%`, top: `${p.yPct}%` }}
            className="pointer-events-none absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)]/20"
          />
        ))}

        {/* Laser pointer dot */}
        {annotationTool === "laser" && laserPos && !privacyHidden && (
          <span
            style={{ left: laserPos.x, top: laserPos.y }}
            className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--ld-danger)] ring-4 ring-[var(--ld-danger)]/30"
          />
        )}

        {/* Annotation drawing canvas */}
        <canvas
          ref={canvasRef}
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full",
            privacyHidden && "hidden"
          )}
        />
      </div>
    </div>
  );
}
