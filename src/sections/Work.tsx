import { useCallback, useRef, useState } from "react";
import ImageParallax from "../components/ImageParallax";
import ProjectZoomTransition from "../components/ProjectZoomTransition";
import { PROJECTS, type Project } from "../data/content";

const SLOT = [
  "md:col-span-7",
  "md:col-span-5 md:mt-40",
  "md:col-span-5 md:-mt-16",
  "md:col-span-7 md:mt-20",
];

interface Active {
  project: Project;
  rect: DOMRect;
  media: HTMLElement;
  caption: HTMLElement | null;
  siblings: HTMLElement[];
}

export default function Work() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState<Active | null>(null);

  const open = (project: Project, card: HTMLElement) => {
    const media = card.querySelector<HTMLElement>("[data-media]")!;
    const clip = card.querySelector<HTMLElement>("[data-clip]")!;
    const caption = card.querySelector<HTMLElement>("[data-caption]");
    const all = Array.from(section.current!.querySelectorAll<HTMLElement>("[data-card], [data-work-head]"));
    const siblings = all.filter((n) => n !== card);
    if (caption) siblings.push(caption);
    const rect = clip.getBoundingClientRect();
    media.style.visibility = "hidden"; // the overlay clone takes its place
    setActive({ project, rect, media, caption, siblings });
  };

  const onClosed = useCallback(() => {
    setActive((a) => {
      if (a) a.media.style.visibility = "";
      return null;
    });
  }, []);

  return (
    <section id="work" ref={section} className="relative bg-black px-6 pb-40 pt-28 md:px-14 md:pt-40">
      <div data-work-head className="mb-20 flex flex-col justify-between gap-8 md:mb-28 md:flex-row md:items-end">
        <div>
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">(03) — Selected Work</p>
          <h2 className="font-display uppercase leading-[0.9] text-white" style={{ fontSize: "clamp(3rem,9vw,8.5rem)" }}>
            Choose a<br />
            <span className="outline-text">frame.</span>
          </h2>
        </div>
        <p className="max-w-xs text-sm leading-relaxed text-white/60">
          Four projects, four separate worlds. Select any frame to step inside — the camera will take it from there.
        </p>
      </div>

      <div className="grid gap-x-10 gap-y-20 md:grid-cols-12">
        {PROJECTS.map((p, i) => (
          <article key={p.id} data-card className={SLOT[i % SLOT.length]}>
            <button
              type="button"
              onClick={(e) => open(p, e.currentTarget.closest("[data-card]") as HTMLElement)}
              className="group block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label={`Open case study: ${p.title}`}
            >
              <ImageParallax
                src={p.image}
                alt={p.title}
                aspect={i % 3 === 1 ? "4 / 5" : "16 / 10"}
                objectPosition={p.objectPosition}
                speed={0.12 + (i % 2) * 0.05}
              >
                <span
                  className="absolute -left-1 -top-2 font-display uppercase text-white/90 mix-blend-difference md:-left-3"
                  style={{ fontSize: "clamp(3rem,7vw,6rem)" }}
                >
                  {p.index}
                </span>
                <span className="absolute bottom-4 right-4 flex items-center gap-2 bg-black/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-white opacity-0 backdrop-blur transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="text-accent">●</span> Enter
                </span>
              </ImageParallax>
              <div data-caption className="mt-5 flex items-end justify-between gap-4">
                <h3 className="font-display text-3xl uppercase leading-none text-white transition-colors duration-500 group-hover:text-accent md:text-5xl">
                  {p.title}
                </h3>
                <p className="text-right font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
                  {p.category}
                  <br />
                  {p.year}
                </p>
              </div>
            </button>
          </article>
        ))}
      </div>

      {active && (
        <ProjectZoomTransition
          project={active.project}
          total={PROJECTS.length}
          rect={active.rect}
          siblings={active.siblings}
          onClosed={onClosed}
        />
      )}
    </section>
  );
}
