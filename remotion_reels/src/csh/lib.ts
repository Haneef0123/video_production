import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import words from "./words.json";

/**
 * Content Skills × haneefbuilds look: timing + motion helpers (pure functions of t).
 * Palette and type are the house reel tokens (reel_playbook/01_style_guide.md); the motion is the McDonald's system.
 */

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const HOLD = 1.7; // end card holds after the last spoken word

export const DISPLAY = "Plus Jakarta Sans";
export const MONO = "Geist Mono";
export const HEADER = "Inter Tight";
await Promise.all([
  loadFont({ family: DISPLAY, url: staticFile("fonts/PlusJakartaSans.ttf"), weight: "200 800", format: "truetype" }),
  loadFont({ family: MONO, url: staticFile("fonts/GeistMonoVar.ttf"), weight: "100 900", format: "truetype" }),
  loadFont({ family: HEADER, url: staticFile("fonts/InterTight-400.ttf"), weight: "400", format: "truetype" }),
]);

export const C = {
  paper: "#E9E7E3",
  paper2: "#D9D6D0",
  grid: "rgba(20,20,22,.06)",
  ink: "#1A1A1E",
  sub: "#6E6B64",
  lead: "#8A8780",
  peach: "#F4A884", // THE accent
  peachLn: "#E0875F", // outlines, lines, cursor
  peachInk: "#C8693F", // icons, prompts
  peachD: "#97533C", // gradient end, text on salmon
  peachLt: "#FCEFE8",
  card: "#FFFFFF",
  cardLine: "#E2DFDA",
  soft: "#F2F0EC",
  green: "#3FB950", // ✓ and done-dots only
  greenT: "#1E7A36",
  greenBg: "#E8F5EA",
  dark: "#2C2724",
  darkD: "#1F1B19",
  cream: "#F5EFEA",
};
export const SHADOW = "0 34px 70px -24px rgba(70,58,46,.30), 0 10px 24px -8px rgba(70,58,46,.12)";
export const PGRAD = "linear-gradient(90deg,#F4A884,#E48F69 60%,#97533C)";

type Wd = { w: string; start: number; end: number; phrase: number };
const WORDS = words as Wd[];

/** i-th spoken word (0-based, script order): start / end. */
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
/** A pop that starts at word i (offset d), lasting len seconds, eased with overshoot. */
export const pop = (t: number, at: number, len = 0.3) => eBack(ramp(t, at, at + len));
/** Mix two hex colours. */
export const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], clamp(k)))).join(",")})`;
};
