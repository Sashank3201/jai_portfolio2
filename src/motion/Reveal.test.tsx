import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../test/matchMedia";
import { Reveal } from "./Reveal";

afterEach(() => vi.restoreAllMocks());

describe("Reveal", () => {
  it("renders its children", () => {
    mockMatchMedia(false);
    render(<Reveal>revealed content</Reveal>);
    expect(screen.getByText("revealed content")).toBeInTheDocument();
  });

  it("passes className through so sections keep layout control", () => {
    mockMatchMedia(false);
    render(<Reveal className="mt-8">x</Reveal>);
    expect(screen.getByText("x")).toHaveClass("mt-8");
  });

  it("renders children under reduced motion too", () => {
    mockMatchMedia(true);
    render(<Reveal>still here</Reveal>);
    expect(screen.getByText("still here")).toBeInTheDocument();
  });
});
