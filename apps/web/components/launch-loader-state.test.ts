import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  INTRO_FAILSAFE_MS,
  INTRO_PENDING_VALUE,
  INTRO_STORAGE_KEY,
  clearPendingIntroFlag,
  introInitScript,
  markLaunchLoaderSeen,
  shouldShowLaunchLoader,
} from "./launch-loader-state";

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion") ? matches : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
}

describe("launch-loader-state", () => {
  const originalMatchMediaDescriptor = Object.getOwnPropertyDescriptor(
    window,
    "matchMedia",
  );

  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    delete document.documentElement.dataset.intro;
    mockReducedMotion(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    if (originalMatchMediaDescriptor) {
      Object.defineProperty(window, "matchMedia", originalMatchMediaDescriptor);
    } else {
      delete (window as { matchMedia?: unknown }).matchMedia;
    }
  });

  it("shows loader on a fresh session without reduced motion", () => {
    expect(shouldShowLaunchLoader(false)).toBe(true);
  });

  it("skips loader when reduced motion is preferred and clears pending flag", () => {
    document.documentElement.dataset.intro = INTRO_PENDING_VALUE;

    expect(shouldShowLaunchLoader(true)).toBe(false);
    expect(document.documentElement.dataset.intro).toBeUndefined();
  });

  it("skips loader once sessionStorage marks the intro as seen", () => {
    markLaunchLoaderSeen();

    expect(sessionStorage.getItem(INTRO_STORAGE_KEY)).toBe("1");
    expect(shouldShowLaunchLoader(false)).toBe(false);
  });

  it("honors data-intro='pending' even if sessionStorage is already updated mid-hydration", () => {
    document.documentElement.dataset.intro = INTRO_PENDING_VALUE;
    markLaunchLoaderSeen();

    expect(shouldShowLaunchLoader(false)).toBe(true);
  });

  it("fails open (skips loader) if sessionStorage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("Storage disabled");
    });

    expect(shouldShowLaunchLoader(false)).toBe(false);
  });

  it("clears data-intro via clearPendingIntroFlag", () => {
    document.documentElement.dataset.intro = INTRO_PENDING_VALUE;
    clearPendingIntroFlag();
    expect(document.documentElement.dataset.intro).toBeUndefined();
  });

  it("introInitScript sets pending flag on eligible sessions and auto-clears after failsafe", () => {
    window.eval(introInitScript);
    expect(document.documentElement.dataset.intro).toBe(INTRO_PENDING_VALUE);

    vi.advanceTimersByTime(INTRO_FAILSAFE_MS);
    expect(document.documentElement.dataset.intro).toBeUndefined();
    expect(sessionStorage.getItem(INTRO_STORAGE_KEY)).toBe("1");
    expect(shouldShowLaunchLoader(false)).toBe(false);
  });

  it("introInitScript does not set pending flag when reduced motion or seen flag is active", () => {
    mockReducedMotion(true);
    window.eval(introInitScript);
    expect(document.documentElement.dataset.intro).toBeUndefined();

    mockReducedMotion(false);
    sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    window.eval(introInitScript);
    expect(document.documentElement.dataset.intro).toBeUndefined();
  });
});
