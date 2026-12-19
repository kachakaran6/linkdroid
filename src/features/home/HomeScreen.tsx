import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Circle,
  Loader2,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  deriveHomeState,
  getChecklistSteps,
  type HomeState,
} from "@/features/home/homeState";
import { useAppStore } from "@/stores/useAppStore";

const AUTO_CONNECT_KEY = "linkdroid:connect-automatically";
const FIRST_SUCCESS_KEY = "linkdroid:has-connected-before";

const ALL_DEV_STATES: HomeState[] = [
  "NoPhone",
  "NeedsDebugging",
  "WaitingAllow",
  "Installing",
  "Ready",
  "Live",
  "Error",
];

function readAutoConnect(): boolean {
  if (typeof window === "undefined") return false;
  const stored = window.localStorage.getItem(AUTO_CONNECT_KEY);
  if (stored !== null) return stored === "true";
  return window.localStorage.getItem(FIRST_SUCCESS_KEY) === "true";
}

function getInitialDevOverride(): HomeState | null {
  if (!import.meta.env.DEV || typeof window === "undefined") return null;
  const param = new URLSearchParams(window.location.search).get("homeState");
  if (param && ALL_DEV_STATES.includes(param as HomeState)) {
    return param as HomeState;
  }
  return null;
}

export function HomeScreen() {
  const adbStatus = useAppStore((s) => s.adbStatus);
  const devices = useAppStore((s) => s.devices);
  const selectedDeviceId = useAppStore((s) => s.selectedDeviceId);
  const session = useAppStore((s) => s.session);
  const isInstalling = useAppStore((s) => s.isInstalling);
  const lastError = useAppStore((s) => s.lastError);
  const startMirroring = useAppStore((s) => s.startMirroring);
  const refreshAdbAndDevices = useAppStore((s) => s.refreshAdbAndDevices);
  const clearError = useAppStore((s) => s.clearError);
  const setScreen = useAppStore((s) => s.setScreen);

  const [devOverride, setDevOverride] = useState<HomeState | null>(
    getInitialDevOverride
  );
  const [showHelpLink, setShowHelpLink] = useState(false);
  const [helpExpanded, setHelpExpanded] = useState(false);
  const [connectAutomatically] = useState<boolean>(readAutoConnect);
  const autoConnectAttemptedRef = useRef<string | null>(null);

  const derivedState = useMemo(
    () =>
      deriveHomeState({
        adbStatus,
        devices,
        selectedDeviceId,
        session,
        lastError,
        isInstalling,
      }),
    [adbStatus, devices, selectedDeviceId, session, lastError, isInstalling]
  );

  const homeState: HomeState = devOverride ?? derivedState;
  const activeDevice =
    (selectedDeviceId && devices.find((d) => d.id === selectedDeviceId)) ||
    devices[0] ||
    null;
  const deviceName =
    activeDevice?.model ||
    (devOverride === "Ready" || devOverride === "Live" ? "Pixel 7" : "Your phone");

  const steps = useMemo(() => getChecklistSteps(homeState), [homeState]);

  // Remember first successful connection so auto-connect defaults ON next time
  useEffect(() => {
    if (derivedState === "Live" && typeof window !== "undefined") {
      window.localStorage.setItem(FIRST_SUCCESS_KEY, "true");
      if (window.localStorage.getItem(AUTO_CONNECT_KEY) === null) {
        window.localStorage.setItem(AUTO_CONNECT_KEY, "true");
      }
    }
  }, [derivedState]);

  // Auto-connect in Ready when "Connect automatically" is enabled
  useEffect(() => {
    if (devOverride) return;
    if (derivedState !== "Ready" || !connectAutomatically || !activeDevice) {
      return;
    }
    if (autoConnectAttemptedRef.current === activeDevice.id) return;
    autoConnectAttemptedRef.current = activeDevice.id;
    void startMirroring();
  }, [derivedState, connectAutomatically, activeDevice, devOverride, startMirroring]);

  // Show "Show me how" after 20 seconds in NoPhone or NeedsDebugging
  useEffect(() => {
    if (homeState !== "NoPhone" && homeState !== "NeedsDebugging") {
      setShowHelpLink(false);
      setHelpExpanded(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShowHelpLink(true);
    }, 20_000);
    return () => window.clearTimeout(timer);
  }, [homeState]);

  const copy = useMemo(() => {
    switch (homeState) {
      case "NoPhone":
        return {
          title: "Connect your phone",
          sub: "Plug in a USB cable. We'll take it from there.",
        };
      case "NeedsDebugging":
        return {
          title: "Turn on USB debugging",
          sub: 'Open Settings and search "Build number". Tap it 7 times, then switch on USB debugging.',
        };
      case "WaitingAllow":
        return {
          title: "Tap Allow on your phone",
          sub: 'Tick "Always allow" so you only do this once.',
        };
      case "Installing":
        return {
          title: "Setting up your phone…",
          sub: "This takes a few seconds.",
        };
      case "Ready":
        return {
          title: `${deviceName} is ready`,
          sub: "Your screen stays on the cable. Nothing goes online.",
        };
      case "Live":
        return {
          title: `${deviceName} · Live`,
          sub: "Your phone is connected.",
        };
      case "Error":
        return {
          title: "Something interrupted the connection",
          sub: "We're ready when you are.",
        };
    }
  }, [homeState, deviceName]);

  const ringState =
    homeState === "NoPhone" ||
    homeState === "NeedsDebugging" ||
    homeState === "WaitingAllow"
      ? "waiting"
      : homeState === "Ready"
        ? "ready"
        : homeState === "Live"
          ? "live"
          : homeState === "Error"
            ? "error"
            : "installing";

  const handleTryAgain = () => {
    clearError();
    void refreshAdbAndDevices();
  };

  const handleConnect = () => {
    void startMirroring();
  };

  return (
    <div className="mx-auto flex min-h-full max-w-4xl flex-col justify-center py-6">
      <div className="flex flex-col items-center gap-10 md:flex-row md:items-center md:justify-center md:gap-14">
        {/* Left: Glass StatusRing */}
        <div
          className={cn(
            "ld-glass ld-ring relative shrink-0 transition-all duration-[var(--ld-dur-state)] ease-[var(--ld-ease)]",
            ringState === "ready" &&
              "bg-[color-mix(in_srgb,var(--ld-accent)_16%,transparent)]",
            ringState === "live" &&
              "bg-[color-mix(in_srgb,var(--ld-success)_16%,transparent)]",
            ringState === "error" &&
              "bg-[color-mix(in_srgb,var(--ld-danger)_16%,transparent)]"
          )}
          data-state={ringState === "waiting" ? "waiting" : ringState}
          aria-hidden="true"
        >
          <div
            className={cn(
              "flex h-24 w-24 items-center justify-center rounded-full transition-colors duration-[var(--ld-dur-state)] ease-[var(--ld-ease)]",
              ringState === "ready"
                ? "bg-[color-mix(in_srgb,var(--ld-accent)_22%,transparent)] text-[var(--ld-accent)]"
                : ringState === "live"
                  ? "bg-[color-mix(in_srgb,var(--ld-success)_22%,transparent)] text-[var(--ld-success)]"
                  : ringState === "error"
                    ? "bg-[color-mix(in_srgb,var(--ld-danger)_22%,transparent)] text-[var(--ld-danger)]"
                    : "bg-[color-mix(in_srgb,var(--ld-text)_6%,transparent)] text-[var(--ld-text-muted)]"
            )}
          >
            {homeState === "Installing" ? (
              <Loader2 className="h-10 w-10 animate-spin" />
            ) : homeState === "Error" ? (
              <AlertCircle className="h-10 w-10" />
            ) : (
              <Smartphone className="h-10 w-10" />
            )}
          </div>
        </div>

        {/* Right: Headline, Sub, Glass Checklist */}
        <div className="w-full max-w-md space-y-5">
          <div className="transition-all duration-[var(--ld-dur-state)] ease-[var(--ld-ease)]">
            <h1 className="text-[28px] leading-[34px] font-semibold tracking-tight text-[var(--ld-text)]">
              {copy.title}
            </h1>
            <p className="mt-1.5 text-[14px] leading-[20px] font-normal text-[var(--ld-text-muted)]">
              {copy.sub}
            </p>
          </div>

          {/* Checklist Glass Card */}
          <div className="ld-glass p-4">
            <ul className="space-y-1" aria-label="Setup checklist">
              {steps.map((step) => (
                <li
                  key={step.id}
                  className={cn(
                    "flex h-10 items-center justify-between rounded-[var(--ld-r-control)] px-2.5 text-[14px] transition-colors duration-[var(--ld-dur-state)] ease-[var(--ld-ease)]",
                    step.status === "active"
                      ? "bg-[color-mix(in_srgb,var(--ld-accent)_10%,transparent)] font-semibold text-[var(--ld-text)]"
                      : step.status === "done"
                        ? "font-normal text-[var(--ld-text)]"
                        : "font-normal text-[var(--ld-text-muted)]"
                  )}
                >
                  <span className="flex items-center gap-3">
                    {step.status === "done" ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--ld-success)_16%,transparent)] text-[var(--ld-success)]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    ) : step.status === "active" ? (
                      homeState === "Installing" ? (
                        <Loader2 className="h-5 w-5 animate-spin text-[var(--ld-accent)]" />
                      ) : (
                        <span className="flex h-5 w-5 items-center justify-center">
                          <span className="h-2.5 w-2.5 rounded-full bg-[var(--ld-accent)]" />
                        </span>
                      )
                    ) : (
                      <Circle className="h-5 w-5 text-[var(--ld-text-muted)]/50" />
                    )}
                    <span>{step.label}</span>
                  </span>

                  {step.status === "active" && homeState !== "Ready" && homeState !== "Error" && (
                    <span className="text-[12px] font-normal text-[var(--ld-text-muted)]">
                      waiting…
                    </span>
                  )}
                </li>
              ))}
            </ul>

            {homeState === "Installing" && (
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--ld-text)_8%,transparent)]">
                <div className="h-full w-2/3 animate-pulse rounded-full bg-[var(--ld-accent)]" />
              </div>
            )}
          </div>

          {/* Primary action slot (fixed min-height to prevent layout jump) */}
          <div className="min-h-[44px]">
          {homeState === "Ready" && (
            <button
              type="button"
              onClick={handleConnect}
              className="flex h-11 items-center justify-center rounded-[var(--ld-r-button)] bg-[var(--ld-accent)] px-6 text-[14px] font-semibold text-[var(--ld-on-accent)] shadow-[var(--ld-shadow-sm)] transition-transform duration-[var(--ld-dur-press)] ease-[var(--ld-ease)] hover:opacity-95 active:scale-[.98]"
            >
              Connect
            </button>
          )}

          {homeState === "Error" && (
            <button
              type="button"
              onClick={handleTryAgain}
              className="flex h-11 items-center justify-center rounded-[var(--ld-r-button)] bg-[var(--ld-accent)] px-6 text-[14px] font-semibold text-[var(--ld-on-accent)] shadow-[var(--ld-shadow-sm)] transition-transform duration-[var(--ld-dur-press)] ease-[var(--ld-ease)] hover:opacity-95 active:scale-[.98]"
            >
              Try again
            </button>
          )}

          {homeState === "Live" && (
            <button
              type="button"
              onClick={() => setScreen("live")}
              className="flex h-11 items-center justify-center rounded-[var(--ld-r-button)] bg-[color-mix(in_srgb,var(--ld-accent)_12%,transparent)] px-5 text-[14px] font-semibold text-[var(--ld-accent)] transition-transform duration-[var(--ld-dur-press)] ease-[var(--ld-ease)] hover:opacity-90 active:scale-[.98]"
            >
              Open live view
            </button>
          )}
          </div>

          {/* Inline "Show me how" after 20s in NoPhone / NeedsDebugging */}
          {(homeState === "NoPhone" || homeState === "NeedsDebugging") &&
            (showHelpLink || helpExpanded) && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setHelpExpanded((v) => !v)}
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--ld-accent)] hover:underline"
                >
                  Show me how
                  {helpExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>

                {helpExpanded && (
                  <p className="text-[13px] leading-[20px] font-normal text-[var(--ld-text-muted)]">
                    On your phone, open Settings and search &ldquo;Build number&rdquo;.
                    Tap it 7 times. Then search &ldquo;USB debugging&rdquo; and switch it on.
                  </p>
                )}
              </div>
            )}
        </div>
      </div>

      {/* Footer Hint */}
      <p className="mt-12 text-center text-[12px] font-normal text-[var(--ld-text-muted)]">
        About 90 seconds. Android only. No account.
      </p>

      {/* Dev-only state switcher for visual inspection & screenshots */}
      {import.meta.env.DEV && (
        <div
          aria-label="Dev state switcher"
          className="mt-6 flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => setDevOverride(null)}
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
              devOverride === null
                ? "bg-[var(--ld-accent)] text-[var(--ld-on-accent)]"
                : "bg-[color-mix(in_srgb,var(--ld-text)_6%,transparent)] text-[var(--ld-text-muted)] hover:text-[var(--ld-text)]"
            )}
          >
            Auto
          </button>
          {ALL_DEV_STATES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setDevOverride(st)}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                devOverride === st
                  ? "bg-[var(--ld-accent)] text-[var(--ld-on-accent)]"
                  : "bg-[color-mix(in_srgb,var(--ld-text)_6%,transparent)] text-[var(--ld-text-muted)] hover:text-[var(--ld-text)]"
              )}
            >
              {st}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
