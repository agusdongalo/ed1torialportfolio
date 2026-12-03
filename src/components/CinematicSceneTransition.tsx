import { useEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "../lib/gsap";
import { useMotion } from "../lib/motion";
import Stage3D from "./Stage3D";

export type ProgressRef = MutableRefObject<{ v: number }>;

interface Props {
  id: string;
  /** scroll length of the sequence, in % of viewport height */
  length: number;
  mobileLength?: number;
  refreshPriority?: number;
  /** DOM layer rendered *under* the WebGL canvas */
  behind?: ReactNode;
  /** DOM layer rendered *over* the WebGL canvas */
  overlay?: ReactNode;
  /** 3D content; receives the scrubbed scroll progress (0..1) */
  scene?: (p: ProgressRef, o: { mobile: boolean }) => ReactNode;
  /** Adds DOM tweens to the sequence timeline. Timeline is scrubbed by scroll. */
  build?: (tl: gsap.core.Timeline, root: HTMLElement, o: { mobile: boolean }) => void;
  /** Rendered (static, no pin) when the user prefers reduced motion */
  fallback?: ReactNode;
  fov?: number;
  position?: [number, number, number];
  className?: string;
}

/**
 * Generic pinned, scroll-scrubbed scene: DOM layers + a real R3F camera that share
 * one timeline. Progress is a tween *inside* the timeline, so the 3D camera and the
 * DOM stay perfectly in sync (including scrub smoothing, in both directions).
 * Used by the cube expansion and the portal tunnel.
 */
export default function CinematicSceneTransition({
  id,
  length,
  mobileLength,
  refreshPriority = 0,
  behind,
  overlay,
  scene,
  build,
  fallback,
  fov,
  position,
  className = "",
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const p = useRef({ v: 0 });
  const { reduced, mobile, w } = useMotion();
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (reduced || !root.current) return;
    const el = root.current;
    const len = mobile && mobileLength ? mobileLength : length;
    p.current.v = 0;
    const ctx = gsap.context(() => {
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
      build?.(tl, el, { mobile });
      const total = Math.max(tl.duration(), 1);
      tl.fromTo(p.current, { v: 0 }, { v: 1, duration: total, ease: "none" }, 0);

      // Only render WebGL while the scene is (nearly) on screen
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: () => `+=${window.innerHeight * (2 + len / 100)}`,
        onToggle: (self) => setActive(self.isActive),
      });
    }, el);
    return () => {
      ctx.revert();
      setActive(false);
    };
    // build/scene are intentionally excluded: they are static per component instance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, mobile, w, id, length]);

  if (reduced) return <>{fallback}</>;

  return (
    <section
      ref={root}
      id={id}
      className={`relative h-screen w-full overflow-hidden bg-black ${className}`}
    >
      {behind}
      {scene && (
        <Stage3D active={active} fov={fov} position={position} dpr={mobile ? [1, 1] : [1, 1.5]}>
          {scene(p, { mobile })}
        </Stage3D>
      )}
      {overlay}
    </section>
  );
}
