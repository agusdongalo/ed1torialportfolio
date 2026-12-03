import { useEffect, useRef, type ReactNode } from "react";
import { gsap, zoomEase } from "../lib/gsap";
import { attachPointerParallax, useMotion } from "../lib/motion";
import { analyzeGlyph, ensureFonts } from "../lib/glyph";

interface Props {
  id: string;
  word: string;
  /** index of the letter whose counter (hole) the camera passes through — e.g. the "O" */
  throughIndex: number;
  length?: number;
  mobileLength?: number;
  refreshPriority?: number;
  /** the scene revealed by the flood of light (needs [data-reveal-line]/[data-reveal]) */
  children: ReactNode;
  fallbackChildren?: ReactNode;
}

/**
 * PROJECTS → CONTACT.
 * Oversized typography stays readable, then breaks apart: every letter travels toward
 * the camera (translateZ) while the camera dives into the *counter* of one letter.
 * A hot orange light lives inside that hole; as it grows it floods the screen and
 * settles into the next scene.
 */
export default function TypographyZoom({
  id,
  word,
  throughIndex,
  length = 420,
  mobileLength = 330,
  refreshPriority = 0,
  children,
  fallbackChildren,
}: Props) {
  const root = useRef<HTMLElement>(null);
  const { reduced, mobile, w } = useMotion();

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    let ctx: gsap.Context | undefined;
    const cleanups: (() => void)[] = [];

    (async () => {
      await ensureFonts();
      const el = root.current;
      if (cancelled || !el) return;
      ctx = gsap.context(() => {
        const q = gsap.utils.selector(el);
        const one = (s: string) => q(s)[0] as HTMLElement;
        const letters = q("[data-letter]") as HTMLElement[];
        const light = one("[data-light]");
        const flat = one("[data-flat]");
        const glow = one("[data-glow]");
        const flare = one("[data-flare]");
        const wordEl = one("[data-word]");
        const hud = q("[data-hud]");
        const scene = one("[data-scene]");
                const items = q("[data-reveal]");
        const chars = q("[data-scene] [data-char]");

        // ---- measure the counter of the target letter ----------------------------
        const sr = el.getBoundingClientRect();
        const T = letters[throughIndex];
        const fs = parseFloat(getComputedStyle(T).fontSize);
        const info = analyzeGlyph(word[throughIndex], "Anton", 400, "hole");
        const ox = info.xEm * fs;
        const oy = info.yEm * fs;
        const tr = T.getBoundingClientRect();
        const cx = tr.left - sr.left + ox;
        const cy = tr.top - sr.top + oy;
        const rx = Math.max(info.rxEm * fs, 6);
        const ry = Math.max(info.ryEm * fs, 6);
        const dx = Math.max(cx, sr.width - cx);
        const dy = Math.max(cy, sr.height - cy);
        const S = Math.hypot(dx / rx, dy / ry) * 1.1;
        gsap.set(T, { transformOrigin: `${ox}px ${oy}px` });
        const letterCx = (i: number) => {
          const r = letters[i].getBoundingClientRect();
          return r.left + r.width / 2 - sr.left;
        };

        const radius = Math.hypot(sr.width, sr.height) * 0.75;
        const lightBg = `radial-gradient(circle at ${cx}px ${cy}px, #fff 0px, #ffe3c4 ${radius * 0.04}px, #FF7629 ${radius * 0.4}px, #b83a00 ${radius}px)`;
        light.style.background = lightBg;
        glow.style.background = `radial-gradient(circle at ${cx}px ${cy}px, rgba(255,118,41,0.55), rgba(255,118,41,0.18) 25%, transparent 55%)`;
        flare.style.background = `radial-gradient(circle at ${cx}px ${cy}px, #fff, rgba(255,226,196,0.9) 20%, rgba(255,118,41,0) 70%)`;
        const setHole = (s: number) => {
          // 1.045: tuck the light slightly beneath the glyph ink so no black hairline shows
          light.style.clipPath = `ellipse(${rx * s * 1.045 + 1}px ${ry * s * 1.045 + 1}px at ${cx}px ${cy}px)`;
        };
        setHole(1);

        gsap.from(letters, { yPercent: 30, opacity: 0, duration: 1.3, ease: "cineOut", stagger: 0.07,
          scrollTrigger: { trigger: el, start: "top 70%", once: true } });

        const len = mobile ? mobileLength : length;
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

        // 0 — readable hold (the word is clean white on black)
        tl.to({}, { duration: 1.2 }, 0);
        tl.to(hud, { autoAlpha: 0, duration: 0.8 }, 1.0);

        // 1 — the word breaks apart toward the camera
        letters.forEach((L, i) => {
          if (i === throughIndex) return;
          const d = letterCx(i) - letterCx(throughIndex);
          const sign = Math.sign(d) || 1;
          const dirY = i % 2 ? 1 : -1;
          tl.to(
            L,
            {
              z: mobile ? 500 : 700,
              x: sign * (Math.abs(d) * 0.9 + sr.width * 0.5),
              y: dirY * sr.height * 0.2,
              rotationY: sign * 24,
              rotationZ: dirY * 5,
              duration: 3.2,
              ease: "power3.in",
            },
            1.3 + Math.abs(i - throughIndex) * 0.16
          );
        });

        // 2 — through the counter: letter + hot light grow together (one tween = no drift)
        tl.to(glow, { opacity: 1, duration: 2.5, ease: "power1.in" }, 1.2);
        const proxy = { s: 1 };
        tl.to(
          proxy,
          {
            s: S,
            duration: 4.8,
            ease: zoomEase(S),
            onUpdate: () => {
              gsap.set(T, { scale: proxy.s });
              setHole(proxy.s);
            },
          },
          1.6
        );
        // the ring's ink darkens as we enter it: a dark tunnel into the light, never a white flash
        tl.to(T, { color: "#140800", duration: 2.2, ease: "power1.inOut" }, 2.3);
        // 3 — the flood settles into flat orange; glyphs are off-screen, stop painting them
        tl.to(flare, { opacity: 1, duration: 0.9, ease: "power2.in" }, 5.6)
          .to(flat, { opacity: 1, duration: 1.0 }, 6.0)
          .set(wordEl, { autoAlpha: 0 }, 6.5)
          .to(flare, { opacity: 0, duration: 1.0, ease: "power2.out" }, 6.6)
          .set(glow, { autoAlpha: 0 }, 6.5);

        // 4 — the contact scene is already there, inside the light
        tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 6.6)
          .fromTo(chars, { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: 0.035, ease: "cineOut" }, 6.8)
          .fromTo(items, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1, ease: "cineOut" }, 7.5)
          .to({}, { duration: 1.6 }, 9.0);

        cleanups.push(attachPointerParallax(el, [{ el: wordEl, rx: 2, ry: 3 }]));
      }, el);
    })();

    return () => {
      cancelled = true;
      cleanups.forEach((c) => c());
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, mobile, w, word, throughIndex, id]);

  if (reduced) {
    return (
      <section id={id} className="relative bg-black">
        <div className="flex h-[70vh] items-center justify-center">
          <h2 className="font-display uppercase text-white" style={{ fontSize: "min(24vw,40vh)" }}>
            {word}
          </h2>
        </div>
        <div className="relative min-h-screen bg-accent text-black">{fallbackChildren ?? children}</div>
      </section>
    );
  }

  return (
    <section ref={root} id={id} className="relative h-screen w-full overflow-hidden bg-black">
      {/* the light that lives inside the counter */}
      <div data-light className="absolute inset-0" style={{ clipPath: "ellipse(0px 0px at 50% 50%)" }}>
        <div data-flat className="absolute inset-0 bg-accent opacity-0" />
      </div>
      <div data-glow className="pointer-events-none absolute inset-0 opacity-0" />
      <h2
        data-word
        aria-label={word}
        className="absolute inset-0 m-0 flex items-center justify-center font-display uppercase leading-none text-white"
        style={{ fontSize: "min(25vw,46vh)", perspective: "900px", letterSpacing: "0.005em" }}
      >
        {Array.from(word).map((ch, i) => (
          <span key={i} data-letter aria-hidden className="inline-block">
            {ch}
          </span>
        ))}
      </h2>
      <div data-hud className="pointer-events-none absolute inset-x-6 bottom-8 flex justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-white/55 md:inset-x-14">
        <span>
          <span className="text-accent">●</span> Next — Contact
        </span>
        <span className="hidden md:block">Keep scrolling</span>
      </div>
      <div data-flare className="pointer-events-none absolute inset-0 opacity-0" />
      <div data-scene className="absolute inset-0 z-30" style={{ visibility: "hidden" }}>
        {children}
      </div>
    </section>
  );
}
