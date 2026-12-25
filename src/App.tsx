import { useEffect, useRef, useState, type PointerEvent } from "react";
import { BRAND, CHANNELS, PROJECTS } from "./data";
import Contact from "./components/Contact";

const offerings = [
  {
    title: "Web development",
    description: "Responsive websites, landing pages and interactive web apps.",
    service: "Website",
  },
  {
    title: "Graphic & UI design",
    description:
      "Logos, branding, business cards, thumbnails, social media graphics and clean digital interfaces.",
    service: "Graphic Design",
  },
  {
    title: "AI & automation",
    description:
      "Practical tools and integrations that simplify content and repetitive digital tasks.",
    service: "Automation",
  },
];

export const whatsappQuote = (service: string) =>
  `${BRAND.whatsapp}?text=${encodeURIComponent(
    `Assalam-u-Alaikum Reyyan! I would like to discuss a ${service} project.`,
  )}`;

/**
 * Build a `srcset` from the naming convention produced by
 * `scripts/optimize-images.py`: `${name}-${width}.webp` variants
 * plus the full-size original as the largest candidate.
 */
function responsiveSrcSet(src: string, variantWidths: number[], originalWidth: number): string {
  const base = src.replace(/\.webp$/, "");
  const candidates = variantWidths.map((width) => `${base}-${width}.webp ${width}w`);
  candidates.push(`${src} ${originalWidth}w`);
  return candidates.join(", ");
}

/** A real CSS perspective transform, scoped to each surface. No canvas or frame loop. */
function onTilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const r = e.currentTarget.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return;
  const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
  const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  e.currentTarget.style.setProperty("--rx", `${-y * 6}deg`);
  e.currentTarget.style.setProperty("--ry", `${x * 8}deg`);
}

function resetTilt(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
}

function BrandMark() {
  return <img className="brand-mark" src="/brand/logo.webp" width="48" height="48" alt="" />;
}

/**
 * The year is filled in after hydration instead of being baked into
 * the prerendered HTML at build time — otherwise a long-lived deploy
 * shows last year's copyright (and mismatches on hydration).
 */
function CopyrightYear() {
  const [year, setYear] = useState("");
  useEffect(() => {
    setYear(String(new Date().getFullYear()));
  }, []);
  return <>{year}</>;
}

export default function App() {
  const [menu, setMenu] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const closeMenu = (returnFocus = false) => {
    setMenu(false);
    if (returnFocus) menuButtonRef.current?.focus();
  };

  // Dismiss the static loading screen in index.html (#app-loader).
  // It lives outside #root so it paints before the JS bundle loads
  // and never participates in hydration. Exit once the window has
  // loaded (with a safety timeout), after a minimum display time so
  // the intro animation can complete. Reduced-motion users skip it.
  useEffect(() => {
    const loader = document.getElementById("app-loader");
    if (!loader) {
      document.body.classList.remove("app-loading");
      return;
    }
    loader.classList.remove("is-done");

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Repeat views in the same tab session skip the intro entirely —
    // a 2+ second loader on every reload feels broken, not premium.
    let seenThisSession: boolean;
    try {
      seenThisSession = window.sessionStorage.getItem("rg-loader-seen") === "1";
    } catch {
      seenThisSession = false;
    }
    const instant = reducedMotion || seenThisSession;
    const minDisplayMs = instant ? 0 : 1500;
    const exitMs = instant ? 0 : 750;
    const safetyMs = 4000;
    const startedAt = performance.now();

    let cancelled = false;
    let finished = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const markSeen = () => {
      try {
        window.sessionStorage.setItem("rg-loader-seen", "1");
      } catch {
        // Storage unavailable (e.g. private mode): loader simply replays.
      }
    };

    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      const remaining = Math.max(0, minDisplayMs - (performance.now() - startedAt));
      timers.push(
        setTimeout(() => {
          if (cancelled) return;
          markSeen();
          document.body.classList.remove("app-loading");
          if (instant) {
            loader.remove();
            return;
          }
          loader.classList.add("is-done");
          timers.push(setTimeout(() => loader.remove(), exitMs));
        }, remaining),
      );
    };

    const safetyTimer = setTimeout(finish, safetyMs);
    timers.push(safetyTimer);

    if (document.readyState === "complete") {
      finish();
    } else {
      window.addEventListener("load", finish, { once: true });
      // Back/forward-cache restores may never re-fire load.
      window.addEventListener("pageshow", finish, { once: true });
    }

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      window.removeEventListener("load", finish);
      window.removeEventListener("pageshow", finish);
    };
  }, []);

  // While the mobile menu is open: close on Escape (returning focus to
  // the toggle), on an outside pointer press, or when the viewport
  // grows past the mobile breakpoint.
  useEffect(() => {
    if (!menu) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu(true);
    };
    const onPointerDown = (e: Event) => {
      const target = e.target;
      if (!(target instanceof Node)) return;
      if (navRef.current?.contains(target) || menuButtonRef.current?.contains(target)) return;
      setMenu(false);
    };
    const desktopQuery = window.matchMedia("(min-width: 641px)");
    const onViewportChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMenu(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktopQuery.addEventListener("change", onViewportChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktopQuery.removeEventListener("change", onViewportChange);
    };
  }, [menu]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="header">
        <div className="wrap topbar">
          <a
            href="#home"
            className="brand"
            aria-label="Reyyan Graphix Designz home"
            onClick={() => setMenu(false)}
          >
            <BrandMark />
            <span>
              Reyyan Graphix<span className="brand-sub">DESIGNZ</span>
            </span>
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className="menu-toggle"
            aria-expanded={menu}
            aria-controls="site-nav"
            onClick={() => setMenu(!menu)}
          >
            {menu ? "Close" : "Menu"} <span aria-hidden="true">{menu ? "✕" : "☰"}</span>
          </button>
          <nav
            id="site-nav"
            ref={navRef}
            aria-label="Main navigation"
            className={menu ? "nav open" : "nav"}
          >
            <a href="#projects" onClick={() => setMenu(false)}>
              Work
            </a>
            <a href="#about" onClick={() => setMenu(false)}>
              About
            </a>
            <a href="#services" onClick={() => setMenu(false)}>
              Services
            </a>
            <a href="#contact" onClick={() => setMenu(false)}>
              Contact
            </a>
            <a
              className="nav-github"
              href={BRAND.github}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenu(false)}
            >
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section id="home" className="wrap hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="status-dot" aria-hidden="true" /> Independent studio / Pakistan
            </p>
            <h1 id="hero-title">
              Reyyan
              <br />
              Abbas<span className="accent">.</span>
            </h1>
            <p className="hero-role">
              Graphic &amp; web designer <span> / </span> Developer
            </p>
            <p className="intro">
              I design visual identities and build websites, browser tools and interactive
              experiences. Thoughtful design, careful development and ideas that work.
            </p>
            <div className="hero-actions">
              <a className="button primary" href="#projects">
                Explore my work <span aria-hidden="true">↓</span>
              </a>
              <a className="text-link" href="#contact">
                Get in touch <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          {/* No aria-label here: the portrait <img> alt text below describes it. */}
          <div
            className="hero-stage tilt-surface"
            onPointerMove={onTilt}
            onPointerLeave={resetTilt}
          >
            <div className="stage-reference" aria-hidden="true">
              <span>RG / DESIGN STUDIO</span>
            </div>
            <div className="hero-art">
              <div className="portrait-back" aria-hidden="true"></div>
              <figure className="portrait-panel">
                <img
                  src="/brand/portrait.webp"
                  srcSet={responsiveSrcSet("/brand/portrait.webp", [480, 768], 1000)}
                  sizes="(max-width: 640px) 310px, 385px"
                  width="1000"
                  height="1250"
                  alt="Reyyan Abbas in the official black and gold branded portrait"
                  fetchPriority="high"
                />
              </figure>
              <div className="logo-medallion" aria-hidden="true">
                <div className="medallion-edge"></div>
                <img src="/brand/logo.webp" width="720" height="720" alt="" />
              </div>
              <span className="depth-label" aria-hidden="true">
                IDEAS / DESIGN / IMPACT
              </span>
            </div>
            <p className="stage-caption">
              <span>REYYAN GRAPHIX DESIGNZ</span>
              <span>·</span>
              <span>Pakistan</span>
            </p>
          </div>
        </section>

        <section id="projects" className="wrap section work" aria-labelledby="work-title">
          <div className="section-header">
            <div>
              <p className="kicker">PORTFOLIO</p>
              <h2 id="work-title">
                Selected work<span className="accent">.</span>
              </h2>
            </div>
            <a className="text-link" href={BRAND.github} target="_blank" rel="noreferrer">
              View GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
          <p className="section-lead">Real projects, live demos and the source code behind them.</p>
          <div className="project-grid">
            {PROJECTS.map((p, i) => (
              <article
                className="project tilt-surface"
                key={p.url}
                onPointerMove={onTilt}
                onPointerLeave={resetTilt}
              >
                <a className="project-image" href={p.url} target="_blank" rel="noreferrer">
                  <img
                    src={p.image}
                    srcSet={responsiveSrcSet(p.image, [640, 1024], p.imageWidth)}
                    sizes="(max-width: 640px) calc(100vw - 36px), 540px"
                    alt={p.imageAlt}
                    width={p.imageWidth}
                    height={p.imageHeight}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <div className="project-body">
                  <div className="project-meta">
                    <span className="mono">
                      {String(i + 1).padStart(2, "0")} / {p.category}
                    </span>
                    <span className="live">
                      <span aria-hidden="true" /> Live
                    </span>
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                  <div className="project-links">
                    <a href={p.url} target="_blank" rel="noreferrer">
                      Live site <span aria-hidden="true">↗</span>
                    </a>
                    <a href={p.repo} target="_blank" rel="noreferrer">
                      Source code <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="wrap section split-section" aria-labelledby="about-title">
          <div>
            <p className="kicker">THE STUDIO</p>
            <h2 id="about-title">
              Behind the work<span className="accent">.</span>
            </h2>
          </div>
          <div className="text-panel">
            <p>
              Assalam-u-Alaikum! I&apos;m {BRAND.owner}, the creator behind {BRAND.name}.
            </p>
            <p>
              My work combines web development, graphic design and creative automation. I like
              experimenting with new ideas and turning them into useful things that people can
              actually try.
            </p>
            <p>
              I also work on digital content and YouTube design. You can find more of my code and
              experiments on GitHub.
            </p>
            <a className="text-link" href={BRAND.github} target="_blank" rel="noreferrer">
              See my GitHub profile <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <section id="services" className="wrap section" aria-labelledby="services-title">
          <div className="section-header">
            <div>
              <p className="kicker">WHAT I DO</p>
              <h2 id="services-title">
                What I can help with<span className="accent">.</span>
              </h2>
            </div>
          </div>
          <div className="service-layout">
            <div className="service-list">
              {offerings.map((item, i) => (
                <article className="service" key={item.title}>
                  <span className="mono service-number">0{i + 1}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                  <a
                    href={whatsappQuote(item.service)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link"
                  >
                    Get a quote <span aria-hidden="true">↗</span>
                  </a>
                </article>
              ))}
            </div>
            <figure
              className="brand-artwork tilt-surface"
              onPointerMove={onTilt}
              onPointerLeave={resetTilt}
            >
              <img
                src="/brand/services.webp"
                srcSet={responsiveSrcSet("/brand/services.webp", [480, 768], 1100)}
                sizes="(max-width: 640px) 400px, 340px"
                width="1100"
                height="1100"
                loading="lazy"
                alt="Reyyan Graphix Designz black and gold graphic design services and sample branding artwork"
              />
              <figcaption>Brand identity &amp; service design</figcaption>
            </figure>
          </div>
          <div className="work-process">
            <p className="mono">HOW I WORK</p>
            <ol>
              <li>
                <strong>Discuss</strong>
                <span>Understand what you need.</span>
              </li>
              <li>
                <strong>Design</strong>
                <span>Agree on the direction.</span>
              </li>
              <li>
                <strong>Build</strong>
                <span>Develop and test.</span>
              </li>
              <li>
                <strong>Launch</strong>
                <span>Deploy the finished work.</span>
              </li>
            </ol>
          </div>
        </section>

        <section
          id="channels"
          className="wrap section split-section channels"
          aria-labelledby="channels-title"
        >
          <div>
            <p className="kicker">CONTENT</p>
            <h2 id="channels-title">
              Beyond development<span className="accent">.</span>
            </h2>
          </div>
          <div className="text-panel">
            {CHANNELS.map((channel) => (
              <div key={channel.handle}>
                <p>{channel.desc}</p>
                <a className="text-link" href={channel.url} target="_blank" rel="noreferrer">
                  {channel.name} on YouTube <span aria-hidden="true">↗</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        <Contact />
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <div>
            <a className="brand" href="#home" aria-label="Reyyan Graphix Designz home">
              <BrandMark />
              <span>
                Reyyan Graphix<span className="brand-sub">DESIGNZ</span>
              </span>
            </a>
            <p>
              © <CopyrightYear /> {BRAND.name}
            </p>
          </div>
          <div className="footer-links">
            <a href={BRAND.github} target="_blank" rel="noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
            <a href={BRAND.instagram} target="_blank" rel="noreferrer">
              Instagram <span aria-hidden="true">↗</span>
            </a>
            <a href={BRAND.whatsapp} target="_blank" rel="noreferrer">
              WhatsApp <span aria-hidden="true">↗</span>
            </a>
            <a href="#home">
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
