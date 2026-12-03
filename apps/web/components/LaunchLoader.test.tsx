import { StrictMode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockUseReducedMotion = vi.fn(() => false);

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => mockUseReducedMotion(),
  };
});

import { LaunchLoader } from "./LaunchLoader";
import {
  INTRO_BOOT_COPY,
  INTRO_PENDING_VALUE,
  INTRO_STORAGE_KEY,
  INTRO_TIMINGS,
} from "./launch-loader-state";

describe("LaunchLoader", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    delete document.documentElement.dataset.intro;
    document.documentElement.style.overflow = "";
    mockUseReducedMotion.mockReturnValue(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("plays the 4-beat terminal sequence on first session visit and clears after completion", () => {
    document.documentElement.dataset.intro = INTRO_PENDING_VALUE;
    render(<LaunchLoader />);

    expect(
      screen.getByRole("region", { name: "Site launch sequence" }),
    ).toBeInTheDocument();
    const statusLog = screen.getByRole("status");
    expect(statusLog).toHaveAttribute("aria-live", "polite");
    expect(statusLog).toHaveAttribute("aria-atomic", "false");
    expect(statusLog).toContainElement(
      screen.getByText(INTRO_BOOT_COPY.command),
    );
    expect(statusLog).not.toContainElement(
      screen.getByRole("button", { name: "Skip launch animation" }),
    );
    expect(sessionStorage.getItem(INTRO_STORAGE_KEY)).toBe("1");
    expect(document.documentElement.style.overflow).toBe("hidden");

    act(() => {
      vi.advanceTimersByTime(INTRO_TIMINGS.runtimeMs);
    });
    expect(document.documentElement.dataset.intro).toBeUndefined();
    expect(screen.getByText(INTRO_BOOT_COPY.runtimeCheck)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(INTRO_TIMINGS.modulesMs - INTRO_TIMINGS.runtimeMs);
    });
    expect(screen.getByText(INTRO_BOOT_COPY.moduleCheck)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(INTRO_TIMINGS.readyMs - INTRO_TIMINGS.modulesMs);
    });
    expect(screen.getByText(INTRO_BOOT_COPY.readyStatus)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(
        INTRO_TIMINGS.exitMs - INTRO_TIMINGS.readyMs + 500,
      );
    });
    expect(document.documentElement.style.overflow).toBe("");
    expect(
      screen.queryByRole("region", { name: "Site launch sequence" }),
    ).not.toBeInTheDocument();
  });

  it("does not render on subsequent loads in the same session or when reduced motion is enabled", () => {
    sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    const { unmount } = render(<LaunchLoader />);
    expect(
      screen.queryByRole("region", { name: "Site launch sequence" }),
    ).not.toBeInTheDocument();
    unmount();

    sessionStorage.clear();
    mockUseReducedMotion.mockReturnValue(true);
    render(<LaunchLoader />);
    expect(
      screen.queryByRole("region", { name: "Site launch sequence" }),
    ).not.toBeInTheDocument();
  });

  it("skips immediately on Skip button click or Escape key and ignores repeat triggers during exit", () => {
    const { unmount } = render(<LaunchLoader />);

    const overlay = screen.getByRole("region", {
      name: "Site launch sequence",
    });
    const skipButton = screen.getByRole("button", {
      name: "Skip launch animation",
    });
    expect(skipButton).toHaveClass("min-h-11");
    fireEvent.click(skipButton);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    fireEvent.click(skipButton);
    fireEvent.click(overlay);
    fireEvent.keyDown(window, { key: "Escape" });

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(
      screen.queryByRole("region", { name: "Site launch sequence" }),
    ).not.toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe("");
    unmount();

    sessionStorage.clear();
    render(<LaunchLoader />);
    expect(
      screen.getByRole("region", { name: "Site launch sequence" }),
    ).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(
      screen.queryByRole("region", { name: "Site launch sequence" }),
    ).not.toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("does not skip when clicking inside the terminal card, but skips when clicking backdrop", () => {
    render(<LaunchLoader />);

    const commandLine = screen.getByText(INTRO_BOOT_COPY.command);
    fireEvent.click(commandLine);
    expect(
      screen.getByRole("region", { name: "Site launch sequence" }),
    ).toBeInTheDocument();

    const overlay = screen.getByRole("region", {
      name: "Site launch sequence",
    });
    fireEvent.click(overlay);

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(
      screen.queryByRole("region", { name: "Site launch sequence" }),
    ).not.toBeInTheDocument();
  });

  it("completes and unmounts cleanly under React.StrictMode", () => {
    render(
      <StrictMode>
        <LaunchLoader />
      </StrictMode>,
    );

    expect(
      screen.getByRole("region", { name: "Site launch sequence" }),
    ).toBeInTheDocument();
    expect(sessionStorage.getItem(INTRO_STORAGE_KEY)).toBe("1");
    expect(document.documentElement.style.overflow).toBe("hidden");

    act(() => {
      vi.advanceTimersByTime(INTRO_TIMINGS.readyMs);
    });
    expect(screen.getByText(INTRO_BOOT_COPY.readyStatus)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(
        INTRO_TIMINGS.exitMs - INTRO_TIMINGS.readyMs + 500,
      );
    });
    expect(document.documentElement.style.overflow).toBe("");
    expect(
      screen.queryByRole("region", { name: "Site launch sequence" }),
    ).not.toBeInTheDocument();
  });
});
