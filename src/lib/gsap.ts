// Single GSAP setup for the whole site. Every animation module imports from here
// so plugins are registered exactly once (no duplicate animation systems).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(ScrollTrigger, CustomEase);

// Signature easings
CustomEase.create("cine", "0.76,0,0.24,1");
CustomEase.create("cineOut", "0.16,1,0.3,1");
CustomEase.create("cineIn", "0.7,0,0.84,0");

export { gsap, ScrollTrigger };

/** Zoom easing: a tween from 1 → maxScale whose *perceived* speed is constant
 *  (scale grows exponentially), like a real camera dolly. */
export const zoomEase = (maxScale: number, bias = 1.15) => (p: number) =>
  (Math.pow(maxScale, Math.pow(p, bias)) - 1) / (maxScale - 1);

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export const getST = (id: string) => ScrollTrigger.getById(id) ?? null;
