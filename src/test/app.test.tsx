import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { App } from "@/app/App";
import { formatBytes, formatDuration } from "@/lib/utils";
import { normalizeAppError } from "@/services/native-api";
import { DEFAULT_PREFERENCES, useAppStore } from "@/stores/useAppStore";

vi.mock("@/services/native-api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/native-api")>();
  return {
    ...actual,
    nativeApi: {
      ...actual.nativeApi,
      getAdbStatus: vi.fn().mockResolvedValue({
        available: false,
        scrcpyAvailable: false,
        error: "ADB not found",
      }),
      listDevices: vi.fn().mockResolvedValue([]),
      getPreferences: vi.fn().mockResolvedValue({
        theme: "system",
        alwaysOnTop: false,
        startInMeetingMode: false,
        captureDirectory: "C:\\Users\\Public\\Pictures\\LinkDroid",
        defaultStreamConfig: {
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
        phoneWindowLayout: {
          x: null,
          y: null,
          width: 420,
          height: 820,
          alwaysOnTop: false,
          borderless: false,
          compact: false,
        },
        onboardingCompleted: true,
      }),
      updatePreferences: vi.fn().mockImplementation(async (p) => p),
    },
  };
});

describe("LinkDroid utilities", () => {
  it("formats bytes and duration accurately", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatDuration(65)).toBe("01:05");
  });

  it("normalizes structured and unknown errors", () => {
    const structured = normalizeAppError({
      code: "DEVICE_UNAUTHORIZED",
      message: "Allow USB debugging",
      recoverable: true,
    });
    expect(structured.code).toBe("DEVICE_UNAUTHORIZED");

    const generic = normalizeAppError(new Error("boom"));
    expect(generic.code).toBe("INTERNAL_ERROR");
    expect(generic.message).toBe("boom");
  });
});

describe("LinkDroid store and UI", () => {
  beforeEach(() => {
    useAppStore.setState({
      screen: "devices",
      adbStatus: {
        available: false,
        scrcpyAvailable: false,
        error: "ADB not found",
      },
      devices: [],
      devicesLoading: false,
      selectedDeviceId: null,
      session: null,
      lastError: null,
      preferences: { ...DEFAULT_PREFERENCES, onboardingCompleted: true },
      privacyHidden: false,
      isRecording: false,
      recordingConfirmOpen: false,
    });
  });

  it("renders Device Dashboard with missing ADB guidance when ADB is unavailable", async () => {
    render(<App />);
    expect(screen.getByText("Device Dashboard")).toBeInTheDocument();
    expect(await screen.findByText("ADB Not Found on Windows")).toBeInTheDocument();
    expect(await screen.findByText("No Android Devices Connected")).toBeInTheDocument();
  });

  it("navigates to Meeting Mode and toggles Privacy Hide", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Meeting Mode" }));
    expect(
      screen.getByText(
        "Presentation-ready phone stage with annotations, touch highlights, and instant privacy hide."
      )
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Privacy Hide" }));
    expect(screen.getByText("Privacy Hide Active")).toBeInTheDocument();
  });

  it("displays unauthorized device state accurately", async () => {
    const { nativeApi } = await import("@/services/native-api");
    vi.mocked(nativeApi.getAdbStatus).mockResolvedValueOnce({
      available: true,
      scrcpyAvailable: true,
      version: "ADB 1.0.41",
    });
    vi.mocked(nativeApi.listDevices).mockResolvedValueOnce([
      {
        id: "RF8M90TEST",
        model: "Pixel 8",
        status: "unauthorized",
      },
    ]);

    render(<App />);
    expect((await screen.findAllByText("Waiting for authorization")).length).toBeGreaterThan(0);
    expect(await screen.findByRole("button", { name: /Open Workspace/i })).toBeDisabled();
  });

  it("requires explicit confirmation before starting recording", () => {
    useAppStore.setState({
      screen: "mirroring",
      adbStatus: { available: true, scrcpyAvailable: true },
      devices: [{ id: "DEV1", model: "Galaxy S24", status: "connected" }],
      selectedDeviceId: "DEV1",
    });

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Record" }));
    expect(screen.getByText("Start Local Screen Recording?")).toBeInTheDocument();
  });
});
