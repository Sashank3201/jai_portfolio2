import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../test/matchMedia";
import { ProgressRail, sectionIds } from "./ProgressRail";

afterEach(() => vi.restoreAllMocks());

describe("ProgressRail", () => {
  it("tracks the four sections after the hero", () => {
    expect(sectionIds).toEqual(["about", "capabilities", "work", "contact"]);
  });

  it("is decorative and hidden from assistive tech", () => {
    mockMatchMedia(false);
    const { container } = render(<ProgressRail />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });

  it("renders one segment per tracked section", () => {
    mockMatchMedia(false);
    render(<ProgressRail />);
    expect(screen.getAllByTestId("rail-segment")).toHaveLength(sectionIds.length);
  });
});
