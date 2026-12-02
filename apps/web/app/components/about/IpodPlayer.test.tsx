import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => true,
  };
});

import { IpodPlayer, formatTrackTime, type TrackItem } from "./IpodPlayer";

const sampleTracks: TrackItem[] = [
  {
    id: "6815569646",
    title: "Rollercoaster",
    artist: "IV OF SPADES",
    album: "Rollercoaster - Single",
    artworkUrl: "https://example.com/rollercoaster.jpg",
    previewUrl: "https://example.com/rollercoaster.m4a",
    durationSec: 30,
    note: "",
  },
  {
    id: "6804744599",
    title: "I'm gonna TOESA",
    artist: "SOYEON",
    album: "TOESA - Single",
    artworkUrl: "https://example.com/toesa.jpg",
    previewUrl: "https://example.com/toesa.m4a",
    durationSec: 30,
    note: "No, I'm not actually quitting my job.",
  },
];

describe("IpodPlayer", () => {
  let playMock: ReturnType<typeof vi.fn>;
  let pauseMock: ReturnType<typeof vi.fn>;
  let originalPlayDescriptor: PropertyDescriptor | undefined;
  let originalPauseDescriptor: PropertyDescriptor | undefined;

  beforeEach(() => {
    originalPlayDescriptor = Object.getOwnPropertyDescriptor(
      HTMLMediaElement.prototype,
      "play",
    );
    originalPauseDescriptor = Object.getOwnPropertyDescriptor(
      HTMLMediaElement.prototype,
      "pause",
    );

    playMock = vi.fn().mockResolvedValue(undefined);
    pauseMock = vi.fn();

    Object.defineProperty(HTMLMediaElement.prototype, "play", {
      configurable: true,
      value: playMock,
    });
    Object.defineProperty(HTMLMediaElement.prototype, "pause", {
      configurable: true,
      value: pauseMock,
    });
  });

  afterEach(() => {
    if (originalPlayDescriptor) {
      Object.defineProperty(
        HTMLMediaElement.prototype,
        "play",
        originalPlayDescriptor,
      );
    } else {
      Reflect.deleteProperty(HTMLMediaElement.prototype, "play");
    }

    if (originalPauseDescriptor) {
      Object.defineProperty(
        HTMLMediaElement.prototype,
        "pause",
        originalPauseDescriptor,
      );
    } else {
      Reflect.deleteProperty(HTMLMediaElement.prototype, "pause");
    }

    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("formats mm:ss timestamps cleanly", () => {
    expect(formatTrackTime(0)).toBe("0:00");
    expect(formatTrackTime(8)).toBe("0:08");
    expect(formatTrackTime(30)).toBe("0:30");
    expect(formatTrackTime(Number.NaN)).toBe("0:00");
  });

  it("loads tracks from /api/tracks and starts paused without autoplaying", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    const { container } = render(<IpodPlayer />);

    expect(screen.getByText(/LOADING TRACKS/i)).toBeInTheDocument();
    const statusRow = screen.getByText("LOADING").parentElement;
    expect(statusRow?.querySelector("svg")).toHaveClass(
      "size-3",
      "text-tertiary",
    );

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    expect(screen.getByText("IV OF SPADES")).toBeInTheDocument();
    expect(screen.getByText("01 / 02")).toBeInTheDocument();
    expect(screen.getByText("STANDBY")).toBeInTheDocument();
    expect(playMock).not.toHaveBeenCalled();
    expect(container.querySelector('[data-slot="card"]')).toBeNull();
    expect(container.querySelector("h2")).toBeNull();
  });

  it("toggles play/pause, switches tracks with notes, and toggles mute", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    const { container } = render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    const playButton = screen.getByRole("button", { name: "Play track" });
    fireEvent.click(playButton);
    await waitFor(() => {
      expect(playMock).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByText("NOW PLAYING")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next track" }));
    await waitFor(() => {
      expect(screen.getByText("I'm gonna TOESA")).toBeInTheDocument();
    });
    expect(screen.getByText("SOYEON")).toBeInTheDocument();
    expect(
      screen.getByText("No, I'm not actually quitting my job."),
    ).toBeInTheDocument();
    expect(screen.getByText("02 / 02")).toBeInTheDocument();
    expect(screen.getByTestId("ipod-track-stage")).toHaveAttribute(
      "data-slide-direction",
      "1",
    );

    const muteButton = screen.getByRole("button", { name: "Mute audio" });
    fireEvent.click(muteButton);
    const audio = container.querySelector("audio");
    expect(audio?.muted).toBe(true);
    expect(
      screen.getByRole("button", { name: "Unmute audio" }),
    ).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Previous track" }));
    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });
    expect(screen.getByTestId("ipod-track-stage")).toHaveAttribute(
      "data-slide-direction",
      "-1",
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Pause current track" }),
    );
    expect(pauseMock).toHaveBeenCalled();
  });

  it("shows unavailable state and retries on /api/tracks failure", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 502 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Preview unavailable")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("enforces accessible click-wheel targets, artwork fallback, seeking, and track end advance", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    const { container } = render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    const wheelButtons = [
      screen.getByRole("button", { name: "Mute audio" }),
      screen.getByRole("button", { name: "Previous track" }),
      screen.getByRole("button", { name: "Next track" }),
      screen.getByRole("button", { name: "Play track" }),
      screen.getByRole("button", { name: "Play current track" }),
    ];
    for (const button of wheelButtons) {
      expect(button).toHaveAttribute("type", "button");
      expect(button).toHaveClass("min-h-11", "min-w-11");
    }

    const artwork = screen.getByAltText("Rollercoaster album cover");
    fireEvent.error(artwork);
    expect(
      screen.queryByAltText("Rollercoaster album cover"),
    ).not.toBeInTheDocument();

    const seekSlider = screen.getByRole("slider", {
      name: "Seek track position",
    });
    expect(seekSlider).toHaveClass("h-11", "-my-3.5");
    fireEvent.change(seekSlider, { target: { value: "12" } });
    const audio = container.querySelector("audio")!;
    expect(audio.currentTime).toBe(12);
    expect(screen.getByText("0:12")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Play track" }));
    fireEvent.ended(audio);

    await waitFor(() => {
      expect(screen.getByText("I'm gonna TOESA")).toBeInTheDocument();
      expect(playMock).toHaveBeenCalledTimes(2);
    });

    fireEvent.ended(audio);
    expect(screen.getByText("STANDBY")).toBeInTheDocument();
  });

  it("ignores stale AbortError play rejections across track switches while handling NotAllowedError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    let rejectFirstPlay!: (reason?: unknown) => void;
    const firstPlayPromise = new Promise<void>((_, reject) => {
      rejectFirstPlay = reject;
    });

    playMock
      .mockReturnValueOnce(firstPlayPromise)
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(
        new DOMException("Playback not allowed", "NotAllowedError"),
      );

    render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Play track" }));
    expect(screen.getByText("NOW PLAYING")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next track" }));
    await waitFor(() => {
      expect(playMock).toHaveBeenCalledTimes(2);
    });
    expect(screen.getByText("I'm gonna TOESA")).toBeInTheDocument();

    await act(async () => {
      rejectFirstPlay(
        new DOMException(
          "The play() request was interrupted by a new load request.",
          "AbortError",
        ),
      );
      await Promise.resolve();
    });

    expect(screen.getByText("NOW PLAYING")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pause track" }));
    expect(screen.getByText("STANDBY")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Play track" }));
    await waitFor(() => {
      expect(playMock).toHaveBeenCalledTimes(3);
      expect(screen.getByText("STANDBY")).toBeInTheDocument();
    });
  });

  it("ignores track step actions when only one track is loaded", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: [sampleTracks[0]] }),
      }),
    );

    render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Play track" }));
    await waitFor(() => {
      expect(playMock).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole("button", { name: "Next track" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous track" }));

    expect(screen.getByText("01 / 01")).toBeInTheDocument();
    expect(playMock).toHaveBeenCalledTimes(1);
  });

  it("fades audio out before switching playing tracks and fades the next track in", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    const { container } = render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    const audio = container.querySelector("audio")!;

    fireEvent.click(screen.getByRole("button", { name: "Play track" }));
    await waitFor(() => {
      expect(audio.volume).toBe(1);
    });

    fireEvent.click(screen.getByRole("button", { name: "Next track" }));
    expect(screen.getByText("Rollercoaster")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("I'm gonna TOESA")).toBeInTheDocument();
      expect(playMock).toHaveBeenCalledTimes(2);
    });

    await waitFor(() => {
      expect(audio.volume).toBe(1);
    });
  });

  it("flashes the LCD volume bar on mute toggle, adjusts volume via the LCD slider, and respects that volume during play fades", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    const { container } = render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    const audio = container.querySelector("audio")!;

    fireEvent.click(screen.getByRole("button", { name: "Mute audio" }));
    const volumeSlider = screen.getByRole("slider", { name: "Volume" });
    expect(volumeSlider).toHaveValue("0");
    expect(screen.getByText("MUTED")).toBeInTheDocument();

    fireEvent.change(volumeSlider, { target: { value: "40" } });
    expect(audio.muted).toBe(false);
    expect(audio.volume).toBeCloseTo(0.4, 2);
    expect(screen.getByText("40%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Play track" }));
    await waitFor(() => {
      expect(playMock).toHaveBeenCalledTimes(1);
      expect(audio.volume).toBeCloseTo(0.4, 2);
    });
  });

  it("keeps the LCD volume bar pinned while hovered or focused after pointer release, and closes 2000ms after all pins clear", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    vi.useFakeTimers();
    try {
      fireEvent.click(screen.getByRole("button", { name: "Mute audio" }));
      const volumeBar = screen.getByTestId("ipod-volume-bar");
      const volumeSlider = screen.getByRole("slider", { name: "Volume" });

      fireEvent.mouseEnter(volumeBar);
      fireEvent.focus(volumeSlider);
      fireEvent.pointerDown(volumeSlider);
      fireEvent.pointerUp(volumeSlider);

      act(() => {
        vi.advanceTimersByTime(2500);
      });
      expect(screen.getByTestId("ipod-volume-bar")).toBeInTheDocument();

      fireEvent.mouseLeave(volumeBar);
      act(() => {
        vi.advanceTimersByTime(2500);
      });
      expect(screen.getByTestId("ipod-volume-bar")).toBeInTheDocument();

      fireEvent.blur(volumeSlider);
      act(() => {
        vi.advanceTimersByTime(1999);
      });
      expect(screen.getByTestId("ipod-volume-bar")).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(screen.queryByTestId("ipod-volume-bar")).not.toBeInTheDocument();
      expect(screen.getByTestId("ipod-seek-bar")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("clears the pointer pin when pointerup occurs outside the LCD volume bar", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    vi.useFakeTimers();
    try {
      fireEvent.click(screen.getByRole("button", { name: "Mute audio" }));
      const volumeSlider = screen.getByRole("slider", { name: "Volume" });

      fireEvent.pointerDown(volumeSlider);
      act(() => {
        vi.advanceTimersByTime(2500);
      });
      expect(screen.getByTestId("ipod-volume-bar")).toBeInTheDocument();

      // Pointer released outside the volume bar (e.g. on document.body)
      fireEvent.pointerUp(document.body);

      act(() => {
        vi.advanceTimersByTime(2000);
      });
      expect(screen.queryByTestId("ipod-volume-bar")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("adjusts volume via circular Click Wheel drag without triggering wheel buttons on release", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    const { container } = render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    const wheel = screen.getByTestId("ipod-click-wheel");
    vi.spyOn(wheel, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 192,
      height: 192,
      right: 192,
      bottom: 192,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const audio = container.querySelector("audio")!;
    expect(audio.volume).toBe(1);

    // Drag counter-clockwise from 12 o'clock (96, 20) to 9 o'clock (20, 96) => -90 deg
    fireEvent.pointerDown(wheel, { clientX: 96, clientY: 20, pointerId: 1 });
    fireEvent.pointerMove(wheel, { clientX: 20, clientY: 96, pointerId: 1 });
    fireEvent.pointerUp(wheel, { clientX: 20, clientY: 96, pointerId: 1 });

    // Synthetic click after drag must not step tracks
    const prevButton = screen.getByRole("button", { name: "Previous track" });
    fireEvent.click(prevButton);
    expect(screen.getByText("Rollercoaster")).toBeInTheDocument();

    // 90 deg / 300 deg = 0.30 reduction -> volume ~ 0.70
    expect(audio.volume).toBeCloseTo(0.7, 2);
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveValue("70");

    // Drag clockwise from 9 o'clock (20, 96) to 12 o'clock (96, 20) => +90 deg
    fireEvent.pointerDown(wheel, { clientX: 20, clientY: 96, pointerId: 2 });
    fireEvent.pointerMove(wheel, { clientX: 96, clientY: 20, pointerId: 2 });
    fireEvent.pointerUp(wheel, { clientX: 96, clientY: 20, pointerId: 2 });

    expect(audio.volume).toBeCloseTo(1, 2);
  });

  it("allows small pointer taps under the drag threshold to click wheel buttons normally", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    const wheel = screen.getByTestId("ipod-click-wheel");
    vi.spyOn(wheel, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 192,
      height: 192,
      right: 192,
      bottom: 192,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const nextButton = screen.getByRole("button", { name: "Next track" });
    fireEvent.pointerDown(nextButton, {
      clientX: 170,
      clientY: 96,
      pointerId: 1,
    });
    fireEvent.pointerMove(nextButton, {
      clientX: 172,
      clientY: 98,
      pointerId: 1,
    });
    fireEvent.pointerUp(nextButton, {
      clientX: 172,
      clientY: 98,
      pointerId: 1,
    });
    fireEvent.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText("I'm gonna TOESA")).toBeInTheDocument();
    });
  });

  it("supports focus-scoped mouse wheel and keyboard volume stepping with 2s auto-revert", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    const { container } = render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    const wheel = screen.getByTestId("ipod-click-wheel");
    const muteButton = screen.getByRole("button", { name: "Mute audio" });
    const audio = container.querySelector("audio")!;

    // Unfocused wheel scroll should not intercept or open volume bar
    fireEvent.wheel(wheel, { deltaY: 120 });
    expect(
      screen.queryByRole("slider", { name: "Volume" }),
    ).not.toBeInTheDocument();

    vi.useFakeTimers();
    try {
      muteButton.focus();

      // Focused wheel scroll down decreases volume by 5%
      fireEvent.wheel(wheel, { deltaY: 120 });
      expect(audio.volume).toBeCloseTo(0.95, 2);
      expect(screen.getByRole("slider", { name: "Volume" })).toHaveValue("95");

      // Keyboard ArrowDown steps volume down another 5%
      fireEvent.keyDown(muteButton, { key: "ArrowDown" });
      expect(audio.volume).toBeCloseTo(0.9, 2);
      expect(screen.getByRole("slider", { name: "Volume" })).toHaveValue("90");

      // After 2000ms of inactivity, LCD reverts to the seek bar
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      expect(
        screen.queryByRole("slider", { name: "Volume" }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole("slider", { name: "Seek track position" }),
      ).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("clears pre-threshold Click Wheel pointer state when pointerup occurs outside the wheel", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    const { container } = render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    const wheel = screen.getByTestId("ipod-click-wheel");
    vi.spyOn(wheel, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 192,
      height: 192,
      right: 192,
      bottom: 192,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const audio = container.querySelector("audio")!;
    expect(audio.volume).toBe(1);

    // Press on wheel ring at 12 o'clock (96, 20), move < 6px, then release outside wheel on window
    fireEvent.pointerDown(wheel, { clientX: 96, clientY: 20, pointerId: 1 });
    fireEvent.pointerMove(wheel, { clientX: 98, clientY: 21, pointerId: 1 });
    fireEvent.pointerUp(window, { clientX: 98, clientY: 21, pointerId: 1 });

    // Later unpressed pointermove across the wheel must not scrub or change volume
    fireEvent.pointerMove(wheel, { clientX: 20, clientY: 96, pointerId: 1 });
    expect(audio.volume).toBe(1);
    expect(
      screen.queryByRole("slider", { name: "Volume" }),
    ).not.toBeInTheDocument();
  });

  it("steps down cleanly from 30% to 0% without float drift and restores last non-zero volume on unmute", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ tracks: sampleTracks }),
      }),
    );

    const { container } = render(<IpodPlayer />);

    await waitFor(() => {
      expect(screen.getByText("Rollercoaster")).toBeInTheDocument();
    });

    const audio = container.querySelector("audio")!;
    const muteButton = screen.getByRole("button", { name: "Mute audio" });

    // Open volume bar and set volume to 30%
    fireEvent.click(muteButton);
    const volumeSlider = screen.getByRole("slider", { name: "Volume" });
    fireEvent.change(volumeSlider, { target: { value: "30" } });
    expect(audio.volume).toBeCloseTo(0.3, 5);
    expect(screen.getByText("30%")).toBeInTheDocument();

    // Focus wheel button and step down 6 times with ArrowDown (6 * 0.05 = 0.30)
    const wheelMuteButton = screen.getByRole("button", { name: "Mute audio" });
    wheelMuteButton.focus();
    for (let i = 0; i < 6; i += 1) {
      fireEvent.keyDown(wheelMuteButton, { key: "ArrowDown" });
    }

    expect(audio.volume).toBe(0);
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveValue("0");

    const unmuteButton = screen.getByRole("button", { name: "Unmute audio" });
    expect(unmuteButton).toHaveAttribute("aria-pressed", "true");

    // Clicking Unmute audio restores the last non-zero step (0.05 / 5%)
    fireEvent.click(unmuteButton);
    expect(audio.volume).toBeCloseTo(0.05, 5);
    expect(screen.getByText("5%")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveValue("5");
    expect(screen.getByRole("button", { name: "Mute audio" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});
