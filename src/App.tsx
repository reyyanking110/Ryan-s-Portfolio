import { AnimatePresence, MotionConfig } from "framer-motion";
import { useCallback, useState } from "react";
import Loader from "./components/Loader";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import About from "./components/About";
import Services from "./components/Services";
import Projects from "./components/Projects";
import Process from "./components/Process";
import Channels from "./components/Channels";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import FloatingWhatsapp from "./components/FloatingWhatsapp";
import { CursorGlow, ScrollProgress } from "./components/CursorGlow";

export default function App() {
  const [loading, setLoading] = useState(true);
  const done = useCallback(() => setLoading(false), []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="noise relative min-h-screen">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-violet-600 focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <AnimatePresence>{loading && <Loader key="loader" onDone={done} />}</AnimatePresence>
        <ScrollProgress />
        <CursorGlow />
        <Navbar />
        <main id="main-content" tabIndex={-1} className="relative z-10 focus:outline-none">
          <Hero />
          <Marquee />
          <About />
          <Services />
          <Projects />
          <Process />
          <Channels />
          <Contact />
        </main>
        <Footer />
        <FloatingWhatsapp />
      </div>
    </MotionConfig>
  );
}
