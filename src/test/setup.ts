import { vi } from "vitest";

// Required for React's act() in tests without the console warning.
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/**
 * Shared test environment setup, wired via `test.setupFiles` in
 * `vite.config.ts`. Keep browser APIs that jsdom lacks stubbed here
 * so individual test files don't repeat boilerplate.
 */

class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);

vi.stubGlobal(
  "matchMedia",
  vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  })),
);

vi.stubGlobal("scrollTo", vi.fn());
