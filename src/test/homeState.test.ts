import { describe, expect, it } from "vitest";
import { deriveHomeState, getChecklistSteps } from "@/features/home/homeState";

describe("deriveHomeState", () => {
  const baseInput = {
    adbStatus: { available: true, scrcpyAvailable: true },
    devices: [],
    selectedDeviceId: null,
    session: null,
    lastError: null,
  };

  it("returns NoPhone when no devices are present and tooling is available", () => {
    expect(deriveHomeState(baseInput)).toBe("NoPhone");
  });

  it("ignores browser preview UNSUPPORTED_FEATURE error", () => {
    expect(
      deriveHomeState({
        ...baseInput,
        lastError: {
          code: "UNSUPPORTED_FEATURE",
          message: "Preview mode",
          recoverable: true,
        },
      })
    ).toBe("NoPhone");
  });

  it("returns NeedsDebugging when ADB is unavailable or hint is set", () => {
    expect(
      deriveHomeState({
        ...baseInput,
        adbStatus: { available: false, scrcpyAvailable: false },
      })
    ).toBe("NeedsDebugging");

    expect(
      deriveHomeState({
        ...baseInput,
        needsDebuggingHint: true,
      })
    ).toBe("NeedsDebugging");
  });

  it("returns WaitingAllow for an unauthorized device", () => {
    expect(
      deriveHomeState({
        ...baseInput,
        devices: [{ id: "DEV1", model: "Pixel 7", status: "unauthorized" }],
      })
    ).toBe("WaitingAllow");
  });

  it("returns Installing when session is starting or isInstalling is true", () => {
    expect(
      deriveHomeState({
        ...baseInput,
        devices: [{ id: "DEV1", model: "Pixel 7", status: "connected" }],
        isInstalling: true,
      })
    ).toBe("Installing");

    expect(
      deriveHomeState({
        ...baseInput,
        devices: [{ id: "DEV1", model: "Pixel 7", status: "connected" }],
        session: {
          sessionId: "s1",
          deviceId: "DEV1",
          status: "starting",
          startedAt: Date.now(),
          streamConfig: {
            maxSize: 1920,
            maxFps: 60,
            videoBitrateMbps: 8,
            codec: "h264",
            orientation: "auto",
            showTouches: false,
            stayAwake: true,
            turnScreenOff: false,
            audioEnabled: false,
          },
          engineMode: "usb",
        },
      })
    ).toBe("Installing");
  });

  it("returns Ready when a device is connected", () => {
    expect(
      deriveHomeState({
        ...baseInput,
        devices: [{ id: "DEV1", model: "Pixel 7", status: "connected" }],
        selectedDeviceId: "DEV1",
      })
    ).toBe("Ready");
  });

  it("returns Live when session is active", () => {
    expect(
      deriveHomeState({
        ...baseInput,
        devices: [{ id: "DEV1", model: "Pixel 7", status: "connected" }],
        session: {
          sessionId: "s1",
          deviceId: "DEV1",
          status: "active",
          startedAt: Date.now(),
          streamConfig: {
            maxSize: 1920,
            maxFps: 60,
            videoBitrateMbps: 8,
            codec: "h264",
            orientation: "auto",
            showTouches: false,
            stayAwake: true,
            turnScreenOff: false,
            audioEnabled: false,
          },
          engineMode: "usb",
        },
      })
    ).toBe("Live");
  });

  it("returns Error when a real error is present", () => {
    expect(
      deriveHomeState({
        ...baseInput,
        lastError: {
          code: "STREAM_START_FAILED",
          message: "Failed to start",
          recoverable: true,
        },
      })
    ).toBe("Error");
  });
});

describe("getChecklistSteps", () => {
  it("returns four steps in COPY-DECK order", () => {
    const steps = getChecklistSteps("NoPhone");
    expect(steps.map((s) => s.label)).toEqual([
      "Cable",
      "USB debugging",
      "Allow on phone",
      "Start sharing",
    ]);
    expect(steps.map((s) => s.status)).toEqual([
      "active",
      "pending",
      "pending",
      "pending",
    ]);
  });

  it("marks all steps done in Live state", () => {
    expect(getChecklistSteps("Live").every((s) => s.status === "done")).toBe(
      true
    );
  });

  it("advances active row cleanly through setup states", () => {
    expect(getChecklistSteps("NeedsDebugging").map((s) => s.status)).toEqual([
      "done",
      "active",
      "pending",
      "pending",
    ]);
    expect(getChecklistSteps("WaitingAllow").map((s) => s.status)).toEqual([
      "done",
      "done",
      "active",
      "pending",
    ]);
    expect(getChecklistSteps("Ready").map((s) => s.status)).toEqual([
      "done",
      "done",
      "done",
      "active",
    ]);
  });
});
