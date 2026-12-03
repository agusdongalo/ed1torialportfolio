import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "../lib/gsap";
import { useMotion } from "../lib/motion";
import { getLenis } from "../lib/smooth";
import type { Project } from "../data/content";
import ImageParallax, { ScrollerContext } from "./ImageParallax";
import Chars from "./Chars";

interface Props {
  project: Project;
  total: number;
  /** viewport rect of the clicked image — the transition starts exactly here */
  rect: DOMRect;
  /** every other gallery element: they travel away while the image expands */
  siblings: HTMLElement[];
  onClosed: () => void;
}

/**
 * Selected image expands from its exact on-screen rect to the full viewport, the other
 * gallery elements travel away, the camera then pushes *into* the image and the case
 * study emerges. The whole thing is one reversible timeline: "return to gallery" simply
 * plays it backwards.
 */
export default function ProjectZoomTransition({ project, total, rect, siblings, onClosed }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const closing = useRef(false);
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  const { reduced } = useMotion();

  // Runs once the scroller (and therefore the case-study content) has mounted, so the
  // whole sequence — frame, title, meta — is part of one reversible timeline.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !scroller) return;
    const lenis = getLenis();
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    if (!lenis) document.body.style.overflow = "hidden";

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const frame = q("[data-pz-frame]");
      const img = q("[data-pz-img]");
      const tint = q("[data-pz-tint]");
      const bgfade = q("[data-pz-bgfade]");
      const chars = q("[data-pz-title] [data-char]");
      const meta = q("[data-pz-meta]");
      const close = q("[data-pz-close]");

      const tl = gsap.timeline({ paused: true });
      tl.to(
        siblings,
        { opacity: 0, y: (i: number) => (i % 2 ? 1 : -1) * 90, scale: 0.93, duration: 0.9, ease: "cineIn", stagger: 0.04 },
        0
      )
        .to(bgfade, { opacity: 1, duration: 0.8, ease: "power1.inOut" }, 0.45)
        .to(frame, { left: 0, top: 0, width: "100%", height: "100%", duration: 1.4, ease: "cine" }, 0.15)
        .fromTo(img, { scale: 1.24 }, { scale: 1, duration: 1.4, ease: "cine" }, 0.15)
        // camera dive
        .to(img, { scale: 1.4, duration: 2.0, ease: "power2.inOut" }, 1.3)
        .to(tint, { opacity: 0.6, duration: 1.6, ease: "power1.inOut" }, 1.0)
        .fromTo(chars, { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.05, ease: "cineOut" }, 1.55)
        .fromTo(meta, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "cineOut" }, 1.9)
        .fromTo(close, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 1.9);
      tlRef.current = tl;
      if (reduced) tl.progress(1);
      else tl.play();
    }, el);

    return () => {
      ctx.revert();
      tlRef.current = null;
      lenis?.start();
      if (!lenis) document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scroller]);

  const close = useCallback(() => {
    const tl = tlRef.current;
    if (!tl || closing.current) return;
    closing.current = true;
    const done = () => onClosed();
    if (reduced) return done();
    const go = () => {
      tl.eventCallback("onReverseComplete", done);
      tl.timeScale(1.5).reverse();
    };
    if (scroller && scroller.scrollTop > 4) {
      gsap.to(scroller, { scrollTop: 0, duration: 0.7, ease: "power2.inOut", onComplete: go });
    } else go();
  }, [onClosed, reduced, scroller]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  return (
    <div ref={root} className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label={`${project.title} case study`}>
      <div data-pz-bgfade className="absolute inset-0 bg-black opacity-0" />
      <div
        data-pz-frame
        className="absolute overflow-hidden bg-black"
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
      >
        <img
          data-pz-img
          src={project.image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: project.objectPosition ?? "center" }}
        />
        <div data-pz-tint className="absolute inset-0 bg-black opacity-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.65)_100%)]" />
      </div>

      <div ref={setScroller} data-lenis-prevent className="absolute inset-0 overflow-y-auto overflow-x-hidden">
        {scroller && (
          <ScrollerContext.Provider value={scroller}>
            {/* 1 — the title lives inside the image */}
            <section className="relative flex h-screen flex-col justify-between px-6 pb-10 pt-24 md:px-14">
              <div data-pz-meta className="flex items-start justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-white/80">
                <span>
                  <span className="text-accent">●</span> Case study {project.index} / {String(total).padStart(2, "0")}
                </span>
                <span>
                  {project.category} — {project.year}
                </span>
              </div>
              <div>
                <h2
                  data-pz-title
                  className="mask-line font-display uppercase leading-[0.88] text-white"
                  style={{ fontSize: "clamp(4rem,17vw,16rem)" }}
                >
                  <Chars text={project.title} masked />
                </h2>
                <div data-pz-meta className="mt-4 flex items-end justify-between gap-6">
                  <p className="max-w-md text-base text-white/85 md:text-lg">{project.summary}</p>
                  <span className="scroll-cue hidden font-mono text-[10px] uppercase tracking-[0.3em] text-white/70 md:block">Scroll</span>
                </div>
              </div>
            </section>

            {/* 2 — details */}
            <section className="relative bg-black px-6 py-24 md:px-14 md:py-32">
              <div className="grid gap-14 md:grid-cols-12">
                <div className="md:col-span-7">
                  <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">Overview</p>
                  <p className="text-2xl font-light leading-snug text-white md:text-4xl">{project.description}</p>
                </div>
                <dl className="grid content-start gap-8 md:col-span-4 md:col-start-9">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45">My role</dt>
                    <dd className="mt-2 text-lg text-white">{project.role}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45">Year</dt>
                    <dd className="mt-2 text-lg text-white">{project.year}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45">Technologies</dt>
                    <dd className="mt-3 flex flex-wrap gap-2">
                      {project.tech.map((t) => (
                        <span key={t} className="border border-accent/50 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-white">
                          {t}
                        </span>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45">Link</dt>
                    <dd className="mt-2">
                      {project.link ? (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 border-b border-accent pb-0.5 text-lg text-white transition-colors hover:text-accent"
                        >
                          Visit project ↗
                        </a>
                      ) : (
                        <span className="text-white/50">Private — available on request</span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* 3 — layered gallery */}
            <section className="relative bg-black px-6 pb-24 md:px-14">
              <ImageParallax src={project.gallery[0]} aspect="16 / 8" speed={0.14}>
                <span className="absolute bottom-5 left-5 font-display text-6xl uppercase text-white/90 md:text-8xl">01</span>
              </ImageParallax>
              <div className="mt-8 grid gap-8 md:grid-cols-12">
                <ImageParallax src={project.gallery[1]} aspect="4 / 5" speed={0.1} className="md:col-span-5">
                  <span className="absolute left-5 top-5 font-mono text-[11px] uppercase tracking-[0.25em] text-white">Detail 02</span>
                </ImageParallax>
                <ImageParallax src={project.gallery[2]} aspect="4 / 3" speed={0.18} className="md:col-span-7 md:mt-32">
                  <span className="absolute right-5 top-5 font-mono text-[11px] uppercase tracking-[0.25em] text-white">Detail 03</span>
                </ImageParallax>
              </div>
            </section>

            {/* 4 — exit */}
            <section className="relative flex flex-col items-center justify-center gap-6 bg-black px-6 pb-32 pt-8 text-center">
              <button
                type="button"
                onClick={close}
                className="group font-display text-5xl uppercase text-white transition-colors hover:text-accent md:text-8xl"
              >
                <span className="mr-3 inline-block transition-transform group-hover:-translate-x-2">←</span>
                Return to gallery
              </button>
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/40">or press Esc</p>
            </section>
          </ScrollerContext.Provider>
        )}
      </div>

      <button
        data-pz-close
        type="button"
        onClick={close}
        className="fixed right-6 top-5 z-10 flex items-center gap-3 border border-white/30 bg-black/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.25em] text-white backdrop-blur transition-colors hover:border-accent hover:text-accent md:right-14"
      >
        <span className="text-accent">←</span> Gallery
      </button>
    </div>
  );
}
