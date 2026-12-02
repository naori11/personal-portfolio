import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProjectsSection } from "./ProjectsSection";

const CASE_STUDY_SECTION_HEADINGS = [
  /^Problem$/i,
  /^Solution$/i,
  /^Architecture$/i,
  /^Challenges encountered$/i,
  /^Results$/i,
] as const;

function expectCaseStudySections(dialog: HTMLElement) {
  for (const headingPattern of CASE_STUDY_SECTION_HEADINGS) {
    expect(
      within(dialog).getByRole("heading", { name: headingPattern }),
    ).toBeInTheDocument();
  }
}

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

    expect(screen.getByText("LIVE // ACTIVE DEV")).toHaveClass(
      "text-emerald-900",
      "dark:text-emerald-300",
    );
    expect(screen.getByText("PERSONAL SANDBOX")).toHaveClass(
      "text-cyan-900",
      "dark:text-cyan-300",
    );
    expect(screen.getByText("In Progress")).toHaveClass(
      "text-amber-900",
      "dark:text-amber-300",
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

  it("leads project tech stacks with Cloud & Infrastructure tags while keeping all badges", () => {
    render(<ProjectsSection />);

    expect(
      screen.getByText(/hosted on Azure with Bicep Infrastructure as Code/i),
    ).toBeInTheDocument();

    const flagshipHeading = screen.getByRole("heading", {
      level: 3,
      name: "Cloud Portfolio IaC - JUVAN.TECH",
    });
    const flagshipCard = flagshipHeading.closest('[data-slot="card"]');
    const flagshipBadges = Array.from(
      flagshipCard?.querySelectorAll('[data-slot="badge"]') ?? [],
    )
      .map((el) => el.textContent?.trim())
      .filter((text) => text !== "LIVE // ACTIVE DEV");

    expect(flagshipBadges).toEqual([
      "AZURE",
      "GITHUB ACTIONS",
      "TURBOREPO",
      "NEXT.JS",
      "TAILWIND CSS",
    ]);

    const maasHeading = screen.getByRole("heading", {
      level: 3,
      name: "MaaS (Math-as-a-Service)",
    });
    const maasCard = maasHeading.closest('[data-slot="card"]');
    const maasBadges = Array.from(
      maasCard?.querySelectorAll('[data-slot="badge"]') ?? [],
    )
      .map((el) => el.textContent?.trim())
      .filter((text) => text !== "PERSONAL SANDBOX");

    expect(maasBadges).toEqual([
      "AZURE",
      "TERRAFORM",
      "KUBERNETES",
      "DOCKER",
      "PROMETHEUS",
      "GRAFANA",
      "FASTAPI",
      "POSTGRESQL",
      "NEXT.JS",
      "TAILWIND CSS",
    ]);
  });

  it("renders all 5 projects inside a unified 12-column bento grid with expected spans", () => {
    const { container } = render(<ProjectsSection />);

    expect(container.querySelectorAll(".lg\\:grid-cols-12")).toHaveLength(1);
    const bentoGrid = container.querySelector(".lg\\:grid-cols-12");
    expect(bentoGrid).not.toBeNull();
    if (!bentoGrid) return;

    expect(bentoGrid.querySelectorAll('[data-slot="card"]')).toHaveLength(5);

    const expectedTiles = [
      {
        title: "Cloud Portfolio IaC - JUVAN.TECH",
        spanClass: ".lg\\:col-span-7",
      },
      { title: "MaaS (Math-as-a-Service)", spanClass: ".lg\\:col-span-5" },
      { title: "KidSync: Smart RFID Security", spanClass: ".lg\\:col-span-4" },
      { title: "Coffeetory POS", spanClass: ".lg\\:col-span-4" },
      { title: "AI Code Reviewer", spanClass: ".lg\\:col-span-4" },
    ] as const;

    for (const { title, spanClass } of expectedTiles) {
      const heading = screen.getByRole("heading", { level: 3, name: title });
      const tile = heading.closest(spanClass);
      expect(tile).not.toBeNull();
      expect(bentoGrid.contains(tile)).toBe(true);
    }
  });

  it("renders a Case Study peek preview on each card without adding extra badges", () => {
    render(<ProjectsSection />);

    const expectedCards = [
      { title: "Cloud Portfolio IaC - JUVAN.TECH", expectedBadgeCount: 6 },
      { title: "MaaS (Math-as-a-Service)", expectedBadgeCount: 11 },
      { title: "KidSync: Smart RFID Security", expectedBadgeCount: 4 },
      { title: "Coffeetory POS", expectedBadgeCount: 3 },
      { title: "AI Code Reviewer", expectedBadgeCount: 6 },
    ] as const;

    for (const { title, expectedBadgeCount } of expectedCards) {
      const heading = screen.getByRole("heading", { level: 3, name: title });
      const card = heading.closest<HTMLElement>('[data-slot="card"]');
      expect(card).not.toBeNull();
      if (!card) return;

      const peek = card.querySelector<HTMLElement>(".bento-peek");
      expect(peek).not.toBeNull();
      if (!peek) return;

      expect(
        within(peek).getAllByText(/\bproblem\b/i).length,
      ).toBeGreaterThanOrEqual(1);
      expect(
        within(peek).getAllByText(/\bresults\b/i).length,
      ).toBeGreaterThanOrEqual(1);
      expect(
        within(card).getAllByRole("button", { name: /case study/i }).length,
      ).toBeGreaterThanOrEqual(1);
      expect(card.querySelectorAll('[data-slot="badge"]')).toHaveLength(
        expectedBadgeCount,
      );
    }
  });

  it("opens and closes the unified 5-part Case Study dialog", () => {
    render(<ProjectsSection />);

    const maasHeading = screen.getByRole("heading", {
      level: 3,
      name: "MaaS (Math-as-a-Service)",
    });
    const maasCard = maasHeading.closest<HTMLElement>('[data-slot="card"]');
    expect(maasCard).not.toBeNull();
    if (!maasCard) return;

    const caseStudyButtons = within(maasCard).getAllByRole("button", {
      name: /case study/i,
    });
    fireEvent.click(caseStudyButtons[0]!);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expectCaseStudySections(dialog);

    fireEvent.click(screen.getByRole("button", { name: "Close case study" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("switches between Screenshots and Case Study tabs inside the unified dialog", () => {
    render(<ProjectsSection />);

    const flagshipHeading = screen.getByRole("heading", {
      level: 3,
      name: "Cloud Portfolio IaC - JUVAN.TECH",
    });
    const flagshipCard =
      flagshipHeading.closest<HTMLElement>('[data-slot="card"]');
    expect(flagshipCard).not.toBeNull();
    if (!flagshipCard) return;

    fireEvent.click(
      within(flagshipCard).getByRole("button", { name: /screenshots/i }),
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const screenshotsTab = within(dialog).getByRole("tab", {
      name: /screenshots/i,
    });
    const caseStudyTab = within(dialog).getByRole("tab", {
      name: /case study/i,
    });

    expect(screenshotsTab).toHaveAttribute("aria-selected", "true");
    expect(within(dialog).getByText("1 / 4")).toBeInTheDocument();

    const thumbnailTwo = within(dialog).getByRole("button", {
      name: "View screenshot 2",
    });
    fireEvent.click(thumbnailTwo);
    expect(within(dialog).getByText("2 / 4")).toBeInTheDocument();
    expect(thumbnailTwo).toHaveAttribute("aria-current", "true");

    fireEvent.click(caseStudyTab);
    expect(caseStudyTab).toHaveAttribute("aria-selected", "true");
    expectCaseStudySections(dialog);

    fireEvent.click(screenshotsTab);
    expect(screenshotsTab).toHaveAttribute("aria-selected", "true");
    expect(
      within(dialog).getByRole("region", { name: undefined }),
    ).toHaveAttribute("data-slot", "carousel");
    expect(within(dialog).getByText("2 / 4")).toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: "View screenshot 2" }),
    ).toHaveAttribute("aria-current", "true");

    fireEvent.click(screen.getByRole("button", { name: "Close gallery" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("enforces accessibility invariants with no nested interactive controls and 44px Case Study targets", () => {
    const { container } = render(<ProjectsSection />);

    expect(
      container.querySelectorAll("button button, button a, a button"),
    ).toHaveLength(0);

    const caseStudyButtons = screen.getAllByRole("button", {
      name: /case study/i,
    });
    expect(caseStudyButtons.length).toBeGreaterThanOrEqual(5);
    for (const button of caseStudyButtons) {
      expect(button).toHaveClass("min-h-11");
    }
  });
});
