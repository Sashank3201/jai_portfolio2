import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { work } from "../content/work";
import { mockMatchMedia } from "../test/matchMedia";
import { Work } from "./Work";

afterEach(() => vi.restoreAllMocks());

describe("Work", () => {
  it("renders one card per content entry", () => {
    mockMatchMedia(false);
    render(<Work />);
    expect(screen.getAllByRole("article")).toHaveLength(work.length);
  });

  it("renders every title from content, not from markup", () => {
    mockMatchMedia(false);
    render(<Work />);
    for (const item of work) expect(screen.getByText(item.title)).toBeInTheDocument();
  });

  it("ships no dead links while detail routes are out of scope", () => {
    mockMatchMedia(false);
    const { container } = render(<Work />);
    expect(container.querySelectorAll('a[href="#"]')).toHaveLength(0);
  });
});
