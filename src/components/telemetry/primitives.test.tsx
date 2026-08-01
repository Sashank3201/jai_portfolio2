import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../test/matchMedia";
import { Delta } from "./Delta";
import { Readout } from "./Readout";
import { SectorBar } from "./SectorBar";

afterEach(() => vi.restoreAllMocks());

describe("SectorBar", () => {
  it("exposes progress to assistive tech", () => {
    mockMatchMedia(false);
    render(<SectorBar progress={0.72} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "72");
  });

  it("clamps out-of-range progress", () => {
    mockMatchMedia(false);
    render(<SectorBar progress={1.8} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("clamps negative progress", () => {
    mockMatchMedia(false);
    render(<SectorBar progress={-0.5} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });
});

describe("Readout", () => {
  it("renders its label and value", () => {
    render(<Readout label="Sector 1">24.118</Readout>);
    expect(screen.getByText("Sector 1")).toBeInTheDocument();
    expect(screen.getByText("24.118")).toBeInTheDocument();
  });
});

describe("Delta", () => {
  it("reads a gain as positive", () => {
    render(<Delta value={0.042} decimals={3} />);
    expect(screen.getByText("▲ +0.042")).toBeInTheDocument();
  });

  it("reads a loss as negative", () => {
    render(<Delta value={-0.042} decimals={3} />);
    expect(screen.getByText("▼ -0.042")).toBeInTheDocument();
  });

  it("reads zero as neutral", () => {
    render(<Delta value={0} decimals={3} />);
    expect(screen.getByText("— 0.000")).toBeInTheDocument();
  });
});
