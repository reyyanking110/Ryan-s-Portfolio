import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Projects from "./Projects";

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Featured Work", () => {
  it("shows only the valid projects with their live and repository links", () => {
    render(<Projects />);

    expect(screen.queryByText("Reyyan Abbas — Personal Portfolio")).toBeNull();
    expect(screen.queryByText("MyWebsite — Orcin Alpha")).toBeNull();

    const liveLinks = screen.getAllByRole("link", { name: /Live Demo/ });
    expect(liveLinks.map((link) => link.getAttribute("href"))).toEqual([
      "https://ryangame.vercel.app",
      "https://pmp4flow.vercel.app",
      "https://blink-catcher.vercel.app",
    ]);

    const sourceLinks = screen.getAllByRole("link", { name: /Source Code/ });
    expect(sourceLinks.map((link) => link.getAttribute("href"))).toEqual([
      "https://github.com/reyyanking110/Ryan-s-Game",
      "https://github.com/reyyanking110/Video-prompt-gent",
      "https://github.com/reyyanking110/blink-eye-catcher",
    ]);

    expect(screen.getAllByText("Project Preview")).toHaveLength(3);
    expect(screen.getByText("GitHub Portfolio")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Visit GitHub Profile/ }).getAttribute("href"))
      .toBe("https://github.com/reyyanking110");
  });
});
