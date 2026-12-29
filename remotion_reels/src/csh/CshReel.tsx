import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, DISPLAY, FPS, HEADER, MONO, PGRAD, WORDLIST, clamp, eBack, eIn, eInOut, eOut, lerp, mix, pop, ramp, we, ws } from "./lib";
import { A, BED, CHROME, HB, KEY, MARKS, cues, darkW, salmonW } from "./script";
import { Av, Bar, Bubble, Card, ClaudeMark, Cursor, Pill, Play, RepoIcon, Star, Tag, Ticks } from "./ui";

/**
 * Content Skills × haneefbuilds — 9:16 Instagram reel.
 *
 * Look: the house haneefbuilds template (paper grid, salmon accent, white cards, mono labels, two-tone headline).
 * Motion: the McDonald's system — a camera that never settles, 16-sample motion blur, and every scene ending in a move
 * that becomes the next one (push into title → salmon frame → collapse into a tile → tiles collapse into YOU → whip →
 * pan desk to desk → fly-up → rise → window morph → tilt down → push into the phone → salmon wipe → slam).
 * Every event is keyed to a spoken word (script.tsx), so a new take re-times the film.
 */

const fill: React.CSSProperties = { position: "absolute", inset: 0 };
const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...s });

/* ================================================================ headline (fixed, outside the camera) */
const blockSize = (a: number, b: number) => {
  const len = WORDLIST.slice(a, b).map((w) => w.w).join(" ").length;
  return Math.round(clamp(3240 / len, 64, 98)); // two lines of ~940 px (house rule: fit in 2 lines)
};
const markOf = (i: number) => MARKS.find((m) => i >= m.a && i <= m.b);

const Headline: React.FC<{ t: number }> = ({ t }) => {
  const sal = salmonW(t);
  const drk = darkW(t);
  const lead = drk > 0 ? mix(C.lead, "#9A948B", drk) : mix(C.lead, C.peachD, sal);
  const ink = mix(C.ink, C.cream, drk);
  return (
    <>
      {HB.map((a, k) => {
        const b = k + 1 < HB.length ? HB[k + 1] : WORDLIST.length;
        const start = ws(a) - 0.06;
        const next = k + 1 < HB.length ? ws(HB[k + 1]) : 1e9;
        if (t < start || t > next + 0.06) return null;
        const out = ramp(t, next - 0.1, next + 0.05);
        const size = blockSize(a, b);
        // group words into runs: a mark's words share one span (chip / box), others stand alone
        const runs: number[][] = [];
        for (let i = a; i < b; i++) {
          const m = markOf(i);
          if (m && i > m.a && runs.length) runs[runs.length - 1].push(i);
          else runs.push([i]);
        }
        const word = (i: number) => {
          const w = WORDLIST[i];
          const p = w.start < 0.06 ? 1 : ramp(t, w.start - 0.05, w.start + 0.17);
          const strong = !!markOf(i) || KEY.has(i);
          return (
            <span key={i} style={{ display: "inline-block", fontWeight: strong ? 800 : 600, color: strong ? ink : lead, opacity: clamp(p * 1.6), filter: `blur(${(1 - eOut(p)) * 14}px)`, transform: `translateY(${(1 - eOut(p)) * 10}px)` }}>
              {w.w}
            </span>
          );
        };
        return (
          <div key={a} style={{ ...abs({ left: 70, right: 70, top: 246 }), height: 240, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - out, filter: `blur(${out * 10}px)` }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: size * 0.24, rowGap: size * 0.1, fontFamily: DISPLAY, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.035em", textAlign: "center" }}>
              {runs.map((r) => {
                const m = markOf(r[0]);
                if (!m) return word(r[0]);
                const mk = ramp(t, ws(m.b) - 0.02, ws(m.b) + 0.16);
                return (
                  <span key={r[0]} style={{ position: "relative", display: "inline-flex", gap: size * 0.24, padding: m.k === "chip" ? `0 ${size * 0.12}px` : `0 ${size * 0.06}px` }}>
                    {m.k === "chip" ? (
                      <span style={{ ...fill, background: C.peach, borderRadius: size * 0.2, transformOrigin: "0 50%", transform: `scaleX(${eOut(mk)})` }} />
                    ) : (
                      <span style={{ ...fill, inset: -5, border: `3px solid ${sal > 0.5 ? C.peachD : C.peachLn}`, background: sal > 0.5 ? "transparent" : "rgba(244,168,132,.10)", opacity: mk }}>
                        <Ticks s={13} off={-9} color={sal > 0.5 ? C.peachD : C.peachLn} k={eBack(mk)} />
                      </span>
                    )}
                    <span style={{ position: "relative", display: "inline-flex", gap: size * 0.24 }}>{r.map(word)}</span>
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ================================================================ chrome (fixed) */
const Chrome: React.FC<{ t: number }> = ({ t }) => {
  let k = 0;
  while (k + 1 < CHROME.length && t >= CHROME[k + 1][0]) k++;
  const [at, tag, pill, ok] = CHROME[k];
  const pp = k === 0 ? 1 : ramp(t, at, at + 0.26);
  const sal = salmonW(t);
  const drk = darkW(t);
  const head = drk > 0 ? mix(C.lead, "#8A8780", drk) : mix(C.lead, C.peachD, sal);
  const sub = drk > 0 ? mix(C.sub, "#9A948B", drk) : mix(C.sub, "#7D4430", sal);
  return (
    <>
      <div style={{ ...abs({ left: 0, right: 0, top: 192 }), textAlign: "center", fontFamily: HEADER, fontSize: 24, letterSpacing: "0.45em", color: head, opacity: 0.85 }}>HANEEFBUILDS.AI</div>
      <div style={{ ...abs({ left: 80, top: 548 }), display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 26, letterSpacing: "0.12em", color: sub }}>
        <span style={{ width: 14, height: 14, background: sal > 0.5 ? C.peachD : C.peach }} />
        <span style={{ opacity: clamp(pp * 2) }}>{tag}</span>
      </div>
      <div style={{ ...abs({ right: 80, top: 530 }), transform: `scale(${0.88 + 0.12 * eBack(pp)})`, transformOrigin: "100% 50%" }}>
        <Pill text={pill} dot={ok ? C.green : C.peach} />
      </div>
      <div style={{ ...abs({ left: 0, right: 0, top: 1640 }), textAlign: "center", fontFamily: MONO, fontSize: t > A.cta ? 22 : 24, color: sub }}>{t > A.cta ? "● recreated demo · spec ad · not affiliated with Ootto" : "● recreated demo"}</div>
    </>
  );
};

/* ================================================================ 1 · repo card (0 → called) */
const Repo: React.FC<{ t: number }> = ({ t }) => {
  if (t > A.called + 0.3) return null;
  const push = eIn(ramp(t, A.called - 0.4, A.called + 0.02));
  const stars = Math.round(lerp(498, 520, eOut(ramp(t, 0.25, 1.2))));
  const line = eOut(ramp(t, 0, 1.7));
  const hl = ramp(t, A.called - 0.5, A.called - 0.34);
  const free = ramp(t, A.free - 0.04, A.free + 0.2);
  const drift = Math.sin(t * 0.9) * 0.4;
  return (
    <div style={{ ...fill, transformOrigin: "540px 875px", transform: `translateY(${push * 85}px) scale(${1 + push * 2.5})` }}>
      <div style={{ ...abs({ left: 40, top: 640 - t * 6 }), transform: `rotate(${(-1.6 + drift) * (1 - push)}deg)`, transformOrigin: "50% 30%" }}>
        <Card w={1000}>
          <Bar title="github" />
          <div style={{ padding: "44px 56px 52px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 30, color: C.sub }}>
              <RepoIcon /> Ootto-AI / <b style={{ color: C.ink, fontWeight: 600 }}>claude-content-skills</b>
            </div>
            <div style={{ position: "relative", display: "inline-block", marginTop: 22 }}>
              <span style={{ ...abs({ left: -14, right: -14, top: -4, bottom: -8 }), background: C.peach, borderRadius: 16, transformOrigin: "0 50%", transform: `scaleX(${eOut(hl)})` }} />
              <span style={{ position: "relative", fontFamily: DISPLAY, fontSize: 86, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1, color: C.ink }}>Claude Content Skills</span>
            </div>
            <div style={{ fontFamily: DISPLAY, fontSize: 36, color: C.sub, marginTop: 14 }}>An Instagram content team, as Claude skills.</div>
            <div style={{ height: 2, background: "#EFECE7", margin: "34px 0" }} />
            <div style={{ display: "flex", alignItems: "baseline", gap: 20, fontFamily: DISPLAY }}>
              <Star size={80} />
              <span style={{ fontSize: 150, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 0.9 }}>{stars}</span>
              <span style={{ fontSize: 40, color: C.sub, fontWeight: 600 }}>stars</span>
              <span style={{ marginLeft: "auto", fontSize: 64, fontWeight: 800 }}>
                81 <span style={{ fontSize: 34, color: C.sub, fontWeight: 600 }}>forks</span>
              </span>
            </div>
            <svg width={888} height={120} viewBox="0 0 888 120" style={{ marginTop: 20 }}>
              <defs>
                <linearGradient id="cshSpark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={C.peach} stopOpacity={0.45} />
                  <stop offset="1" stopColor={C.peach} stopOpacity={0} />
                </linearGradient>
              </defs>
              <path d="M0 112 C150 108 260 100 380 84 S600 50 700 30 S820 12 888 6 L888 120 L0 120Z" fill="url(#cshSpark)" opacity={line} />
              <path d="M0 112 C150 108 260 100 380 84 S600 50 700 30 S820 12 888 6" stroke={C.peachLn} strokeWidth={6} fill="none" strokeDasharray={1000} strokeDashoffset={1000 * (1 - line)} />
            </svg>
            <div style={{ display: "flex", gap: 16, marginTop: 24, height: 56, alignItems: "center" }}>
              <span style={{ transform: `scale(${lerp(1.9, 1, eOut(free))}) rotate(${(1 - eOut(free)) * -8}deg)`, opacity: clamp(free * 3), transformOrigin: "30% 50%" }}>
                <Tag text="MIT · free" kind="green" />
              </span>
              <span style={{ transform: `scale(${pop(t, ws(2) - 0.05)})` }}><Tag text="Claude plugin" /></span>
              <span style={{ transform: `scale(${pop(t, ws(5) - 0.05)})` }}><Tag text="open source" /></span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ================================================================ 2 · the name, full salmon (called → 50+) */
const TILE0 = { x: 132, y: 993 }; // centre of the grid's first tile (scene 3), where this frame collapses to
const salGrid: React.CSSProperties = {
  backgroundImage: "linear-gradient(rgba(120,50,20,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(120,50,20,.10) 1px,transparent 1px)",
  backgroundSize: "64px 64px",
};
const Smear: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => {
  const p = ramp(t, at - 0.03, at + 0.16);
  return <div style={{ opacity: clamp(p * 2.5), transformOrigin: "0 50%", transform: `translateX(${(1 - eOut(p)) * 320}px) scaleX(${1 + (1 - eOut(p)) * 0.5})` }}>{children}</div>;
};
const Name: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.called - 0.14 || t > A.fifty + 0.04) return null;
  const g = eInOut(ramp(t, A.called - 0.14, A.called + 0.2));
  const c = ramp(t, A.fifty - 0.32, A.fifty + 0.02);
  const ce = eInOut(c);
  const h0 = lerp(300, 1920, g);
  const w = lerp(1080, 86, ce);
  const h = lerp(h0, 86, ce);
  const cx = lerp(540, TILE0.x, ce);
  const cy = lerp(960, TILE0.y, ce);
  const k = Math.min(w / 1080, h / 1920);
  const dolly = lerp(1.14, 1, eOut(ramp(t, A.called, A.fifty)));
  const box = ramp(t, A.skills + 0.08, A.skills + 0.3);
  return (
    <div style={{ ...abs({ left: cx - w / 2, top: cy - h / 2, width: w, height: h }), borderRadius: lerp(0, 16, ce), overflow: "hidden", transform: `rotate(${Math.sin(c * Math.PI) * -22}deg)`, background: "radial-gradient(90% 60% at 50% 45%,#F7B896,#F4A884 45%,#E48F69 100%)", boxShadow: ce > 0 ? "0 10px 24px -8px rgba(151,83,60,.5)" : "none" }}>
      <div style={{ ...fill, ...salGrid, opacity: 1 - ce }} />
      <div style={{ ...abs({ left: (w - 1080) / 2, top: (h - 1920) / 2, width: 1080, height: 1920 }), transform: `scale(${k})`, opacity: (1 - eIn(clamp(c * 1.6))) * clamp((g - 0.4) * 3) }}>
        <div style={{ ...fill, transform: `scale(${dolly})` }}>
          <div style={{ ...abs({ left: 70, top: 700, width: 940, height: 620 }), border: `4px solid ${C.peachD}`, borderRadius: 14, opacity: box, transform: `scale(${lerp(1.06, 1, eOut(box))})` }}>
            <Ticks s={22} off={-13} color={C.peachD} k={eBack(box)} />
          </div>
          <div style={{ ...abs({ left: 70, top: 700, width: 940, height: 620 }), display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 210, lineHeight: 0.92, letterSpacing: "-0.06em", color: C.ink }}>
            <Smear t={t} at={A.content}>Content</Smear>
            <Smear t={t} at={A.skills}>Skills</Smear>
          </div>
          <div style={{ ...abs({ left: 0, right: 0, top: 1380 }), textAlign: "center", transform: `scale(${pop(t, A.skills + 0.26)})` }}>
            <Pill text="/plugin install claude-content-skills" dot={C.peachD} size={30} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================ 3 · 50+ specialists (50+ → you) */
const NODE = { x: 540, y: 700 };
const tilePos = (i: number) => ({ x: 89 + (i % 9) * 102, y: 950 + Math.floor(i / 9) * 102 });
const SHADES = ["#F4A884", "#EC9A75", "#F6B596", "#E48F69"];
const Grid50: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.fifty - 0.3 || t > A.you + 0.04) return null;
  const card = eOut(ramp(t, A.fifty - 0.22, A.fifty + 0.14));
  const n = Math.round(50 * eOut(ramp(t, A.fifty, A.fifty + 0.45)));
  const plus = pop(t, A.fifty + 0.46, 0.26);
  const x = eIn(ramp(t, A.you - 0.36, A.you - 0.02));
  const stamp = ramp(t, A.open - 0.04, A.open + 0.2);
  const step = (A.open - A.ai - 0.1) / 54;
  return (
    <div style={fill}>
      <div style={{ ...abs({ left: 50, top: 620 }), opacity: card * (1 - ramp(x, 0, 0.55)), transform: `scale(${lerp(0.96, 1, card) * lerp(1, 0.9, x)})`, transformOrigin: "50% 40%" }}>
        <Card w={980} h={960}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 26, padding: "40px 56px 0" }}>
            <span style={{ fontFamily: DISPLAY, fontSize: 230, fontWeight: 800, letterSpacing: "-0.06em", lineHeight: 0.8 }}>
              {n}
              <span style={{ display: "inline-block", color: C.peachLn, transform: `scale(${plus})`, opacity: clamp(plus * 3) }}>+</span>
            </span>
            <div style={{ paddingBottom: 14 }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 58, fontWeight: 800, letterSpacing: "-0.03em", transform: `scale(${pop(t, A.spec - 0.05)})`, transformOrigin: "0 50%" }}>AI specialists</div>
              <div style={{ fontFamily: MONO, fontSize: 28, color: C.sub, marginTop: 6 }}>{t < A.open ? "skills/ · loading…" : "skills/ · public"}</div>
            </div>
          </div>
        </Card>
        <div style={{ ...abs({ right: 30, top: 170 }), transform: `scale(${lerp(1.9, 1, eOut(stamp))}) rotate(${lerp(-14, -5, eOut(stamp))}deg)`, opacity: clamp(stamp * 3) }}>
          <Tag text="MIT · open source" kind="green" size={32} />
        </div>
      </div>
      {Array.from({ length: 54 }, (_, i) => {
        const p0 = tilePos(i);
        const appear = i === 0 ? 1 : ramp(t, A.ai + i * step, A.ai + i * step + 0.26);
        if (appear <= 0) return null;
        const px = lerp(p0.x, NODE.x - 43, x);
        const py = lerp(p0.y, NODE.y - 43, x);
        return (
          <div key={i} style={{ ...abs({ left: px, top: py, width: 86, height: 86 }), borderRadius: 16, background: `linear-gradient(160deg,${SHADES[(i * 7) % 4]},${C.peachLn})`, display: "grid", placeItems: "center", boxShadow: "0 6px 14px -6px rgba(151,83,60,.5)", opacity: clamp(appear * 3) * (1 - ramp(x, 0.85, 1)), transform: `scale(${(0.5 + 0.5 * eBack(appear)) * lerp(1, 0.4, x)})` }}>
            <Play size={34} />
          </div>
        );
      })}
      <div style={{ ...abs({ left: 0, right: 0, top: 1540 }), textAlign: "center", transform: `scale(${pop(t, A.github - 0.05)})`, opacity: 1 - ramp(x, 0, 0.4) }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 14, background: C.ink, color: "#fff", borderRadius: 40, padding: "16px 32px", fontFamily: DISPLAY, fontWeight: 700, fontSize: 36 }}>
          <RepoIcon size={36} color={C.peach} /> on GitHub
        </span>
      </div>
    </div>
  );
};

/* ================================================================ 4 · the team + strategist (you → hook) */
const ROLES = ["Strategist", "Hook writer", "Scripter", "Editor", "Comments"];
const RX = [150, 345, 540, 735, 930];
const Team: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.you - 0.1 || t > A.hook + 0.02) return null;
  const node = eBack(ramp(t, A.you - 0.08, A.you + 0.2));
  const lp = eOut(ramp(t, A.whole - 0.04, A.whole + 0.32));
  const s = ramp(t, A.strat - 0.04, A.strat + 0.14);
  const rise = eOut(ramp(t, A.strat - 0.02, A.strat + 0.38));
  const drop = eInOut(ramp(t, A.strat, A.strat + 0.6));
  const whip = eIn(ramp(t, A.hook - 0.36, A.hook - 0.04));
  const chart = eOut(ramp(t, A.finds, A.blowing + 0.45));
  return (
    <div style={{ ...fill, transform: `translate(${-1400 * whip}px, ${-110 * drop}px)` }}>
      <svg width={1080} height={1920} style={abs({ left: 0, top: 0 })}>
        {RX.map((x, i) => {
          const p = clamp(lp * 1.4 - i * 0.08);
          const on = i === 0 && s > 0;
          return (
            <g key={i} opacity={p > 0 ? (on || s === 0 ? 1 : 0.5) : 0}>
              <path d={`M540 768 C540 830 ${x} 800 ${x} 864`} stroke={C.peachLn} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - p)} />
              {p > 0.92 ? <path d={`M${x - 11} 850 L${x} 868 L${x + 11} 850`} stroke={C.peachLn} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
            </g>
          );
        })}
        {rise > 0 ? <path d="M150 952 C150 1010 190 1030 200 1074" stroke={C.peachLn} strokeWidth={5} fill="none" strokeDasharray="2 12" strokeLinecap="round" opacity={rise} /> : null}
      </svg>
      <div style={{ ...abs({ left: NODE.x - 65, top: NODE.y - 65, width: 130, height: 130 }), borderRadius: 65, background: C.ink, display: "grid", placeItems: "center", color: "#fff", fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, transform: `scale(${clamp(node, 0, 1.3)})`, boxShadow: "0 14px 30px -10px rgba(0,0,0,.5)" }}>you</div>
      {RX.map((x, i) => {
        const p = ramp(t, A.whole + 0.08 + i * 0.07, A.whole + 0.36 + i * 0.07);
        const on = i === 0 ? s : 0;
        return (
          <div key={i} style={{ ...abs({ left: x - 88, top: 880, width: 176 }), textAlign: "center", opacity: clamp(p * 3), transform: `scale(${(0.6 + 0.4 * eBack(p)) * (1 + 0.12 * eBack(on))})` }}>
            <span style={{ display: "inline-block", width: 176, padding: "14px 0", borderRadius: 40, fontFamily: DISPLAY, fontWeight: 800, fontSize: 25, background: on > 0.5 ? C.peach : C.card, color: on > 0.5 ? C.ink : C.sub, boxShadow: on > 0.5 ? "0 10px 24px -8px rgba(151,83,60,.55)" : "0 8px 20px -10px rgba(70,58,46,.3)" }}>{ROLES[i]}</span>
          </div>
        );
      })}
      <div style={{ ...abs({ left: 70, top: lerp(1950, 1080, rise) }), transform: `rotate(${lerp(5, 1.2, rise)}deg)` }}>
        <Card w={940} style={{ padding: "40px 46px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <Av t="ST" size={92} />
            <div>
              <div style={{ fontFamily: DISPLAY, fontSize: 58, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>Strategist</div>
              <div style={{ fontFamily: MONO, fontSize: 28, color: C.sub, marginTop: 8 }}>/trend-spotter</div>
            </div>
            <span style={{ marginLeft: "auto" }}><Tag text="example data" size={24} /></span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 30, height: 64 }}>
            <span style={{ display: "inline-block", background: C.peach, borderRadius: 10, padding: "6px 18px", fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, transform: `scale(${pop(t, A.niche - 0.05)})` }}>#yourniche</span>
            <span style={{ fontFamily: DISPLAY, fontSize: 52, fontWeight: 800, color: C.peachInk, opacity: clamp(ramp(t, A.blowing - 0.05, A.blowing + 0.15) * 2), transform: `translateY(${(1 - eOut(ramp(t, A.blowing - 0.05, A.blowing + 0.2))) * 30}px)` }}>↑ blowing up</span>
          </div>
          <svg width={848} height={150} viewBox="0 0 848 150" style={{ marginTop: 22 }}>
            <path d="M0 140 L120 128 L220 132 L330 110 L430 116 L540 80 L640 70 L740 30 L848 10" stroke={C.peachLn} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - chart)} />
            {chart > 0.98 ? <circle cx={848} cy={10} r={10} fill={C.peachLn} /> : null}
          </svg>
        </Card>
      </div>
    </div>
  );
};

/* ================================================================ 5 · the desks: hook writer, scripter, editor (hook → even) */
const HOOK_TXT = "Nobody tells you this about Reels…";
const Desks: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.hook - 0.38 || t > A.even + 0.08) return null;
  const enter = eOut(ramp(t, A.hook - 0.38, A.hook - 0.02));
  const pan = eInOut(ramp(t, A.scripter - 0.27, A.scripter + 0.13)) + eInOut(ramp(t, A.editor - 0.27, A.editor + 0.13));
  const up = eIn(ramp(t, A.even - 0.34, A.even + 0.04));
  const typed = HOOK_TXT.slice(0, Math.floor(ramp(t, A.hook + 0.08, A.hook + 0.62) * HOOK_TXT.length));
  const desk = (i: number, title: string, path: string, body: React.ReactNode) => (
    <div key={i} style={abs({ left: 140 + 860 * i, top: 660 })}>
      <Card w={800} h={860}>
        <Bar title={path} />
        <div style={{ padding: "38px 46px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <span style={{ fontFamily: DISPLAY, fontSize: 64, fontWeight: 800, letterSpacing: "-0.04em" }}>{title}</span>
            <span style={{ marginLeft: "auto" }}><Tag text={`role ${i + 2}/5`} kind="salmon" size={24} /></span>
          </div>
          {body}
        </div>
      </Card>
    </div>
  );
  const bars = (a: number, rows: [string, number][]) =>
    rows.map(([label, wd], k) => (
      <div key={label} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 26 }}>
        <span style={{ width: 120, fontFamily: MONO, fontSize: 26, color: C.peachInk }}>{label}</span>
        <div style={{ height: 22, borderRadius: 11, background: PGRAD, width: wd * eOut(ramp(t, a + k * 0.12, a + k * 0.12 + 0.4)) }} />
      </div>
    ));
  return (
    <div style={{ ...fill, transform: `translate(${1400 * (1 - enter) - 860 * pan}px, ${-1500 * up}px)` }}>
      {desk(
        0,
        "Hook writer",
        "/viral-hook-writer",
        <>
          <div style={{ marginTop: 34, border: `3px solid ${C.peachLn}`, borderRadius: 22, padding: "30px 30px", background: "#FBF8F4", fontFamily: DISPLAY, fontSize: 46, fontWeight: 800, letterSpacing: "-0.02em", minHeight: 170, boxShadow: "0 0 0 8px rgba(244,168,132,.18)" }}>
            “{typed}
            <span style={{ color: C.peachLn, opacity: Math.floor(t * 4) % 2 ? 1 : 0.2 }}>|</span>
          </div>
          <div style={{ marginTop: 30, fontFamily: MONO, fontSize: 26, color: C.sub }}>hook score</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 12 }}>
            <div style={{ flex: 1, height: 26, borderRadius: 13, background: C.soft, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${92 * eOut(ramp(t, A.hook + 0.3, A.hook + 0.9))}%`, background: PGRAD }} />
            </div>
            <span style={{ fontFamily: DISPLAY, fontSize: 44, fontWeight: 800 }}>{Math.round(92 * eOut(ramp(t, A.hook + 0.3, A.hook + 0.9)))}</span>
          </div>
          <div style={{ marginTop: 26 }}><Tag text="example data" size={24} /></div>
        </>,
      )}
      {desk(1, "Scripter", "/reel-scripter", <div style={{ marginTop: 16 }}>{bars(A.scripter - 0.15, [["HOOK", 380], ["BODY", 600], ["BODY", 520], ["PROOF", 440], ["CTA", 300]])}</div>)}
      {desk(
        2,
        "Editor",
        "/reel-builder",
        <>
          <div style={{ marginTop: 30, height: 150, borderRadius: 20, background: C.ink, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 7, padding: "0 20px" }}>
            {Array.from({ length: 46 }, (_, k) => {
              const hgt = 18 + Math.abs(Math.sin(k * 1.7) * 70 + Math.sin(k * 0.6) * 30);
              return <span key={k} style={{ width: 7, height: hgt, borderRadius: 4, background: k % 9 === 4 ? C.peach : "#6E6B64" }} />;
            })}
            {[0.22, 0.51, 0.77].map((x, k) => (
              <span key={x} style={{ ...abs({ left: `${x * 100}%`, top: 0, bottom: 0, width: 4 }), background: C.peachLn, transformOrigin: "50% 0", transform: `scaleY(${eOut(ramp(t, A.editor + k * 0.12, A.editor + k * 0.12 + 0.25))})` }} />
            ))}
          </div>
          {["cut 00:03 — dead air", "cut 00:11 — repeat", "zoom 00:14 — punch-in"].map((r, k) => (
            <div key={r} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 22, fontFamily: DISPLAY, fontSize: 36, fontWeight: 700, opacity: clamp(ramp(t, A.editor + 0.1 + k * 0.14, A.editor + 0.3 + k * 0.14) * 2), transform: `translateX(${(1 - eOut(ramp(t, A.editor + 0.1 + k * 0.14, A.editor + 0.34 + k * 0.14))) * 60}px)` }}>
              <span style={{ width: 12, height: 12, borderRadius: 6, background: C.peachLn }} /> {r}
            </div>
          ))}
        </>,
      )}
    </div>
  );
};

/* ================================================================ 6 · comment manager → DMs → leads (even → each) */
const COMMENTS: [string, string][] = [
  ["AK", "how do I get this?"],
  ["RJ", "need this!"],
  ["MO", "link please"],
];
const Inbox: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.even - 0.36 || t > A.each + 0.08) return null;
  const rise = eOut(ramp(t, A.even - 0.34, A.even + 0.1));
  const up = eIn(ramp(t, A.each - 0.3, A.each + 0.06));
  const lead = ramp(t, A.leads - 0.04, A.leads + 0.2);
  return (
    <div style={{ ...fill, transform: `translateY(${lerp(1300, 0, rise) - 1500 * up}px)` }}>
      <div style={abs({ left: 70, top: 720 })}>
        <Card w={940} style={{ padding: "26px 40px 40px" }}>
          <div style={{ width: 70, height: 7, borderRadius: 4, background: C.cardLine, margin: "0 auto 20px" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: DISPLAY, fontSize: 46, fontWeight: 800 }}>
            <Bubble size={42} /> Comments <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 26, color: C.sub, fontWeight: 400 }}>@your.brand · reel</span>
          </div>
          {COMMENTS.map(([who, txt], k) => {
            const p = ramp(t, A.even + 0.06 + k * 0.16, A.even + 0.3 + k * 0.16);
            const dm = ramp(t, A.dms + k * 0.09, A.dms + k * 0.09 + 0.22);
            return (
              <div key={who} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 26, opacity: clamp(p * 3), transform: `translateY(${(1 - eOut(p)) * 30}px)` }}>
                <Av t={who} size={76} />
                <div>
                  <div style={{ fontFamily: DISPLAY, fontSize: 26, color: C.sub, fontWeight: 600 }}>@{who.toLowerCase()}_creates</div>
                  <div style={{ fontFamily: DISPLAY, fontSize: 40, fontWeight: 700, letterSpacing: "-0.02em" }}>{txt}</div>
                </div>
                <span style={{ marginLeft: "auto", transform: `scale(${eBack(dm)})`, opacity: clamp(dm * 3) }}>
                  <Tag text="DM sent ✓" kind="green" size={26} />
                </span>
              </div>
            );
          })}
          <div style={{ marginTop: 34, display: "flex", justifyContent: "center", transform: `scale(${lerp(1.7, 1, eOut(lead))})`, opacity: clamp(lead * 3) }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 14, background: C.ink, color: "#fff", borderRadius: 40, padding: "18px 34px", fontFamily: DISPLAY, fontWeight: 800, fontSize: 38 }}>
              3 leads logged <span style={{ color: C.green }}>✓</span>
            </span>
          </div>
        </Card>
      </div>
      <div style={{ ...abs({ left: 470, top: 640 }), transform: `rotate(4deg) scale(${pop(t, A.comment - 0.05, 0.32)})`, transformOrigin: "30% 50%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: C.peach, borderRadius: 26, padding: "18px 28px", boxShadow: "0 18px 36px -14px rgba(151,83,60,.6)" }}>
          <Av t="CM" size={74} bg="#fff" />
          <div>
            <div style={{ fontFamily: DISPLAY, fontSize: 40, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>Comment manager</div>
            <div style={{ fontFamily: MONO, fontSize: 24, color: C.peachD, marginTop: 6 }}>/comment-responder</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================ 7-9 · methods → Claude → Ootto → posted (each → you just became) */
const SKILLS: [string, string][] = [
  ["strategist/", "trends"],
  ["hook-writer/", "hooks"],
  ["reel-scripter/", "scripts"],
  ["reel-builder/", "edits"],
  ["comment-responder/", "DMs"],
];
const CMD = "/plugin install claude-content-skills";
const PH = { x: 650, y: 1060, w: 340, h: 540 };
const Work: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.each - 0.32 || t > A.boss0 + 0.04) return null;
  const rise = eOut(ramp(t, A.each - 0.3, A.each + 0.1));
  const x = eInOut(ramp(t, A.it - 0.3, A.it + 0.08)); // methods window morphs into Claude
  const tilt = eInOut(ramp(t, A.andWith - 0.22, A.andWith + 0.3)); // camera tilts down to Ootto
  const push = eIn(ramp(t, A.boss0 - 0.42, A.boss0 + 0.02)); // dive into the phone, lights out
  const winH = lerp(860, 400, x);
  const n = Math.floor(ramp(t, A.plugs, A.claude - 0.1) * CMD.length);
  const ok = ramp(t, A.claude + 0.04, A.claude + 0.26);
  const spin = ramp(t, A.claude - 0.06, A.claude + 0.3);
  const d1 = eOut(ramp(t, A.andWith + 0.05, A.ootto));
  const node = pop(t, A.ootto - 0.05, 0.3);
  const ph = eOut(ramp(t, A.ootto + 0.05, A.ootto + 0.42));
  const d2 = eOut(ramp(t, A.ootto + 0.2, A.posts - 0.05));
  const press = ramp(t, A.posts - 0.02, A.posts + 0.16);
  const posted = t >= A.insta - 0.02;
  const fillPost = eOut(ramp(t, A.insta - 0.02, A.insta + 0.3));
  const cur = eInOut(ramp(t, A.posts - 0.42, A.posts - 0.06));
  const pcx = PH.x + PH.w / 2;
  const pcy = PH.y + PH.h / 2;
  return (
    <div style={{ ...fill, transformOrigin: `${pcx}px ${pcy}px`, transform: `translate(${(540 - pcx) * push}px, ${(960 - pcy) * push}px) scale(${1 + push * 3.4})` }}>
      {/* the window: skills/ → Claude */}
      <div style={{ ...abs({ left: 60, top: lerp(1950, 640, rise) + 220 * x * (1 - tilt) - 40 * tilt }), transform: `scale(${lerp(1, 0.86, tilt)}) rotate(${lerp(0, -1.2, x)}deg)`, transformOrigin: "50% 0" }}>
        <Card w={960} h={winH}>
          <Bar
            title={
              <>
                <span style={{ position: "absolute", opacity: 1 - x }}>skills/</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 12, opacity: x, fontFamily: DISPLAY, fontWeight: 700 }}>
                  <span style={{ display: "inline-block", transform: `rotate(${(1 - eOut(spin)) * -220}deg) scale(${spin > 0 ? 0.7 + 0.3 * eBack(spin) : 1})` }}>
                    <ClaudeMark size={34} />
                  </span>
                  Claude
                </span>
              </>
            }
          />
          <div style={{ ...abs({ left: 0, right: 0, top: 84 }), padding: "26px 44px", opacity: 1 - ramp(x, 0, 0.5), transform: `translateY(${-50 * x}px)` }}>
            {SKILLS.map(([f, job], k) => {
              const p = ramp(t, ws(53) + k * 0.16, ws(53) + k * 0.16 + 0.24);
              const j = ramp(t, A.job + k * 0.05, A.job + k * 0.05 + 0.2);
              const m = ramp(t, A.method + k * 0.06, A.method + k * 0.06 + 0.22);
              return (
                <div key={f} style={{ display: "flex", alignItems: "center", gap: 16, height: 104, borderBottom: "2px solid #F2EFEA", opacity: clamp(p * 3), transform: `translateX(${(1 - eOut(p)) * 60}px)` }}>
                  <span style={{ width: 16, height: 16, background: C.peach }} />
                  <span style={{ fontFamily: MONO, fontSize: 32, color: C.ink }}>{f}</span>
                  <span style={{ marginLeft: "auto", display: "inline-block", fontFamily: DISPLAY, fontWeight: 800, fontSize: 28, padding: "6px 16px", borderRadius: 10, background: j > 0.5 ? C.peach : C.soft, color: j > 0.5 ? C.ink : C.sub, transform: `scale(${1 + 0.1 * Math.sin(j * Math.PI)})` }}>{job}</span>
                  <span style={{ width: 150, transform: `scale(${eBack(m)})`, opacity: clamp(m * 3) }}>
                    <Tag text="method ✓" kind="green" size={22} />
                  </span>
                </div>
              );
            })}
            <div style={{ marginTop: 22, fontFamily: MONO, fontSize: 28, color: C.peachInk, opacity: ramp(t, A.method + 0.3, A.method + 0.5) }}>+ 45 more skills, each with its own SKILL.md</div>
          </div>
          <div style={{ ...abs({ left: 0, right: 0, top: 84 }), padding: "34px 44px", opacity: ramp(x, 0.5, 1) }}>
            <div style={{ border: `3px solid ${C.peachLn}`, borderRadius: 22, padding: "26px 30px", fontFamily: MONO, fontSize: 34, lineHeight: 1.5, background: ok > 0 ? mix("#FBF8F4", "#FFF3EC", ok) : "#FBF8F4", boxShadow: "0 0 0 8px rgba(244,168,132,.18)" }}>
              <span style={{ color: C.peachInk }}>&gt; </span>
              {CMD.slice(0, n)}
              <span style={{ color: C.peachLn, opacity: Math.floor(t * 4) % 2 ? 1 : 0.2 }}>|</span>
            </div>
            <div style={{ display: "flex", gap: 14, marginTop: 24, height: 56, alignItems: "center" }}>
              <span style={{ transform: `scale(${eBack(ok)})`, opacity: clamp(ok * 3) }}><Tag text="✓ installed" kind="green" /></span>
              <span style={{ transform: `scale(${eBack(ok)})`, opacity: clamp(ok * 3) }}><Tag text="runs inside Claude" /></span>
            </div>
          </div>
        </Card>
      </div>

      {/* connectors */}
      <svg width={1080} height={1920} style={abs({ left: 0, top: 0 })}>
        <path d="M300 950 C300 1080 300 1130 300 1222" stroke={C.peachLn} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - d1)} />
        <path d={`M420 1262 C540 1262 560 1210 ${PH.x - 6} 1200`} stroke={C.peachLn} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={320} strokeDashoffset={320 * (1 - d2)} />
        {d2 > 0.95 ? <path d={`M${PH.x - 26} 1188 L${PH.x - 4} 1200 L${PH.x - 24} 1214`} stroke={C.peachLn} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <div style={{ ...abs({ left: 180, top: 1222 }), transform: `scale(${node})`, opacity: clamp(node * 3), display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Pill text="Ootto" dot={C.peach} size={36} display />
        <span style={{ transform: `scale(${pop(t, A.ootto + 0.12)})` }}><Tag text="paid add-on" size={24} /></span>
      </div>

      {/* the phone */}
      <div style={{ ...abs({ left: lerp(1160, PH.x, ph), top: PH.y, width: PH.w, height: PH.h }), borderRadius: 46, border: "8px solid #fff", background: "linear-gradient(165deg,#F6C6AB,#E9A07F 60%,#E0875F)", boxShadow: "0 30px 60px -20px rgba(120,60,30,.45)", transform: `rotate(${lerp(14, 4, ph)}deg)`, padding: 26, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Av t="you" size={56} bg="#fff" />
          <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 26, color: "#3A1F12" }}>your.brand</span>
        </div>
        <div style={{ marginTop: 22, height: 250, borderRadius: 20, border: posted ? "none" : "4px dashed rgba(255,255,255,.8)", background: posted ? `rgba(255,255,255,${0.25 + 0.6 * fillPost})` : "transparent", display: "grid", placeItems: "center" }}>
          {posted ? (
            <div style={{ width: 100, height: 100, borderRadius: 50, background: "#fff", display: "grid", placeItems: "center", transform: `scale(${eBack(fillPost)})` }}>
              <Play size={44} color={C.ink} />
            </div>
          ) : (
            <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, color: "#fff" }}>New post</span>
          )}
        </div>
        <div style={{ marginTop: 26, height: 80, borderRadius: 40, background: posted ? "#fff" : C.ink, color: posted ? C.greenT : "#fff", display: "grid", placeItems: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 32, transform: `scale(${1 - Math.sin(press * Math.PI) * 0.08})` }}>
          {posted ? "posted ✓" : press > 0 ? <span style={{ width: 32, height: 32, borderRadius: 16, border: "4px solid rgba(255,255,255,.35)", borderTopColor: "#fff", display: "inline-block", transform: `rotate(${t * 900}deg)` }} /> : "Post"}
        </div>
        <div style={{ ...fill, background: C.darkD, opacity: ramp(push, 0.2, 0.9) }} />
      </div>
      {t > A.posts - 0.5 && t < A.insta + 0.3 ? (
        <div style={{ ...abs({ left: lerp(PH.x + 420, PH.x + 170, cur), top: lerp(PH.y + 680, PH.y + 400, cur) }), opacity: 1 - ramp(t, A.insta, A.insta + 0.25), transform: `scale(${1 - Math.sin(press * Math.PI) * 0.16})` }}>
          <Cursor />
        </div>
      ) : null}
    </div>
  );
};

/* ================================================================ 10 · Boss., full dark (you just became → comment) */
const EYEBROW = "AN INSTAGRAM AGENCY";
const Boss: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.boss0 - 0.2 || t > A.cta - 0.1) return null;
  const on = ramp(t, A.boss0 - 0.2, A.boss0 + 0.02);
  const you = pop(t, A.boss0 + 0.04, 0.3) * (1 - eIn(ramp(t, A.boss - 0.14, A.boss + 0.02)));
  const slam = ramp(t, A.boss - 0.04, A.boss + 0.18);
  const dot = pop(t, A.boss + 0.24, 0.26);
  const eye = EYEBROW.slice(0, Math.floor(ramp(t, ws(84) - 0.05, A.agency + 0.25) * EYEBROW.length));
  const dolly = lerp(1, 1.07, ramp(t, A.boss0, A.cta));
  const cx = 50 + Math.sin(t * 0.8) * 6;
  return (
    <div style={{ ...fill, opacity: on }}>
      <div style={{ ...abs({ inset: -300 }), background: `radial-gradient(60% 40% at ${cx}% 52%,#3B332E,#2C2724 55%,#1F1B19 100%)` }} />
      <div style={{ ...abs({ inset: -300 }), backgroundImage: "linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px)", backgroundSize: "64px 64px", transform: `translateY(${t * -10}px)` }} />
      <div style={{ ...fill, transform: `scale(${dolly})` }}>
        <div style={{ ...abs({ left: 470, top: 890 }), transform: `scale(${you})` }}>
          <Av t="you" size={140} />
        </div>
        <div style={{ ...abs({ left: 0, right: 0, top: 790 }), textAlign: "center", fontFamily: MONO, fontSize: 32, letterSpacing: "0.32em", color: "#9A948B" }}>{eye}</div>
        <div style={{ ...abs({ left: 0, right: 0, top: 850 }), textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 330, letterSpacing: "-0.06em", color: C.cream, lineHeight: 1, transform: `scale(${lerp(1.9, 1, eOut(slam))})`, opacity: clamp(slam * 3) }}>
          Boss
          <span style={{ display: "inline-block", width: 62, height: 62, background: C.peach, marginLeft: 14, borderRadius: 6, transform: `scale(${dot})` }} />
        </div>
        <div style={{ ...abs({ left: 0, right: 0, top: 1250 }), textAlign: "center", transform: `scale(${pop(t, A.agency - 0.04)})` }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 16, background: "rgba(255,255,255,.07)", border: "2px solid rgba(255,255,255,.12)", borderRadius: 40, padding: "16px 30px", color: "#E9E2DC", fontFamily: DISPLAY, fontSize: 32, fontWeight: 700 }}>
            <Av t="you" size={56} /> 50+ specialists report to you
          </span>
        </div>
      </div>
    </div>
  );
};

/** Diagonal salmon-edged wipe back to paper (boss → comment). */
const Wipe: React.FC<{ t: number }> = ({ t }) => {
  const p = ramp(t, A.cta - 0.46, A.cta - 0.1);
  if (p <= 0 || p >= 1) return null;
  const x = lerp(1900, -2500, eInOut(p));
  return (
    <div style={{ ...abs({ inset: -600 }), transform: "rotate(22deg)" }}>
      <div style={{ ...abs({ left: x + 600, top: -2000, width: 170, height: 7000 }), background: C.peach }} />
      <div style={{ ...abs({ left: x + 770, top: -2000, width: 6000, height: 7000 }), background: C.paper }} />
    </div>
  );
};

/* ================================================================ 11 · CTA: Comment AGENCY (comment → end) */
const Cta: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.cta - 0.5) return null;
  const rise = eOut(ramp(t, A.cta - 0.5, A.cta - 0.04));
  const typed = "AGENCY".slice(0, Math.floor(ramp(t, A.cta, A.slam - 0.02) * 6));
  const slam = ramp(t, A.slam - 0.04, A.slam + 0.2);
  const row = ramp(t, A.slam + 0.08, A.slam + 0.3);
  const sent = ramp(t, A.send - 0.05, A.send + 0.22);
  const push = lerp(1, 1.045, ramp(t, A.slam, A.end));
  const other = (who: string, at: number) => {
    const p = ramp(t, at, at + 0.24);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 20, opacity: clamp(p * 3) * 0.6, transform: `translateY(${(1 - eOut(p)) * 24}px)` }}>
        <Av t={who} size={64} bg="#F6DCCD" />
        <div style={{ fontFamily: DISPLAY, fontSize: 38, fontWeight: 800, color: C.lead }}>AGENCY</div>
      </div>
    );
  };
  return (
    <div style={{ ...fill, transform: `scale(${push})`, transformOrigin: "50% 55%" }}>
      <div style={{ ...abs({ left: 60, top: 640, width: 960, height: 300 }), borderRadius: 26, background: C.peach, border: `3px solid ${C.peachLn}`, display: "grid", placeItems: "center", boxShadow: "0 30px 60px -24px rgba(151,83,60,.55)", transform: `scale(${lerp(1.8, 1, eOut(slam))}) rotate(${lerp(-6, -1.5, eOut(slam))}deg)`, opacity: clamp(slam * 3) }}>
        <Ticks s={22} off={-13} k={eBack(ramp(t, A.slam + 0.12, A.slam + 0.36))} />
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 212, letterSpacing: "-0.055em", lineHeight: 1, color: C.ink }}>AGENCY</span>
      </div>
      <div style={{ ...abs({ left: 90, top: lerp(1950, 990, rise) }) }}>
        <Card w={900} style={{ padding: "22px 36px 32px" }}>
          <div style={{ width: 70, height: 7, borderRadius: 4, background: C.cardLine, margin: "0 auto 18px" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: DISPLAY, fontSize: 44, fontWeight: 800 }}>
            <Bubble size={40} /> Comments
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 20, background: C.peachLt, borderLeft: `6px solid ${C.peachLn}`, borderRadius: 14, padding: "18px 22px", opacity: clamp(row * 3), transform: `translateY(${(1 - eOut(row)) * 20}px)` }}>
            <Av t="you" size={72} />
            <div>
              <div style={{ fontFamily: DISPLAY, fontSize: 30, fontWeight: 600 }}>
                @you <span style={{ color: C.peachInk }}>now</span>
              </div>
              <div style={{ fontFamily: DISPLAY, fontSize: 46, fontWeight: 800, letterSpacing: "-0.02em" }}>AGENCY</div>
            </div>
          </div>
          <div style={{ margin: "16px 0 0 110px", height: 54, transform: `scale(${eBack(sent)})`, transformOrigin: "0 50%", opacity: clamp(sent * 3) }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 10, background: C.peachLt, border: "2px solid #F2C9B4", borderRadius: 30, padding: "8px 22px", color: C.peachD, fontFamily: DISPLAY, fontWeight: 700, fontSize: 30 }}>
              link sent <span style={{ color: C.green }}>✓</span>
              <span style={{ fontFamily: MONO, fontSize: 22, color: C.sub, fontWeight: 400 }}> · Ootto-AI/claude-content-skills</span>
            </span>
          </div>
          {other("RJ", 27.5)}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 22 }}>
            <Av t="you" size={64} />
            <div style={{ flex: 1, border: `2px solid ${C.cardLine}`, borderRadius: 40, padding: "16px 28px", fontFamily: DISPLAY, fontSize: 34, fontWeight: typed && row === 0 ? 800 : 500, color: typed && row === 0 ? C.ink : C.lead }}>
              {row > 0 || !typed ? "Add a comment…" : typed}
              {typed && row === 0 ? <span style={{ color: C.peachLn }}>|</span> : null}
            </div>
            <div style={{ width: 76, height: 76, borderRadius: 38, background: C.peach, display: "grid", placeItems: "center", transform: `scale(${1 - Math.sin(ramp(t, A.slam - 0.06, A.slam + 0.1) * Math.PI) * 0.15})` }}>
              <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2.8} strokeLinecap="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ================================================================ camera + picture */
/** [t, scale, dx, dy] — a slow camera that never settles; each scene's own moves ride on top of it. */
const CAMK: [number, number, number, number][] = [
  [0, 1.06, 0, 10],
  [A.called - 0.4, 1.0, 0, -6],
  [A.fifty, 1.03, 0, 0],
  [A.you, 1.0, 0, 6],
  [A.hook, 1.03, 0, 0],
  [A.even, 1.0, 0, -6],
  [A.each, 1.03, 0, 0],
  [A.andWith, 1.0, 0, 6],
  [A.boss0, 1.03, 0, 0],
  [A.cta, 1.0, 0, 0],
  [A.end, 1.04, 0, -10],
];
const camera = (t: number) => {
  let i = 0;
  while (i < CAMK.length - 1 && t > CAMK[i + 1][0]) i++;
  const a = CAMK[i];
  const b = CAMK[Math.min(i + 1, CAMK.length - 1)];
  const p = eInOut(clamp((t - a[0]) / Math.max(0.001, b[0] - a[0])));
  return { s: lerp(a[1], b[1], p), x: lerp(a[2], b[2], p), y: lerp(a[3], b[3], p) };
};

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.95' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .47  0 0 0 0 .44  0 0 0 .4 0'/></filter><rect width='260' height='260' filter='url(%23n)'/></svg>\")";

const Picture: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cam = camera(t);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(176deg,${C.paper},${C.paper2})` }}>
      <div style={{ ...fill, transformOrigin: "540px 960px", transform: `scale(${cam.s}) translate(${cam.x}px, ${cam.y}px)` }}>
        <div style={{ ...abs({ inset: -400 }), backgroundImage: `linear-gradient(${C.grid} 1px,transparent 1px),linear-gradient(90deg,${C.grid} 1px,transparent 1px)`, backgroundSize: "64px 64px", transform: `translateY(${-t * 8}px)` }} />
        <div style={{ ...abs({ left: -200, top: 500, width: 1480, height: 1200 }), background: "radial-gradient(closest-side,rgba(240,190,160,.38),rgba(240,190,160,0))" }} />
        <Repo t={t} />
        <Grid50 t={t} />
        <Name t={t} />
        <Team t={t} />
        <Desks t={t} />
        <Inbox t={t} />
        <Work t={t} />
        <Boss t={t} />
        <Wipe t={t} />
        <Cta t={t} />
      </div>
      <div style={{ ...fill, backgroundImage: GRAIN, opacity: 0.22, mixBlendMode: "multiply" }} />
      <Chrome t={t} />
      <Headline t={t} />
    </AbsoluteFill>
  );
};

export type CshProps = { music?: "ttb" | "none" };

/** One interval per spoken line, so the song ducks under the voice (0 = speaking, 1 = gap). */
const SPEECH = Array.from(new Set(WORDLIST.map((w) => w.phrase))).map((p) => {
  const w = WORDLIST.filter((x) => x.phrase === p);
  return [w[0].start - 0.08, w[w.length - 1].end + 0.16] as const;
});
const duck = (t: number) => {
  let d = 1;
  for (const [a, b] of SPEECH) d = Math.min(d, 1 - clamp(Math.min((t - a + 0.12) / 0.12, (b + 0.12 - t) / 0.12)));
  return d;
};

export const CshReel: React.FC<CshProps> = ({ music = "ttb" }) => (
  <AbsoluteFill style={{ background: C.paper }}>
    <CameraMotionBlur shutterAngle={180} samples={16}>
      <Picture />
    </CameraMotionBlur>
    <Audio src={staticFile("csh/voiceover.mp3")} />
    {music === "ttb" ? <Audio src={staticFile(BED.file)} volume={(f) => BED.vol * lerp(0.38, 1, duck(f / FPS)) * Math.min(1, f / 8) * Math.min(1, ((A.end - f / FPS) * FPS) / 24)} /> : null}
    {cues().map((c, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(c.t * FPS))} durationInFrames={Math.round((c.len ?? 2) * FPS)}>
        <Audio src={staticFile(`cso/sfx/${c.sfx}.wav`)} volume={c.vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

void we;
