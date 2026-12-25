import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Contact from "./Contact";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Contact form", () => {
  it("opens WhatsApp with the form details and reports that it opened", async () => {
    const user = userEvent.setup();
    const open = vi.fn((_url: string, _target?: string) => ({ opener: window }) as Window);
    vi.stubGlobal("open", open);
    render(<Contact />);

    await user.type(screen.getByRole("textbox", { name: "Your Name" }), "Ali Khan");
    await user.type(
      screen.getByRole("textbox", { name: "Project Details" }),
      "A portfolio website",
    );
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
    expect(
      screen.getByRole("button", { name: "Graphic Design" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("reports a blocked WhatsApp popup", async () => {
    vi.stubGlobal(
      "open",
      vi.fn(() => null),
    );
    render(<Contact />);
    fireEvent.change(screen.getByRole("textbox", { name: "Your Name" }), {
      target: { value: "Ali" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Project Details" }), {
      target: { value: "A project" },
    });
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

  it("opens the email app with a mailto draft containing the form details", async () => {
    const user = userEvent.setup();
    const locationStub = { href: "https://ryangraphix.vercel.app/" };
    vi.stubGlobal("location", locationStub as Location);
    render(<Contact />);

    await user.type(screen.getByRole("textbox", { name: "Your Name" }), "Ali Khan");
    await user.type(screen.getByRole("textbox", { name: "Project Details" }), "A logo refresh");
    await user.click(screen.getByRole("button", { name: "Send Email" }));

    const draft = new URL(locationStub.href);
    expect(draft.protocol).toBe("mailto:");
    expect(draft.pathname).toBe("reyyanabbas658@gmail.com");
    expect(draft.searchParams.get("subject")).toContain("inquiry from Ali Khan");
    expect(draft.searchParams.get("body")).toContain("Name: Ali Khan");
    expect(draft.searchParams.get("body")).toContain("A logo refresh");
    expect(screen.getByRole("status").textContent).toContain("email app was requested");
  });

  it("reports missing fields accessibly and focuses the first invalid field", async () => {
    const user = userEvent.setup();
    render(<Contact />);

    await user.click(screen.getByRole("button", { name: "Send Email" }));
    const nameInput = screen.getByRole("textbox", { name: "Your Name" });
    expect(screen.getByRole("status").textContent).toContain("Please enter your name");
    expect(nameInput.getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(nameInput);

    await user.type(nameInput, "Ali Khan");
    await user.click(screen.getByRole("button", { name: /Send on WhatsApp/ }));
    const detailsInput = screen.getByRole("textbox", { name: "Project Details" });
    expect(screen.getByRole("status").textContent).toContain("add a few details");
    expect(detailsInput.getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(detailsInput);
  });

  it("resets the copied confirmation after a timeout", async () => {
    vi.useFakeTimers();
    try {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: vi.fn().mockResolvedValue(undefined) },
      });
      render(<Contact />);

      fireEvent.click(screen.getByRole("button", { name: "Copy email address" }));
      await act(async () => {});
      expect(screen.getByRole("button", { name: "Email copied!" })).toBeTruthy();

      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(screen.getByRole("button", { name: "Copy email address" })).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
});
