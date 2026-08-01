import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../test/matchMedia";
import { Counter } from "./Counter";

afterEach(() => vi.restoreAllMocks());

describe("Counter", () => {
  it("snaps straight to the target under reduced motion", () => {
    mockMatchMedia(true);
    render(<Counter to={24} />);
    expect(screen.getByText("24")).toBeInTheDocument();
  });

  it("honours the decimals prop", () => {
    mockMatchMedia(true);
    render(<Counter to={24.118} decimals={3} />);
    expect(screen.getByText("24.118")).toBeInTheDocument();
  });

  it("renders tabular figures so width never jitters while spooling", () => {
    mockMatchMedia(true);
    render(<Counter to={7} />);
    expect(screen.getByText("7")).toHaveClass("font-data");
  });
});
