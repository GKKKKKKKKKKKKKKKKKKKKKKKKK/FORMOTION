export type ChapterDef = {
  id: string;
  index: string;
  code: string;
  eyebrow: string;
  title: string[];
  body: string;
  meta?: { label: string; value: string }[];
  variant?: "intro" | "default" | "fragments" | "contact";
};

export const CHAPTERS: ChapterDef[] = [
  {
    id: "idle",
    index: "00",
    code: "CH/00",
    eyebrow: "— SCROLL TO BEGIN",
    title: ["FORM", "AT", "REST"],
    body: "A single sphere. No edges, no intent. Every interface starts here — a primitive shape waiting for an idea to deform it.",
    variant: "intro",
    meta: [
      { label: "Geom", value: "Sphere · 28k pts" },
      { label: "State", value: "0" }
    ]
  },
  {
    id: "structure",
    index: "01",
    code: "CH/01",
    eyebrow: "— STATE 01",
    title: ["GIVE", "IT", "BONES"],
    body: "Edges harden. The shape gains opinion. This is where we usually start — translating a feeling into a wireframe, a hierarchy, a system.",
    meta: [
      { label: "Op", value: "Faceting" },
      { label: "Delta", value: "+0.34" }
    ]
  },
  {
    id: "distortion",
    index: "02",
    code: "CH/02",
    eyebrow: "— STATE 02",
    title: ["PULL", "AT", "THE", "SEAMS"],
    body: "Now we push. Noise displaces the surface, the silhouette breathes. A design that doesn't react to its content is dead — so we make it move.",
    meta: [
      { label: "Op", value: "Noise · fbm" },
      { label: "Octaves", value: "4" }
    ]
  },
  {
    id: "fragment",
    index: "03",
    code: "CH/03",
    eyebrow: "— STATE 03",
    title: ["LET", "IT", "BREAK"],
    body: "The interesting work happens here. The form scatters. Constraints fall off. We try four directions in a week and keep one.",
    variant: "fragments",
    meta: [
      { label: "Op", value: "Explode" },
      { label: "Spread", value: "1.8r" }
    ]
  },
  {
    id: "convergence",
    index: "04",
    code: "CH/04",
    eyebrow: "— STATE 04",
    title: ["BRING", "IT", "BACK"],
    body: "The parts find each other and snap to a new geometry. This is the hard part — making the broken pieces feel inevitable in their new shape.",
    meta: [
      { label: "Op", value: "Project → Ring" },
      { label: "Anchor", value: "Y-axis" }
    ]
  },
  {
    id: "still",
    index: "05",
    code: "CH/05",
    eyebrow: "— RESOLVE",
    title: ["SHIP.", "QUIETLY."],
    body: "The form is calm. The work is done. We don't celebrate launches — we run quiet for ninety days and watch the data settle.",
    variant: "contact",
    meta: [
      { label: "Stage", value: "Ship" },
      { label: "Hire", value: "Upwork · @aonewebdeveloper" }
    ]
  }
];
