import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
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
      screen: "home",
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

  it("renders adaptive Home screen with setup checklist when no device is connected", async () => {
    render(<App />);
    expect(
      await screen.findByText("Turn on USB debugging")
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Setup checklist")).toBeInTheDocument();
    expect(
      screen.getByText("About 90 seconds. Android only. No account.")
    ).toBeInTheDocument();
  });

  it("navigates to Live, toggles Meeting mode, and toggles Privacy Hide", async () => {
    render(<App />);
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole(
        "button",
        { name: "Live" }
      )
    );
    const toolbar = screen.getByRole("toolbar", { name: "Live controls" });
    expect(within(toolbar).getAllByRole("button")).toHaveLength(9);

    fireEvent.click(within(toolbar).getByRole("button", { name: "Meeting mode" }));
    expect(screen.getByText("Share in your meeting")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));

    fireEvent.click(
      within(toolbar).getByRole("button", { name: "Hide phone screen" })
    );
    expect(screen.getByText("Phone screen hidden")).toBeInTheDocument();
  });

  it("opens the More menu with secondary controls", () => {
    useAppStore.setState({ screen: "live" });
    render(<App />);
    const toolbar = screen.getByRole("toolbar", { name: "Live controls" });
    fireEvent.click(within(toolbar).getByRole("button", { name: "More" }));
    const menu = screen.getByRole("menu", { name: "More controls" });
    expect(within(menu).getByRole("menuitem", { name: "Volume up" })).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "Volume down" })).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "Text input" })).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "Clipboard push" })).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "Clear drawings" })).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "Settings" })).toBeInTheDocument();
  });

  it("displays WaitingAllow state accurately for an unauthorized device", async () => {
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
    expect(
      await screen.findByText("Tap Allow on your phone")
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Connect" })
    ).not.toBeInTheDocument();
  });

  it("requires explicit confirmation before starting recording", () => {
    useAppStore.setState({
      screen: "live",
      adbStatus: { available: true, scrcpyAvailable: true },
      devices: [{ id: "DEV1", model: "Galaxy S24", status: "connected" }],
      selectedDeviceId: "DEV1",
    });

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Record" }));
    expect(screen.getByText("Start recording?")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Your phone screen will be saved on this computer. Nothing is uploaded."
      )
    ).toBeInTheDocument();
  });
});
