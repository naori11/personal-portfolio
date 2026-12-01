import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TechBadge } from "./TechBadge";

describe("TechBadge", () => {
  it("renders uniform neutral pill classes alongside colored brand SVG icons", () => {
    const { container: dockerWrap } = render(<TechBadge tech="DOCKER" />);
    const { container: tfWrap } = render(<TechBadge tech="TERRAFORM" />);

    const dockerBadge = dockerWrap.querySelector('[data-slot="badge"]');
    const tfBadge = tfWrap.querySelector('[data-slot="badge"]');

    expect(dockerBadge).toHaveClass(
      "border-border",
      "bg-secondary",
      "text-secondary-foreground",
      "[&>svg]:size-3.5!",
    );
    expect(tfBadge).toHaveClass(
      "border-border",
      "bg-secondary",
      "text-secondary-foreground",
      "[&>svg]:size-3.5!",
    );

    const dockerSvg = dockerWrap.querySelector("svg");
    const tfSvg = tfWrap.querySelector("svg");

    expect(dockerSvg).toHaveAttribute("aria-hidden", "true");
    expect(tfSvg).toHaveAttribute("aria-hidden", "true");
    expect(dockerSvg).toHaveClass("size-3.5", "dark:text-[#70B5FF]");
    expect(tfSvg).toHaveClass("size-3.5", "dark:text-[#AA80E0]");
  });

  it("renders outline variant with expected surface and border classes", () => {
    const { container } = render(<TechBadge tech="DOCKER" variant="outline" />);
    const badge = container.querySelector('[data-slot="badge"]');

    expect(badge).toHaveClass(
      "border-border",
      "bg-background/90",
      "text-foreground",
      "[&>svg]:size-3.5!",
    );
  });

  it("renders unknown technology fallback with label and zero svg elements", () => {
    const { container } = render(<TechBadge tech="UNKNOWN_TECH" />);

    expect(screen.getByText("UNKNOWN_TECH")).toBeInTheDocument();
    expect(container.querySelectorAll("svg")).toHaveLength(0);
  });

  it("resolves icons for mixed-case and whitespace-padded technology names", () => {
    const { container } = render(<TechBadge tech="  docker  " />);
    const svg = container.querySelector("svg");

    expect(svg).toBeInTheDocument();
    expect(svg).toHaveClass("size-3.5", "dark:text-[#70B5FF]");
  });

  it("renders inline Azure and Phosphor Networking icons cleanly", () => {
    const { container: azureWrap } = render(<TechBadge tech="Azure" />);
    const { container: netWrap } = render(<TechBadge tech="NETWORKING" />);

    expect(screen.getByText("Azure")).toBeInTheDocument();
    expect(screen.getByText("NETWORKING")).toBeInTheDocument();
    expect(azureWrap.querySelectorAll("svg path").length).toBe(3);
    expect(netWrap.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
