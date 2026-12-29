import longWords from "./words_long.json";
import tightWords from "./words_tight.json";
import { Wd, makeWords } from "./lib";

export type Cut = "long" | "tight";

/** Copy + timing for one cut. Both cuts share one scene system: beats are found by word, never by index. */
export const buildScore = (cut: Cut) => {
  const m = makeWords((cut === "long" ? longWords : tightWords) as Wd[]);
  const need = (w: string, n = 1) => m.at(w, n);

  const score = {
    hook: 0,
    clones: need("clones"),
    name: need("hypit", 1),
    step1: need("step", 1),
    step2: need("step", 2),
    agent: need("claude"),
    script: m.first("doesn't", "rebuilds") ?? need("script"),
    format: need("format"),
    captions: need("captions"),
    step3: need("step", 3),
    host: need("host"),
    variants: need("variants"),
    free: need("free"),
    models: need("models"),
    install: need("install"),
    comment: need("comment"),
    hypit2: need("hypit", 2),
    link: need("link"),
    end: m.DURATION,
  };

  /** Beat windows in order: [start, end) — scenes own their exits inside these. */
  const W = [
    [score.hook, score.clones],
    [score.clones, score.name],
    [score.name, score.step1],
    [score.step1, score.step2],
    [score.step2, score.script],
    [score.script, score.captions],
    [score.captions, score.step3],
    [score.step3, score.variants],
    [score.variants, score.free],
    [score.free, score.models],
    [score.models, score.install],
    [score.install, score.comment],
    [score.comment, score.hypit2],
    [score.hypit2, score.end],
  ] as const;

  return { m, score, W };
};

/** Words that get a peach highlight box (normalised, matched against the spoken word). */
export const HL = new Set([
  "stars", "clones", "hypit", "working", "claude", "code", "codex", "format", "captions", "broll", "effects",
  "host", "hook", "product", "language", "100", "variants", "workflow", "free", "pricing", "watermark", "models",
  "command", "link", "step", "one", "two", "three",
]);

export const COPY = {
  repo: { owner: "hypit-ai", name: "hypit", title: "Hypit", sub: "AI agent workflow for viral video formats" },
  prompt: "Clone this video: /reels/1.mp4 — keep the captions, swap the host.",
  cmd: "npx skills add hypit-ai/hypit -g",
  steps: ["STEP 1", "STEP 2", "STEP 3"],
  tags: ["GITHUB · REPO", "CLONES", "THE NAME", "STEP 1", "STEP 2", "THE WHOLE FORMAT", "CAPTIONS · B-ROLL", "STEP 3", "VARIANTS", "PRICING", "YOU CHOOSE", "INSTALL", "COMMENT", "COMMENT"],
  chips: ["trending", "AI agents", "agent skill", "finding", "coding", "rebuilding", "timing", "swapping", "100 ready", "free", "your keys", "ready", "link ready", "link ready"],
};

export const cutDuration = (cut: Cut) => buildScore(cut).m.DURATION;
export const cutFrames = (cut: Cut) => Math.ceil(cutDuration(cut) * 30);

type Cue = { t: number; sfx: string; vol: number; len?: number };

export const cues = (cut: Cut): Cue[] => {
  const { score: s } = buildScore(cut);
  const c: Cue[] = [
    { t: 0.02, sfx: "whoosh_soft", vol: 0.3 },
    { t: s.clones - 0.28, sfx: "whoosh_fast", vol: 0.5 },
    { t: s.clones + 0.06, sfx: "pop", vol: 0.34 },
    { t: s.name - 0.24, sfx: "whoosh_soft", vol: 0.42 },
    { t: s.name + 0.04, sfx: "impact", vol: 0.42 },
    { t: s.step1 - 0.26, sfx: "swipe", vol: 0.4 },
    { t: s.step1 + 0.05, sfx: "pop", vol: 0.34 },
    { t: s.step2 - 0.26, sfx: "whoosh_fast", vol: 0.46 },
    { t: s.step2 + 0.06, sfx: "pop", vol: 0.32 },
    { t: s.agent + 0.02, sfx: "click", vol: 0.4 },
    { t: s.script - 0.24, sfx: "swipe", vol: 0.38 },
    { t: s.format + 0.02, sfx: "impact", vol: 0.36 },
    { t: s.captions - 0.2, sfx: "whoosh_soft", vol: 0.36 },
    { t: s.captions + 0.1, sfx: "pop_small", vol: 0.28 },
    { t: s.step3 - 0.26, sfx: "whoosh_fast", vol: 0.46 },
    { t: s.step3 + 0.04, sfx: "pop", vol: 0.32 },
    { t: s.host + 0.02, sfx: "swipe", vol: 0.3 },
    { t: s.variants - 0.26, sfx: "whoosh_soft", vol: 0.42 },
    { t: s.variants + 0.05, sfx: "pop", vol: 0.34 },
    { t: s.free - 0.24, sfx: "swipe", vol: 0.4 },
    { t: s.free + 0.12, sfx: "ding", vol: 0.34 },
    { t: s.models - 0.22, sfx: "whoosh_soft", vol: 0.34 },
    { t: s.models + 0.06, sfx: "pop_small", vol: 0.26 },
    { t: s.install - 0.26, sfx: "whoosh_fast", vol: 0.46 },
    { t: s.install + 0.08, sfx: "click", vol: 0.42 },
    { t: s.comment - 0.26, sfx: "swipe", vol: 0.4 },
    { t: s.hypit2 - 1.3, sfx: "riser", vol: 0.22, len: 1.3 },
    { t: s.hypit2 - 0.03, sfx: "impact", vol: 0.28 },
    { t: s.link - 0.02, sfx: "ding", vol: 0.34 },
    { t: s.end - 0.4, sfx: "sting", vol: 0.38 },
  ];
  // stars counting ticks under the repo card
  const ticks = Array.from({ length: 9 }, (_, i) => ({ t: s.hook + 0.35 + i * 0.2, sfx: "type_tick", vol: 0.14, len: 0.2 }));
  // typing: prompt + terminal + comment
  const typed = [
    ...Array.from({ length: 10 }, (_, i) => ({ t: s.agent + 0.12 + i * 0.075, sfx: "type_tick", vol: 0.16, len: 0.2 })),
    ...Array.from({ length: 8 }, (_, i) => ({ t: s.install + 0.16 + i * 0.07, sfx: "type_tick", vol: 0.16, len: 0.2 })),
    ...Array.from({ length: 5 }, (_, i) => ({ t: s.comment + 0.25 + i * 0.06, sfx: "type_tick", vol: 0.18, len: 0.2 })),
  ];
  return [...c, ...ticks, ...typed].sort((a, b) => a.t - b.t);
};
