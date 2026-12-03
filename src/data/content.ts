import stair from "../assets/stair.jpg";
import reel from "../assets/reel.jpg";
import portal from "../assets/portal.jpg";
import p1 from "../assets/p1.jpg";
import p2 from "../assets/p2.jpg";
import p3 from "../assets/p3.jpg";
import p4 from "../assets/p4.jpg";

export const IMAGES = { stair, reel, portal, p1, p2, p3, p4 };

export interface Project {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  description: string;
  tech: string[];
  image: string;
  objectPosition?: string;
  link?: string;
  gallery: string[];
}

export const PROJECTS: Project[] = [
  {
    id: "obscura",
    index: "01",
    title: "OBSCURA",
    category: "Spatial Gallery",
    year: "2025",
    role: "Creative Developer & Motion Direction",
    summary: "A walk-through gallery where every artwork is a doorway.",
    description:
      "Obscura turns a digital art archive into a continuous camera path. Visitors never click through pages — they travel through them. Every transition is scroll-controlled, with a WebGL tunnel handing off to full-bleed photography so the journey never cuts.",
    tech: ["React", "Three.js", "GSAP", "GLSL", "Lenis"],
    image: p1,
    link: "https://agusdongalo.me",
    gallery: [p3, p2, reel],
  },
  {
    id: "monolith",
    index: "02",
    title: "MONOLITH",
    category: "Architecture Studio Site",
    year: "2025",
    role: "Art Direction & Front-end",
    summary: "Brutalist typography that behaves like concrete — heavy, then weightless.",
    description:
      "A brand site for an architecture studio. Oversized typography doubles as a mask for building photography, then expands until the building becomes the page. Layered parallax gives each photograph a foreground and a distance.",
    tech: ["TypeScript", "GSAP", "ScrollTrigger", "SVG Masks"],
    image: p2,
    gallery: [p1, p3, stair],
  },
  {
    id: "nocturne",
    index: "03",
    title: "NOCTURNE",
    category: "Audio-Visual Experience",
    year: "2024",
    role: "Creative Development",
    summary: "A night-time soundscape you move through with your cursor and scroll.",
    description:
      "Nocturne pairs generative audio with a slow cinematic camera. Light, haze and architecture respond to cursor movement, and each track lives in its own environment connected by seamless zoom transitions.",
    tech: ["React Three Fiber", "Web Audio", "GSAP", "Tailwind"],
    image: p3,
    link: "https://agusdongalo.me",
    gallery: [p1, portal, p2],
  },
  {
    id: "umbra",
    index: "04",
    title: "UMBRA",
    category: "Portrait Series",
    year: "2024",
    role: "Design & Interaction",
    summary: "Portraits that emerge out of darkness as you approach them.",
    description:
      "An editorial portrait series built around light and absence. Depth-based reveals, cursor-driven rotation and masked scale transitions make each portrait feel like a single lit frame in a long film.",
    tech: ["React", "GSAP", "CSS 3D", "Vite"],
    image: p4,
    objectPosition: "18% 40%",
    gallery: [p2, p1, reel],
  },
];

export const EXPERTISE = [
  {
    n: "01",
    title: "Creative Development",
    text: "Production-grade React and TypeScript, engineered so that heavy motion still feels light.",
    tags: ["React", "TypeScript", "Vite"],
  },
  {
    n: "02",
    title: "Motion & Interaction",
    text: "Scroll-controlled timelines, masked reveals and camera moves with deliberate, custom easing.",
    tags: ["GSAP", "ScrollTrigger", "Lenis"],
  },
  {
    n: "03",
    title: "3D & Spatial Web",
    text: "Real-time scenes where geometry, light and particles become part of the interface.",
    tags: ["Three.js", "R3F", "GLSL"],
  },
  {
    n: "04",
    title: "Visual Direction",
    text: "Typography-first art direction in black, white and a single orange signal.",
    tags: ["Typography", "Identity", "Layout"],
  },
];
