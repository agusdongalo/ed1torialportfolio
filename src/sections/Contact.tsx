import TypographyZoom from "../components/TypographyZoom";
import Chars from "../components/Chars";
import { scrollToY } from "../lib/smooth";

const SOCIALS = [
  ["Instagram", "https://instagram.com"],
  ["GitHub", "https://github.com"],
  ["LinkedIn", "https://linkedin.com"],
  ["Behance", "https://behance.net"],
];

function ContactScene() {
  return (
    <div className="flex h-full w-full flex-col justify-between px-6 pb-8 pt-24 text-black md:px-14">
      <div>
        <p data-reveal className="mb-5 font-mono text-[11px] uppercase tracking-[0.3em]">
          (04) — Contact
        </p>
        <h2
          className="font-display uppercase leading-[0.9]"
          style={{ fontSize: "clamp(2.8rem,10.5vw,10rem)" }}
          aria-label="Let's create something beyond."
        >
          <span className="mask-line">
            <Chars text="LET’S CREATE" masked />
          </span>
          <span className="mask-line">
            <Chars text="SOMETHING" masked />
          </span>
          <span className="mask-line text-white">
            <Chars text="BEYOND." masked />
          </span>
        </h2>
      </div>
      <div className="grid items-end gap-8 md:grid-cols-12">
        <div className="md:col-span-6">
          <p data-reveal className="max-w-md text-base leading-relaxed md:text-lg">
            Open for select collaborations — creative direction, immersive web and motion-led
            product work.
          </p>
          <a
            data-reveal
            href="mailto:agusdongalo@yahoo.com"
            className="mt-5 inline-block border-b-2 border-black pb-1 font-display text-3xl uppercase tracking-wide transition-colors hover:text-white md:text-5xl"
          >
            agusdongalo@yahoo.com
          </a>
        </div>
        <div className="md:col-span-6 md:text-right">
          <ul data-reveal className="flex flex-wrap gap-x-6 gap-y-2 md:justify-end">
            {SOCIALS.map(([n, h]) => (
              <li key={n}>
                <a
                  href={h}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-xs uppercase tracking-[0.2em] underline-offset-4 hover:underline"
                >
                  {n} ↗
                </a>
              </li>
            ))}
          </ul>
          <div data-reveal className="mt-6 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] md:justify-end">
            <span>© 2026 Agus Don Galo</span>
            <button
              type="button"
              onClick={() => scrollToY(0)}
              className="border border-black px-3 py-1.5 transition-colors hover:bg-black hover:text-accent"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Contact() {
  return (
    <TypographyZoom id="contact" word="BEYOND" throughIndex={3} refreshPriority={1}>
      <ContactScene />
    </TypographyZoom>
  );
}
