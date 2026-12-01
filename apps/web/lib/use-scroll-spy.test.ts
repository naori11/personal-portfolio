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
    renderHook(() => useScrollSpy(["home", "projects", "about", "contact"]));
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

  it("scrolls non-final sections into view aligned to start", () => {
    const projectsEl = document.getElementById("projects")!;
    const scrollIntoViewMock = vi.fn();
    projectsEl.scrollIntoView = scrollIntoViewMock;

    const { result } = renderHook(() =>
      useScrollSpy(["home", "projects", "about", "contact"]),
    );

    act(() => {
      result.current.scrollToSection("projects");
    });

    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "start",
    });
  });

  it("scrolls the final contact section so the footer is immediately visible when the heading stays below the header", () => {
    const scrollToMock = vi.fn();
    vi.stubGlobal("scrollTo", scrollToMock);
    Object.defineProperty(window, "innerHeight", {
      value: 800,
      configurable: true,
    });
    Object.defineProperty(window, "scrollY", {
      value: 0,
      configurable: true,
    });

    const header = document.createElement("header");
    header.getBoundingClientRect = () =>
      ({ top: 0, bottom: 64, height: 64 }) as DOMRect;
    document.body.appendChild(header);

    const contactEl = document.getElementById("contact")!;
    contactEl.style.scrollMarginTop = "80px";
    contactEl.getBoundingClientRect = () =>
      ({ top: 3000, bottom: 3642, height: 642 }) as DOMRect;

    const heading = document.createElement("h2");
    heading.getBoundingClientRect = () =>
      ({ top: 3086, bottom: 3158, height: 72 }) as DOMRect;
    contactEl.appendChild(heading);

    const footer = document.createElement("footer");
    footer.getBoundingClientRect = () =>
      ({ top: 3642, bottom: 3703, height: 61 }) as DOMRect;
    document.body.appendChild(footer);

    const { result } = renderHook(() =>
      useScrollSpy(["home", "projects", "about", "contact"]),
    );

    act(() => {
      result.current.scrollToSection("contact");
    });

    // startTop = 3000 - 80 = 2920; footerVisibleTop = 3703 - 800 = 2903 -> max = 2920
    // When viewport is 750px, footerVisibleTop = 3703 - 750 = 2953 (> 2920 and <= 3086 - 64 = 3022)
    expect(scrollToMock).toHaveBeenCalledWith({
      top: 2920,
      behavior: "smooth",
    });

    scrollToMock.mockClear();
    Object.defineProperty(window, "innerHeight", {
      value: 750,
      configurable: true,
    });

    act(() => {
      result.current.scrollToSection("contact");
    });

    expect(scrollToMock).toHaveBeenCalledWith({
      top: 2953,
      behavior: "smooth",
    });
  });

  it("falls back to start alignment for contact on short stacked viewports so the heading is not clipped", () => {
    const scrollToMock = vi.fn();
    vi.stubGlobal("scrollTo", scrollToMock);
    Object.defineProperty(window, "innerHeight", {
      value: 667,
      configurable: true,
    });
    Object.defineProperty(window, "scrollY", {
      value: 0,
      configurable: true,
    });

    const header = document.createElement("header");
    header.getBoundingClientRect = () =>
      ({ top: 0, bottom: 64, height: 64 }) as DOMRect;
    document.body.appendChild(header);

    const contactEl = document.getElementById("contact")!;
    const scrollIntoViewMock = vi.fn();
    contactEl.scrollIntoView = scrollIntoViewMock;
    contactEl.getBoundingClientRect = () =>
      ({ top: 3000, bottom: 4050, height: 1050 }) as DOMRect;

    const heading = document.createElement("h2");
    heading.getBoundingClientRect = () =>
      ({ top: 3086, bottom: 3158, height: 72 }) as DOMRect;
    contactEl.appendChild(heading);

    const footer = document.createElement("footer");
    footer.getBoundingClientRect = () =>
      ({ top: 4050, bottom: 4160, height: 110 }) as DOMRect;
    document.body.appendChild(footer);

    const { result } = renderHook(() =>
      useScrollSpy(["home", "projects", "about", "contact"]),
    );

    act(() => {
      result.current.scrollToSection("contact");
    });

    expect(scrollToMock).not.toHaveBeenCalled();
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "start",
    });
  });
});
