import { afterEach, describe, expect, it, vi } from "vitest";
import { registerServiceWorker } from "./pwa";

function stubServiceWorker(register: ReturnType<typeof vi.fn>) {
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: { register },
  });
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "serviceWorker");
  vi.unstubAllGlobals();
});

describe("registerServiceWorker", () => {
  it("does nothing when disabled (development)", async () => {
    const register = vi.fn();
    stubServiceWorker(register);

    await expect(registerServiceWorker(false)).resolves.toBeUndefined();
    expect(register).not.toHaveBeenCalled();
  });

  it("registers the root service worker when enabled", async () => {
    const registration = { scope: "/" } as ServiceWorkerRegistration;
    const register = vi.fn().mockResolvedValue(registration);
    stubServiceWorker(register);

    await expect(registerServiceWorker(true)).resolves.toBe(registration);
    expect(register).toHaveBeenCalledWith("/sw.js", { scope: "/" });
  });

  it("returns undefined when service workers are unavailable", async () => {
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: undefined,
    });

    await expect(registerServiceWorker(true)).resolves.toBeUndefined();
  });

  it("swallows registration failures so the page still works", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const register = vi.fn().mockRejectedValue(new Error("denied"));
    stubServiceWorker(register);

    await expect(registerServiceWorker(true)).resolves.toBeUndefined();
    expect(error).toHaveBeenCalled();
  });
});
