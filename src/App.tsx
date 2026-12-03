import { useEffect } from "react";
import { ScrollTrigger } from "./lib/gsap";
import { useMotion } from "./lib/motion";
import { useSmoothScroll } from "./lib/smooth";
import { ensureFonts } from "./lib/glyph";
import Nav from "./components/Nav";
import CinematicImageZoom from "./components/CinematicImageZoom";
import Hero from "./sections/Hero";
import Expertise from "./sections/Expertise";
import Portal from "./sections/Portal";
import Work from "./sections/Work";
import Contact from "./sections/Contact";
import { IMAGES } from "./data/content";

export default function App() {
  const { reduced } = useMotion();
  useSmoothScroll(!reduced);

  // Pinned sequences are measured async (fonts) — re-measure once everything exists.
  useEffect(() => {
    let t = 0;
    const refresh = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    };
    ensureFonts().then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", refresh);
    };
  }, []);

  return (
    <>
      <Nav />
      <main>
        {/* HOME → ABOUT : typography zoom + image reveal */}
        <Hero />
        {/* ABOUT → : image dive into the next environment */}
        <CinematicImageZoom
          id="reel"
          image={IMAGES.reel}
          kicker="(01.5) — Process"
          title={["STEP", "INSIDE"]}
          caption="Every frame is a doorway"
          focal={{ x: 50, y: 40 }}
          refreshPriority={5}
        />
        {/* ABOUT → EXPERTISE : 3D object expansion + camera pass-through */}
        <Expertise />
        {/* EXPERTISE → PROJECTS : geometric portal + image reveal */}
        <Portal />
        {/* Selected work: zoom into projects */}
        <Work />
        {/* PROJECTS → CONTACT : oversized typography + orange light */}
        <Contact />
      </main>
      <div className="grain" aria-hidden />
    </>
  );
}
