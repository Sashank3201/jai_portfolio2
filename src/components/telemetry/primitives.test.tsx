import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../test/matchMedia";
import { Readout } from "./Readout";
import { SectorBar } from "./SectorBar";
import { LocalClock, SessionTimer } from "./SessionClock";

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
    render(<Readout label="Session">0:04.120</Readout>);
    expect(screen.getByText("Session")).toBeInTheDocument();
    expect(screen.getByText("0:04.120")).toBeInTheDocument();
  });
});

// These replaced the hero's invented "38 shipped" / "7 years" counters. The
// point of the swap is that every number on the page is now derived from the
// visitor's own session, so the tests assert shape rather than a fixed value.
describe("session telemetry", () => {
  it("renders a lap-style elapsed timer", () => {
    render(<SessionTimer />);
    expect(screen.getByText(/^\d+:\d{2}\.\d{3}$/)).toBeInTheDocument();
  });

  it("renders a zero-padded local clock", () => {
    render(<LocalClock />);
    expect(screen.getByText(/^\d{2}:\d{2}:\d{2}$/)).toBeInTheDocument();
  });
});
