import { useRef } from "react";
import CinematicSceneTransition from "../components/CinematicSceneTransition";
import PortalScene from "../components/scenes/PortalScene";
import Chars from "../components/Chars";
import { IMAGES } from "../data/content";
import { gsap } from "../lib/gsap";
import { hasWebGL } from "../lib/motion";

/** EXPERTISE → PROJECTS: the camera flies through a corridor of emissive orange frames.
 *  The last frame is a real window onto the next scene (a DOM image clipped to the
 *  frame's projected corners). Passing through it dives into the image. */
export default function Portal() {
  const windowRef = useRef<HTMLDivElement>(null);

  return (
    <CinematicSceneTransition
      id="portal"
      length={450}
      mobileLength={350}
      refreshPriority={3}
      fov={60}
      position={[0, 0, 24]}
      behind={
        <div data-window ref={windowRef} className="absolute inset-0 overflow-hidden bg-black" style={{ clipPath: "inset(50%)" }}>
          <div data-win-img className="absolute inset-0" style={{ transformOrigin: "50% 45%" }}>
            <img src={IMAGES.portal} alt="" className="h-full w-full object-cover" />
          </div>
          <div className="absolute inset-0" style={{ background: "#FF7629", mixBlendMode: "color", opacity: 0.3 }} />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.7)_100%)]" />
        </div>
      }
      scene={(p, o) => <PortalScene p={p} windowRef={windowRef} mobile={o.mobile} />}
      build={(tl, root) => {
        const q = gsap.utils.selector(root);
        const win = q("[data-window]");
        const winImg = q("[data-win-img]");
        const chars = q("[data-title] [data-char]");
        const title = q("[data-title]");
        const kicker = q("[data-kicker]");
        const veilIn = q("[data-in]");
        const curtain = q("[data-curtain]");

        tl.to(veilIn, { opacity: 0, duration: 0.9 }, 0);
        // graceful path when WebGL is unavailable: the window opens via CSS clip instead
        if (!hasWebGL()) {
          tl.fromTo(win, { clipPath: "inset(45% 45% 45% 45%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 6, ease: "cine" }, 0.5);
        }
        // dive: the image keeps coming toward us after we pass the frame
        tl.fromTo(winImg, { scale: 1.12 }, { scale: 1.5, duration: 5, ease: "power1.in" }, 5.2)
          .fromTo(kicker, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 6.6)
          .fromTo(
            chars,
            { z: -600, autoAlpha: 0, rotationX: -40 },
            { z: 0, autoAlpha: 1, rotationX: 0, duration: 1.5, stagger: 0.05, ease: "cineOut" },
            6.5
          )
          .to(title, { scale: 1.35, z: 140, duration: 2.6, ease: "power2.in" }, 8.0)
          .to(curtain, { opacity: 1, duration: 1.0, ease: "power1.inOut" }, 9.3)
          .to({}, { duration: 0.1 }, 10.1);
      }}
      overlay={
        <>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center" style={{ perspective: "900px" }}>
            <p data-kicker className="mb-5 font-mono text-[11px] uppercase tracking-[0.3em] text-accent" style={{ visibility: "hidden" }}>
              (03) — Projects
            </p>
            <div data-title className="font-display uppercase leading-[1.04] text-white" style={{ fontSize: "clamp(3.2rem,12vw,11rem)" }}>
              <span className="block">
                <Chars text="SELECTED" charClassName="opacity-0" />
              </span>
              <span className="block">
                <Chars text="WORK" className="text-accent" charClassName="opacity-0" />
              </span>
            </div>
          </div>
          <div data-in className="pointer-events-none absolute inset-0 bg-black" />
          <div data-curtain className="pointer-events-none absolute inset-0 bg-black opacity-0" />
        </>
      }
      fallback={
        <section id="portal" className="relative bg-black">
          <img src={IMAGES.portal} alt="" className="h-[70vh] w-full object-cover opacity-70" />
          <h2 className="absolute inset-0 flex items-center justify-center font-display text-6xl uppercase text-white md:text-9xl">
            Selected <span className="ml-4 text-accent">Work</span>
          </h2>
        </section>
      }
    />
  );
}
