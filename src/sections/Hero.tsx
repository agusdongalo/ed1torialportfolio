import { useEffect, useState } from "react";
import TextImageMask from "../components/TextImageMask";
import Stage3D from "../components/Stage3D";
import HeroScene from "../components/scenes/HeroScene";
import { IMAGES } from "../data/content";
import { useMotion } from "../lib/motion";

function HeroHud() {
  return (
    <>
      <div className="absolute left-6 top-24 font-mono text-[11px] uppercase tracking-[0.22em] text-white/70 md:left-14">
        <span className="text-accent">●</span> Creative Developer — Designer
      </div>
      <div className="absolute right-6 top-24 hidden text-right font-mono text-[11px] uppercase tracking-[0.22em] text-white/50 md:right-14 md:block">
        Spatial web
        <br />
        Motion · 3D · Direction
      </div>
      <div className="absolute inset-x-6 bottom-8 flex items-end justify-between md:inset-x-14">
        <p className="max-w-xs font-sans text-sm leading-relaxed text-white/75">
          Building digital spaces you travel through, not pages you scroll past.
        </p>
        <div className="scroll-cue text-center font-mono text-[10px] uppercase tracking-[0.3em] text-white/60">
          Scroll to enter
        </div>
        <div className="hidden font-mono text-[11px] uppercase tracking-[0.22em] text-white/50 md:block">
          © 2026
        </div>
      </div>
    </>
  );
}

function AboutScene() {
  return (
    <div className="grid h-full w-full items-center px-6 pt-20 md:grid-cols-12 md:px-14">
      <div className="md:col-span-6 md:col-start-7">
        <p data-reveal className="mb-6 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">
          (01) — About
        </p>
        <h2 className="font-display text-[clamp(2.4rem,6.2vw,6rem)] uppercase leading-[0.95] text-white">
          <span className="mask-line">
            <span data-reveal-line className="block">
              I direct the web
            </span>
          </span>
          <span className="mask-line">
            <span data-reveal-line className="block">
              like a <span className="text-accent">film.</span>
            </span>
          </span>
        </h2>
        <p data-reveal className="mt-8 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
          I’m Agus Don Galo — a creative developer and designer who builds immersive, spatial
          interfaces. Typography, camera movement and light do the storytelling; code makes it
          feel physical.
        </p>
        <dl className="mt-10 grid max-w-xl grid-cols-1 gap-5 border-t border-white/20 pt-6 sm:grid-cols-3">
          {[
            ["Focus", "Immersive web"],
            ["Stack", "React · GSAP · Three.js"],
            ["Approach", "Direction first"],
          ].map(([k, v]) => (
            <div key={k} data-reveal>
              <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45">{k}</dt>
              <dd className="mt-1 text-sm text-white">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export default function Hero() {
  const { reduced, mobile } = useMotion();
  const [active, setActive] = useState(true);

  // Render the hero WebGL only while the hero is near the top of the page
  useEffect(() => {
    const on = () => setActive(window.scrollY < window.innerHeight * 1.6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <TextImageMask
      id="home"
      word="AGUS"
      image={IMAGES.stair}
      throughIndex={0}
      refreshPriority={6}
      hud={<HeroHud />}
      scene3d={
        reduced ? null : (
          <Stage3D active={active} fov={55} position={[0, 0, 6]} dpr={mobile ? [1, 1] : [1, 1.5]}>
            <HeroScene mobile={mobile} />
          </Stage3D>
        )
      }
    >
      <AboutScene />
    </TextImageMask>
  );
}
