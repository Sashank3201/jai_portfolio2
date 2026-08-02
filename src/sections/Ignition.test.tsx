import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../test/matchMedia";
import { IGNITION_KEY, Ignition } from "./Ignition";

beforeEach(() => sessionStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  document.body.style.overflow = "";
});

describe("Ignition", () => {
  it("shows on a first visit within the session", () => {
    mockMatchMedia(false);
    render(<Ignition />);
    expect(screen.getByRole("button", { name: /skip intro/i })).toBeInTheDocument();
  });

  it("does not show again once the session has seen it", () => {
    mockMatchMedia(false);
    sessionStorage.setItem(IGNITION_KEY, "1");
    render(<Ignition />);
    expect(screen.queryByRole("button", { name: /skip intro/i })).not.toBeInTheDocument();
  });

  it("is skipped entirely under reduced motion", () => {
    mockMatchMedia(true);
    render(<Ignition />);
    expect(screen.queryByRole("button", { name: /skip intro/i })).not.toBeInTheDocument();
  });

  it("dismisses on Escape and records the session", async () => {
    mockMatchMedia(false);
    const user = userEvent.setup();
    render(<Ignition />);
    await user.keyboard("{Escape}");
    expect(sessionStorage.getItem(IGNITION_KEY)).toBe("1");
  });

  it("dismisses on click", async () => {
    mockMatchMedia(false);
    const user = userEvent.setup();
    render(<Ignition />);
    await user.click(screen.getByRole("button", { name: /skip intro/i }));
    expect(sessionStorage.getItem(IGNITION_KEY)).toBe("1");
  });

  it("never leaves the body scroll-locked after dismissal", async () => {
    mockMatchMedia(false);
    const user = userEvent.setup();
    render(<Ignition />);
    await user.keyboard("{Escape}");
    expect(document.body.style.overflow).toBe("");
  });

  it("never scroll-locks the body under reduced motion", () => {
    mockMatchMedia(true);
    render(<Ignition />);
    expect(document.body.style.overflow).toBe("");
  });
});
