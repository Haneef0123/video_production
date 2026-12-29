import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import words from "./words.json";

/** Content Skills reel (reference: paper/peach illustrated explainer): timing + motion helpers. Pure functions of t. */

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const HOLD = 1.7; // end card holds after the last spoken word

export const DISPLAY = "Plus Jakarta Sans";
export const MONO = "Geist Mono";
await Promise.all([
  loadFont({ family: DISPLAY, url: staticFile("fonts/PlusJakartaSans.ttf"), weight: "200 800", format: "truetype" }),
  loadFont({ family: DISPLAY, url: staticFile("fonts/PlusJakartaSans-Italic.ttf"), weight: "200 800", style: "italic", format: "truetype" }),
  loadFont({ family: MONO, url: staticFile("fonts/GeistMonoVar.ttf"), weight: "100 900", format: "truetype" }),
]);

export const C = {
  paper: "#EEEBE6",
  paper2: "#E6E2DC",
  ink: "#1A1A1E",
  grey: "#8A8780",
  sub: "#6E6B64",
  line: "#D8D2CA",
  accent: "#E2694A", // the reference's orange-peach: headline accents, fills, stamps
  peach: "#F4A884",
  peachLt: "#FBE4D8",
  dark: "#1E1C20",
  green: "#3FB950",
  white: "#FFFFFF",
};

type Wd = { w: string; start: number; end: number; phrase: number };
const WORDS = words as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const find = (w: string, n: number) => {
  const hits = WORDS.filter((x) => norm(x.w) === norm(w));
  const hit = hits[n - 1];
  if (!hit) throw new Error(`word not in words.json: "${w}" #${n}`);
  return hit;
};

/** Start of the n-th spoken occurrence of a word. */
export const at = (w: string, n = 1) => find(w, n).start;
/** End of the n-th spoken occurrence of a word. */
export const end = (w: string, n = 1) => find(w, n).end;
/** Words of one phrase (SRT cue) with their times, for kinetic captions. */
export const phrase = (i: number) => WORDS.filter((x) => x.phrase === i);

/** i-th spoken word (0-based, in script order): start / end. Repeated words ("agency") are addressed by index. */
export const ws = (i: number) => WORDS[i].start;
export const we = (i: number) => WORDS[i].end;
export const WORDLIST = WORDS;

export const DURATION = WORDS[WORDS.length - 1].end + HOLD;
export const FRAMES = Math.ceil(DURATION * FPS);

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const eOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const eIn = (x: number) => x * x * x;
export const eInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Overshoot ease for pops (easeOutBack). */
export const eBack = (x: number, s = 1.7) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
