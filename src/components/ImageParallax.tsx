import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { gsap } from "../lib/gsap";
import { attachPointerParallax, useMotion } from "../lib/motion";

/** Inside the case-study overlay the scroll container is not the window. */
export const ScrollerContext = createContext<HTMLElement | null>(null);

interface Props {
  src: string;
  alt?: string;
  aspect?: string;
  /** scroll-parallax strength; foreground layer moves ~2× faster, in the opposite direction */
  speed?: number;
  objectPosition?: string;
  className?: string;
  /** foreground layer (labels, numerals…) — separated from the background plate */
  children?: ReactNode;
  tilt?: boolean;
}

/**
 * Cinematic image shot: masked reveal, depth-separated layers moving at different scroll
 * speeds, entry perspective rotation, and cursor-responsive 3D tilt.
 * Structure: root → tilt → clip → bg(plate, oversized) + shade, plus fg layer.
 */
export default function ImageParallax({
  src,
  alt = "",
  aspect = "16 / 10",
  speed = 0.12,
  objectPosition = "center",
  className = "",
  children,
  tilt = true,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useContext(ScrollerContext);
  const { reduced, mobile } = useMotion();

  useEffect(() => {
    if (reduced || !root.current) return;
    const el = root.current;
    const cleanups: (() => void)[] = [];
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const clip = q("[data-clip]")[0];
      const bg = q("[data-bg]")[0];
      const fg = q("[data-fg]")[0];
      const tiltEl = q("[data-tilt]")[0];
      const sc = scroller ? { scroller } : {};
      const amp = speed * 50;

      // masked reveal — the plate settles from a deep push-in
      gsap.fromTo(
        clip,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "cine",
          scrollTrigger: { trigger: el, start: "top 90%", once: true, ...sc } }
      );
      gsap.fromTo(
        bg,
        { scale: 1.4 },
        { scale: 1, duration: 2.1, ease: "cineOut",
          scrollTrigger: { trigger: el, start: "top 90%", once: true, ...sc } }
      );
      // depth: background plate and foreground travel at different speeds
      gsap.fromTo(
        bg,
        { yPercent: -amp },
        { yPercent: amp, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true, ...sc } }
      );
      if (fg)
        gsap.fromTo(
          fg,
          { yPercent: amp * 2.2 },
          { yPercent: -amp * 2.2, ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true, ...sc } }
        );
      // perspective: the shot tips into place as it enters
      if (!mobile)
        gsap.fromTo(
          el,
          { rotationX: 9, y: 50, transformPerspective: 1400, transformOrigin: "50% 100%" },
          { rotationX: 0, y: 0, ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "top 55%", scrub: true, ...sc } }
        );
      if (tilt)
        cleanups.push(
          attachPointerParallax(el, [
            { el: tiltEl, rx: 5, ry: 7 },
            { el: bg, x: -14, y: -9 },
            { el: fg ?? null, x: 20, y: 14 },
          ])
        );
    }, el);
    return () => {
      cleanups.forEach((c) => c());
      ctx.revert();
    };
  }, [reduced, mobile, speed, tilt, scroller]);

  return (
    <div ref={root} data-media className={`relative ${className}`} style={{ perspective: "1200px" }}>
      <div data-tilt className="relative w-full" style={{ aspectRatio: aspect, transformStyle: "preserve-3d" }}>
        <div data-clip className="absolute inset-0 overflow-hidden bg-neutral-950">
          <div data-bg className="absolute" style={{ inset: reduced ? 0 : "-12%" }}>
            <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition }} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
        </div>
        {children && (
          <div data-fg className="pointer-events-none absolute inset-0">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
