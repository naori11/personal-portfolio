import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HoverLiftCard } from "./HoverLiftCard";
import { RevealOnScroll } from "./RevealOnScroll";

describe("motion wrappers", () => {
  it("renders RevealOnScroll and HoverLiftCard children with passthrough classes", () => {
    render(
      <RevealOnScroll className="reveal-test" delay={0.1}>
        <HoverLiftCard className="lift-test">
          <div>Animated card content</div>
        </HoverLiftCard>
      </RevealOnScroll>,
    );

    expect(screen.getByText("Animated card content")).toBeInTheDocument();
    expect(document.querySelector(".reveal-test")).toBeInTheDocument();
    expect(document.querySelector(".lift-test")).toBeInTheDocument();
  });
});
