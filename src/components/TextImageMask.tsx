import { useEffect, useRef, type ReactNode } from "react";
import { gsap, zoomEase } from "../lib/gsap";
import { attachPointerParallax, useMotion } from "../lib/motion";
import { analyzeGlyph, ensureFonts } from "../lib/glyph";

interface Props {
  id: string;
  word: string;
  image: string;
  /** index of the letter the camera dives *through* */
  throughIndex: number;
  /** scroll length in % of viewport height */
  length?: number;
  mobileLength?: number;
  refreshPriority?: number;
  /** HUD shown over the hero (fades out as the transition begins) */
  hud?: ReactNode;
  /** optional WebGL layer drawn above the mask (additive, transparent) */
  scene3d?: ReactNode;
  /** the scene revealed once the image has taken over the screen */
  children?: ReactNode;
}

/**
 * HOME → ABOUT.
 * Giant white typography. A cinematic image wipes in *inside the letters* (multiply-blend
 * mask: black plate × white glyphs), drifts, then the letters leave through the camera
 * (translateZ) while one letter scales about a measured point inside its ink until the
 * image owns the screen. The About scene then emerges on top of the same image.
 */
export default function TextImageMask({
  id,
  word,
  image,
  throughIndex,
  length = 430,
  mobileLength = 330,
  refreshPriority = 0,
  hud,
  scene3d,
  children,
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
        const stage = one("[data-stage]");
        const letters = q("[data-letter]") as HTMLElement[];
        const imgLayer = one("[data-img-layer]");
        const img = one("[data-img]");
        const overlay = one("[data-overlay]");
        const word3d = one("[data-word]");
        const hudEls = q("[data-hud]");
        const s3 = q("[data-scene3d]");
        const shade = one("[data-shade]");
        const lines = q("[data-reveal-line]");
        const items = q("[data-reveal]");
        const curtain = one("[data-curtain]");

        // ---- measure the anchor point inside the target glyph --------------------
        const sr = stage.getBoundingClientRect();
        const T = letters[throughIndex];
        const fs = parseFloat(getComputedStyle(T).fontSize);
        const info = analyzeGlyph(word[throughIndex], "Anton", 400, "solid");
        const ox = info.xEm * fs;
        const oy = info.yEm * fs;
        const tr = T.getBoundingClientRect();
        const px = tr.left - sr.left + ox;
        const py = tr.top - sr.top + oy;
        const D = Math.max(
          Math.hypot(px, py),
          Math.hypot(sr.width - px, py),
          Math.hypot(px, sr.height - py),
          Math.hypot(sr.width - px, sr.height - py)
        );
        const S = Math.max(8, (D / Math.max(info.rEm * fs, 4)) * 1.12);
        gsap.set(T, { transformOrigin: `${ox}px ${oy}px` });
        const cxOf = (i: number) => {
          const r = letters[i].getBoundingClientRect();
          return r.left + r.width / 2 - sr.left;
        };

        // ---- intro (time based, one-shot) ----------------------------------------
        gsap.from(letters, { yPercent: 35, opacity: 0, duration: 1.5, ease: "cineOut", stagger: 0.09 });
        gsap.from(hudEls, { opacity: 0, y: 14, duration: 1.2, ease: "cineOut", delay: 0.5 });

        // ---- scroll-scrubbed sequence ---------------------------------------------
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

        // 1 — hero HUD leaves, image wipes up INSIDE the letters and drifts
        tl.to(hudEls, { autoAlpha: 0, y: -30, duration: 1.2 }, 0)
          .fromTo(
            imgLayer,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 2.2, ease: "power2.inOut" },
            0.5
          )
          .fromTo(img, { scale: 1.75, xPercent: -7 }, { scale: 1.2, xPercent: 4, duration: 6.2 }, 0.5)
          .to(s3, { autoAlpha: 0, duration: 1.6 }, 1.4);

        // 2 — the word breaks apart: every other letter travels toward the camera
        const cT = cxOf(throughIndex);
        letters.forEach((L, i) => {
          if (i === throughIndex) return;
          const dx = cxOf(i) - cT;
          const sign = Math.sign(dx) || 1;
          const dirY = i % 2 ? 1 : -1;
          tl.to(
            L,
            {
              z: mobile ? 520 : 720,
              x: sign * (Math.abs(dx) * 0.9 + sr.width * 0.5),
              y: dirY * sr.height * 0.22,
              rotationY: sign * 28,
              rotationZ: dirY * 6,
              duration: 3.4,
              ease: "power3.in",
            },
            2.9 + Math.abs(i - throughIndex) * 0.18
          );
        });

        // 3 — the camera dives through the target letter (constant perceived speed)
        tl.fromTo(T, { scale: 1 }, { scale: S, duration: 4.8, ease: zoomEase(S) }, 3.0);
        tl.set(overlay, { autoAlpha: 0 }, 7.9); // letter now covers the viewport: drop the blend plate

        // 4 — the image is the whole screen; the About scene emerges inside it
        tl.to(img, { scale: 1.02, xPercent: 0, duration: 6.1 }, 6.7)
          .to(shade, { opacity: 1, duration: 1.4 }, 7.4)
          .fromTo(
            lines,
            { yPercent: 115 },
            { yPercent: 0, duration: 1.2, stagger: 0.14, ease: "cineOut" },
            8.2
          )
          .fromTo(
            items,
            { autoAlpha: 0, y: 40 },
            { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.12, ease: "cineOut" },
            8.6
          )
          .to({}, { duration: 1.4 }, 10.1)
          .to(curtain, { opacity: 1, duration: 1.3 }, 11.5);

        // cursor-responsive 3D tilt of the word (desktop only)
        cleanups.push(
          attachPointerParallax(el, [{ el: word3d, rx: 3, ry: 4 }])
        );
      }, el);
    })();

    return () => {
      cancelled = true;
      cleanups.forEach((c) => c());
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, mobile, w, word, throughIndex, id]);

  // ---------- reduced motion: static composition, no pin, nothing hidden ----------
  if (reduced) {
    return (
      <section id={id} ref={root} className="relative bg-black">
        <div className="relative flex h-screen w-full items-center justify-center overflow-hidden">
          <h1
            aria-label={word}
            className="font-display uppercase leading-none text-transparent"
            style={{
              fontSize: "min(40vw,68vh)",
              backgroundImage: `url(${image})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
            }}
          >
            {word}
          </h1>
          <div className="absolute inset-0">{hud}</div>
        </div>
        <div className="relative min-h-screen w-full overflow-hidden">
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
          <div className="relative min-h-screen">{children}</div>
        </div>
      </section>
    );
  }

  return (
    <section ref={root} id={id} className="relative h-screen w-full overflow-hidden bg-black">
      <div data-stage className="absolute inset-0 isolate">
        <div className="absolute inset-0 bg-white" />
        <div
          data-img-layer
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: "inset(100% 0% 0% 0%)" }}
        >
          <img
            data-img
            src={image}
            alt=""
            className="h-full w-full object-cover"
            style={{ filter: "brightness(1.15) contrast(1.08) saturate(1.2)" }}
          />
        </div>
        {/* black plate × white glyphs (multiply) = the image shows only through the letters */}
        <div data-overlay className="absolute inset-0 bg-black" style={{ mixBlendMode: "multiply" }}>
          <h1
            data-word
            aria-label={word}
            className="absolute inset-0 m-0 flex items-center justify-center font-display uppercase leading-none text-white"
            style={{ fontSize: mobile ? "min(46vw,60vh)" : "min(40vw,68vh)", perspective: "900px", letterSpacing: "-0.01em" }}
          >
            {Array.from(word).map((ch, i) => (
              <span key={i} data-letter aria-hidden className="inline-block">
                {ch}
              </span>
            ))}
          </h1>
        </div>
      </div>
      <div data-shade className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10 opacity-0" />
      <div className="absolute inset-0 z-20">{children}</div>
      <div data-scene3d className="pointer-events-none absolute inset-0 z-30">
        {scene3d}
      </div>
      <div data-hud className="pointer-events-none absolute inset-0 z-40">
        {hud}
      </div>
      <div data-curtain className="pointer-events-none absolute inset-0 z-50 bg-black opacity-0" />
    </section>
  );
}
