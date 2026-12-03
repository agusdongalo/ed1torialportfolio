import { useEffect, useRef } from "react";
import { gsap, zoomEase } from "../lib/gsap";
import { attachPointerParallax, useMotion } from "../lib/motion";
import Chars from "./Chars";

interface Props {
  id: string;
  image: string;
  kicker: string;
  /** two-line title, e.g. ["STEP", "INSIDE"] */
  title: [string, string];
  caption?: string;
  /** focal point of the dive, in % of the image */
  focal?: { x: number; y: number };
  length?: number;
  mobileLength?: number;
  refreshPriority?: number;
}

const dust = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 37.7) % 100,
  y: (i * 61.3) % 100,
  s: 1 + ((i * 7) % 3),
  o: 0.25 + ((i * 13) % 6) / 10,
}));

/**
 * IMAGE DIVE. A framed cinematic image expands to full screen, then the camera moves
 * *into* it: background, mid-ground (edges only — they travel faster) and foreground
 * architecture scale at different rates around a focal point. Ends in a controlled
 * orange exposure fade so the next scene begins without a cut.
 */
export default function CinematicImageZoom({
  id,
  image,
  kicker,
  title,
  caption,
  focal = { x: 50, y: 40 },
  length = 340,
  mobileLength = 260,
  refreshPriority = 0,
}: Props) {
  const root = useRef<HTMLElement>(null);
  const { reduced, mobile, w } = useMotion();
  const origin = `${focal.x}% ${focal.y}%`;
  const ring = `radial-gradient(ellipse 34% 42% at ${origin}, transparent 0%, transparent 40%, #000 82%)`;

  useEffect(() => {
    if (reduced || !root.current) return;
    const el = root.current;
    const cleanups: (() => void)[] = [];
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const one = (s: string) => q(s)[0];
      const frame = one("[data-frame]");
      const bg = one("[data-bg]");
      const mid = one("[data-mid]");
      const fg = one("[data-fg]");
      const dustL = one("[data-dust]");
      const titleEl = one("[data-title]");
      const chars = q("[data-char]");
      const hint = q("[data-hint]");
      const glow = one("[data-glow]");
      const curtain = one("[data-curtain]");
      const len = mobile ? mobileLength : length;

      gsap.from(chars, { yPercent: 110, duration: 1.2, ease: "cineOut", stagger: 0.04, delay: 0.1,
        scrollTrigger: { trigger: el, start: "top 80%", once: true } });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id,
          trigger: el,
          start: "top top",
          end: `+=${len}%`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          refreshPriority,
          invalidateOnRefresh: true,
        },
      });

      // 1 — the frame opens up until the image is the whole screen
      tl.fromTo(
        frame,
        { clipPath: "inset(20% 28% 20% 28% round 6px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 4.2, ease: "cine" },
        0
      );
      tl.to(hint, { autoAlpha: 0, duration: 0.6 }, 0);
      // headline travels toward the lens and is gone before the frame is full
      tl.fromTo(
        titleEl,
        { z: 0, scale: 1, opacity: 1 },
        { z: 520, scale: 1.4, opacity: 0, duration: 3.4, ease: "power3.in" },
        0.5
      );

      // 2 — depth layers travel at different speeds (the camera moves forward)
      tl.fromTo(bg, { scale: 1.04 }, { scale: 4.4, duration: 8.2, ease: zoomEase(4.4 / 1.04 * 1.0) }, 0);
      if (mid) tl.fromTo(mid, { scale: 1.04 }, { scale: 8, duration: 8.2, ease: zoomEase(8 / 1.04) }, 0);
      tl.fromTo(fg, { scale: 1, opacity: 0.9 }, { scale: 14, opacity: 0, duration: 8, ease: zoomEase(14) }, 0);
      if (dustL) tl.fromTo(dustL, { scale: 1 }, { scale: 18, duration: 8.2, ease: zoomEase(18) }, 0);

      // 3 — exposure: the light at the end of the corridor floods, then falls to black
      tl.to(glow, { opacity: 1, duration: 1.6, ease: "power2.in" }, 7.2).to(
        curtain,
        { opacity: 1, duration: 1.3, ease: "power1.inOut" },
        8.6
      );

      cleanups.push(
        attachPointerParallax(el, [
          { el: bg, x: 10, y: 8 },
          { el: mid ?? null, x: 20, y: 14 },
          { el: fg, x: 36, y: 24 },
          { el: one("[data-tilt]"), rx: 2.5, ry: 3.5 },
        ])
      );
    }, el);
    return () => {
      cleanups.forEach((c) => c());
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, mobile, w, id]);

  if (reduced) {
    return (
      <section id={id} className="relative bg-black px-6 py-24 md:px-14">
        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">{kicker}</p>
        <h2 className="mb-8 font-display text-6xl uppercase text-white md:text-8xl">
          {title[0]} {title[1]}
        </h2>
        <img src={image} alt="" className="aspect-[16/9] w-full object-cover" />
      </section>
    );
  }

  return (
    <section ref={root} id={id} className="relative h-screen w-full overflow-hidden bg-black">
      <div className="absolute inset-0" style={{ perspective: "1400px" }}>
        <div data-tilt className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
          <div
            data-frame
            className="absolute inset-0 overflow-hidden bg-black"
            style={{ clipPath: "inset(20% 28% 20% 28% round 6px)" }}
          >
            <div data-bg className="absolute inset-0" style={{ transformOrigin: origin }}>
              <img src={image} alt="" className="h-full w-full object-cover" />
            </div>
            {!mobile && (
              <div
                data-mid
                className="absolute inset-0"
                style={{ transformOrigin: origin, WebkitMaskImage: ring, maskImage: ring }}
              >
                <img src={image} alt="" className="h-full w-full object-cover" />
              </div>
            )}
            {/* orange grade */}
            <div className="absolute inset-0" style={{ background: "#FF7629", mixBlendMode: "color", opacity: 0.28 }} />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.75)_100%)]" />
            {/* foreground architecture: closest to the lens, moves fastest */}
            <svg
              data-fg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{ transformOrigin: origin }}
            >
              <g fill="none" stroke="#FF7629" strokeWidth="0.12" vectorEffect="non-scaling-stroke">
                <rect x="30" y="22" width="40" height="38" vectorEffect="non-scaling-stroke" />
                <rect x="38" y="29" width="24" height="24" vectorEffect="non-scaling-stroke" />
                <path d="M30 22 L38 29 M70 22 L62 29 M70 60 L62 53 M30 60 L38 53" vectorEffect="non-scaling-stroke" />
                <path d="M50 8 V16 M50 66 V74 M18 41 H26 M74 41 H82" vectorEffect="non-scaling-stroke" />
              </g>
            </svg>
            {!mobile && (
              <div data-dust className="pointer-events-none absolute inset-0" style={{ transformOrigin: origin }}>
                {dust.map((d, i) => (
                  <span
                    key={i}
                    className="absolute rounded-full bg-white"
                    style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.s, height: d.s, opacity: d.o }}
                  />
                ))}
              </div>
            )}
            <div
              data-glow
              className="pointer-events-none absolute inset-0 opacity-0"
              style={{
                background: `radial-gradient(circle at ${origin}, rgba(255,235,210,1) 0%, rgba(255,118,41,0.95) 28%, rgba(120,30,0,0.9) 70%, #000 100%)`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute left-6 top-24 z-10 font-mono text-[11px] uppercase tracking-[0.3em] text-accent md:left-14">
        {kicker}
      </div>
      <div
        className="pointer-events-none absolute bottom-[8vh] left-6 z-10 md:left-14"
        style={{ perspective: "800px" }}
      >
        <div data-title className="font-display uppercase leading-[0.88] text-white" style={{ fontSize: "clamp(3.5rem,11vw,10rem)" }}>
          <span className="block overflow-hidden">
            <Chars text={title[0]} />
          </span>
          <span className="block overflow-hidden">
            <Chars text={title[1]} className="text-accent" />
          </span>
        </div>
      </div>
      {caption && (
        <p
          data-hint
          className="pointer-events-none absolute bottom-[8vh] right-6 z-10 max-w-[16rem] text-right font-mono text-[11px] uppercase leading-relaxed tracking-[0.18em] text-white/70 md:right-14"
        >
          {caption}
        </p>
      )}
      <div data-curtain className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0" />
    </section>
  );
}
