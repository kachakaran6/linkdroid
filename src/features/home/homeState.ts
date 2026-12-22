import type {
  AdbStatus,
  AndroidDevice,
  AppError,
  SessionState,
} from "@/types/linkdroid";

export type HomeState =
  | "NoPhone"
  | "NeedsDebugging"
  | "WaitingAllow"
  | "Installing"
  | "Ready"
  | "Live"
  | "Error";

export interface HomeStateInput {
  adbStatus: AdbStatus | null;
  devices: AndroidDevice[];
  selectedDeviceId: string | null;
  session: SessionState | null;
  lastError: AppError | null;
  isInstalling?: boolean;
  needsDebuggingHint?: boolean;
}

export type ChecklistStepStatus = "done" | "active" | "pending";

export interface ChecklistStep {
  id: "cable" | "debug" | "allow" | "share";
  label: string;
  status: ChecklistStepStatus;
}

/**
 * Pure derivation of the single adaptive Home state from existing device/session state.
 * Order matters: active errors (except browser preview) take precedence, then live/installing,
 * then device readiness states.
 */
export function deriveHomeState(input: HomeStateInput): HomeState {
  const {
    adbStatus,
    devices,
    selectedDeviceId,
    session,
    lastError,
    isInstalling = false,
    needsDebuggingHint = false,
  } = input;

  if (lastError && lastError.code !== "UNSUPPORTED_FEATURE") {
    return "Error";
  }

  const activeDevice =
    (selectedDeviceId && devices.find((d) => d.id === selectedDeviceId)) ||
    devices[0] ||
    null;

  if (session?.status === "active" || activeDevice?.status === "streaming") {
    return "Live";
  }

  if (isInstalling || session?.status === "starting") {
    return "Installing";
  }

  if (activeDevice?.status === "connected") {
    return "Ready";
  }

  if (activeDevice?.status === "unauthorized") {
    return "WaitingAllow";
  }

  if (activeDevice?.status === "error") {
    return "Error";
  }

  if (needsDebuggingHint || (adbStatus !== null && !adbStatus.available)) {
    return "NeedsDebugging";
  }

  return "NoPhone";
}

/**
 * Maps a derived HomeState to the four COPY-DECK checklist rows.
 */
export function getChecklistSteps(state: HomeState): ChecklistStep[] {
  const labels: Array<{ id: ChecklistStep["id"]; label: string }> = [
    { id: "cable", label: "Cable" },
    { id: "debug", label: "USB debugging" },
    { id: "allow", label: "Allow on phone" },
    { id: "share", label: "Start sharing" },
  ];

  const statuses: Record<HomeState, ChecklistStepStatus[]> = {
    NoPhone: ["active", "pending", "pending", "pending"],
    NeedsDebugging: ["done", "active", "pending", "pending"],
    WaitingAllow: ["done", "done", "active", "pending"],
    Installing: ["done", "done", "done", "active"],
    Ready: ["done", "done", "done", "active"],
    Live: ["done", "done", "done", "done"],
    Error: ["done", "done", "pending", "pending"],
  };

  const rowStatuses = statuses[state];
  return labels.map((item, idx) => ({
    ...item,
    status: rowStatuses[idx],
  }));
}
