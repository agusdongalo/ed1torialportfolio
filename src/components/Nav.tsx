import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, getST } from "../lib/gsap";
import { scrollToY } from "../lib/smooth";

const ITEMS = [
  { key: "about", label: "About" },
  { key: "expertise", label: "Expertise" },
  { key: "work", label: "Work" },
  { key: "contact", label: "Contact" },
] as const;

type Key = (typeof ITEMS)[number]["key"];

/** y position inside a (pinned) sequence at progress f */
const at = (id: string, f: number) => {
  const st = getST(id);
  return st ? st.start + (st.end - st.start) * f : null;
};

const target = (k: Key): number | null => {
  switch (k) {
    case "about":
      return at("home", 0.82);
    case "expertise":
      return at("expertise", 0.86);
    case "work": {
      const el = document.getElementById("work");
      return el ? el.getBoundingClientRect().top + window.scrollY : null;
    }
    case "contact":
      return at("contact", 0.97);
  }
};

export default function Nav() {
  const [active, setActive] = useState<Key | "">("");
  const [onLight, setOnLight] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
        const y = self.scroll();
        const marks: [Key | "", number | null][] = [
          ["", 0],
          ["about", at("home", 0.62)],
          ["", at("reel", 0)],
          ["expertise", at("expertise", 0.55)],
          ["", at("portal", 0)],
          ["work", at("portal", 0.7)],
          ["contact", at("contact", 0.55)],
        ];
        let k: Key | "" = "";
        for (const [key, pos] of marks) if (pos !== null && y >= pos) k = key;
        setActive(k);
        const c = at("contact", 0.62);
        setOnLight(c !== null && y >= c);
      },
    });
    return () => st.kill();
  }, []);

  const go = (k: Key) => {
    const y = target(k);
    if (y !== null) scrollToY(y);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[80] flex items-center justify-between gap-4 px-4 py-4 transition-colors duration-500 md:px-14 ${
        onLight ? "text-black" : "text-white"
      }`}
    >
      <button
        type="button"
        onClick={() => scrollToY(0)}
        aria-label="AGUS — back to top"
        className="font-display text-xl uppercase leading-none tracking-wide md:text-2xl"
      >
        AGUS<span className="text-accent">.</span>
        <span className={`ml-2 hidden align-middle font-mono text-[10px] tracking-[0.25em] md:inline ${onLight ? "text-black/60" : "text-white/50"}`}>
          DON GALO
        </span>
      </button>
      <nav aria-label="Primary">
        <ul className="flex items-center gap-3 md:gap-9">
          {ITEMS.map((it, i) => (
            <li key={it.key}>
              <button
                type="button"
                onClick={() => go(it.key)}
                aria-current={active === it.key ? "true" : undefined}
                className="group relative font-mono text-[10px] uppercase tracking-[0.1em] md:text-[11px] md:tracking-[0.22em]"
              >
                <span className={`mr-1.5 hidden md:inline ${onLight ? "text-black/50" : "text-white/35"}`}>0{i + 1}</span>
                <span className={active === it.key ? (onLight ? "text-black" : "text-accent") : ""}>{it.label}</span>
                <span
                  className={`absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 ${
                    onLight ? "bg-black" : "bg-accent"
                  } ${active === it.key ? "!scale-x-100" : ""}`}
                />
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className={`absolute inset-x-0 bottom-0 h-px ${onLight ? "bg-black/10" : "bg-white/10"}`}>
        <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
      </div>
    </header>
  );
}
