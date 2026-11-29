import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useScrollSpy } from "./use-scroll-spy";

// Mock IntersectionObserver
const mockObserve = vi.fn();
const mockUnobserve = vi.fn();
const mockDisconnect = vi.fn();

let observerCallback: IntersectionObserverCallback;

const MockIntersectionObserver = vi.fn(function (
  callback: IntersectionObserverCallback,
) {
  observerCallback = callback;
  return {
    observe: mockObserve,
    unobserve: mockUnobserve,
    disconnect: mockDisconnect,
    root: null,
    rootMargin: "",
    thresholds: [],
    takeRecords: () => [],
  };
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  // Create mock section elements
  for (const id of ["home", "projects", "about", "contact"]) {
    const el = document.createElement("section");
    el.id = id;
    document.body.appendChild(el);
  }
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("useScrollSpy", () => {
  it("defaults to the first section id", () => {
    const { result } = renderHook(() =>
      useScrollSpy(["home", "projects", "about", "contact"]),
    );
    expect(result.current.activeSection).toBe("home");
  });

  it("observes all provided section elements", () => {
    renderHook(() =>
      useScrollSpy(["home", "projects", "about", "contact"]),
    );
    expect(mockObserve).toHaveBeenCalledTimes(4);
  });

  it("updates activeSection when intersection changes", () => {
    const { result } = renderHook(() =>
      useScrollSpy(["home", "projects", "about", "contact"]),
    );

    act(() => {
      observerCallback(
        [
          {
            target: document.getElementById("projects")!,
            intersectionRatio: 0.6,
            isIntersecting: true,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });

    expect(result.current.activeSection).toBe("projects");
  });

  it("disconnects observer on unmount", () => {
    const { unmount } = renderHook(() =>
      useScrollSpy(["home", "projects", "about", "contact"]),
    );
    unmount();
    expect(mockDisconnect).toHaveBeenCalled();
  });
});
