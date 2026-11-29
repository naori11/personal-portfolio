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
  it("renders navigation brand and main desktop nav items", () => {
    render(
      <ThemeProvider>
        <Navbar />
      </ThemeProvider>,
    );

    expect(screen.getByText("JUVAN.TECH")).toBeInTheDocument();
    // Nav items are now <a> tags, not <Link> role="link" — query by text
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.getByText("About")).toBeInTheDocument();
    expect(screen.getByText("Contact")).toBeInTheDocument();
  });

  it("toggles mobile menu when clicking menu button", () => {
    render(
      <ThemeProvider>
        <Navbar />
      </ThemeProvider>,
    );

    const mobileMenuButton = screen.getByLabelText(/toggle navigation menu/i);
    expect(mobileMenuButton).toBeInTheDocument();

    expect(screen.getByText("menu")).toBeInTheDocument();

    fireEvent.click(mobileMenuButton);

    expect(screen.getByText("close")).toBeInTheDocument();
  });

  it("toggles light and dark theme mode icon", () => {
    render(
      <ThemeProvider>
        <Navbar />
      </ThemeProvider>,
    );

    const themeButton = screen.getByLabelText(/toggle theme/i);
    expect(themeButton).toBeInTheDocument();

    expect(screen.getByText("light_mode")).toBeInTheDocument();

    fireEvent.click(themeButton);

    expect(screen.getByText("dark_mode")).toBeInTheDocument();
  });
});
