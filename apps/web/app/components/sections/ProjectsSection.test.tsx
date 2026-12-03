import { createElement } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProjectsSection } from "./ProjectsSection";

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    className,
    sizes,
  }: {
    src: string;
    alt: string;
    className?: string;
    sizes?: string;
    fill?: boolean;
  }) => createElement("img", { src, alt, className, sizes }),
}));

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

  it("preserves exact TechBadge and status badge counts with a bento-peek region on each card", () => {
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
      expect(card.querySelectorAll('[data-slot="badge"]')).toHaveLength(
        expectedBadgeCount,
      );
    }
  });

  it("shows a hover screenshot slideshow peek that auto-advances and unmounts on pointer leave", () => {
    vi.useFakeTimers();
    try {
      render(<ProjectsSection />);

      const heading = screen.getByRole("heading", {
        level: 3,
        name: "Cloud Portfolio IaC - JUVAN.TECH",
      });
      const tile = heading.closest<HTMLElement>(".bento-tile");
      expect(tile).not.toBeNull();
      if (!tile) return;

      const peek = tile.querySelector<HTMLElement>(".bento-peek");
      expect(peek).not.toBeNull();
      if (!peek) return;

      fireEvent.pointerEnter(tile);

      expect(within(peek).getByText(/screenshot preview/i)).toBeInTheDocument();
      expect(within(peek).getByText("1 / 4")).toBeInTheDocument();
      expect(
        within(peek).getByText("Cloud Portfolio IaC - JUVAN.TECH"),
      ).toBeInTheDocument();
      expect(
        within(peek).getByText("Homepage - Terminal-inspired UI"),
      ).toBeInTheDocument();

      const previewImg = peek.querySelector("img");
      expect(previewImg).not.toBeNull();
      expect(previewImg).toHaveAttribute(
        "src",
        expect.stringContaining("/assets/projects/juvan.tech/homepage.png"),
      );

      act(() => {
        vi.advanceTimersByTime(2500);
      });
      expect(within(peek).getByText("2 / 4")).toBeInTheDocument();
      expect(
        within(peek).getByText("Projects Page - Portfolio Overview"),
      ).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(2500 * 3);
      });
      expect(within(peek).getByText("1 / 4")).toBeInTheDocument();

      fireEvent.pointerLeave(tile);
      expect(peek.querySelector("img")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps the screenshot peek active across pointerLeave while keyboard focus remains inside the tile", () => {
    vi.useFakeTimers();
    try {
      render(<ProjectsSection />);

      const heading = screen.getByRole("heading", {
        level: 3,
        name: "Cloud Portfolio IaC - JUVAN.TECH",
      });
      const tile = heading.closest<HTMLElement>(".bento-tile");
      expect(tile).not.toBeNull();
      if (!tile) return;

      const peek = tile.querySelector<HTMLElement>(".bento-peek");
      expect(peek).not.toBeNull();
      if (!peek) return;

      const caseStudyButton = within(tile).getByRole("button", {
        name: /case study/i,
      });

      fireEvent.focus(caseStudyButton);
      expect(peek.querySelector("img")).toHaveAttribute(
        "src",
        expect.stringContaining("/assets/projects/juvan.tech/homepage.png"),
      );
      expect(within(peek).getByText("1 / 4")).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(2500);
      });
      expect(within(peek).getByText("2 / 4")).toBeInTheDocument();

      // Mouse sweeps over and leaves the tile while keyboard focus remains inside.
      fireEvent.pointerEnter(tile);
      fireEvent.pointerLeave(tile);

      const activeImgSrcs = Array.from(peek.querySelectorAll("img")).map(
        (img) => img.getAttribute("src") ?? "",
      );
      expect(
        activeImgSrcs.some((src) =>
          src.includes("/assets/projects/juvan.tech/projects.png"),
        ),
      ).toBe(true);
      expect(within(peek).getByText("2 / 4")).toBeInTheDocument();

      // Moving focus to another control inside the same tile keeps the peek active.
      const galleryButton = within(peek).getByRole("button", {
        name: /open screenshot gallery/i,
      });
      fireEvent.blur(caseStudyButton, { relatedTarget: galleryButton });
      fireEvent.focus(galleryButton);
      expect(peek.querySelector("img")).not.toBeNull();

      // Blurring outside the tile deactivates the peek.
      fireEvent.blur(galleryButton, { relatedTarget: document.body });
      expect(peek.querySelector("img")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not auto-advance the hover slideshow when prefers-reduced-motion is enabled", () => {
    vi.useFakeTimers();
    try {
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          matches: query === "(prefers-reduced-motion: reduce)",
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })),
      });

      render(<ProjectsSection />);

      const heading = screen.getByRole("heading", {
        level: 3,
        name: "Cloud Portfolio IaC - JUVAN.TECH",
      });
      const tile = heading.closest<HTMLElement>(".bento-tile");
      expect(tile).not.toBeNull();
      if (!tile) return;

      const peek = tile.querySelector<HTMLElement>(".bento-peek");
      expect(peek).not.toBeNull();
      if (!peek) return;

      fireEvent.pointerEnter(tile);
      expect(within(peek).getByText("1 / 4")).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(2500);
      });
      expect(within(peek).getByText("1 / 4")).toBeInTheDocument();
      expect(peek.querySelector("img")).toHaveAttribute(
        "src",
        expect.stringContaining("/assets/projects/juvan.tech/homepage.png"),
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("opens the dialog on the Screenshots tab at the previewed slide when clicking the hovered peek", () => {
    vi.useFakeTimers();
    try {
      render(<ProjectsSection />);

      const heading = screen.getByRole("heading", {
        level: 3,
        name: "Cloud Portfolio IaC - JUVAN.TECH",
      });
      const tile = heading.closest<HTMLElement>(".bento-tile");
      expect(tile).not.toBeNull();
      if (!tile) return;

      const peek = tile.querySelector<HTMLElement>(".bento-peek");
      expect(peek).not.toBeNull();
      if (!peek) return;

      fireEvent.pointerEnter(tile);
      act(() => {
        vi.advanceTimersByTime(2500);
      });
      expect(within(peek).getByText("2 / 4")).toBeInTheDocument();

      fireEvent.click(
        within(peek).getByRole("button", { name: /open screenshot gallery/i }),
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog).toBeInTheDocument();
      expect(
        within(dialog).getByRole("tab", { name: /screenshots/i }),
      ).toHaveAttribute("aria-selected", "true");
      expect(within(dialog).getByText("2 / 4")).toBeInTheDocument();
      expect(
        within(dialog).getByRole("button", { name: "View screenshot 2" }),
      ).toHaveAttribute("aria-current", "true");
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders a Screenshots pending fallback on zero-screenshot cards and opens the Case Study tab", () => {
    render(<ProjectsSection />);

    const heading = screen.getByRole("heading", {
      level: 3,
      name: "AI Code Reviewer",
    });
    const tile = heading.closest<HTMLElement>(".bento-tile");
    expect(tile).not.toBeNull();
    if (!tile) return;

    const peek = tile.querySelector<HTMLElement>(".bento-peek");
    expect(peek).not.toBeNull();
    if (!peek) return;

    fireEvent.pointerEnter(tile);

    expect(within(peek).getByText(/screenshots pending/i)).toBeInTheDocument();
    expect(within(peek).getByText("AI Code Reviewer")).toBeInTheDocument();

    fireEvent.click(
      within(peek).getByRole("button", {
        name: "Open 5-part case study for AI Code Reviewer",
      }),
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByRole("tab", { name: /case study/i }),
    ).toHaveAttribute("aria-selected", "true");
    expectCaseStudySections(dialog);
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

  it("keeps Coffeetory 15-screenshot gallery constrained inside modal grid and tabs", () => {
    render(<ProjectsSection />);

    const coffeetoryHeading = screen.getByRole("heading", {
      level: 3,
      name: "Coffeetory POS",
    });
    const coffeetoryCard =
      coffeetoryHeading.closest<HTMLElement>('[data-slot="card"]');
    expect(coffeetoryCard).not.toBeNull();
    if (!coffeetoryCard) return;

    fireEvent.click(
      within(coffeetoryCard).getByRole("button", { name: /screenshots/i }),
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("data-slot", "dialog-content");
    expect(dialog).toHaveClass(
      "grid-cols-[minmax(0,1fr)]",
      "overflow-x-hidden",
    );

    const tabs = dialog.querySelector<HTMLElement>('[data-slot="tabs"]');
    expect(tabs).not.toBeNull();
    expect(tabs).toHaveClass("min-w-0", "w-full");

    const activeTabPanel = Array.from(
      dialog.querySelectorAll<HTMLElement>('[data-slot="tabs-content"]'),
    ).find((panel) => !panel.hasAttribute("hidden"));
    expect(activeTabPanel).toBeDefined();
    expect(activeTabPanel).toHaveClass("min-w-0");

    const thumbnailStrip = within(dialog).getByRole("group", {
      name: "Screenshot thumbnails",
    });
    expect(thumbnailStrip).toHaveClass("overflow-x-auto");
    expect(within(thumbnailStrip).getAllByRole("button")).toHaveLength(15);
  });
});
