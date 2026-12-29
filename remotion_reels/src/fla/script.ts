import words from "./words.json";
import { C } from "./lib";

/** Timing layer: 16 spoken lines, one scene each. Everything keys off the words, never off seconds. */

export type Wd = { w: string; start: number; end: number; phrase: number };
const WORDS = words as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const find = (w: string, n = 1) => {
  const hits = WORDS.filter((x) => norm(x.w) === norm(w));
  const hit = hits[n - 1];
  if (!hit) throw new Error(`word not in words.json: "${w}" #${n}`);
  return hit;
};
export const at = (w: string, n = 1) => find(w, n).start;
export const lines = Array.from(new Set(WORDS.map((w) => w.phrase))).map((p) => WORDS.filter((w) => w.phrase === p));
export const lineStart = (i: number) => (lines[i] ? lines[i][0].start : 0);
export const lineEnd = (i: number) => (lines[i] ? lines[i][lines[i].length - 1].end : 0);
export const P = lines.map((l) => l[0].start);
export const DURATION = WORDS[WORDS.length - 1].end + 1.8;
export const FRAMES = Math.ceil(DURATION * 30);

export const COPY = {
  keyword: "FREE",
  headlineHL: new Set(["free", "agent", "brain", "34", "billion", "Gemini", "Qwen", "DeepSeek", "key", "trick", "server", "catch", "real", "side", "projects", "client", "work", "FREE"]),
  repo: { owner: "tashfeenahmed", name: "freellmapi", title: "Free LLM API", cmd: "npx freellmapi setup-claude" },
  providers: ["Gemini", "Qwen", "DeepSeek", "Groq", "Mistral", "Cerebras"],
  price: ["$24.89", "$0"],
};

type Cue = { t: number; sfx: string; vol: number; len?: number };
export const cues = (): Cue[] => {
  const c: Cue[] = [{ t: 0.02, sfx: "whoosh_soft", vol: 0.3 }];
  for (let i = 0; i < lines.length; i++) {
    const s = P[i];
    if (i > 0) c.push({ t: s - 0.14, sfx: "whoosh_fast", vol: 0.42 });
    c.push({ t: s + 0.2, sfx: "pop_small", vol: 0.24 });
  }
  c.push({ t: at("free") - 0.05, sfx: "impact", vol: 0.4 });   // the price flips to $0
  c.push({ t: at("billion") - 0.02, sfx: "ding", vol: 0.32 });     // token counter
  c.push({ t: at("trick") - 0.02, sfx: "swipe", vol: 0.36 });
  c.push({ t: at("catch") - 0.04, sfx: "impact", vol: 0.42 });
  c.push({ t: at("real") - 0.02, sfx: "impact", vol: 0.5 });
  c.push({ t: at("comment") - 1.3, sfx: "riser", vol: 0.22, len: 1.3 });
  c.push({ t: at("comment") - 0.03, sfx: "impact", vol: 0.28 });
  c.push({ t: DURATION - 0.5, sfx: "sting", vol: 0.38 });
  return c.sort((a, b) => a.t - b.t);
};

export type SceneDef = { title: string; label: string; accent: string; dark?: boolean };
export const SCENES: SceneDef[] = [
  { title: "the price", label: "claude code", accent: C.peach },
  { title: "the agent", label: "agent", accent: C.peach },
  { title: "the brain", label: "brain", accent: C.peach },
  { title: "the swap", label: "swap", accent: C.violet ?? C.peach },
  { title: "the name", label: "repo", accent: C.peach },
  { title: "the stack", label: "87 providers", accent: C.peach },
  { title: "the tokens", label: "free tier", accent: C.green },
  { title: "the key", label: "one key", accent: C.peach },
  { title: "the trick", label: "how", accent: C.peach },
  { title: "the server", label: "localhost", accent: C.peach },
  { title: "the routing", label: "how it lies", accent: C.peach },
  { title: "the failover", label: "next provider", accent: C.green },
  { title: "the catch", label: "caveat", accent: C.red },
  { title: "not claude", label: "truth", accent: C.red },
  { title: "the fit", label: "use it here", accent: C.peach },
  { title: "comment free", label: "cta", accent: C.peach },
];
