import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockUseReducedMotion = vi.fn(() => false);

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => mockUseReducedMotion(),
  };
});

import { ThemeProvider } from "../../../components/ThemeProvider";
import { HeroIntro } from "./HeroIntro";

describe("HeroIntro", () => {
  beforeEach(() => {
    mockUseReducedMotion.mockReturnValue(false);
  });

  it("renders green eyebrow, 2-line headline structure, and colored-icon heroStack badges", () => {
    const { container } = render(
      <ThemeProvider>
        <HeroIntro onOpenResume={vi.fn()} />
      </ThemeProvider>,
    );

    const eyebrow = screen.getByText("Cloud & Infrastructure Engineer");
    expect(eyebrow).toHaveClass("text-tertiary");

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent(
      "Cloud infrastructure. Reliable delivery.",
    );
    expect(heading).toHaveClass("xl:text-7xl");
    expect(heading.querySelector("span.block.text-primary")).toHaveTextContent(
      "Reliable delivery.",
    );

    const stackList = screen.getByRole("list", {
      name: "Core technology stack",
    });
    const badges = stackList.querySelectorAll('[data-slot="badge"]');
    expect(badges).toHaveLength(5);
    for (const badge of badges) {
      expect(badge.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    }

    const portraitFrame = container.querySelector(".aspect-\\[4\\/5\\]");
    expect(portraitFrame).toHaveClass("rounded-lg");
    expect(container.firstElementChild).toHaveClass("min-h-dvh");

    const terminal = screen.getByRole("img", {
      name: "Deployment pipeline terminal",
    });
    expect(terminal).toHaveClass("rounded-lg", "shadow-lg");
    expect(terminal.querySelector("span.animate-pulse")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("hides the pulsing terminal cursor when reduced motion is preferred", () => {
    mockUseReducedMotion.mockReturnValue(true);

    render(
      <ThemeProvider>
        <HeroIntro onOpenResume={vi.fn()} />
      </ThemeProvider>,
    );

    const terminal = screen.getByRole("img", {
      name: "Deployment pipeline terminal",
    });
    expect(terminal.querySelector("span.animate-pulse")).toBeNull();
    expect(terminal).toHaveTextContent("Infrastructure synced successfully.");
  });
});
