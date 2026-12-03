import CinematicSceneTransition from "../components/CinematicSceneTransition";
import CubeScene from "../components/scenes/CubeScene";
import Chars from "../components/Chars";
import { EXPERTISE } from "../data/content";
import { gsap } from "../lib/gsap";

function Cards() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4" style={{ perspective: "1300px" }}>
      {EXPERTISE.map((e, i) => (
        <article
          key={e.n}
          data-card3d
          data-dir={i % 2 ? 1 : -1}
          className="group relative border border-accent/40 bg-black/55 p-4 backdrop-blur-sm md:p-6"
          style={{ transformStyle: "preserve-3d" }}
        >
          <span className="absolute right-4 top-4 font-mono text-[11px] tracking-[0.2em] text-accent">{e.n}</span>
          <h3 className="pr-10 font-display text-2xl uppercase leading-none text-white md:text-4xl">{e.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/70 md:mt-4 md:text-[15px]">{e.text}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {e.tags.map((t) => (
              <li key={t} className="border border-white/20 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-white/70">
                {t}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

/** ABOUT → EXPERTISE: a wireframe monolith expands, the camera passes through its
 *  face (energy flash) and the expertise lives inside the structure. */
export default function Expertise() {
  return (
    <CinematicSceneTransition
      id="expertise"
      length={480}
      mobileLength={380}
      refreshPriority={4}
      fov={60}
      position={[0, 0, 18]}
      scene={(p, o) => <CubeScene p={p} mobile={o.mobile} />}
      build={(tl, root) => {
        const q = gsap.utils.selector(root);
        const chars = q("[data-ex-intro] [data-char]");
        const intro = q("[data-ex-intro]");
        const head = q("[data-ex-head] [data-char]");
        const sub = q("[data-ex-sub]");
        const cards = q("[data-card3d]");
        const flash = q("[data-flash]");
        const veilIn = q("[data-in]");
        const curtain = q("[data-curtain]");

        // starts from the black the previous scene ended on
        tl.to(veilIn, { opacity: 0, duration: 1.0 }, 0)
          .fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.03, ease: "cineOut" }, 0.2)
          // intro text travels into the camera as the cube swallows it
          .fromTo(intro, { z: 0, opacity: 1 }, { z: 650, opacity: 0, duration: 2.6, ease: "power3.in" }, 1.5)
          // camera crosses the face of the cube
          .fromTo(flash, { opacity: 0 }, { opacity: 0.55, duration: 0.45, ease: "power2.in" }, 3.9)
          .to(flash, { opacity: 0, duration: 0.8, ease: "power2.out" }, 4.35)
          // inside: expertise emerges from depth
          .fromTo(head, { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.03, ease: "cineOut" }, 6.0)
          .fromTo(sub, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, ease: "cineOut" }, 6.3)
          .fromTo(
            cards,
            {
              z: -750,
              autoAlpha: 0,
              rotationY: (_i: number, el: Element) => Number((el as HTMLElement).dataset.dir) * 24,
              y: 50,
            },
            { z: 0, autoAlpha: 1, rotationY: 0, y: 0, duration: 1.5, stagger: 0.18, ease: "cineOut" },
            6.2
          )
          .to({}, { duration: 1 }, 8.2)
          .to(curtain, { opacity: 1, duration: 0.8 }, 9.2);
      }}
      overlay={
        <>
          <div data-flash className="pointer-events-none absolute inset-0 opacity-0" style={{ background: "radial-gradient(circle at 50% 50%, rgba(255,200,150,.95), rgba(255,118,41,.7) 40%, transparent 75%)" }} />
          <div
            data-ex-intro
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
            style={{ perspective: "800px" }}
          >
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">(02) — Expertise</p>
            <div className="font-display uppercase leading-[0.9] text-white" style={{ fontSize: "clamp(2.8rem,9vw,8.5rem)" }}>
              <span className="mask-line">
                <Chars text="ENTER THE" masked />
              </span>
              <span className="mask-line">
                <Chars text="STRUCTURE" masked className="text-accent" />
              </span>
            </div>
          </div>
          <div className="absolute inset-0 flex items-center px-6 pb-4 pt-24 md:px-14">
            <div className="grid w-full items-center gap-6 md:grid-cols-12 md:gap-10">
              <div className="md:col-span-4">
                <div className="font-display uppercase leading-[0.9] text-white" data-ex-head style={{ fontSize: "clamp(2.6rem,6vw,5.6rem)" }}>
                  <span className="mask-line">
                    <Chars text="INSIDE" masked />
                  </span>
                  <span className="mask-line">
                    <Chars text="THE CRAFT" masked className="text-accent" />
                  </span>
                </div>
                <p data-ex-sub className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
                  Four disciplines, one camera. Each one built to be felt before it’s understood.
                </p>
              </div>
              <div className="md:col-span-8">
                <Cards />
              </div>
            </div>
          </div>
          <div data-in className="pointer-events-none absolute inset-0 bg-black" />
          <div data-curtain className="pointer-events-none absolute inset-0 bg-black opacity-0" />
        </>
      }
      fallback={
        <section id="expertise" className="bg-black px-6 py-24 md:px-14">
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">(02) — Expertise</p>
          <h2 className="mb-10 font-display text-6xl uppercase text-white md:text-8xl">Inside the craft</h2>
          <Cards />
        </section>
      }
    />
  );
}
