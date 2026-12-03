import { useEffect, useRef, useState } from "react";
import { gsap } from "./gsap";

export interface MotionState {
  reduced: boolean;
  mobile: boolean;
  /** viewport width (debounced) — used to rebuild measured timelines on resize */
  w: number;
}

const read = (): MotionState => ({
  reduced:
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  mobile: typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches,
  w: typeof window !== "undefined" ? window.innerWidth : 1440,
});

/** Reduced-motion + mobile + width awareness. Re-renders (and therefore rebuilds
 *  timelines) only when width/mode actually changes. */
export function useMotion(): MotionState {
  const [s, setS] = useState<MotionState>(read);
  useEffect(() => {
    let t = 0;
    const update = () => {
      const n = read();
      setS((o) => (o.reduced === n.reduced && o.mobile === n.mobile && o.w === n.w ? o : n));
    };
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(update, 250);
    };
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", update);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", update);
    };
  }, []);
  return s;
}

export const isCoarsePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/** Normalised (-1..1) global pointer position, shared by 3D scenes. */
export function usePointer() {
  const p = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const on = (e: PointerEvent) => {
      p.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, []);
  return p;
}

export interface ParallaxLayer {
  el: Element | null;
  /** translation (px) at full pointer deflection */
  x?: number;
  y?: number;
  /** rotation (deg) at full pointer deflection */
  rx?: number;
  ry?: number;
}

/** Cursor-responsive layered movement. Returns a cleanup function. */
export function attachPointerParallax(
  area: HTMLElement,
  layers: ParallaxLayer[],
  opts: { leaveReset?: boolean } = { leaveReset: true }
) {
  if (isCoarsePointer()) return () => {};
  const setters = layers
    .filter((l) => l.el)
    .map((l) => ({
      l,
      x: gsap.quickTo(l.el!, "x", { duration: 0.9, ease: "power3.out" }),
      y: gsap.quickTo(l.el!, "y", { duration: 0.9, ease: "power3.out" }),
      rx: gsap.quickTo(l.el!, "rotationX", { duration: 0.9, ease: "power3.out" }),
      ry: gsap.quickTo(l.el!, "rotationY", { duration: 0.9, ease: "power3.out" }),
    }));
  const apply = (nx: number, ny: number) => {
    setters.forEach(({ l, x, y, rx, ry }) => {
      if (l.x) x(nx * l.x);
      if (l.y) y(ny * l.y);
      if (l.rx) rx(-ny * l.rx);
      if (l.ry) ry(nx * l.ry);
    });
  };
  const move = (e: PointerEvent) => {
    const r = area.getBoundingClientRect();
    apply(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const leave = () => opts.leaveReset !== false && apply(0, 0);
  area.addEventListener("pointermove", move, { passive: true });
  area.addEventListener("pointerleave", leave);
  return () => {
    area.removeEventListener("pointermove", move);
    area.removeEventListener("pointerleave", leave);
  };
}

let _webgl: boolean | null = null;
export function hasWebGL() {
  if (_webgl !== null) return _webgl;
  try {
    const c = document.createElement("canvas");
    _webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    _webgl = false;
  }
  return _webgl;
}
