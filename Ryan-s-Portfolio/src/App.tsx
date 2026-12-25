import { useState, type PointerEvent } from "react";
import { BRAND, PROJECTS } from "./data";
import Contact from "./components/Contact";

export const offerings = [
  { title: "Web development", description: "Responsive websites, landing pages and interactive web apps.", service: "Website", detail: "From idea to a working site." },
  { title: "Graphic & UI design", description: "Logos, branding, business cards, thumbnails, social media graphics and clean digital interfaces.", service: "Graphic Design", detail: "Clear visual communication." },
  { title: "AI & automation", description: "Practical tools and integrations that simplify content and repetitive digital tasks.", service: "Automation", detail: "Useful workflows, not extra complexity." },
];

export const whatsappQuote = (service: string) => `${BRAND.whatsapp}?text=${encodeURIComponent(`Assalam-u-Alaikum Reyyan! I would like to discuss a ${service} project.`)}`;


/** A real CSS perspective transform, scoped to each surface. No canvas or frame loop. */
function onTilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX-r.left)/r.width-.5)*2;
  const y = ((e.clientY-r.top)/r.height-.5)*2;
  e.currentTarget.style.setProperty("--rx", `${-y*6}deg`);
  e.currentTarget.style.setProperty("--ry", `${x*8}deg`);
}
function resetTilt(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--rx","0deg");
  e.currentTarget.style.setProperty("--ry","0deg");
}
function BrandMark() {
  return <img className="brand-mark" src="/brand/logo.webp" width="48" height="48" alt="" />;
}

export default function App() {
  const [menu, setMenu] = useState(false);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="header">
        <div className="wrap topbar">
          <a href="#home" className="brand" aria-label="Reyyan Graphix Designz home">
            <BrandMark />
            <span>Reyyan Graphix<span className="brand-sub">DESIGNZ</span></span>
          </a>
          <button type="button" className="menu-toggle" aria-expanded={menu} aria-controls="site-nav" onClick={() => setMenu(!menu)}>{menu ? "Close" : "Menu"} <span aria-hidden="true">{menu ? "✕" : "☰"}</span></button>
          <nav id="site-nav" aria-label="Main navigation" className={menu ? "nav open" : "nav"}>
            <a href="#projects" onClick={() => setMenu(false)}>Work</a>
            <a href="#about" onClick={() => setMenu(false)}>About</a>
            <a href="#services" onClick={() => setMenu(false)}>Services</a>
            <a href="#contact" onClick={() => setMenu(false)}>Contact</a>
            <a className="nav-github" href={BRAND.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section id="home" className="wrap hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" aria-hidden="true" /> Independent studio / Pakistan</p>
            <h1 id="hero-title">Reyyan<br />Abbas<span className="accent">.</span></h1>
            <p className="hero-role">Graphic &amp; web designer <span> / </span> Developer</p>
            <p className="intro">I design visual identities and build websites, browser tools and interactive experiences. Thoughtful design, careful development and ideas that work.</p>
            <div className="hero-actions">
              <a className="button primary" href="#projects">Explore my work <span aria-hidden="true">↓</span></a>
              <a className="text-link" href="#contact">Get in touch <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="hero-stage tilt-surface" onPointerMove={onTilt} onPointerLeave={resetTilt} aria-label="Reyyan Abbas brand portrait">
            <div className="stage-reference" aria-hidden="true"><span>RG / DESIGN STUDIO</span></div>
            <div className="hero-art">
              <div className="portrait-back" aria-hidden="true"></div>
              <figure className="portrait-panel">
                <img src="/brand/portrait.webp" width="1000" height="1250" alt="Reyyan Abbas in the official black and gold branded portrait" fetchPriority="high" />
              </figure>
              <div className="logo-medallion" aria-hidden="true">
                <div className="medallion-edge"></div>
                <img src="/brand/logo.webp" width="720" height="720" alt="" />
              </div>
              <span className="depth-label" aria-hidden="true">IDEAS / DESIGN / IMPACT</span>
            </div>
            <p className="stage-caption"><span>REYYAN GRAPHIX DESIGNZ</span><span>·</span><span>Pakistan</span></p>
          </div>
        </section>

        <section id="projects" className="wrap section work" aria-labelledby="work-title">
          <div className="section-header">
            <div><p className="kicker">PORTFOLIO</p><h2 id="work-title">Selected work<span className="accent">.</span></h2></div>
            <a className="text-link" href={BRAND.github} target="_blank" rel="noreferrer">View GitHub <span aria-hidden="true">↗</span></a>
          </div>
          <p className="section-lead">Real projects, live demos and the source code behind them.</p>
          <div className="project-grid">
            {PROJECTS.map((p, i) => (
              <article className="project tilt-surface" key={p.url} onPointerMove={onTilt} onPointerLeave={resetTilt}>
                <a className={`project-image ${p.kind}`} href={p.url} target="_blank" rel="noreferrer" aria-label={`Open ${p.title} live site`}>
                  {p.image ? <img src={p.image} alt={p.alt} width="1300" height="900" loading="lazy" decoding="async" /> : <div className="portfolio-preview" aria-hidden="true"><span className="portfolio-preview-nav">rg. <span>Work&nbsp;&nbsp; About&nbsp;&nbsp; Contact</span></span><span className="portfolio-preview-title">Reyyan<br />Abbas<span>.</span></span><span className="portfolio-preview-caption">Web developer / Designer</span><span className="portfolio-preview-button">Explore my work ↓</span></div>}
                </a>
                <div className="project-body">
                  <div className="project-meta"><span className="mono">{String(i + 1).padStart(2, "0")} / {p.category}</span><span className="live"><span aria-hidden="true" /> Live</span></div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                  <div className="project-links">
                    <a href={p.url} target="_blank" rel="noreferrer">Live site <span aria-hidden="true">↗</span></a>
                    <a href={p.repo} target="_blank" rel="noreferrer">Source code <span aria-hidden="true">↗</span></a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="wrap section split-section" aria-labelledby="about-title">
          <div><p className="kicker">THE STUDIO</p><h2 id="about-title">Behind the work<span className="accent">.</span></h2></div>
          <div className="text-panel"><p>Assalam-u-Alaikum! I'm Syed Reyyan Abbas Rizvi, the creator behind Reyyan Graphix Designz.</p><p>My work combines web development, graphic design and creative automation. I like experimenting with new ideas and turning them into useful things that people can actually try.</p><p>I also work on digital content and YouTube design. You can find more of my code and experiments on GitHub.</p><a className="text-link" href={BRAND.github} target="_blank" rel="noreferrer">See my GitHub profile ↗</a></div>
        </section>

        <section id="services" className="wrap section" aria-labelledby="services-title">
          <div className="section-header"><div><p className="kicker">WHAT I DO</p><h2 id="services-title">What I can help with<span className="accent">.</span></h2></div></div>
          <div className="service-layout">
          <div className="service-list">
            {offerings.map((item, i) => <article className="service" key={item.title}>
              <span className="mono service-number">0{i+1}</span><div><h3>{item.title}</h3><p>{item.description}</p></div><a href={whatsappQuote(item.service)} target="_blank" rel="noreferrer" className="text-link">Get a quote ↗</a>
            </article>)}
          </div>
          <figure className="brand-artwork tilt-surface" onPointerMove={onTilt} onPointerLeave={resetTilt}><img src="/brand/services.webp" width="1100" height="1100" loading="lazy" alt="Reyyan Graphix Designz black and gold graphic design services and sample branding artwork" /><figcaption>Brand identity &amp; service design</figcaption></figure>
          </div>
          <div className="work-process"><p className="mono">HOW I WORK</p><ol><li><strong>Discuss</strong><span>Understand what you need.</span></li><li><strong>Design</strong><span>Agree on the direction.</span></li><li><strong>Build</strong><span>Develop and test.</span></li><li><strong>Launch</strong><span>Deploy the finished work.</span></li></ol></div>
        </section>

        <section id="channels" className="wrap section split-section channels" aria-labelledby="channels-title">
          <div><p className="kicker">CONTENT</p><h2 id="channels-title">Beyond development<span className="accent">.</span></h2></div>
          <div className="text-panel"><p>Alongside web projects, I work on content, thumbnails and channel branding.</p><a className="text-link" href="https://youtube.com/@voiceofshahnazabidi" target="_blank" rel="noreferrer">Voice of Shahnaz Abidi on YouTube ↗</a></div>
        </section>

        <Contact />
      </main>

      <footer className="footer">
        <div className="wrap footer-inner"><div><a className="brand" href="#home"><BrandMark /><span>Reyyan Graphix<span className="brand-sub">DESIGNZ</span></span></a><p>© {new Date().getFullYear()} Reyyan Graphix Designz</p></div><div className="footer-links"><a href={BRAND.github} target="_blank" rel="noreferrer">GitHub ↗</a><a href={BRAND.instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={BRAND.whatsapp} target="_blank" rel="noreferrer">WhatsApp ↗</a><a href="#home">Back to top ↑</a></div></div>
      </footer>
    </>
  );
}
