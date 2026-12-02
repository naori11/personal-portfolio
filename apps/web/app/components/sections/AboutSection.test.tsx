import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => true,
  };
});

import { AboutSection } from "./AboutSection";

describe("AboutSection", () => {
  it("renders biography green eyebrow, 96px uppercase heading, and no h1", () => {
    const { container } = render(<AboutSection />);

    expect(container.querySelector("h1")).toBeNull();
    expect(screen.getByText("About Me // Biography")).toHaveClass(
      "text-tertiary",
    );

    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveTextContent("BUILDING INFRASTRUCTURE THAT WORKS.");
    expect(heading).toHaveClass("md:text-8xl", "uppercase");
  });

  it("preserves 2027 timeline entry, green highlights, Que sera sera verbatim, and Cloud-first bio", () => {
    render(<AboutSection />);

    expect(screen.getByText("Upcoming Role")).toBeInTheDocument();
    expect(screen.getByText("STARTING 2027")).toHaveClass("text-tertiary");
    expect(screen.getByText("I AM EMPLOYED NEXT YEAR")).toBeInTheDocument();
    expect(screen.getByText("Details soon!")).toBeInTheDocument();

    expect(
      screen.getByText(/led me to focus on cloud engineering/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Alongside my upcoming 2027 role/i),
    ).toBeInTheDocument();

    expect(screen.getByText("Mobile & Internet Technologies")).toHaveClass(
      "text-tertiary",
    );
    expect(screen.getByText(/Que sera, sera\./)).toBeInTheDocument();
  });

  it("switches skill tabs and renders uniform TechBadges with colored icons", () => {
    render(<AboutSection />);

    const dockerBadge = screen
      .getByText("DOCKER")
      .closest('[data-slot="badge"]');
    expect(dockerBadge).toHaveClass(
      "bg-secondary",
      "text-secondary-foreground",
    );
    expect(dockerBadge?.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );

    fireEvent.click(screen.getByRole("tab", { name: "Backend & Data" }));
    const postgresBadge = screen
      .getByText("POSTGRESQL")
      .closest('[data-slot="badge"]');
    expect(postgresBadge).toBeVisible();
    expect(postgresBadge?.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("renders elevated borderless bento cards and official Microsoft/Oracle certification logos", () => {
    const { container } = render(<AboutSection />);

    const microsoftLogo = container.querySelector(
      'svg[data-provider="microsoft"]',
    );
    const oracleLogos = container.querySelectorAll(
      'svg[data-provider="oracle"]',
    );
    expect(microsoftLogo).toHaveAttribute("aria-hidden", "true");
    expect(oracleLogos).toHaveLength(2);

    const cards = container.querySelectorAll('[data-slot="card"]');
    expect(cards.length).toBe(5);
    for (const card of cards) {
      expect(card).toHaveClass("ring-0");
    }
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Experience & Background",
      }),
    ).toHaveClass("text-xl");
    expect(
      screen.getByRole("heading", { level: 3, name: "Technical Skills" }),
    ).toHaveClass("text-xl");
    expect(
      screen.getByRole("heading", { level: 3, name: "Certifications" }),
    ).toHaveClass("text-xl");
  });
});
