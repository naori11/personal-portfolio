import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Navbar } from "./Navbar";
import { ThemeProvider } from "./ThemeProvider";

// Mock the scroll-spy hook
vi.mock("../lib/use-scroll-spy", () => ({
  useScrollSpy: () => ({
    activeSection: "home",
    scrollToSection: vi.fn(),
  }),
}));

describe("Navbar", () => {
  it("renders navigation brand, desktop nav items, and social links", () => {
    render(
      <ThemeProvider>
        <Navbar />
      </ThemeProvider>,
    );

    expect(screen.getByText("JUVAN.TECH")).toBeInTheDocument();
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.getByText("About")).toBeInTheDocument();
    expect(screen.getByText("Contact")).toBeInTheDocument();

    const githubLink = screen.getByRole("link", { name: /github profile/i });
    expect(githubLink).toHaveAttribute("href", "https://github.com/naori11");
    expect(githubLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");

    const linkedinLink = screen.getByRole("link", {
      name: /linkedin profile/i,
    });
    expect(linkedinLink).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/juvan-emanuel-paulo/",
    );
    expect(linkedinLink).toHaveAttribute("target", "_blank");
    expect(linkedinLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("opens and closes mobile navigation Sheet drawer", () => {
    render(
      <ThemeProvider>
        <Navbar />
      </ThemeProvider>,
    );

    const mobileMenuButton = screen.getByLabelText(/toggle navigation menu/i);
    expect(mobileMenuButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(mobileMenuButton);

    expect(mobileMenuButton).toHaveAttribute("aria-expanded", "true");
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const closeButton = screen.getByLabelText(/close navigation menu/i);
    fireEvent.click(closeButton);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(mobileMenuButton).toHaveAttribute("aria-expanded", "false");
  });

  it("toggles light and dark theme mode aria-label", () => {
    render(
      <ThemeProvider>
        <Navbar />
      </ThemeProvider>,
    );

    const lightModeButton = screen.getByLabelText(/switch to light mode/i);
    expect(lightModeButton).toBeInTheDocument();

    fireEvent.click(lightModeButton);

    expect(screen.getByLabelText(/switch to dark mode/i)).toBeInTheDocument();
  });
});
