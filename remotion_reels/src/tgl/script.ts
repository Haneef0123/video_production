import type { FC } from "react";
import { C } from "./lib";
import { DotMatrix, Mercury, SnowGlobe, Symbiote } from "./TogglesA";
import { ArcReactor, BoulderRun, NeonSign, Tide } from "./TogglesB";
import { Eclipse, Origami, SleepyBlob } from "./TogglesC";

/**
 * The gallery: 11 toggles, 4 s each, then the CTA. There is no narration in this format (the reference has none
 * either) — the music and the click of each toggle are the clock.
 */

export const SEG = 4.0;          // seconds per toggle
export const CTA_AT = SEG * 11;  // 44.0
export const DURATION = CTA_AT + 4.6;
export const FRAMES = Math.ceil(DURATION * 30);

export type ToggleDef = {
  name: string;
  Comp: FC<{ p: number; t: number }>;
  tint: string;      // inner panel behind the toggle
  accent: string;    // underline + counter accent
  label: string;     // mono chrome label
  dark?: boolean;    // panel is dark → light chrome inside the card
};

export const TOGGLES: ToggleDef[] = [
  { name: "Symbiote", Comp: Symbiote, tint: "#151318", accent: C.violet, label: "liquid metal", dark: true },
  { name: "Snow Globe", Comp: SnowGlobe, tint: "#F6DFD3", accent: C.peachD, label: "winter scene" },
  { name: "Mercury", Comp: Mercury, tint: "#171A20", accent: "#9FB6C9", label: "chrome", dark: true },
  { name: "Dot Matrix", Comp: DotMatrix, tint: "#241E33", accent: C.violet, label: "particles", dark: true },
  { name: "Boulder Run", Comp: BoulderRun, tint: "#E8C98F", accent: "#B4762E", label: "side scroller" },
  { name: "Tide", Comp: Tide, tint: "#D9E8F2", accent: "#3E7EA8", label: "water" },
  { name: "Neon Sign", Comp: NeonSign, tint: "#141018", accent: C.peach, label: "glow", dark: true },
  { name: "Arc Reactor", Comp: ArcReactor, tint: "#0E2A2E", accent: "#7FE7F0", label: "energy", dark: true },
  { name: "Origami", Comp: Origami, tint: "#F3EADF", accent: C.peachD, label: "paper" },
  { name: "Eclipse", Comp: Eclipse, tint: "#1A1626", accent: "#F2C46B", label: "corona", dark: true },
  { name: "Sleepy Blob", Comp: SleepyBlob, tint: "#FBE2D3", accent: C.mint, label: "character" },
];

export const COPY = {
  headline: ["Beautiful", "toggles", "you", "can", "create", "using", "Claude"],
  highlight: new Set(["Claude"]),
  ctaHeadline: ["Comment", "TOGGLE", "and", "I'll", "send", "you", "all", "11"],
  ctaHighlight: new Set(["TOGGLE"]),
  keyword: "TOGGLE",
};

type Cue = { t: number; sfx: string; vol: number; len?: number };

export const cues = (): Cue[] => {
  const c: Cue[] = [{ t: 0.05, sfx: "whoosh_soft", vol: 0.34 }];
  TOGGLES.forEach((_, i) => {
    const start = i * SEG;
    if (i > 0) c.push({ t: start - 0.16, sfx: "whoosh_fast", vol: 0.42 });
    c.push({ t: start + 0.62, sfx: "click", vol: 0.55 });
    c.push({ t: start + 0.68, sfx: "pop_small", vol: 0.26 });
  });
  c.push({ t: CTA_AT - 0.18, sfx: "whoosh_fast", vol: 0.5 });
  c.push({ t: CTA_AT + 0.35, sfx: "pop", vol: 0.34 });
  c.push({ t: CTA_AT + 1.1, sfx: "ding", vol: 0.34 });
  c.push({ t: DURATION - 0.5, sfx: "sting", vol: 0.36 });
  return c.sort((a, b) => a.t - b.t);
};
