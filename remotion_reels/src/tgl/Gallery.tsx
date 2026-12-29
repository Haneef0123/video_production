import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Card, Chip, FooterNote, GridBg, TopChrome } from "../hyp/art";
import { C, FPS, clamp, eBack, eIn, eInOut, eOut, lerp, ramp } from "./lib";
import { COPY, CTA_AT, DURATION, FRAMES, SEG, TOGGLES, cues } from "./script";

/**
 * "Beautiful toggles you can create using Claude" — 11 toggles, 4 s each, in our paper/UI theme.
 * Each toggle rides its own card; the knob flips on a click; the name and counter change with it.
 */

const fill: React.CSSProperties = { position: "absolute", inset: 0 };

const Headline: React.FC<{ words: string[]; hl: Set<string> }> = ({ words, hl }) => (
  <div style={{ position: "absolute", left: 56, right: 56, top: 176 }}>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 20, rowGap: 6, fontFamily: "Inter Tight", fontWeight: 600, fontSize: 66, lineHeight: 1.08, letterSpacing: "-0.022em", color: C.head }}>
      {words.map((w, i) => {
        const on = hl.has(w.replace(/[,.]/g, ""));
        return (
          <span key={`${w}-${i}`} style={{ display: "inline-block", position: "relative" }}>
            {on ? <span style={{ position: "absolute", left: -12, right: -12, top: 3, bottom: 7, background: C.peach, borderRadius: 8 }} /> : null}
            <span style={{ position: "relative", color: on ? C.ink : C.head }}>{w}</span>
          </span>
        );
      })}
    </div>
  </div>
);

const ToggleCard: React.FC<{ i: number; local: number }> = ({ i, local }) => {
  const tg = TOGGLES[i];
  const Comp = tg.Comp;
  const p = eInOut(ramp(local, 0.55, 1.85));
  const enter = i === 0 ? 1 : eOut(ramp(local, -0.18, 0.16));
  const exit = eIn(ramp(local, SEG - 0.2, SEG + 0.04));
  if (i > 0 && exit >= 1) return null;
  return (
    <div style={{ ...fill, opacity: enter * (1 - exit), transform: `translateX(${(1 - enter) * 150}px)` }}>
      <Card x={70} y={520} w={940} h={640} title={`toggle ${String(i + 1).padStart(2, "0")}`} icon={<span style={{ width: 16, height: 16, borderRadius: 8, background: tg.accent, display: "inline-block" }} />} right={<Chip>{tg.label}</Chip>}>
        <div style={{ margin: "22px 26px 0", height: 470, borderRadius: 22, background: tg.tint, overflow: "hidden", position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={880} height={410} viewBox="0 0 900 420">
              <Comp p={p} t={local} />
            </svg>
          </div>
          {/* paper grain over the tint so it still reads as our world */}
          <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,.10) 1px, transparent 1px)", backgroundSize: "5px 5px", opacity: tg.dark ? 0.5 : 0.35 }} />
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, padding: "22px 30px 0" }}>
          <span style={{ fontFamily: "Geist Mono", fontSize: 22, letterSpacing: "0.18em", color: C.muted }}>{String(i + 1).padStart(2, "0")} / {String(TOGGLES.length).padStart(2, "0")}</span>
          <span style={{ flex: 1, height: 1, background: C.line }} />
          <span style={{ fontFamily: "Geist Mono", fontSize: 20, letterSpacing: "0.14em", color: tg.accent }}>{tg.label.toUpperCase()}</span>
        </div>
      </Card>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1196, textAlign: "center" }}>
        <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 82, letterSpacing: "-0.03em", color: C.ink, opacity: clamp(enter * 1.2) }}>{tg.name}</div>
        <div style={{ width: 96, height: 7, borderRadius: 4, background: tg.accent, margin: "10px auto 0", transform: `scaleX(${eOut(ramp(local, 0.25, 0.6))})` }} />
      </div>
    </div>
  );
};

const Cta: React.FC<{ local: number }> = ({ local }) => {
  const comment = eOut(ramp(local, 0.08, 0.32));
  const slab = eBack(clamp(ramp(local, 0.22, 0.55)));
  const sub = eOut(ramp(local, 0.46, 0.7));
  const card = eOut(ramp(local, 0.6, 0.9));
  const typed = "TOGGLE".slice(0, Math.floor(ramp(local, 0.95, 1.55) * 6));
  const strip = ramp(local, 1.7, 2.05);
  const sent = clamp((ramp(local, 2.15, 2.45) - ramp(local, 3.4, 3.9)));
  return (
    <div style={{ ...fill }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 196, textAlign: "center", fontFamily: "Inter Tight", fontSize: 66, fontWeight: 500, color: C.grey, opacity: comment }}>Comment</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 286, textAlign: "center", opacity: clamp(slab * 1.6) }}>
        <span style={{ display: "inline-block", background: C.peach, color: C.ink, fontFamily: "Inter Tight", fontWeight: 700, fontSize: 210, letterSpacing: "-0.05em", lineHeight: 1, padding: "6px 34px 18px", borderRadius: 14, transform: `scale(${lerp(0.86, 1, slab)})` }}>TOGGLE</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 606, textAlign: "center", fontFamily: "Inter Tight", fontSize: 38, color: C.head, opacity: sub }}>and I&apos;ll send you all 11</div>

      <div style={{ ...fill, opacity: card, transform: `translateY(${(1 - card) * 40}px)` }}>
        <Card x={110} y={744} w={860} h={330} title="Comments">
          <div style={{ padding: "26px 34px", display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: "Inter Tight", fontSize: 24, color: C.grey }}>
              <span style={{ width: 40, height: 40, borderRadius: 20, background: C.peachL, display: "inline-block" }} /> <b style={{ color: C.ink }}>haneefbuilds.ai</b> · pinned
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 72, height: 72, borderRadius: 36, background: C.peach, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter Tight", fontWeight: 600, fontSize: 22 }}>you</div>
              <div style={{ flex: 1, height: 92, borderRadius: 46, border: `2px solid ${C.peach}`, background: C.white, display: "flex", alignItems: "center", padding: "0 26px", fontFamily: "Geist Mono", fontSize: 30, color: C.ink }}>
                {typed}<span style={{ opacity: Math.floor(local * 4) % 2 ? 0.25 : 1 }}>|</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1190, display: "flex", justifyContent: "center", gap: 8 }}>
        {TOGGLES.map((tg, i) => {
          const Comp = tg.Comp;
          const on = eBackIn(clamp(strip * 1.5 - i * 0.05));
          return (
            <div key={tg.name} style={{ width: 72, height: 45, borderRadius: 10, background: tg.tint, overflow: "hidden", transform: `scale(${on})`, opacity: clamp(on) }}>
              <svg width="100%" height="100%" viewBox="0 0 900 420" preserveAspectRatio="xMidYMid meet"><Comp p={0.84} t={local + i} /></svg>
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", opacity: sent }}>
        <div style={{ background: C.white, border: `1px solid ${C.line}`, boxShadow: C.shadow, borderRadius: 40, padding: "12px 28px", display: "flex", alignItems: "center", gap: 12, fontFamily: "Inter Tight", fontWeight: 600, fontSize: 24, color: C.ink }}>
          <span style={{ width: 10, height: 10, borderRadius: 5, background: C.green }} /> link ready to send
        </div>
      </div>
    </div>
  );
};

const eBackIn = (x: number) => 1 + 1.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);

export type TglProps = { music?: "bed" | "ttb" | "none" };

const Picture: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cta = t >= CTA_AT;
  const ctaLocal = t - CTA_AT;
  const dim = ramp(t, DURATION - 0.5, DURATION - 0.1);

  const camS = 1.02 + 0.012 * Math.sin(t * 0.33);
  const camY = 7 * Math.cos(t * 0.19);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <GridBg t={t} />
      <div style={{ ...fill, transformOrigin: "540px 900px", transform: `scale(${camS}) translateY(${camY}px)` }}>
        {TOGGLES.map((_, k) => {
          const start = k * SEG;
          if (t < start - 0.4 || t > start + SEG + 0.05) return null;
          return <ToggleCard key={k} i={k} local={t - start} />;
        })}
        {cta ? <Cta local={ctaLocal} /> : null}
      </div>
      <TopChrome p={1} />
      {/* progress: 11 dots, the current one peach */}
      {!cta ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1520, display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
          {TOGGLES.map((tg, k) => {
            const active = k === Math.min(TOGGLES.length - 1, Math.floor(t / SEG));
            return <span key={tg.name} style={{ width: active ? 34 : 12, height: 12, borderRadius: 6, background: active ? tg.accent : C.line, transition: "none" }} />;
          })}
        </div>
      ) : null}
      {cta ? null : <Headline words={COPY.headline} hl={COPY.highlight} />}
      <FooterNote p={1} />
      <div style={{ ...fill, background: "#0B0908", opacity: dim, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const ToggleGallery: React.FC<TglProps> = ({ music = "bed" }) => {
  const bed = music === "none" ? null : staticFile(`tgl/music/${music === "ttb" ? "ttb" : "bed"}.wav`);
  // with no music the clicks carry the reel, so they are lifted; under a track they stay accents
  const sfxGain = music === "none" ? 2.4 : 1;
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <CameraMotionBlur shutterAngle={180} samples={16}>
        <Picture />
      </CameraMotionBlur>
      {bed ? <Audio src={bed} volume={(f) => 0.85 * Math.min(1, f / 10) * Math.min(1, ((DURATION - f / FPS) * FPS) / 24)} /> : null}
      {cues().map((c, k) => (
        <Sequence key={k} from={Math.max(0, Math.round(c.t * FPS))} durationInFrames={Math.round((c.len ?? 2) * FPS)}>
          <Audio src={staticFile(`tgl/sfx/${c.sfx}.wav`)} volume={Math.min(1, c.vol * sfxGain)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export { FRAMES, DURATION };
