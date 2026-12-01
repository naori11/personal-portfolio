import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProjectsSection } from "./ProjectsSection";

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
});

describe("ProjectsSection", () => {
  it("renders 'Things I've Built.' heading with italic accent and green eyebrow", () => {
    const { container } = render(<ProjectsSection />);

    expect(container.querySelector("h1")).toBeNull();
    expect(screen.getByText("Project Portfolio")).toHaveClass("text-tertiary");

    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveTextContent("Things I've Built.");
    const italicSpan = heading.querySelector("span.italic.text-primary");
    expect(italicSpan).toHaveTextContent("Built.");
  });

  it("renders uniform TechBadges with inline icons across flagship and supporting cards", () => {
    const { container } = render(<ProjectsSection />);

    const flagship = screen.getByRole("heading", {
      level: 3,
      name: "Cloud Portfolio IaC - JUVAN.TECH",
    });
    expect(flagship).toHaveClass("md:text-4xl");

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "KidSync: Smart RFID Security",
      }),
    ).toHaveClass("text-2xl");

    const badges = container.querySelectorAll('[data-slot="badge"]');
    expect(badges.length).toBeGreaterThanOrEqual(27);
    const nextBadge = Array.from(badges).find((b) =>
      b.textContent?.includes("NEXT.JS"),
    );
    expect(nextBadge?.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("opens and closes the accessible screenshot gallery dialog", () => {
    render(<ProjectsSection />);

    const screenshotButtons = screen.getAllByRole("button", {
      name: /screenshots/i,
    });
    fireEvent.click(screenshotButtons[0]!);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close gallery" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
