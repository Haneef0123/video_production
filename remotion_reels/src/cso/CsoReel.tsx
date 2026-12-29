import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { AgencySign, Blueprint, BossPlate, Bust, Checker, CommentCard, Crown, Desk, DMBubble, IgGlyph, NightBg, PaidChip, Projector, Tag4, WaveWipe } from "./Art2";
import { AIChip, Avatar, Badge, Card, Chrome, ClaudeTile, Comment, GitIcon, JobCard, Lock, Paper, Phone, Puppet, Robot, SkillsBox, Stamp, Tag, Tower, TrendCard, YouNode } from "./Art";
import { C, DISPLAY, FPS, MONO, WORDLIST, clamp, eBack, eIn, eInOut, eOut, lerp, ramp, we, ws } from "./lib";
import { ACCENT, BED, BREAK, CHROME, G, SLAM, SOFT, T, cues } from "./script";

/**
 * Content Skills × Ootto — 9:16 Instagram reel.
 *
 * The reference (34.3 s, paper/peach illustrated explainer) has no hard cuts at all: 13 beats, each ending in a move
 * the next one continues. This rebuild keeps that grammar with the skill's motion system: a camera on keyframes that
 * never settles, every scene computing its exit as a function of t, 16-sample motion blur, and every beat anchored to
 * a spoken word. Reference grammar, original drawings.
 */

const fill: React.CSSProperties = { position: "absolute", inset: 0 };

/* ================================================================ headline */
const Headline: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.max(0, G.findIndex((_, i) => t < (i + 1 < G.length ? T[i + 1] : 1e9)));
  const a = G[k];
  const b = k + 1 < G.length ? G[k + 1] : WORDLIST.length;
  const next = k + 1 < G.length ? T[k + 1] : 1e9;
  const out = ramp(t, next - 0.2, next - 0.06);
  const heat = ramp(t, 23.02, 23.4) * (1 - ramp(t, 25.84, 25.98));
  const ink = `rgb(${Math.round(lerp(26, 246, heat))}, ${Math.round(lerp(26, 239, heat))}, ${Math.round(lerp(30, 230, heat))})`;
  return (
    <div style={{ position: "absolute", left: 62, right: 62, top: 158, transform: `translateY(${-eIn(out) * 54}px)`, opacity: 1 - out }}>
      <div style={{ display: "flex", flexWrap: "wrap", columnGap: 14, rowGap: 0, fontFamily: DISPLAY, fontSize: k === 12 ? 58 : 64, lineHeight: 1.13, letterSpacing: "-0.035em" }}>
        {WORDLIST.slice(a, b).map((w, j) => {
          const i = a + j;
          const p = ramp(t, w.start - 0.04, w.start + 0.15);
          const acc = ACCENT.has(i);
          const soft = SOFT.has(i);
          return (
            <React.Fragment key={i}>
              {BREAK.has(i) ? <span style={{ flexBasis: "100%", height: 0 }} /> : null}
              <span
                style={{
                  display: "inline-block",
                  fontWeight: acc ? 700 : soft ? 400 : 700,
                  fontStyle: soft || acc ? "italic" : "normal",
                  color: acc ? C.accent : ink,
                  opacity: clamp(p * 2.6),
                  transform: `translateX(${(1 - eOut(p)) * 64}px)`,
                }}
              >
                {w.w}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* ================================================================ 0 · the crane builds the agency (0 → 3.55) */
const Build: React.FC<{ t: number }> = ({ t }) => {
  if (t > 3.58) return null;
  const fillN = ramp(t, -0.5, ws(6) + 0.45);
  const sign = ramp(t, ws(6) - 0.06, ws(6) + 0.26);
  const tag = ramp(t, ws(8) - 0.06, ws(8) + 0.32);
  const free = ramp(t, ws(10) - 0.05, ws(10) + 0.2);
  const push = eIn(ramp(t, 3.14, 3.5));
  const lift = Math.sin(t * 1.5) * 4;
  return (
    <div style={{ ...fill, transformOrigin: "471px 700px", transform: `scale(${1 + push * 3.4}) translateY(${push * 30}px)`, opacity: 1 - ramp(t, 3.42, 3.56) }}>
      {/* ground */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 1490, height: 4, background: C.ink }} />
      <div style={{ position: "absolute", left: 300, top: 1472, width: 480, height: 26, borderRadius: "50%", background: "rgba(26,26,30,.10)", filter: "blur(4px)" }} />

      {/* crane */}
      <svg width={1080} height={1540} style={{ position: "absolute", left: 0, top: 300 }}>
        <rect x={866} y={260} width={54} height={930} fill={C.white} {...{ stroke: C.ink, strokeWidth: 3 }} />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M866 ${260 + i * 77.5} L920 ${337.5 + i * 77.5} M920 ${260 + i * 77.5} L866 ${337.5 + i * 77.5}`} fill="none" stroke={C.ink} strokeWidth={2} />
        ))}
        <rect x={190} y={256} width={748} height={32} fill={C.white} stroke={C.ink} strokeWidth={3} />
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M${190 + i * 41.5} 288 L${210.5 + i * 41.5} 256 L${231 + i * 41.5} 288`} fill="none" stroke={C.ink} strokeWidth={2} />
        ))}
        <rect x={856} y={230} width={74} height={58} fill={C.accent} stroke={C.ink} strokeWidth={3} />
        <rect x={252} y={238} width={64} height={50} fill={C.white} stroke={C.ink} strokeWidth={3} />
        <g transform={`rotate(${Math.sin(t * 1.1) * 1.4} 470 288)`}>
          <line x1={470} y1={288} x2={470} y2={310 - lift} stroke={C.ink} strokeWidth={2.5} />
          <path d={`M470 ${310 - lift} q0 18 -13 18 q-10 0 -10 -10`} fill="none" stroke={C.ink} strokeWidth={2.5} />
        </g>
      </svg>

      {/* the phone-shaped building */}
      <div style={{ position: "absolute", left: 282, top: 700 + lift }}>
        <div style={{ position: "absolute", left: -22, top: -86, opacity: clamp(sign * 2), transform: `translateY(${(1 - eOut(sign)) * -52}px)` }}>
          <AgencySign p={sign} w={426} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 0 }}>
          <Blueprint w={382} h={700} fill={fillN} t={t} />
        </div>
        {/* the price tag, hung off the sign's corner */}
        <div style={{ position: "absolute", left: 372, top: 6, transformOrigin: "12px 0", transform: `rotate(${(1 - eOut(tag)) * -62 + Math.sin(t * 4.4) * 3.4 * tag}deg)`, opacity: clamp(tag * 2) }}>
          <div style={{ width: 2, height: 46, background: C.ink, marginLeft: 12 }} />
          <Tag4 text="$$$$" w={168} />
        </div>
      </div>

      {/* FREE stamp over the building */}
      <div style={{ position: "absolute", left: 330, top: 1170, transform: `rotate(-9deg) scale(${lerp(2.3, 1, eOut(clamp(free * 1.3)))})`, opacity: clamp(free * 3) }}>
        <Stamp text="FREE" p={free} size={96} rot={-9} />
      </div>

      {/* build bar */}
      <div style={{ position: "absolute", left: 260, top: 1546, width: 560 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 19, color: C.sub, letterSpacing: "0.08em" }}>
          <span>// build</span>
          <span style={{ color: fillN > 0.98 ? C.accent : C.sub, fontWeight: 700 }}>{fillN > 0.98 ? "COMPLETE ✓" : `${Math.round(fillN * 100)}%`}</span>
        </div>
        <div style={{ marginTop: 8, height: 12, borderRadius: 6, background: C.line, overflow: "hidden" }}>
          <div style={{ width: `${clamp(fillN) * 100}%`, height: "100%", background: C.accent }} />
        </div>
      </div>
    </div>
  );
};

/* ================================================================ 1 · split-flap: "It's called Content Skills" (3.44 → 5.4) */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const Flap: React.FC<{ lines: string[]; t: number; a: number; hot: number }> = ({ lines, t, a, hot }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
    {lines.map((line, li) => (
      <div key={li} style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        {line.split("").map((ch, ci) => {
          const settle = a + (li * line.length + ci) * 0.033;
          const done = t >= settle;
          const g = done ? ch : GLYPHS[Math.floor((t * 41 + ci * 11 + li * 19) % 26)];
          const flip = done ? 1 - ramp(t, settle, settle + 0.07) : (t * 17 + ci * 0.3) % 1;
          return (
            <div key={ci} style={{ width: 82, height: 108, borderRadius: 9, background: done && li === 1 ? C.accent : "#24222A", border: "2px solid #37333D", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", boxShadow: "0 8px 18px rgba(20,16,12,.22)" }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 62, color: "#FFFFFF", transform: `scaleY(${1 - flip * 0.72})`, opacity: done ? 1 : 0.55 }}>{ch === " " ? "" : g}</span>
              <div style={{ position: "absolute", left: 0, right: 0, top: 53, height: 2, background: "#141216" }} />
            </div>
          );
        })}
      </div>
    ))}
    <div style={{ position: "absolute", right: 34, bottom: -48, transform: `rotate(${lerp(32, -7, eBack(clamp(hot)))}deg) scale(${eBack(clamp(hot))})`, opacity: clamp(hot * 2) }}>
      <div style={{ background: C.accent, color: C.white, border: `3px solid ${C.ink}`, borderRadius: 12, padding: "9px 20px", fontFamily: DISPLAY, fontWeight: 800, fontSize: 28, letterSpacing: "0.04em", boxShadow: `5px 6px 0 ${C.ink}` }}>NOW OPEN</div>
    </div>
  </div>
);

const Name: React.FC<{ t: number }> = ({ t }) => {
  if (t < 3.44 || t > 5.36) return null;
  const settle = eOut(ramp(t, 3.44, 3.72));
  const flip = eIn(ramp(t, 5.0, 5.2));
  const hot = ramp(t, ws(13) + 0.18, ws(13) + 0.42);
  return (
    <div style={{ ...fill, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 40 }}>
      <div style={{ position: "relative", transform: `perspective(1400px) scale(${lerp(2.15, 1.34, settle)}) rotateX(${flip * 86}deg)`, transformOrigin: "50% 50%", opacity: clamp(settle * 4) }}>
        <Flap lines={["CONTENT", "SKILLS"]} t={t} a={3.46} hot={hot} />
      </div>
    </div>
  );
};

/* ================================================================ 2 · 54 specialists, open source (5.18 → 8.6) */
const GRID = Array.from({ length: 54 }, (_, i) => {
  const c = i % 9;
  const r = Math.floor(i / 9);
  return { x: c * 92, y: r * 92, d: Math.hypot(c - 4, r - 2.5) };
});
const Team54: React.FC<{ t: number }> = ({ t }) => {
  if (t < 5.16 || t > 8.6) return null;
  const count = Math.round(54 * eOut(ramp(t, T[2], T[2] + 0.55)));
  const burst = ramp(t, ws(17) - 0.06, ws(17) + 0.44);
  const lift = eInOut(ramp(t, ws(18) - 0.2, ws(18) + 0.3));
  const card = eOut(ramp(t, ws(18) - 0.1, ws(18) + 0.34));
  const unlock = eOut(ramp(t, ws(19) - 0.04, ws(19) + 0.2));
  const collapse = eIn(ramp(t, 8.06, 8.3));
  return (
    <div style={{ ...fill, transformOrigin: "540px 700px", transform: `scale(${1 - collapse * 0.92})`, opacity: 1 - ramp(collapse, 0.85, 1) }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 566, textAlign: "center", opacity: 1 - burst, transform: `scale(${1 + burst * 0.5})` }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 372, lineHeight: 1.06, color: C.accent, letterSpacing: "-0.07em" }}>{count}</div>
        <div style={{ fontFamily: MONO, fontSize: 27, letterSpacing: "0.42em", color: C.ink, marginTop: 2 }}>AI SPECIALISTS</div>
      </div>
      <div style={{ position: "absolute", left: 660, top: 404, transform: `scale(${eBack(ramp(t, ws(16) - 0.04, ws(16) + 0.26))}) rotate(-9deg)`, opacity: 1 - burst }}>
        <AIChip size={142} />
      </div>

      {/* 54 avatars */}
      <div style={{ position: "absolute", left: 540 - 9 * 92 / 2 + 4, top: lerp(700, 430, lift), transformOrigin: "414px 276px", transform: `scale(${lerp(1, 0.86, lift)})` }}>
        {GRID.map((g, i) => {
          const p = ramp(burst, g.d * 0.07, g.d * 0.07 + 0.4);
          return (
            <div key={i} style={{ position: "absolute", left: lerp(414 - 40, g.x, eOut(p)), top: lerp(270 - 40, g.y, eOut(p)), opacity: clamp(p * 3), transform: `scale(${0.35 + 0.65 * eBack(p)})` }}>
              <Avatar seed={i + 5} size={86} />
            </div>
          );
        })}
      </div>

      {/* GitHub repo card */}
      <div style={{ position: "absolute", left: 120, top: lerp(1760, 966, card), opacity: clamp(card * 3) }}>
        <Card w={840} h={452}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <GitIcon size={44} />
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 38, color: C.ink }}>Content Skills</div>
            <div style={{ fontFamily: MONO, fontSize: 19, border: `2px solid ${C.ink}`, borderRadius: 14, padding: "2px 12px", marginLeft: 6 }}>Public</div>
          </div>
          <div style={{ marginTop: 20, fontFamily: MONO, fontSize: 26, lineHeight: 1.62, color: C.ink }}>
            {["strategist/", "hook-writer/", "scripter/", "editor/", "comment-manager/"].map((f, i) => (
              <div key={f} style={{ display: "flex", gap: 12, opacity: ramp(t, ws(18) + 0.08 + i * 0.06, ws(18) + 0.22 + i * 0.06) }}>
                <span style={{ color: C.accent }}>▣</span> {f}
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", right: 54, top: 128 }}>
            <Lock open={unlock} size={124} />
          </div>
          <div style={{ position: "absolute", left: 452, top: 292 }}>
            <Stamp text="OPEN SOURCE" p={ramp(t, ws(19) + 0.06, ws(19) + 0.3)} size={76} rot={-9} />
          </div>
        </Card>
        <div style={{ marginTop: 28, display: "inline-flex", alignItems: "center", gap: 12, background: C.dark, color: C.white, borderRadius: 40, padding: "14px 28px", fontFamily: DISPLAY, fontWeight: 700, fontSize: 34, transform: `scale(${eBack(ramp(t, ws(21) - 0.04, ws(21) + 0.26))})` }}>
          <GitIcon size={34} color={C.white} /> on GitHub
        </div>
      </div>
    </div>
  );
};

/* ================================================================ 3 · you get a whole team (8.26 → 9.6) */
const MEMBERS = [0, 1, 2, 3, 4].map((i) => ({ x: 168 + i * 186, seed: [11, 23, 5, 31, 17][i] }));
const Team: React.FC<{ t: number }> = ({ t }) => {
  if (t < 8.24 || t > 9.62) return null;
  const node = eBack(ramp(t, 8.24, 8.52));
  const lines = eOut(ramp(t, ws(23) - 0.02, ws(23) + 0.3));
  const pick = ramp(t, ws(28) - 0.06, ws(28) + 0.12);
  const up = eIn(ramp(t, ws(28) + 0.02, ws(28) + 0.32));
  return (
    <div style={{ ...fill, transform: `translateY(${-720 * up}px)`, opacity: 1 - up }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {MEMBERS.map((m, i) => {
          const p = clamp(lines * 1.5 - i * 0.08);
          const x = lerp(540, m.x + 88, p);
          return <path key={i} d={`M540 648 C540 740 ${x} 720 ${x} ${lerp(648, 890, p)}`} fill="none" stroke={C.ink} strokeWidth={3} opacity={p > 0 ? 0.9 : 0} strokeDasharray="8 7" />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 466, top: 510, transform: `scale(${clamp(node)})` }}>
        <YouNode size={148} />
      </div>
      {MEMBERS.map((m, i) => {
        const p = ramp(lines, 0.16 + i * 0.09, 0.42 + i * 0.09);
        const lit = i === 0 && pick > 0;
        return (
          <div key={i} style={{ position: "absolute", left: m.x, top: 890, opacity: clamp(p * 3), transform: `scale(${(0.55 + 0.45 * eBack(p)) * (lit ? 1.12 : 1)})` }}>
            <Avatar seed={m.seed} size={176} ring={lit ? C.peach : undefined} shirt />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 62, top: 1160, fontFamily: MONO, fontSize: 19, color: C.sub, letterSpacing: "0.1em", opacity: lines }}>// one boss, one team, one method each</div>
    </div>
  );
};

/* ================================================================ 4 · a strategist (9.26 → 12.05) */
const Strategist: React.FC<{ t: number }> = ({ t }) => {
  if (t < 9.26 || t > 12.06) return null;
  const enter = eOut(ramp(t, 9.26, 9.56));
  const drop = ramp(t, ws(28) - 0.04, ws(28) + 0.5);
  const sweep = eIn(ramp(t, 11.86, 12.05));
  const swing = drop > 0 ? Math.exp(-3.4 * (t - ws(28))) * Math.sin((t - ws(28)) * 10) * 26 : 0;
  const trend = eOut(ramp(t, ws(30) - 0.06, ws(30) + 0.32));
  const chart = ramp(t, ws(30) + 0.1, ws(36));
  const tag = ramp(t, ws(36) - 0.06, ws(36) + 0.22);
  return (
    <div style={{ ...fill, transform: `translateX(${-1500 * sweep}px)`, opacity: enter }}>
      {/* pin + lanyard */}
      <div style={{ position: "absolute", left: 205, top: 560, width: 22, height: 22, borderRadius: 11, background: C.accent, border: `3px solid ${C.ink}` }} />
      <svg width={420} height={330} style={{ position: "absolute", left: 0, top: 570 }}>
        <path d="M216 10 L140 190 L268 190 Z" fill="none" stroke={C.accent} strokeWidth={7} strokeLinejoin="round" />
        <circle cx={140} cy={190} r={7} fill={C.accent} stroke={C.ink} strokeWidth={3} />
        <circle cx={268} cy={190} r={7} fill={C.accent} stroke={C.ink} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: 46, top: 726, transformOrigin: "148px -160px", transform: `translateY(${(1 - eOut(clamp(drop * 1.6))) * -260}px) rotate(${swing}deg) scale(1.18)` }}>
        <Badge role="STRATEGIST" sub="finds trends" seed={11} />
        <div style={{ marginTop: 12, width: 250, textAlign: "center", fontFamily: MONO, fontSize: 15, color: C.sub, letterSpacing: "0.06em" }}>ROLE 1 / 5</div>
      </div>

      <div style={{ position: "absolute", left: 468, top: 730, transform: `translateX(${(1 - trend) * 380}px) rotate(${(1 - trend) * 5}deg) scale(1.18)`, transformOrigin: "0 0", opacity: trend }}>
        <TrendCard p={chart} tag={tag} />
        <svg width={128} height={128} style={{ position: "absolute", left: 268, top: 120, overflow: "visible", opacity: trend }}>
          <circle cx={52} cy={52} r={34} fill="rgba(255,255,255,.55)" stroke={C.ink} strokeWidth={5} />
          <path d="M77 77 L110 110" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", left: 4, top: 366, fontFamily: MONO, fontSize: 18, color: C.sub, letterSpacing: "0.08em" }}>// what's blowing up this week</div>
      </div>
    </div>
  );
};

/* ================================================================ 5 · the desks (11.92 → 14.2) */
const DESKS: { role: string; kind: "hook" | "script" | "edit"; w: number; x: number }[] = [
  { role: "HOOK WRITER", kind: "hook", w: 38, x: 40 },
  { role: "SCRIPTER", kind: "script", w: 41, x: 375 },
  { role: "EDITOR", kind: "edit", w: 43, x: 710 },
];
const Desks: React.FC<{ t: number }> = ({ t }) => {
  if (t < 11.9 || t > 14.22) return null;
  const enter = eOut(ramp(t, 11.9, 12.16));
  const push = eIn(ramp(t, 13.84, 14.14));
  return (
    <div style={{ ...fill, transform: `translateX(${1200 * (1 - enter)}px) translateY(${-820 * push}px)`, opacity: 1 - ramp(push, 0.6, 1) }}>
      {DESKS.map((d, i) => {
        const p = ramp(t, ws(d.w) - 0.1, ws(d.w) + 0.26);
        const sw = p > 0 ? Math.exp(-3.6 * (t - ws(d.w) + 0.1)) * Math.sin((t - ws(d.w)) * 9) * 9 : 0;
        return (
          <React.Fragment key={d.role}>
            {t < ws(d.w) - 0.1 ? (
              <div style={{ position: "absolute", left: d.x, top: 790, width: 280, height: 470, border: `3px dashed ${C.line}`, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 62, color: C.line }}>
                0{i + 1}
              </div>
            ) : null}
            <div style={{ position: "absolute", left: d.x + 138, top: 566, width: 3, height: 226, background: C.ink, opacity: p > 0 ? 0.85 : 0, transformOrigin: "50% 0", transform: `rotate(${sw * 0.4}deg)` }} />
            <div style={{ position: "absolute", left: d.x, top: 780, transformOrigin: "140px -220px", transform: `translateY(${(1 - eOut(p)) * -760}px) rotate(${sw}deg) scale(1.18)`, opacity: clamp(p * 3) }}>
              <div style={{ width: 22, height: 22, borderRadius: 11, background: C.accent, border: `3px solid ${C.ink}`, margin: "0 auto" }} />
              <div style={{ marginTop: 6 }}>
                <JobCard role={d.role} kind={d.kind} p={ramp(t, ws(d.w), ws(d.w) + 1.1)} t={t} />
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ================================================================ 6 · comment manager → DMs → leads (14.06 → 16.6) */
const COMMENTS = [
  { seed: 41, text: "how do I get this?" },
  { seed: 42, text: "need this!" },
  { seed: 43, text: "link please" },
];
const Inbox: React.FC<{ t: number }> = ({ t }) => {
  if (t < 14.04 || t > 16.62) return null;
  const enter = eOut(ramp(t, 14.04, 14.3));
  const mgr = eBack(ramp(t, ws(46) - 0.04, ws(46) + 0.26));
  const dm = eBack(ramp(t, ws(49) - 0.04, ws(49) + 0.24));
  const leads = eBack(ramp(t, ws(51) - 0.04, ws(51) + 0.24));
  const tilt = eInOut(ramp(t, 16.26, 16.56));
  return (
    <div style={{ ...fill, transformOrigin: "540px 1050px", transform: `translateY(${(1 - enter) * 700}px) rotate(${tilt * -9}deg) translateY(${tilt * 620}px) scale(${1 - tilt * 0.2})`, opacity: 1 - ramp(tilt, 0.55, 1) }}>
      <div style={{ position: "absolute", left: 62, top: 588 }}>
        <Phone w={420} h={700}>
          <div style={{ padding: "66px 22px 8px", display: "flex", alignItems: "center", gap: 10, fontFamily: DISPLAY, fontWeight: 700, fontSize: 22 }}>
            <Avatar seed={9} size={40} /> your post
          </div>
          <div style={{ margin: "6px 20px", height: 226, borderRadius: 18, background: C.peachLt, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={120} height={120} viewBox="0 0 100 100"><rect x={10} y={14} width={80} height={72} rx={12} fill="none" stroke={C.ink} strokeWidth={4} /><circle cx={50} cy={50} r={20} fill="none" stroke={C.ink} strokeWidth={4} /><circle cx={74} cy={30} r={5} fill={C.ink} /></svg>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 17, color: C.sub, padding: "8px 24px 0", letterSpacing: "0.06em" }}>comments</div>
          {COMMENTS.map((c, i) => (
            <Comment key={i} seed={c.seed} text={c.text} p={ramp(t, T[7] + 0.04 + i * 0.22, T[7] + 0.3 + i * 0.22)} hot={dm > 0.4} />
          ))}
        </Phone>
      </div>
      <div style={{ position: "absolute", left: 540, top: 660, transform: `scale(${mgr}) rotate(3deg)` }}>
        <Card w={440} h={196} style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Avatar seed={52} size={112} ring={C.peachLt} shirt />
          <div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 29, color: C.ink, lineHeight: 1 }}>COMMENT</div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 29, color: C.accent, lineHeight: 1.1 }}>MANAGER</div>
            <div style={{ fontFamily: MONO, fontSize: 15, color: C.sub, marginTop: 6 }}>// replies + DMs</div>
          </div>
        </Card>
      </div>
      <div style={{ position: "absolute", left: 570, top: 900, transform: `scale(${dm}) rotate(-3deg)`, transformOrigin: "0 0" }}>
        <div style={{ width: 380, background: C.dark, color: C.white, borderRadius: 24, border: `3px solid ${C.ink}`, padding: 26, boxShadow: `8px 10px 0 ${C.ink}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: DISPLAY, fontWeight: 800, fontSize: 38 }}>
            <svg width={34} height={34} viewBox="0 0 40 40"><path d="M4 8 H36 V28 H18 L8 36 V28 H4 Z" fill="none" stroke={C.white} strokeWidth={4} strokeLinejoin="round" /></svg>
            DMs
          </div>
          <div style={{ marginTop: 12, display: "inline-block", background: C.accent, borderRadius: 14, padding: "5px 16px", fontFamily: DISPLAY, fontWeight: 700, fontSize: 23 }}>sent ✓ ×3</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 600, top: 1150, transform: `scale(${leads}) rotate(2deg)`, transformOrigin: "0 0" }}>
        <div style={{ width: 330, height: 190, position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 148, height: 52, background: C.accent, borderRadius: "16px 16px 0 0", border: `3px solid ${C.ink}` }} />
          <div style={{ position: "absolute", left: 0, top: 36, width: 330, height: 154, background: C.accent, borderRadius: 18, border: `3px solid ${C.ink}`, boxShadow: `8px 10px 0 ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 52, color: C.white, letterSpacing: "0.04em" }}>
            LEADS +3
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================ 7 · each one with its own method (16.52 → 19.0) */
const PUPPETS = [
  { c: C.accent, seed: 11, tag: "STRATEGY" },
  { c: "#3E8E5E", seed: 23, tag: "HOOKS" },
  { c: "#D9A63A", seed: 5, tag: "SCRIPTS" },
  { c: "#3E6EA8", seed: 31, tag: "EDITS" },
  { c: "#7B5BB0", seed: 17, tag: "COMMENTS" },
];
const Methods: React.FC<{ t: number }> = ({ t }) => {
  if (t < 16.5 || t > 19.0) return null;
  const rise = eOut(ramp(t, 16.5, 16.76));
  const checker = ramp(t, T[9] - 0.24, T[9] + 0.04);
  const step = (we(61) - ws(53)) / 5;
  return (
    <div style={{ ...fill }}>
      <div style={{ ...fill, transform: `translateY(${(1 - rise) * 820}px)` }}>
        {PUPPETS.map((p, i) => {
          const dt = ws(53) + i * step;
          const d = ramp(t, dt - 0.04, dt + 0.3);
          const sw = d > 0 ? Math.exp(-3.2 * (t - dt)) * Math.sin((t - dt) * 10) * 8 : 0;
          const x = 54 + i * 198;
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: x + 66, top: 520, width: 3, height: lerp(0, 398, eOut(d)), background: C.ink, transformOrigin: "50% 0", transform: `rotate(${sw * 0.25}deg)`, opacity: 0.85 }} />
              <div style={{ position: "absolute", left: x + 9, top: lerp(514, 916, eOut(d)), width: 116, display: "flex", justifyContent: "center", transform: `rotate(${sw}deg)`, opacity: d > 0 ? 1 : 0 }}>
                <Tag text={p.tag} hot={i === 4} />
              </div>
              <div style={{ position: "absolute", left: x + 66, top: 956, width: 2, height: lerp(0, 104, eOut(d)), background: C.ink, opacity: 0.4 }} />
              <div style={{ position: "absolute", left: x, top: 1058 + Math.sin(t * 2.6 + i) * 5, transform: "scale(1.2)", transformOrigin: "65px 0" }}>
                <Puppet color={p.c} seed={p.seed} />
              </div>
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 60, top: 1420, display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ fontFamily: MONO, fontSize: 19, color: C.sub, letterSpacing: "0.1em" }}>// one job, one method, each</div>
        </div>
        <div style={{ position: "absolute", left: 886, top: 1342, transform: `rotate(-7deg) scale(${eBack(ramp(t, ws(61) - 0.05, ws(61) + 0.2))})`, opacity: ramp(t, ws(61) - 0.05, ws(61) + 0.1) }}>
          <Stamp text="5/5" p={ramp(t, ws(61) - 0.05, ws(61) + 0.24)} size={96} rot={-7} />
        </div>
      </div>
      <Checker p={checker} color={C.paper} seed={3} />
    </div>
  );
};

/* ================================================================ 8 · it plugs straight into Claude (18.96 → 20.6) */
const Plug: React.FC<{ t: number }> = ({ t }) => {
  if (t < 18.96 || t > 20.62) return null;
  const inP = eInOut(ramp(t, ws(63) - 0.16, ws(63) + 0.18));
  const glow = ramp(t, ws(66) - 0.04, ws(66) + 0.24);
  const slide = eInOut(ramp(t, 20.3, 20.52));
  const spark = ramp(t, ws(66) + 0.02, ws(66) + 0.4);
  return (
    <div style={{ ...fill, opacity: 1 - ramp(slide, 0.75, 1) }}>
      <div style={{ position: "absolute", left: 96, top: 936 }}>
        <SkillsBox size={300} />
        <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 16, color: C.sub, letterSpacing: "0.08em", textAlign: "center" }}>54 skills · MIT</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path
          d={`M400 1000 C 480 ${1000 - 40 * inP} ${560 + 40 * inP} ${980 - 60 * inP} ${lerp(600, 676, inP)} ${lerp(1020, 960, inP)}`}
          fill="none"
          stroke={C.ink}
          strokeWidth={9}
          strokeLinecap="round"
        />
        <rect x={lerp(600, 676, inP) - 8} y={lerp(1020, 960, inP) - 20} width={56} height={40} rx={8} fill={C.white} stroke={C.ink} strokeWidth={4} />
        <rect x={lerp(646, 722, inP)} y={lerp(1032, 972, inP)} width={10} height={16} rx={3} fill={C.ink} />
      </svg>
      <div style={{ position: "absolute", left: 700, top: 812, transform: `scale(${lerp(1, 0.68, slide)}) translate(${-560 * slide}px, ${-190 * slide}px)`, transformOrigin: "130px 130px" }}>
        <ClaudeTile size={272} glow={glow} />
        {spark > 0 && spark < 1 ? (
          <svg width={400} height={400} style={{ position: "absolute", left: -64, top: -64, overflow: "visible" }}>
            {Array.from({ length: 10 }, (_, k) => (
              <line key={k} x1={200} y1={200} x2={200 + Math.cos((k / 10) * Math.PI * 2) * 150 * spark} y2={200 + Math.sin((k / 10) * Math.PI * 2) * 150 * spark} stroke={C.accent} strokeWidth={6} strokeLinecap="round" opacity={1 - spark} />
            ))}
          </svg>
        ) : null}
      </div>
      {glow > 0.4 ? (
        <div style={{ position: "absolute", left: 96, top: 1330, fontFamily: MONO, fontSize: 18, color: C.sub, letterSpacing: "0.08em", opacity: glow }}>// runs inside Claude, no separate app</div>
      ) : null}
    </div>
  );
};

/* ================================================================ 9 · and with Ootto it posts (20.3 → 23.5) */
const PostPhone: React.FC<{ t: number }> = ({ t }) => {
  const pressed = t >= ws(71);
  const posted = t >= ws(74) - 0.04;
  const grid = t >= ws(76) - 0.02;
  const spin = pressed && !posted ? (t * 3) % 1 : 0;
  return (
    <Phone w={380} h={716}>
      <div style={{ padding: "58px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 24, color: C.ink }}>{grid ? "Instagram" : "New post"}</span>
        <span style={{ fontFamily: MONO, fontSize: 15, color: C.sub }}>{grid ? "@haneefbuilds.ai" : "share"}</span>
      </div>
      {!grid ? (
        <>
          <div style={{ margin: "16px 20px 0", height: 312, borderRadius: 16, background: posted ? C.accent : C.peachLt, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", position: "relative" }}>
            {posted ? (
              <div style={{ textAlign: "center" }}>
                <IgGlyph size={110} color={C.white} />
                <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, color: C.white, marginTop: 10 }}>agency</div>
              </div>
            ) : (
              <div style={{ width: 150, height: 150, borderRadius: 26, border: `4px dashed ${C.accent}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width={64} height={64} viewBox="0 0 100 100"><circle cx={50} cy={50} r={30} fill="none" stroke={C.accent} strokeWidth={6} /><path d="M50 34 V66 M34 50 H66" stroke={C.accent} strokeWidth={6} /></svg>
              </div>
            )}
          </div>
          <div style={{ margin: "16px 22px 0", display: "flex", gap: 8 }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i === 0 ? C.accent : C.line }} />)}
          </div>
          <div style={{ margin: "22px 26px 0", height: 74, borderRadius: 37, background: posted ? C.dark : C.accent, color: C.white, fontFamily: DISPLAY, fontWeight: 800, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, transform: `scale(${1 - (pressed && !posted ? 0.05 : 0)})` }}>
            {posted ? "Posted ✓" : pressed ? (
              <span style={{ width: 30, height: 30, borderRadius: 15, border: "4px solid rgba(255,255,255,.4)", borderTopColor: C.white, display: "inline-block", transform: `rotate(${spin * 360}deg)` }} />
            ) : "Post"}
          </div>
        </>
      ) : (
        <>
          <div style={{ margin: "14px 18px 0", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, background: C.accent }} />
            <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 19 }}>haneefbuilds.ai</div>
          </div>
          <div style={{ margin: "12px 18px 0", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} style={{ height: 104, borderRadius: 8, background: i === 0 ? C.accent : i % 3 === 0 ? C.peach : C.peachLt, border: `2px solid ${i === 0 ? C.ink : "transparent"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {i === 0 ? <IgGlyph size={40} color={C.white} /> : null}
              </div>
            ))}
          </div>
          <div style={{ margin: "14px 20px 0", fontFamily: MONO, fontSize: 14, color: C.sub, letterSpacing: "0.06em" }}>posted by Ootto · auto-post</div>
        </>
      )}
    </Phone>
  );
};
const Ootto: React.FC<{ t: number }> = ({ t }) => {
  if (t < 20.3 || t > 23.6) return null;
  const tile = eOut(ramp(t, 20.3, 20.5));
  const robot = eBack(ramp(t, ws(69) - 0.05, ws(69) + 0.28));
  const phone = eOut(ramp(t, 20.42, 20.7));
  const grey = ramp(t, ws(76) - 0.02, 23.4);
  return (
    <div style={{ ...fill }}>
      <div style={{ ...fill, filter: `saturate(${1 - grey}) brightness(${1 - grey * 0.62})` }}>
        <div style={{ position: "absolute", left: lerp(140, 74, tile), top: lerp(622, 556, tile), transform: `scale(${lerp(0.92, 1, tile)})`, transformOrigin: "0 0", opacity: tile }}>
          <ClaudeTile size={196} />
        </div>
        <div style={{ position: "absolute", left: 52, top: 800, transform: `scale(${robot})`, opacity: robot > 0 ? 1 : 0, transformOrigin: "110px 120px" }}>
          <Robot t={t} />
          <div style={{ textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 32, color: C.white, background: C.accent, border: `3px solid ${C.ink}`, borderRadius: 12, marginTop: 4, padding: "2px 0" }}>Ootto</div>
          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
            <div style={{ background: C.dark, color: C.white, borderRadius: 22, padding: "6px 16px", fontFamily: MONO, fontSize: 15, letterSpacing: "0.08em" }}>AUTO-POST ON</div>
            <PaidChip />
          </div>
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: phone }}>
          <path d="M300 940 C 380 1010 420 960 470 900" fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="12 11" strokeDashoffset={-t * 70} />
          <path d="M420 1210 C 500 1160 520 1010 576 960" fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="12 11" strokeDashoffset={-t * 70} />
        </svg>
        <div style={{ position: "absolute", left: lerp(1080, 592, phone), top: 566 }}>
          <PostPhone t={t} />
        </div>
        <div style={{ position: "absolute", left: 70, top: 1470, fontFamily: MONO, fontSize: 18, color: C.sub, letterSpacing: "0.08em", opacity: ramp(t, 20.6, 20.9) }}>// the same skills, posting for you</div>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "#0B080E", opacity: grey * 0.86 }} />
    </div>
  );
};

/* ================================================================ 10 · boss of an Instagram agency (23.32 → 26.4) */
const ORBIT = [0, 1, 2, 3].map((i) => ({ a: (i / 4) * Math.PI * 2, seed: [7, 19, 33, 47][i] }));
const Boss: React.FC<{ t: number }> = ({ t }) => {
  if (t < 23.3 || t > 26.42) return null;
  const enter = eOut(ramp(t, 23.24, 23.58));
  const crown = ramp(t, ws(81) - 0.1, ws(81) + 0.1);
  const tower = ramp(t, ws(83) - 0.02, ws(83) + 0.46);
  const wave = ramp(t, T[12] - 0.2, T[12] + 0.2);
  return (
    <div style={{ ...fill, opacity: enter * (1 - ramp(wave, 0.75, 1)) }}>
      <NightBg t={t} dim={ramp(t, 23.4, 26.2) * 0.5} />
      <Projector t={t} p={enter} />
      <div style={{ position: "absolute", left: 380, top: 720, width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,214,170,.14), transparent)", opacity: enter }} />
      <Bust y={1030} s={1.3} />
      {/* the agency, rising in front of you and into the crown */}
      <div style={{ position: "absolute", left: 540 - 150, top: 548, transform: `scale(${lerp(0.06, 0.66, eOut(tower))})`, transformOrigin: "50% 100%", opacity: clamp(tower * 2) }}>
        <Tower floors={6} sign={1} lights={0.9} width={300} />
      </div>
      <Desk y={1188} />
      <BossPlate p={eOut(ramp(t, 23.5, 23.85))} y={1206} />
      {/* crown: lands on you, then becomes the tower's cap */}
      <div style={{ position: "absolute", left: 540 - 95, top: lerp(150, 656, eOut(clamp(crown))) - tower * 18, opacity: clamp(crown * 2.4), transform: `rotate(${Math.sin(t * 2) * 2}deg) scale(${1 + tower * 0.06})`, transformOrigin: "50% 100%" }}>
        <Crown size={190} />
      </div>
      {ORBIT.map((o, i) => {
        const bob = Math.sin(t * 1.6 + i * 1.4) * 8;
        const pos = [[252, 846], [828, 846], [300, 1058], [780, 1058]][i];
        return (
          <div key={i} style={{ position: "absolute", left: pos[0] - 28, top: pos[1] + bob - 28, opacity: clamp(tower * 2) * 0.95 }}>
            <Avatar seed={o.seed} size={56} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, textAlign: "center", fontFamily: MONO, fontSize: 19, letterSpacing: "0.16em", color: "#A697A8", opacity: enter }}>// 54 specialists · one boss</div>
    </div>
  );
};

/* ================================================================ 11 · CTA: Comment AGENCY (26.22 → end) */
const Cta: React.FC<{ t: number }> = ({ t }) => {
  if (t < 26.06) return null;
  const typed = "AGENCY".slice(0, Math.floor(ramp(t, 25.99, ws(87) - 0.02) * 6));
  const slam = ramp(t, ws(87) - 0.04, ws(87) + 0.2);
  const press = ramp(t, ws(87) - 0.02, ws(87) + 0.12);
  const sent = eBack(ramp(t, ws(90) - 0.05, ws(90) + 0.24));
  const night = ramp(t, 28.52, 29.16);
  const ig = ramp(t, 28.74, 29.2);
  return (
    <div style={{ ...fill }}>
      <div style={{ ...fill, opacity: 1 - night }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 512, textAlign: "left", paddingLeft: 64 }}>
          <div style={{ display: "inline-block", transform: `scale(${lerp(1.7, 1, eOut(slam))}) rotate(${(1 - eOut(slam)) * -3}deg)`, transformOrigin: "0 50%", opacity: clamp(slam * 3) }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 152, lineHeight: 1, letterSpacing: "-0.05em", color: C.accent }}>AGENCY</div>
            <div style={{ height: 9, background: C.accent, marginTop: 2, width: "100%", transformOrigin: "0 50%", transform: `scaleX(${eOut(slam)})` }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 62, top: 796, transform: `translateY(${(1 - eOut(slam)) * 40}px)` }}>
          <CommentCard typed={typed} send={press} press={press} w={912} />
        </div>
        <div style={{ position: "absolute", left: 90, top: 1026, transform: `scale(${sent})`, transformOrigin: "0 0", opacity: clamp(sent * 2) }}>
          <DMBubble w={604} link={ramp(t, ws(90), ws(90) + 0.2)} />
        </div>
      </div>
      {/* the reference's dark vignette outro */}
      <div style={{ ...fill, background: "#0B080E", opacity: night }} />
      <div style={{ ...fill, background: "radial-gradient(closest-side at 50% 46%, transparent 24%, rgba(0,0,0,.8) 86%)", opacity: night * 0.9 }} />
      <div style={{ position: "absolute", left: 62, right: 62, bottom: 186, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 18, letterSpacing: "0.14em", color: night > 0.5 ? "#9F95A0" : C.sub, opacity: 0.9 }}>
        <span>@HANEEFBUILDS.AI</span>
        <span>NOT AFFILIATED WITH OOTTO</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, opacity: ig }}>
        <div style={{ width: 170, height: 170, borderRadius: 44, background: C.white, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${eBack(clamp(ig))})` }}>
          <IgGlyph size={120} color={C.accent} />
        </div>
        <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: "0.24em", color: "#C7BBC4" }}>@HANEEFBUILDS.AI</div>
      </div>
    </div>
  );
};

/* ================================================================ camera + picture */
/** [t, scale, dx, dy] — a slow, continuous camera. It never stops, and never crops the safe area. */
const CAMK: [number, number, number, number][] = [
  [0, 1.05, 0, 6], [1.4, 1.0, 0, 0], [3.1, 1.03, 0, -8], [3.5, 1.0, 0, 0],
  [5.0, 1.02, 0, 0], [5.4, 1.0, 0, 0], [6.6, 1.03, -6, 6], [8.0, 1.05, 0, 10],
  [8.3, 1.0, 0, 0], [9.2, 1.02, 0, 0], [11.9, 1.0, 0, 0], [13.9, 1.03, 0, -6],
  [16.5, 1.0, 0, 0], [18.4, 1.02, 0, 4], [19.2, 1.0, 0, 0], [20.6, 1.02, 0, 0],
  [23.3, 1.0, 0, 0], [26.1, 1.03, 0, 0], [29.7, 1.07, 0, -12],
];
const camera = (t: number) => {
  let i = 0;
  while (i < CAMK.length - 1 && t > CAMK[i + 1][0]) i++;
  const a = CAMK[i];
  const b = CAMK[Math.min(i + 1, CAMK.length - 1)];
  const p = eInOut(clamp((t - a[0]) / Math.max(0.001, b[0] - a[0])));
  return { s: lerp(a[1], b[1], p), x: lerp(a[2], b[2], p), y: lerp(a[3], b[3], p) };
};

const Picture: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = Math.max(0, G.findIndex((_, i) => t < (i + 1 < G.length ? T[i + 1] : 1e9)));
  const cam = camera(t);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.paper }}>
      <div style={{ ...fill, transformOrigin: "540px 960px", transform: `scale(${cam.s}) translate(${cam.x}px, ${cam.y}px)` }}>
        <Build t={t} />
        <Name t={t} />
        <Team54 t={t} />
        <Team t={t} />
        <Strategist t={t} />
        <Desks t={t} />
        <Inbox t={t} />
        <Methods t={t} />
        <Plug t={t} />
        <Ootto t={t} />
        <Boss t={t} />
        <Cta t={t} />
        <WaveWipe p={ramp(t, T[12] - 0.22, T[12] + 0.18)} color={C.accent} />
      </div>
      <Chrome left={CHROME[k][0]} right={CHROME[k][1]} t={t} a={T[k]} />
      <Headline t={t} />
    </AbsoluteFill>
  );
};

const PaperLayer: React.FC = () => <Paper drift={(useCurrentFrame() / FPS) * 12} />;

export type CsoProps = { music?: "ttb" | "none" };

/** One interval per spoken line, so the song can duck under the voice (0 = speaking, 1 = gap). */
const SPEECH = Array.from(new Set(WORDLIST.map((w) => w.phrase))).map((p) => {
  const w = WORDLIST.filter((x) => x.phrase === p);
  return [w[0].start - 0.08, w[w.length - 1].end + 0.16] as const;
});
const duck = (t: number) => {
  let d = 1;
  for (const [a, b] of SPEECH) d = Math.min(d, 1 - clamp(Math.min((t - a + 0.12) / 0.12, (b + 0.12 - t) / 0.12)));
  return d;
};

export const CsoReel: React.FC<CsoProps> = ({ music = "ttb" }) => (
  <AbsoluteFill style={{ background: C.paper }}>
    <PaperLayer />
    <CameraMotionBlur shutterAngle={180} samples={16}>
      <Picture />
    </CameraMotionBlur>
    <Audio src={staticFile("cso/voiceover.mp3")} />
    {music === "ttb" ? (
      <Audio src={staticFile(`cso/music/${BED.sfx}.wav`)} volume={(f) => BED.vol * lerp(0.38, 1, duck(f / FPS)) * Math.min(1, f / 8) * Math.min(1, ((BED.len - f / FPS) * FPS) / 24)} />
    ) : null}
    {cues().map((c, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(c.t * FPS))} durationInFrames={Math.round((c.len ?? 2) * FPS)}>
        <Audio src={staticFile(`cso/sfx/${c.sfx}.wav`)} volume={c.vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

/* keep the linter honest about anchors that are intentionally referenced by scenes */
void SLAM;
void SLAM;
/* no unused-import noise for the shared helpers the scenes use */
void MONO;
