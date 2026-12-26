"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

const SEEN_KEY = "rg-loader-seen";
const BRAND_WORD = "REYYAN GRAPHIX";

/**
 * First-visit intro overlay. Rendered on the server (visible in the
 * initial HTML, before hydration) and dismissed by the effect below
 * as soon as the app has hydrated, after a short minimum display
 * time. It deliberately does NOT wait for the window "load" event:
 * on slow connections that can take many seconds (every image),
 * which left visitors staring at a black screen. Repeat views
 * within the tab session and reduced-motion users skip it instantly.
 * The CSS failsafe in globals.css hides it after 3.5s regardless,
 * and the page behind it is never scroll-locked, so slow or dead
 * JavaScript can never trap the visitor.
 */
export function IntroLoader() {
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seenThisSession = false;
    try {
      seenThisSession = window.sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seenThisSession = false;
    }
    const instant = reducedMotion || seenThisSession;
    const minDisplayMs = instant ? 0 : 1000;
    const exitMs = instant ? 0 : 600;
    const safetyMs = 2500;
    const startedAt = performance.now();

    let cancelled = false;
    let finished = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const markSeen = () => {
      try {
        window.sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        // Storage unavailable (e.g. private mode): loader simply replays.
      }
    };

    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      const remaining = Math.max(0, minDisplayMs - (performance.now() - startedAt));
      timers.push(
        setTimeout(
          () => {
            if (cancelled) return;
            markSeen();
            document.body.classList.remove("app-loading");
            if (instant) {
              setGone(true);
              return;
            }
            setDone(true);
            timers.push(setTimeout(() => !cancelled && setGone(true), exitMs));
          },
          instant ? 0 : remaining,
        ),
      );
    };

    // Dismiss as soon as hydrated + minimum display have elapsed
    // (finish() applies the remaining wait itself); the 2.5s timer
    // is a backstop in case anything above ever stalls.
    finish();
    timers.push(setTimeout(finish, safetyMs));

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      id="app-loader"
      role="status"
      aria-label="Loading Reyyan Graphix Designz"
      className={cn(done && "is-done")}
    >
      <div className="loader-inner">
        <div className="loader-scene" aria-hidden="true">
          <span className="loader-glow" />
          <span className="loader-halo" />
          <span className="loader-spark" style={{ left: "16%", top: "68%" }} />
          <span
            className="loader-spark"
            style={{ left: "82%", top: "58%", animationDelay: "0.7s" }}
          />
          <span
            className="loader-spark"
            style={{ left: "70%", top: "84%", animationDelay: "1.3s" }}
          />
          <span
            className="loader-spark"
            style={{ left: "28%", top: "30%", animationDelay: "1.9s" }}
          />
          <span className="loader-coin">
            <Image src="/brand/logo.webp" alt="" width={118} height={118} priority />
          </span>
          <span className="loader-shadow" />
        </div>
        <p className="loader-brand" aria-hidden="true">
          {BRAND_WORD.split("").map((char, i) => (
            <span
              key={i}
              className={cn("loader-letter", i >= 7 && "loader-letter--gold")}
              style={{ "--i": i } as CSSProperties}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
          <span
            className="loader-letter loader-letter--gold"
            style={{ "--i": BRAND_WORD.length } as CSSProperties}
            aria-hidden="true"
          >
            .
          </span>
        </p>
        <p className="loader-sub" aria-hidden="true">
          DESIGNZ · PORTFOLIO
        </p>
        <div className="loader-track" aria-hidden="true">
          <span className="loader-fill" />
        </div>
        <span className="loader-sr">Loading Reyyan Graphix Designz…</span>
      </div>
    </div>
  );
}
