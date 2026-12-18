import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Contact from "./Contact";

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

describe("Contact form", () => {
  it("opens WhatsApp with the form details and reports that it opened", async () => {
    const user = userEvent.setup();
    const open = vi.fn((_url: string, _target?: string) => ({ opener: window } as Window));
    vi.stubGlobal("open", open);
    render(<Contact />);

    await user.type(screen.getByRole("textbox", { name: "Your Name" }), "Ali Khan");
    await user.type(screen.getByRole("textbox", { name: "Project Details" }), "A portfolio website");
    await user.click(screen.getByRole("button", { name: "Graphic Design" }));
    await user.click(screen.getByRole("button", { name: /Send on WhatsApp/ }));

    expect(open).toHaveBeenCalledOnce();
    const destination = new URL(open.mock.calls[0][0] as string);
    const message = destination.searchParams.get("text");
    expect(destination.origin).toBe("https://wa.me");
    expect(message).toContain("Name: Ali Khan");
    expect(message).toContain("Service: Graphic Design");
    expect(message).toContain("A portfolio website");
    expect(screen.getByRole("status").textContent).toContain("WhatsApp opened");
    expect(screen.getByRole("button", { name: "Graphic Design" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("rejects whitespace-only form values without opening WhatsApp", () => {
    const open = vi.fn(() => null);
    vi.stubGlobal("open", open);
    const { container } = render(<Contact />);
    const nameField = screen.getByRole("textbox", { name: "Your Name" }) as HTMLInputElement;
    const detailsField = screen.getByRole("textbox", { name: "Project Details" }) as HTMLTextAreaElement;
    fireEvent.change(nameField, { target: { value: "   " } });
    fireEvent.change(detailsField, { target: { value: "   " } });
    fireEvent.submit(container.querySelector("form")!);
    expect(open).not.toHaveBeenCalled();
    expect(nameField.validity.customError || detailsField.validity.customError).toBe(true);
  });

  it("reports a blocked WhatsApp popup", async () => {
    vi.stubGlobal("open", vi.fn(() => null));
    render(<Contact />);
    fireEvent.change(screen.getByRole("textbox", { name: "Your Name" }), { target: { value: "Ali" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Project Details" }), { target: { value: "A project" } });
    fireEvent.click(screen.getByRole("button", { name: /Send on WhatsApp/ }));
    expect(screen.getByRole("status").textContent).toContain("could not be opened");
  });

  it("reports clipboard success and failure", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
    render(<Contact />);
    await user.click(screen.getByRole("button", { name: /Copy email address/ }));
    expect(screen.getByRole("status").textContent).toContain("copied to clipboard");

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });
    await user.click(screen.getByRole("button", { name: /Email copied|Copy email address/ }));
    expect(screen.getByRole("status").textContent).toContain("Could not copy");
  });
});
