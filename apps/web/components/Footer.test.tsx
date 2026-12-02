import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("renders branding, social links, and copyright in a compact layout", () => {
    const { container } = render(<Footer />);

    expect(screen.getByText("JUVAN.TECH")).toBeInTheDocument();
    expect(
      screen.getByText(/Cloud & Infrastructure Engineer/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Juvan Paulo/)).toBeInTheDocument();

    const githubLink = screen.getByRole("link", { name: "GitHub" });
    expect(githubLink).toHaveAttribute("href", "https://github.com/naori11");
    expect(githubLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");

    const linkedinLink = screen.getByRole("link", { name: "LinkedIn" });
    expect(linkedinLink).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/juvan-emanuel-paulo/",
    );

    const emailLink = screen.getByRole("link", { name: "Email" });
    expect(emailLink).toHaveAttribute("href", "mailto:juvanpaulo1@gmail.com");

    const innerContainer = container.querySelector("footer > div.max-w-7xl");
    expect(innerContainer).toHaveClass("py-3", "md:py-2");
    expect(innerContainer).not.toHaveClass("pt-16");
  });
});
