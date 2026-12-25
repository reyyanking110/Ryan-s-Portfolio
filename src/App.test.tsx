import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App, { whatsappQuote } from "./App";
import { PROJECTS } from "./data";

afterEach(() => {
  cleanup();
});

describe("App", () => {
  it("renders every project with a live-site and source-code link", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: /Reyyan\s*Abbas/ })).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /Live site/ })).toHaveLength(PROJECTS.length);
    expect(screen.getAllByRole("link", { name: /Source code/ })).toHaveLength(PROJECTS.length);
    for (const project of PROJECTS) {
      expect(screen.getByRole("heading", { name: project.title })).toBeTruthy();
    }
  });

  it("toggles the mobile menu and closes it accessibly", async () => {
    const user = userEvent.setup();
    render(<App />);

    const toggle = screen.getByRole("button", { name: /Menu/ });
    const nav = document.getElementById("site-nav");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(nav?.classList.contains("open")).toBe(false);

    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(nav?.classList.contains("open")).toBe(true);

    // Escape closes the menu and returns focus to the toggle.
    await user.keyboard("{Escape}");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);

    // An outside pointer press also closes it.
    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    fireEvent.pointerDown(document.body);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    // Choosing a destination closes it too.
    await user.click(toggle);
    await user.click(screen.getByRole("link", { name: "Work" }));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("applies and resets the pointer tilt transform", () => {
    render(<App />);
    const card = screen.getByRole("heading", { name: "Flappy Club" }).closest("article");
    if (!card) throw new Error("Project card not found");

    vi.spyOn(card, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 100,
      bottom: 100,
      width: 100,
      height: 100,
      toJSON: () => ({}),
    } as DOMRect);

    fireEvent.pointerMove(card, { clientX: 75, clientY: 50 });
    expect(card.style.getPropertyValue("--ry")).toBe("4deg");
    expect(card.style.getPropertyValue("--rx")).toBe("0deg");

    fireEvent.pointerLeave(card);
    expect(card.style.getPropertyValue("--ry")).toBe("0deg");
    expect(card.style.getPropertyValue("--rx")).toBe("0deg");
  });
});

describe("loading screen", () => {
  it("dismisses and removes the static #app-loader once the app is ready", () => {
    window.sessionStorage.removeItem("rg-loader-seen");
    const loader = document.createElement("div");
    loader.id = "app-loader";
    document.body.classList.add("app-loading");
    document.body.appendChild(loader);
    vi.useFakeTimers();

    try {
      render(<App />);
      act(() => {
        window.dispatchEvent(new Event("load"));
      });

      // Still showing before the minimum display time elapses.
      expect(loader.classList.contains("is-done")).toBe(false);

      act(() => {
        vi.advanceTimersByTime(1500);
      });
      expect(loader.classList.contains("is-done")).toBe(true);
      expect(document.body.classList.contains("app-loading")).toBe(false);

      act(() => {
        vi.advanceTimersByTime(750);
      });
      expect(document.getElementById("app-loader")).toBeNull();
      expect(window.sessionStorage.getItem("rg-loader-seen")).toBe("1");
    } finally {
      vi.useRealTimers();
      loader.remove();
      document.body.classList.remove("app-loading");
    }
  });

  it("skips the intro instantly on repeat views within the same session", () => {
    window.sessionStorage.setItem("rg-loader-seen", "1");
    const loader = document.createElement("div");
    loader.id = "app-loader";
    document.body.classList.add("app-loading");
    document.body.appendChild(loader);
    vi.useFakeTimers();

    try {
      render(<App />);
      act(() => {
        window.dispatchEvent(new Event("load"));
      });
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(document.getElementById("app-loader")).toBeNull();
      expect(document.body.classList.contains("app-loading")).toBe(false);
    } finally {
      vi.useRealTimers();
      loader.remove();
      document.body.classList.remove("app-loading");
      window.sessionStorage.removeItem("rg-loader-seen");
    }
  });
});

describe("whatsappQuote", () => {
  it("builds an encoded WhatsApp link for the requested service", () => {
    const url = new URL(whatsappQuote("Graphic Design"));
    expect(url.origin + url.pathname).toBe("https://wa.me/923239548457");
    expect(url.searchParams.get("text")).toContain("discuss a Graphic Design project");
    expect(whatsappQuote("Graphic Design")).not.toContain(" ");
    expect(whatsappQuote("Graphic Design")).toContain("%20");
  });
});
