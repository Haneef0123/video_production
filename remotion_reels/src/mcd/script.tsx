import { BURGERS, Burger, Fries, McFlurry, Nuggets } from "./Food";
import { DURATION, at, end } from "./lib";

/**
 * Everything tied to the script: anchor times (from spoken words), on-screen copy, the menu and the SFX cue sheet.
 * Facts and prices: reels/mcdonalds_india/research.md (mcdelivery.co.in, West & South, checked 2026-11-19).
 */
export const A = {
  spot: end("spot"),
  crave: at("crave"),
  brand: at("mcdonald's"),
  serving: at("serving"),
  open: at("open"),
  fav: at("favourite"),
  flavours: at("flavours"),
  add: at("add"),
  every: at("every"),
  covered: at("covered"),
  you: at("you"),
  brand2: at("mcdonald's", 2),
  im: at("i'm"),
  end: DURATION,
};

export const SEARCH_TEXT = "mcdonald's india since 1996";
export const CRAVE_TEXT = "Crave no more with...";

const art = (k: keyof typeof BURGERS) => (i: number) => <Burger id={`m${i}`} {...BURGERS[k]} size={270} />;

/** Spoken items: the camera flies to each card on its word and the cursor clicks ADD. */
export const MENU = [
  { name: "McAloo Tikki", tag: "₹79", time: at("mcaloo"), art: art("aloo") },
  { name: "McSpicy Paneer", tag: "₹225", time: at("mcspicy"), art: art("paneer") },
  { name: "McChicken", tag: "₹159", time: at("mcchicken"), art: art("chicken") },
  { name: "Maharaja Mac", tag: "from ₹235", time: at("maharaja"), art: art("maharaja") },
].map((m) => ({ ...m, click: m.time + 0.3 }));

/** Not spoken: the third row so the screen reads as a scrollable menu. */
export const EXTRA = [
  { name: "McVeggie", tag: "₹159", time: 1e9, click: 1e9, art: art("veggie") },
  { name: "McSpicy Chicken", tag: "₹235", time: 1e9, click: 1e9, art: art("spicy") },
];

export const SIDES = [
  { name: "Fries", tag: "from ₹85", time: at("fries"), art: <Fries size={190} /> },
  { name: "McNuggets", tag: "from ₹119", time: at("mcnuggets"), art: <Nuggets size={190} /> },
  { name: "McFlurry Oreo", tag: "from ₹109", time: at("mcflurry"), art: <McFlurry size={190} /> },
];

type Cue = { t: number; sfx: string; vol: number; len?: number };

const ticks = (a: number, b: number, n: number, vol = 0.22): Cue[] =>
  Array.from({ length: Math.ceil(n / 2) }, (_, i) => ({ t: a + ((i * 2) / n) * (b - a), sfx: "type_tick", vol, len: 0.25 }));

/** The sound design: every cue sits on a visual event computed from the same anchors as the motion. */
export const cues = (): Cue[] => [
  { t: 0.0, sfx: "whoosh_soft", vol: 0.3 },
  { t: A.spot - 0.02, sfx: "whoosh_fast", vol: 0.5 },
  { t: A.spot + 0.22, sfx: "pop", vol: 0.45 },
  ...ticks(A.crave + 0.02, A.brand - 0.32, CRAVE_TEXT.length),
  { t: A.brand - 0.28, sfx: "swipe", vol: 0.55 },
  { t: A.brand - 0.02, sfx: "impact", vol: 0.55 },
  { t: A.brand + 0.02, sfx: "whoosh_soft", vol: 0.3 },
  { t: A.serving - 0.42, sfx: "whoosh_fast", vol: 0.5 },
  { t: A.serving - 0.12, sfx: "pop_small", vol: 0.35 },
  { t: A.serving - 0.05, sfx: "pop_small", vol: 0.3 },
  { t: A.serving + 0.02, sfx: "whoosh_soft", vol: 0.45 },
  ...ticks(A.serving + 0.3, A.open - 0.5, SEARCH_TEXT.length),
  { t: A.open - 0.36, sfx: "whoosh_fast", vol: 0.55 },
  { t: A.open + 0.2, sfx: "swipe", vol: 0.45 },
  { t: A.open + 0.55, sfx: "pop", vol: 0.4 },
  { t: A.fav - 0.25, sfx: "swipe", vol: 0.45 },
  ...[0, 1, 2].map((i) => ({ t: A.fav + i * 0.1, sfx: "pop_small", vol: 0.25 })),
  ...MENU.flatMap((m) => [
    { t: m.time - 0.2, sfx: "swipe", vol: 0.25 },
    { t: m.click, sfx: "click", vol: 0.6 },
    { t: m.click + 0.05, sfx: "pop_small", vol: 0.3 },
  ]),
  { t: A.flavours - 0.32, sfx: "whoosh_fast", vol: 0.55 },
  { t: A.flavours, sfx: "sizzle", vol: 0.22, len: 1.5 },
  ...["flavours", "that", "hit", "just", "right"].map((w, i) => ({ t: at(w) + 0.12, sfx: i === 4 ? "impact" : "pop_small", vol: i === 4 ? 0.35 : 0.3 })),
  { t: A.add - 0.32, sfx: "whoosh_soft", vol: 0.45 },
  ...SIDES.map((s) => ({ t: s.time - 0.04, sfx: "swipe", vol: 0.35 })),
  { t: at("fries") + 0.1, sfx: "crunch", vol: 0.4 },
  { t: at("mcflurry") + 0.1, sfx: "pop", vol: 0.3 },
  { t: A.every - 0.32, sfx: "whoosh_soft", vol: 0.4 },
  { t: A.covered + 0.05, sfx: "ding", vol: 0.38 },
  { t: A.you - 0.32, sfx: "whoosh_fast", vol: 0.5 },
  { t: A.brand2 - 0.05, sfx: "whoosh_fast", vol: 0.4 },
  { t: A.brand2 + 0.15, sfx: "pop", vol: 0.4 },
  { t: A.im - 1.3, sfx: "riser", vol: 0.28, len: 1.3 },
  { t: A.im - 0.42, sfx: "swipe", vol: 0.5 },
  { t: A.im - 0.1, sfx: "impact", vol: 0.55 },
  { t: A.im - 0.05, sfx: "sting", vol: 0.5 },
];

// the bed's final chord sits at 21.80 s in bed.wav; delay the bed so it lands on "i'm"
export const BED = { sfx: "bed", vol: 0.17, len: DURATION, offset: Math.max(0, A.im - 21.8) };
