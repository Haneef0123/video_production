import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  AgentCard, Card, Chip, CommentsCard, CostCard, FeedCard, FooterNote, GridBg, HypitBand, NodeGraph, Outro,
  ReceiptCard, ReelThumb, RepoCard, ScriptCard, SectionTag, SwapCard, TerminalCard, TimelineCard, TopChrome, VariantsCard,
} from "./art";
import { C, DISPLAY, FPS, clamp, eIn, eOut, lerp, norm, ramp } from "./lib";
import { COPY, Cut, HL, buildScore, cues } from "./script";

/**
 * Hypit — the reference's "product UI on paper" reel, rebuilt in Remotion.
 *
 * Staging rules (non-negotiable, checked frame by frame):
 *  · the headline gets one spoken line at a time and lives in a fixed band (y 176–520);
 *  · exactly one card can be on screen at any frame — each card owns a closed window and fades in/out inside it;
 *  · no card ever moves more than 40 px, so nothing can travel through the headline band.
 */

const fill: React.CSSProperties = { position: "absolute", inset: 0 };

/* ================================================================ headline (one spoken line, balanced rows) */
const Headline: React.FC<{ t: number; lines: { w: string; start: number; end: number }[][]; idx: number; dim: number }> = ({ t, lines, idx, dim }) => {
  const line = lines[idx] ?? [];
  if (!line.length) return null;
  const enter = 1; // the per-word fades carry the entrance; a block fade left blank frames between lines
  const isStep = line.length > 1 && norm(line[0].w) === "step";

  // choose the largest size that keeps the line inside the 344px band, with balanced rows
  const build = (fs: number) => {
    const wpx = (s: string) => s.length * fs * 0.485;
    const totalW = line.reduce((n, w, i) => n + wpx(w.w) + (i ? 26 : 0), 0);
    const fill = (cap: number) => {
      const rows: typeof line[] = [];
      let cur: typeof line = [];
      let w = 0;
      for (const word of line) {
        const add = (cur.length ? 26 : 0) + wpx(word.w);
        if (cur.length && w + add > cap) {
          rows.push(cur);
          cur = [];
          w = 0;
        }
        w += (cur.length ? 26 : 0) + wpx(word.w);
        cur.push(word);
      }
      if (cur.length) rows.push(cur);
      return rows;
    };
    const maxWord = Math.max(...line.map((w) => wpx(w.w)));
    const minRows = fill(966).length;                       // fewest rows the words allow
    let lo = maxWord;
    let hi = totalW;
    for (let it = 0; it < 26; it++) {
      const mid = (lo + hi) / 2;
      if (fill(mid).length <= minRows) hi = mid; else lo = mid;
    }
    const rows = fill(hi);
    return { rows, h: rows.length * fs * 1.07 + (rows.length - 1) * 14 };
  };
  let fs = 80;
  let built = build(fs);
  for (const cand of [80, 76, 72, 68, 64, 60, 56]) {
    const b = build(cand);
    if (b.h <= 336) { fs = cand; built = b; break; }
  }

  return (
    <div style={{ position: "absolute", left: 56, right: 56, top: 176, height: 344, overflow: "hidden", opacity: enter * (1 - dim) }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `translateY(${(1 - enter) * 18}px)` }}>
        {built.rows.map((row, ri) => (
          <div key={ri} style={{ display: "flex", justifyContent: "center", columnGap: 26, fontFamily: DISPLAY, fontWeight: 600, fontSize: fs, lineHeight: 1.07, letterSpacing: "-0.018em", color: C.head }}>
            {row.map((w, i) => {
              const p = ri === 0 && i === 0 && w.start < 0.1 ? 1 : ramp(t, w.start - 0.05, w.start + 0.16);
              const boxed = (isStep && ri === 0 && i < 2) || HL.has(norm(w.w));
              return (
                <span key={`${w.w}-${i}`} style={{ display: "inline-block", position: "relative", opacity: clamp(p * 2.6), transform: `translateY(${(1 - eOut(p)) * 22}px)` }}>
                  {boxed ? <span style={{ position: "absolute", left: -13, right: -13, top: 4, bottom: 8, background: C.peach, borderRadius: 8, zIndex: 0, opacity: clamp(p * 3) }} /> : null}
                  <span style={{ position: "relative", zIndex: 1, color: boxed ? C.ink : C.head }}>{w.w}</span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ================================================================ stage: one card at a time, closed window */
const Stage: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a - 0.001 || t > b + 0.001) return null;
  const dur = Math.max(0.12, b - a);
  const f = Math.min(0.16, dur * 0.34);
  const enter = eOut(ramp(t, a, a + f));
  const exit = eIn(ramp(t, b - f, b));
  if (1 - exit <= 0.001) return null;
  return (
    <div style={{ ...fill, opacity: clamp(enter) * (1 - exit), transform: `translateY(${(1 - enter) * 40}px) scale(${1 - exit * 0.015})` }}>
      {children}
    </div>
  );
};

const Picture: React.FC<{ cut: Cut }> = ({ cut }) => {
  const t = useCurrentFrame() / FPS;
  const { m, score: s, W } = buildScore(cut);
  const words = m.words;
  const k = Math.max(0, W.findIndex((_, i) => t < (i + 1 < W.length ? W[i + 1][0] : 1e9)));
  const [wa] = W[k];

  const lines = Array.from(new Set(words.map((w) => w.phrase))).map((p) => words.filter((w) => w.phrase === p));
  // keep the current line until the next one actually starts: no blank headline between lines
  let lineIdx = 0;
  for (let i = 0; i < lines.length; i++) if (t >= lines[i][0].start - 0.001) lineIdx = i;

  const camS = 1.02 + 0.012 * Math.sin(t * 0.33);
  const camX = 6 * Math.sin(t * 0.21);
  const camY = 8 * Math.cos(t * 0.17);

  const count = Math.round(20000 + 10818 * eOut(ramp(t, s.hook + 0.5, s.hook + 2.1)));
  const pick = ramp(t, s.step1 + 0.75, s.step1 + 1.1);
  const promptTyped = ramp(t, s.step2 + 0.25, s.agent + 0.9);
  const split = ramp(t, s.step3 + 0.45, s.step3 + 1.05);
  const vfill = ramp(t, s.variants + 0.12, s.variants + 0.9);
  const cmdTyped = ramp(t, s.install + 0.1, s.install + 0.95);
  const tlHi = t >= (m.first("effects") ?? 1e9) ? 3 : t >= (m.first("broll") ?? 1e9) ? 2 : t >= s.captions ? 1 : 0;
  const swapIdx = ["host", "hook", "product", "language"].filter((w) => { const h = m.first(w); return h !== null && t >= h; }).length;
  const typedCta = ramp(t, s.comment + 0.1, s.comment + 0.45);
  const sent = ramp(t, s.link - 0.1, s.link + 0.2);
  const dark = ramp(t, s.link + 0.55, s.end - 0.12);
  const ig = ramp(t, s.link + 0.75, s.end - 0.05);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <GridBg t={t} />
      <div style={{ ...fill, transformOrigin: "540px 900px", transform: `scale(${camS}) translate(${camX}px, ${camY}px)` }}>
        {/* 1 · repo card */}
        <Stage t={t} a={-0.5} b={s.clones}>
          <RepoCard count={count} p={1} spark={ramp(t, s.hook + 0.6, s.hook + 1.9)} badge={ramp(t, s.hook + 2.05, s.hook + 2.3)} />
        </Stage>

        {/* 2 · clones graph */}
        <Stage t={t} a={s.clones} b={s.name}>
          <NodeGraph p={1} flow={ramp(t, s.clones, s.clones + 0.9)} />
        </Stage>

        {/* 3 · name */}
        <Stage t={t} a={s.name} b={s.step1}>
          <Card y={620} h={520} title="hypit-ai / hypit">
            <div style={{ padding: "34px 40px" }}>
              <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 210, letterSpacing: "-0.055em", color: C.ink, lineHeight: 0.95 }}>Hypit</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 34, color: C.grey, marginTop: 10 }}>clone any viral video with AI agents</div>
              <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
                <Chip tone="peach"><span style={{ width: 9, height: 9, borderRadius: 5, background: C.peach, display: "inline-block" }} />agent skill</Chip>
                <Chip>npx skills add</Chip>
              </div>
            </div>
          </Card>
          <div style={{ position: "absolute", right: 40, top: 1196, transform: "rotate(7deg) scale(0.88)" }}>
            <ReelThumb w={210} h={286} views="1.2M" p={1} />
          </div>
        </Stage>

        {/* 4 · step one */}
        <Stage t={t} a={s.step1} b={s.step2}>
          <Pill text="STEP 1" />
          <FeedCard p={1} reveal={ramp(t, s.step1 + 0.2, s.step1 + 0.9)} pick={pick} />
        </Stage>

        {/* 5 · step two */}
        <Stage t={t} a={s.step2} b={s.script}>
          <Pill text="STEP 2" />
          <AgentCard typed={promptTyped} chips={ramp(t, s.agent + 0.6, s.agent + 0.9)} prompt={COPY.prompt} />
        </Stage>

        {/* 6 · script → timeline (one card at a time) */}
        <Stage t={t} a={s.script} b={s.format + 0.16}>
          <ScriptCard p={1} copy={0} />
        </Stage>
        <Stage t={t} a={s.format + 0.16} b={s.step3}>
          <TimelineCard
            p={1}
            prog={ramp(t, s.format + 0.2, s.captions)}
            playhead={ramp(t, s.captions, s.step3 - 0.2)}
            rows={ramp(t, s.format + 0.2, s.captions + 0.5)}
            hi={tlHi}
          />
        </Stage>

        {/* 7 · step three */}
        <Stage t={t} a={s.step3} b={s.variants}>
          <Pill text="STEP 3" />
          <SwapCard p={1} split={split} swap={ramp(t, s.step3 + 0.55, s.step3 + 0.8)} idx={swapIdx} />
        </Stage>

        {/* 8 · variants */}
        <Stage t={t} a={s.variants} b={s.free}>
          <VariantsCard p={1} fill={vfill} />
        </Stage>

        {/* 9 · free */}
        <Stage t={t} a={s.free} b={s.models}>
          <CostCard p={1} checks={ramp(t, s.free + 0.25, s.free + 1.0)} />
        </Stage>

        {/* 10 · models */}
        <Stage t={t} a={s.models} b={s.install}>
          <ReceiptCard p={1} models={ramp(t, s.models + 0.1, s.models + 0.7)} />
        </Stage>

        {/* 11 · install */}
        <Stage t={t} a={s.install} b={s.comment}>
          <TerminalCard p={1} typed={cmdTyped} done={ramp(t, s.install + 0.9, s.install + 1.15)} />
        </Stage>

        {/* 12 · comment → keyword → link */}
        <Stage t={t} a={s.comment} b={s.end - 0.15}>
          <HypitBand p={ramp(t, s.comment + 0.05, s.comment + 0.35)} y={600} />
          <CommentsCard p={1} typed={typedCta} sent={sent} />
        </Stage>
      </div>

      <TopChrome p={1} />
      <SectionTag
        left={COPY.tags[Math.min(k, COPY.tags.length - 1)]}
        right={COPY.chips[Math.min(k, COPY.chips.length - 1)]}
        p={ramp(t, wa, wa + 0.2)}
        chip={k === 9 ? "green" : "white"}
      />
      <Headline t={t} lines={lines} idx={lineIdx} dim={dark} />
      <FooterNote p={1} />
      <Outro p={dark} ig={ig} />
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center" }}>
    <span style={{ background: C.peach, color: C.ink, borderRadius: 30, padding: "10px 28px", fontFamily: DISPLAY, fontWeight: 700, fontSize: 36 }}>{text}</span>
  </div>
);

/** Speech intervals for ducking the song under the voice. */
const duckFor = (cut: Cut) => {
  const { m } = buildScore(cut);
  const phrases = Array.from(new Set(m.words.map((w) => w.phrase))).map((p) => {
    const w = m.words.filter((x) => x.phrase === p);
    return [w[0].start - 0.08, w[w.length - 1].end + 0.16] as const;
  });
  return (t: number) => {
    let d = 1;
    for (const [a, b] of phrases) d = Math.min(d, 1 - clamp(Math.min((t - a + 0.12) / 0.12, (b + 0.12 - t) / 0.12)));
    return d;
  };
};

export type HypProps = { cut?: Cut; music?: "ttb" | "none" };

export const HypitReel: React.FC<HypProps> = ({ cut = "long", music = "ttb" }) => {
  const { m } = buildScore(cut);
  const duck = duckFor(cut);
  const DUR = m.DURATION;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CameraMotionBlur shutterAngle={180} samples={16}>
        <Picture cut={cut} />
      </CameraMotionBlur>
      <Audio src={staticFile(`hyp/voice_${cut}.mp3`)} />
      {music === "ttb" ? (
        <Audio
          src={staticFile(`hyp/music/bed_${cut}.wav`)}
          volume={(f) => 0.38 * lerp(0.38, 1, duck(f / FPS)) * Math.min(1, f / 8) * Math.min(1, ((DUR - f / FPS) * FPS) / 24)}
        />
      ) : null}
      {cues(cut).map((c, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(c.t * FPS))} durationInFrames={Math.round((c.len ?? 2) * FPS)}>
          <Audio src={staticFile(`hyp/sfx/${c.sfx}.wav`)} volume={c.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
