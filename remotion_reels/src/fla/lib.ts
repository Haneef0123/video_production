import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DISPLAY = "Inter Tight";
export const MONO = "Geist Mono";

await Promise.all([
  loadFont({ family: DISPLAY, url: staticFile("fonts/InterTight-500.ttf"), weight: "500", format: "truetype" }),
  loadFont({ family: DISPLAY, url: staticFile("fonts/InterTight-600.ttf"), weight: "600", format: "truetype" }),
  loadFont({ family: DISPLAY, url: staticFile("fonts/InterTight-700.ttf"), weight: "700", format: "truetype" }),
  loadFont({ family: MONO, url: staticFile("fonts/GeistMonoVar.ttf"), weight: "100 900", format: "truetype" }),
]);

export const C = {
  paper: "#EFEDE8",
  paper2: "#E9E6E0",
  grid: "#E1DDD6",
  ink: "#2B2926",
  head: "#3A3733",
  grey: "#6B6762",
  muted: "#9A958E",
  white: "#FFFFFF",
  line: "#E6E2DC",
  peach: "#F0915F",
  peachD: "#E2764A",
  peachL: "#FBE2D3",
  green: "#43B581",
  red: "#D9534F",
  blue: "#5B8DEF",
  violet: "#8E7BF0",
  night: "#17151A",
  shadow: "0 20px 46px rgba(84,58,40,0.12)",
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const eOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const eIn = (x: number) => x * x * x;
export const eInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eBack = (x: number, s = 1.7) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
