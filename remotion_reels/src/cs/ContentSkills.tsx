import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  AIChip, Avatar, Badge, BuildBar, Card, Chrome, ClaudeTile, Comment, Crane, GitIcon, JobCard, Lock, Paper, Phone,
  PriceTag, Puppet, Robot, SkillsBox, SplitFlap, Stamp, Tag, Tower, TrendCard, YouNode,
} from "./Art";
import { C, DISPLAY, FPS, MONO, WORDLIST, clamp, eBack, eIn, eInOut, eOut, lerp, ramp, we, ws } from "./lib";
import { ACCENT, BED, CHROME, END, G, T, cues } from "./script";

/**
 * Content Skills reel. The reference's paper/peach illustrated look and its 13 headline groups, rebuilt with the
 * brand-spec-ad-reel motion system: the camera never stops and every shot exits with the motion the next one continues
 * (push-in, flip, burst, collapse-to-node, whip-pan, tilt, shared element, pull-back, squash). All times come from the
 * spoken words (word indices in script.tsx).
 */

const fill: React.CSSProperties = { position: "absolute", inset: 0 };

/* ================================================================ headline (reference style, top-left) */
const Headline: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.max(0, G.findIndex((g, i) => t < (i + 1 < G.length ? ws(G[i + 1]) - 0.12 : 1e9)));
  const a = G[k];
  const b = k + 1 < G.length ? G[k + 1] : WORDLIST.length;
  const out = k + 1 < G.length ? ramp(t, ws(G[k + 1]) - 0.22, ws(G[k + 1]) - 0.12) : 0;
  return (
    <div style={{ position: "absolute", left: 64, right: 64, top: 150, transform: `translateY(${-eIn(out) * 60}px)`, opacity: 1 - out }}>
      <div style={{ display: "flex", flexWrap: "wrap", columnGap: 18, rowGap: 0, fontFamily: DISPLAY, fontSize: 74, lineHeight: 1.12, letterSpacing: "-0.03em" }}>
        {WORDLIST.slice(a, b).map((w, j) => {
          const i = a + j;
          const p = ramp(t, w.start - 0.03, w.start + 0.15);
          const acc = ACCENT.has(i);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontWeight: acc ? 500 : 700,
                fontStyle: acc ? "italic" : "normal",
                color: acc ? C.accent : C.ink,
                opacity: clamp(p * 2.5),
                transform: `translateX(${(1 - eOut(p)) * 90}px) scaleX(${1 + (1 - eOut(p)) * 0.4})`,
                transformOrigin: "left center",
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ================================================================ 0. crane builds the agency → FREE stamp → push into the sign */
const Build: React.FC<{ t: number }> = ({ t }) => {
  if (t > T[1] + 0.12) return null;
  const floors = lerp(0, 6, eInOut(ramp(t, 0.1, ws(6) - 0.05)));
  const sign = ramp(t, ws(6) - 0.1, ws(6) + 0.3);
  const push = eIn(ramp(t, T[1] - 0.32, T[1] + 0.05));
  const tag = ramp(t, ws(8) - 0.05, ws(8) + 0.35);
  const dolly = 1 + 0.06 * ramp(t, 0, T[1]);
  return (
    <div style={{ ...fill, transformOrigin: "540px 760px", transform: `scale(${dolly * (1 + push * 4.5)}) translateY(${push * 120}px)` }}>
      <div style={{ position: "absolute", left: 250, top: 520 }}>
        <Crane hookY={lerp(180, 360, (Math.sin(t * 3) + 1) / 2)} swing={Math.sin(t * 2.2) * 3} />
      </div>
      <div style={{ position: "absolute", left: 300, top: 640 }}>
        <Tower floors={floors} sign={sign} lights={0.5 * ramp(t, 0.6, ws(10))} />
      </div>
      <div style={{ position: "absolute", left: 220, top: 1560 }}>
        <BuildBar p={ramp(t, 0.1, ws(6) + 0.2)} />
      </div>
      <div style={{ position: "absolute", left: 700, top: 820, transformOrigin: "20px 0", transform: `rotate(${(1 - eOut(tag)) * -70 + Math.sin(t * 5) * 4 * tag}deg)`, opacity: tag > 0 ? 1 : 0 }}>
        <div style={{ width: 2, height: 60, background: C.ink, marginLeft: 20 }} />
        <PriceTag text="$$$$" />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010 }}>
        <Stamp text="FREE" p={ramp(t, ws(10) - 0.04, ws(10) + 0.25)} size={150} />
      </div>
    </div>
  );
};

/* ================================================================ 1. split-flap board (the sign, pushed in) → flips into the counter */
const Name: React.FC<{ t: number }> = ({ t }) => {
  if (t < T[1] - 0.05 || t > T[2] + 0.05) return null;
  const settle = eOut(ramp(t, T[1] - 0.05, T[1] + 0.35));
  const flip = eIn(ramp(t, T[2] - 0.26, T[2]));
  const tag = ramp(t, ws(13) + 0.25, ws(13) + 0.6);
  return (
    <div style={{ ...fill, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 160 }}>
      <div style={{ transform: `scale(${lerp(2.4, 1.3, settle)}) perspective(1200px) rotateX(${flip * 88}deg)`, opacity: clamp(settle * 3) }}>
        <SplitFlap lines={["CONTENT", " SKILLS"]} t={t} a={T[1]} per={0.045} />
        <div style={{ position: "absolute", right: 60, bottom: -66, transformOrigin: "50% 0", transform: `rotate(${(1 - eOut(tag)) * 50 + Math.sin(t * 4) * 3}deg)`, opacity: tag > 0 ? 1 : 0 }}>
          <div style={{ background: C.accent, color: C.white, fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, padding: "10px 22px", borderRadius: 12, border: `3px solid ${C.ink}`, transform: "rotate(-6deg)" }}>NOW OPEN</div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================ 2+3. counter 0→54 → bursts into 54 avatars → GitHub card, lock opens */
const GRID = Array.from({ length: 54 }, (_, i) => ({ x: (i % 9) * 98, y: Math.floor(i / 9) * 98, d: Math.hypot((i % 9) - 4, Math.floor(i / 9) - 2.5) }));
const Team54: React.FC<{ t: number }> = ({ t }) => {
  if (t < T[2] - 0.02 || t > T[4] + 0.05) return null;
  const count = Math.round(54 * eOut(ramp(t, T[2], T[2] + 0.6)));
  const flipIn = eOut(ramp(t, T[2] - 0.02, T[2] + 0.2));
  const burst = ramp(t, ws(17) - 0.1, ws(17) + 0.5);
  const lift = eInOut(ramp(t, T[3] - 0.15, T[3] + 0.35));
  const card = eOut(ramp(t, T[3] - 0.05, T[3] + 0.4));
  const unlock = eOut(ramp(t, ws(19) - 0.05, ws(19) + 0.25));
  const collapse = eIn(ramp(t, T[4] - 0.3, T[4]));
  const drift = (t - T[2]) * 10;
  return (
    <div style={{ ...fill, transformOrigin: "540px 620px", transform: `scale(${1 - collapse * 0.94}) translateY(${-drift}px)`, opacity: 1 - ramp(collapse, 0.8, 1) }}>
      {/* the counter */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", opacity: 1 - burst, transform: `perspective(1200px) rotateX(${(1 - flipIn) * -88}deg) scale(${1 + burst * 0.6})` }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 400, lineHeight: 1, color: C.accent, letterSpacing: "-0.06em" }}>{count}</div>
        <div style={{ fontFamily: MONO, fontSize: 32, letterSpacing: "0.3em", color: C.ink }}>AI SPECIALISTS</div>
      </div>
      <div style={{ position: "absolute", left: 760, top: 700, transform: `scale(${eBack(ramp(t, ws(16) - 0.05, ws(16) + 0.3))})` }}>
        <AIChip size={150} />
      </div>
      {/* the 54 avatars burst out of the number */}
      <div style={{ position: "absolute", left: 540 - 441, top: lerp(760, 470, lift), transformOrigin: "441px 294px", transform: `scale(${lerp(1, 0.78, lift)})` }}>
        {GRID.map((g, i) => {
          const p = ramp(burst, g.d * 0.08, g.d * 0.08 + 0.45);
          return (
            <div key={i} style={{ position: "absolute", left: lerp(441 - 45, g.x, eOut(p)), top: lerp(294 - 45, g.y, eOut(p)), opacity: clamp(p * 3), transform: `scale(${0.4 + 0.6 * eBack(p)})` }}>
              <Avatar seed={i + 3} size={90} />
            </div>
          );
        })}
      </div>
      {/* GitHub repo card */}
      <div style={{ position: "absolute", left: 120, top: lerp(1960, 1060, card) }}>
        <Card w={840} h={520}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <GitIcon size={46} />
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, color: C.ink }}>Content Skills</div>
            <div style={{ fontFamily: MONO, fontSize: 20, border: `2px solid ${C.ink}`, borderRadius: 16, padding: "2px 12px" }}>Public</div>
          </div>
          <div style={{ marginTop: 24, fontFamily: MONO, fontSize: 28, lineHeight: 1.6, color: C.ink }}>
            {["strategist/", "hook-writer/", "scripter/", "editor/", "comment-manager/"].map((f, i) => (
              <div key={f} style={{ opacity: ramp(t, T[3] + 0.1 + i * 0.07, T[3] + 0.25 + i * 0.07) }}>
                <span style={{ color: C.accent }}>▣</span> {f}
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", right: 60, top: 150 }}>
            <Lock open={unlock} size={130} />
          </div>
          <div style={{ position: "absolute", left: 180, top: 200 }}>
            <Stamp text="OPEN SOURCE" p={ramp(t, ws(19) + 0.08, ws(19) + 0.35)} size={86} rot={-10} />
          </div>
        </Card>
        <div style={{ marginTop: 34, display: "inline-flex", alignItems: "center", gap: 14, background: C.dark, color: C.white, borderRadius: 40, padding: "16px 30px", fontFamily: DISPLAY, fontWeight: 700, fontSize: 36, transform: `scale(${eBack(ramp(t, ws(21) - 0.05, ws(21) + 0.3))})` }}>
          <GitIcon size={40} color={C.white} /> on GitHub
        </div>
      </div>
    </div>
  );
};

/* ================================================================ 4+5. YOU node → whole team → strategist badge + trends → whip left */
const MEMBERS = [0, 1, 2, 3, 4].map((i) => ({ x: 110 + i * 190, seed: [11, 23, 5, 31, 17][i] }));
const Team: React.FC<{ t: number }> = ({ t }) => {
  if (t < T[4] - 0.05 || t > T[6] + 0.05) return null;
  const node = eBack(ramp(t, T[4] - 0.05, T[4] + 0.3));
  const lines = eOut(ramp(t, ws(25) - 0.1, ws(25) + 0.4));
  const pick = ramp(t, ws(28) - 0.05, ws(28) + 0.2);
  const drop = ramp(t, ws(28), ws(28) + 0.7);
  const trend = eOut(ramp(t, ws(30) - 0.05, ws(30) + 0.35));
  const whip = eIn(ramp(t, T[6] - 0.32, T[6] + 0.02));
  const dolly = 1 + 0.05 * ramp(t, T[4], T[6]);
  // damped pendulum for the lanyard badge
  const swing = drop > 0 ? Math.exp(-4 * (t - ws(28))) * Math.sin((t - ws(28)) * 11) * 28 : 0;
  return (
    <div style={{ ...fill, transformOrigin: "540px 900px", transform: `translateX(${-1300 * whip}px) scale(${dolly})` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {MEMBERS.map((m, i) => {
          const p = clamp(lines * 1.4 - i * 0.1);
          const x = lerp(540, m.x + 70, p);
          return <path key={i} d={`M540 640 C540 700 ${x} 680 ${x} ${lerp(640, 760, p)}`} fill="none" stroke={C.ink} strokeWidth={3} opacity={p > 0 ? 1 : 0} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 540 - 60, top: 540, transform: `scale(${node})` }}>
        <YouNode size={120} />
      </div>
      {MEMBERS.map((m, i) => {
        const p = ramp(lines, 0.2 + i * 0.12, 0.5 + i * 0.12);
        return (
          <div key={i} style={{ position: "absolute", left: m.x, top: 760, opacity: clamp(p * 3), transform: `scale(${(0.5 + 0.5 * eBack(p)) * (i === 0 ? 1 + 0.12 * pick : 1)})` }}>
            <Avatar seed={m.seed} size={140} ring={i === 0 && pick > 0 ? C.peach : undefined} />
          </div>
        );
      })}
      {drop > 0 && (
        <div style={{ position: "absolute", left: 120, top: 900, transformOrigin: "60px 0", transform: `translateY(${(1 - eOut(clamp(drop * 2))) * -300}px) rotate(${swing}deg)` }}>
          <svg width={140} height={130} style={{ display: "block" }}>
            <path d="M40 0 L70 120 L100 0" fill="none" stroke={C.accent} strokeWidth={6} />
          </svg>
          <div style={{ marginTop: -10 }}>
            <Badge role="STRATEGIST" sub="finds trends" seed={MEMBERS[0].seed} />
          </div>
        </div>
      )}
      <div style={{ position: "absolute", left: lerp(1200, 560, trend), top: 1080, transform: `rotate(${(1 - trend) * 8}deg)` }}>
        <TrendCard p={ramp(t, ws(30), ws(33) + 0.4)} tag={ramp(t, ws(36) - 0.05, ws(36) + 0.3)} />
        <svg width={120} height={120} style={{ position: "absolute", left: 250 + Math.sin(t * 3) * 20, top: 140, overflow: "visible", opacity: trend }}>
          <circle cx={50} cy={50} r={34} fill="rgba(255,255,255,.4)" stroke={C.ink} strokeWidth={5} />
          <path d="M75 75 L105 105" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

/* ================================================================ 6. the desks: hook writer, scripter, editor hang in → whip left */
const DESKS: { role: string; kind: "hook" | "script" | "edit"; w: number }[] = [
  { role: "HOOK WRITER", kind: "hook", w: 38 },
  { role: "SCRIPTER", kind: "script", w: 41 },
  { role: "EDITOR", kind: "edit", w: 43 },
];
const Desks: React.FC<{ t: number }> = ({ t }) => {
  if (t < T[6] - 0.34 || t > T[7] + 0.05) return null;
  const enter = eOut(ramp(t, T[6] - 0.32, T[6] + 0.05));
  const whip = eIn(ramp(t, T[7] - 0.32, T[7] + 0.02));
  return (
    <div style={{ ...fill, transform: `translateX(${1300 * (1 - enter) - 1300 * whip}px)` }}>
      {DESKS.map((d, i) => {
        const p = ramp(t, ws(d.w) - 0.12, ws(d.w) + 0.3);
        const sw = p > 0 ? Math.exp(-3.5 * (t - ws(d.w) + 0.12)) * Math.sin((t - ws(d.w)) * 9) * 10 : 0;
        return (
          <div key={d.role} style={{ position: "absolute", left: 46 + i * 336, top: 470, transformOrigin: "140px -60px", transform: `translateY(${(1 - eOut(p)) * -900}px) rotate(${sw}deg)`, opacity: p > 0 ? 1 : 0.25 }}>
            <div style={{ width: 3, height: 140, background: C.ink, margin: "0 auto" }} />
            <div style={{ width: 22, height: 22, borderRadius: 11, background: C.accent, border: `3px solid ${C.ink}`, margin: "-4px auto 0" }} />
            <div style={{ marginTop: 6 }}>
              <JobCard role={d.role} kind={d.kind} p={ramp(t, ws(d.w), ws(d.w) + 1.2)} t={t} />
            </div>
          </div>
        );
      })}
      {/* empty desk outlines until each card arrives, like the reference's numbered slots */}
      {DESKS.map((d, i) =>
        t < ws(d.w) - 0.12 ? (
          <div key={i} style={{ position: "absolute", left: 46 + i * 336, top: 625, width: 280, height: 470, border: `3px dashed ${C.line}`, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 60, color: C.line }}>
            0{i + 1}
          </div>
        ) : null,
      )}
    </div>
  );
};

/* ================================================================ 7. phone: comments → comment manager → DMs → LEADS → zoom out */
const COMMENTS = [
  { seed: 41, text: "how do I get this?" },
  { seed: 42, text: "need this!" },
  { seed: 43, text: "link please 🙏" },
  { seed: 44, text: "this is insane" },
];
const Inbox: React.FC<{ t: number }> = ({ t }) => {
  if (t < T[7] - 0.34 || t > T[8] + 0.05) return null;
  const enter = eOut(ramp(t, T[7] - 0.32, T[7] + 0.1));
  const mgr = eBack(ramp(t, ws(46) - 0.05, ws(46) + 0.3));
  const dm = eBack(ramp(t, ws(49) - 0.05, ws(49) + 0.3));
  const leads = eBack(ramp(t, ws(51) - 0.05, ws(51) + 0.3));
  const out = eInOut(ramp(t, T[8] - 0.32, T[8] + 0.05));
  return (
    <div style={{ ...fill, transformOrigin: "540px 1000px", transform: `translateX(${1300 * (1 - enter)}px) scale(${1 - out * 0.55}) translateY(${-out * 700}px)`, opacity: 1 - ramp(out, 0.6, 1) }}>
      <div style={{ position: "absolute", left: 70, top: 520 }}>
        <Phone w={430} h={860}>
          <div style={{ padding: "70px 20px 10px", display: "flex", alignItems: "center", gap: 10, fontFamily: DISPLAY, fontWeight: 700, fontSize: 22 }}>
            <Avatar seed={9} size={40} /> your post
          </div>
          <div style={{ margin: "6px 20px", height: 230, borderRadius: 18, background: C.peachLt, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70 }}>📷</div>
          <div style={{ fontFamily: MONO, fontSize: 18, color: C.sub, padding: "10px 24px" }}>Comments</div>
          {COMMENTS.map((c, i) => (
            <Comment key={i} seed={c.seed} text={c.text} p={ramp(t, T[7] + 0.05 + i * 0.22, T[7] + 0.35 + i * 0.22)} hot={dm > 0.5 && i < 3} />
          ))}
        </Phone>
      </div>
      <div style={{ position: "absolute", left: 560, top: 560, transform: `scale(${mgr}) rotate(4deg)` }}>
        <Card w={420} h={200} style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Avatar seed={52} size={120} ring={C.peachLt} />
          <div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, color: C.ink, lineHeight: 1 }}>COMMENT</div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, color: C.accent, lineHeight: 1.1 }}>MANAGER</div>
            <div style={{ fontFamily: MONO, fontSize: 16, color: C.sub, marginTop: 6 }}>// answers comments</div>
          </div>
        </Card>
      </div>
      <div style={{ position: "absolute", left: 600, top: 840, transform: `scale(${dm}) rotate(-3deg)` }}>
        <div style={{ width: 360, background: C.dark, color: C.white, borderRadius: 24, border: `3px solid ${C.ink}`, padding: 26, boxShadow: `8px 10px 0 ${C.ink}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: DISPLAY, fontWeight: 800, fontSize: 40 }}>✉ DMs</div>
          <div style={{ marginTop: 14, display: "inline-block", background: C.accent, borderRadius: 14, padding: "6px 16px", fontFamily: DISPLAY, fontWeight: 700, fontSize: 24 }}>Sent ✓ ×3</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 610, top: 1110, transform: `scale(${leads}) rotate(2deg)` }}>
        <div style={{ width: 340, height: 200, position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 150, height: 50, background: C.accent, borderRadius: "16px 16px 0 0", border: `3px solid ${C.ink}` }} />
          <div style={{ position: "absolute", left: 0, top: 36, width: 340, height: 164, background: C.accent, borderRadius: 18, border: `3px solid ${C.ink}`, boxShadow: `8px 10px 0 ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 54, color: C.white, letterSpacing: "0.04em" }}>
            LEADS +{Math.round(3 * clamp(leads))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================ 8. playbooks: each puppet gets its own tag on a string → strings pull up */
const PUPPETS = [
  { c: C.accent, seed: 11, tag: "TRENDS" },
  { c: "#3E8E5E", seed: 23, tag: "HOOKS" },
  { c: "#D9A63A", seed: 5, tag: "SCRIPTS" },
  { c: "#3E6EA8", seed: 31, tag: "EDITS" },
  { c: "#7B5BB0", seed: 17, tag: "DMs" },
];
const Playbooks: React.FC<{ t: number }> = ({ t }) => {
  if (t < T[8] - 0.34 || t > T[9] + 0.05) return null;
  const rise = eOut(ramp(t, T[8] - 0.32, T[8] + 0.2));
  const lift = eIn(ramp(t, T[9] - 0.3, T[9] + 0.02));
  const step = (we(61) - ws(53)) / 5;
  return (
    <div style={{ ...fill, transform: `translateY(${(1 - rise) * 900 - lift * 1500}px)` }}>
      {PUPPETS.map((p, i) => {
        const dt = ws(53) + i * step;
        const d = ramp(t, dt - 0.05, dt + 0.35);
        const sw = d > 0 ? Math.exp(-3 * (t - dt)) * Math.sin((t - dt) * 10) * 9 : 0;
        const x = 50 + i * 200;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x + 64, top: 0, width: 3, height: lerp(0, 760, eOut(d)), background: C.ink, transformOrigin: "50% 0", transform: `rotate(${sw * 0.3}deg)` }} />
            <div style={{ position: "absolute", left: x + 64 - 60, top: lerp(-200, 760, eOut(d)), width: 130, display: "flex", justifyContent: "center", transform: `rotate(${sw}deg)`, opacity: d > 0 ? 1 : 0 }}>
              <Tag text={p.tag} hot={i === 4} />
            </div>
            <div style={{ position: "absolute", left: x, top: 1060 + Math.sin(t * 3 + i) * 6 }}>
              <Puppet color={p.c} seed={p.seed} />
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ================================================================ 9+10. plug into Claude → Claude slides left (shared element) → Ootto posts */
const Power: React.FC<{ t: number }> = ({ t }) => {
  if (t < T[9] - 0.34 || t > T[11] + 0.05) return null;
  const drop = eOut(ramp(t, T[9] - 0.32, T[9] + 0.2));
  const plug = eInOut(ramp(t, ws(63) - 0.15, ws(63) + 0.15));
  const glow = ramp(t, ws(66) - 0.05, ws(66) + 0.3) * (1 - ramp(t, T[10], T[10] + 0.5) * 0.6);
  const slide = eInOut(ramp(t, T[10] - 0.2, T[10] + 0.3)); // Claude moves to the left; the box leaves
  const robot = eBack(ramp(t, T[10] + 0.05, T[10] + 0.4));
  const phone = eOut(ramp(t, T[10] + 0.15, T[10] + 0.5));
  const posted = t >= ws(74);
  const press = ramp(t, ws(71), ws(71) + 0.25);
  const out = eInOut(ramp(t, T[11] - 0.32, T[11] + 0.05));
  const spark = ramp(t, ws(63) + 0.1, ws(63) + 0.45);
  return (
    <div style={{ ...fill, transformOrigin: "760px 1100px", transform: `scale(${1 - out * 0.75})`, opacity: 1 - ramp(out, 0.7, 1) }}>
      {/* Content Skills box + cable */}
      <div style={{ position: "absolute", left: lerp(90, -600, slide), top: lerp(-700, 1180, drop), transform: `rotate(${(1 - drop) * -10}deg)` }}>
        <SkillsBox size={300} />
        <svg width={420} height={120} style={{ position: "absolute", left: 290, top: 80, overflow: "visible" }}>
          <path d={`M0 40 C 120 40 ${lerp(140, 200, plug)} 90 ${lerp(250, 330, plug)} 60`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <rect x={lerp(250, 330, plug) - 6} y={42} width={50} height={38} rx={6} fill={C.white} stroke={C.ink} strokeWidth={3} />
          {spark > 0 && spark < 1 && [0, 1, 2, 3, 4, 5].map((k) => (
            <line key={k} x1={385} y1={61} x2={385 + Math.cos(k) * 60 * spark} y2={61 + Math.sin(k) * 60 * spark} stroke={C.accent} strokeWidth={6} strokeLinecap="round" opacity={1 - spark} />
          ))}
        </svg>
      </div>
      {/* Claude tile: plug target, then slides left to feed Ootto */}
      <div style={{ position: "absolute", left: lerp(700, 80, slide), top: lerp(1080, 760, slide), transform: `scale(${lerp(1, 0.75, slide)})`, transformOrigin: "0 0" }}>
        <ClaudeTile size={260} glow={glow} />
      </div>
      {/* Ootto robot + phone */}
      <div style={{ position: "absolute", left: 300, top: 1180, transform: `scale(${robot})`, opacity: robot > 0 ? 1 : 0 }}>
        <Robot t={t} />
        <div style={{ textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 36, color: C.white, background: C.accent, borderRadius: 14, border: `3px solid ${C.ink}`, marginTop: 6, padding: "4px 0" }}>Ootto</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: phone }}>
        <path d="M290 950 C 400 1050 380 1150 420 1180" fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="14 12" strokeDashoffset={-t * 80} />
        <path d="M520 1300 C 600 1250 640 1180 690 1120" fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="14 12" strokeDashoffset={-t * 80} />
      </svg>
      <div style={{ position: "absolute", left: lerp(1200, 650, phone), top: 700 }}>
        <Phone w={360} h={720}>
          <div style={{ padding: "70px 22px 0", fontFamily: DISPLAY, fontWeight: 800, fontSize: 28, color: C.ink, textAlign: "center" }}>New post</div>
          <div style={{ margin: 22, height: 300, borderRadius: 18, background: posted ? C.accent : C.peachLt, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90 }}>📷</div>
          <div style={{ margin: "0 40px", height: 70, borderRadius: 35, background: posted ? C.dark : C.accent, color: C.white, fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - Math.sin(press * Math.PI) * 0.12})` }}>
            {posted ? "Posted ✓" : "Post"}
          </div>
        </Phone>
      </div>
    </div>
  );
};

/* ================================================================ 11. pull back to the finished agency, crown lands on YOU */
const Boss: React.FC<{ t: number }> = ({ t }) => {
  if (t < T[11] - 0.34 || t > T[12] + 0.05) return null;
  const pull = eOut(ramp(t, T[11] - 0.32, T[11] + 0.35));
  const crown = ramp(t, ws(81) - 0.12, ws(81) + 0.15);
  const squash = eIn(ramp(t, T[12] - 0.3, T[12] - 0.02));
  return (
    <div style={{ ...fill, transformOrigin: "540px 1100px", transform: `scale(${lerp(2.2, 1, pull) * (1 + 0.04 * ramp(t, T[11], T[12]))}) scaleY(${1 - squash * 0.97}) scaleX(${1 + squash * 0.2})`, opacity: clamp(pull * 3) }}>
      <div style={{ position: "absolute", left: 300, top: 760 }}>
        <Tower floors={6} sign={1} lights={0.5} />
      </div>
      <div style={{ position: "absolute", left: 540 - 70, top: 560 }}>
        <YouNode size={140} />
      </div>
      <svg width={180} height={120} style={{ position: "absolute", left: 540 - 90, top: lerp(-200, 470, eOut(clamp(crown))), overflow: "visible" }}>
        <path d="M20 100 L10 30 L55 65 L90 10 L125 65 L170 30 L160 100 Z" fill={C.accent} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      {MEMBERS.map((m, i) => (
        <div key={i} style={{ position: "absolute", left: [70, 860, 60, 870, 465][i], top: [900, 900, 1260, 1260, 1600][i], transform: `scale(${eBack(ramp(t, T[11] + 0.1 + i * 0.06, T[11] + 0.4 + i * 0.06))})` }}>
          <Avatar seed={m.seed} size={130} shirt />
        </div>
      ))}
    </div>
  );
};

/* ================================================================ 12. CTA: comment box types AGENCY → slam → link sent */
const Cta: React.FC<{ t: number }> = ({ t }) => {
  if (t < T[12] - 0.06) return null;
  const burst = eOut(ramp(t, T[12] - 0.04, T[12] + 0.25));
  const typed = "AGENCY".slice(0, Math.floor(ramp(t, ws(86) + 0.1, ws(87) - 0.02) * 6));
  const slam = ramp(t, ws(87) - 0.02, ws(87) + 0.22);
  const sent = eBack(ramp(t, ws(90) - 0.05, ws(90) + 0.3));
  const credit = ramp(t, we(93), we(93) + 0.4);
  return (
    <div style={{ ...fill, transformOrigin: "540px 1000px", transform: `scaleY(${lerp(0.03, 1, burst)}) scale(${1 + 0.05 * ramp(t, ws(87), END)})` }}>
      <div style={{ position: "absolute", left: 90, top: 560 }}>
        <Card w={900} h={300}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: DISPLAY, fontWeight: 700, fontSize: 28 }}>
            <Avatar seed={9} size={60} /> @haneefbuilds.ai <span style={{ color: C.sub, fontWeight: 500 }}>· comments</span>
          </div>
          <div style={{ marginTop: 34, height: 110, borderRadius: 55, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", padding: "0 36px", fontFamily: DISPLAY, fontWeight: 800, fontSize: 52, color: C.ink }}>
            {typed}
            <span style={{ color: C.accent, opacity: Math.floor(t * 4) % 2 ? 1 : 0.2 }}>|</span>
            <div style={{ marginLeft: "auto", width: 80, height: 80, borderRadius: 40, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", color: C.white, fontSize: 40 }}>➤</div>
          </div>
        </Card>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", opacity: clamp(slam * 3), transform: `scale(${lerp(2.6, 1, eOut(slam))}) rotate(${(1 - eOut(slam)) * -6}deg)` }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 200, color: C.white, background: C.accent, padding: "0 40px", borderRadius: 30, border: `5px solid ${C.ink}`, boxShadow: `12px 14px 0 ${C.ink}`, letterSpacing: "-0.03em" }}>AGENCY</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", transform: `scale(${sent})` }}>
        <div style={{ background: C.white, border: `3px solid ${C.ink}`, borderRadius: 40, padding: "16px 34px", fontFamily: DISPLAY, fontWeight: 800, fontSize: 38, boxShadow: `6px 8px 0 ${C.ink}` }}>
          link sent <span style={{ color: C.green }}>✓</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", fontFamily: MONO, fontSize: 26, letterSpacing: "0.18em", color: C.sub, opacity: credit }}>@HANEEFBUILDS.AI</div>
    </div>
  );
};

/* ================================================================ picture + sound */
const Picture: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = Math.max(0, G.findIndex((_, i) => t < (i + 1 < G.length ? T[i + 1] : 1e9)));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* the paper is drawn outside CameraMotionBlur (see ContentSkills): 16 blended 8-bit samples band a subtle gradient */}
      <div style={{ ...fill, transform: "translateY(110px)" }}>
      <Build t={t} />
      <Name t={t} />
      <Team54 t={t} />
      <Team t={t} />
      <Desks t={t} />
      <Inbox t={t} />
      <Playbooks t={t} />
      <Power t={t} />
      <Boss t={t} />
      <Cta t={t} />
      </div>
      <Chrome left={CHROME[k][0]} right={CHROME[k][1]} t={t} a={T[k]} />
      <Headline t={t} />
    </AbsoluteFill>
  );
};

const PaperLayer: React.FC = () => <Paper drift={(useCurrentFrame() / FPS) * 14} />;

export type CsProps = { music?: "bed" | "ref" | "ttb" };

/** Speech intervals (one per spoken line) so a music track can duck under the voice. */
const SPEECH = Array.from(new Set(WORDLIST.map((w) => w.phrase))).map((p) => {
  const w = WORDLIST.filter((x) => x.phrase === p);
  return [w[0].start - 0.08, w[w.length - 1].end + 0.15] as const;
});
const duck = (t: number) => {
  let d = 1;
  for (const [a, b] of SPEECH) d = Math.min(d, 1 - clamp(Math.min((t - a + 0.12) / 0.12, (b + 0.12 - t) / 0.12)));
  return d;
};

export const ContentSkills: React.FC<CsProps> = ({ music = "bed" }) => (
  <AbsoluteFill style={{ background: C.paper }}>
    <PaperLayer />
    <CameraMotionBlur shutterAngle={180} samples={16}>
      <Picture />
    </CameraMotionBlur>
    <Audio src={staticFile("cs/voiceover.mp3")} />
    {music === "bed" ? (
      <Audio src={staticFile("cs/sfx/bed.wav")} volume={(f) => BED.vol * Math.min(1, f / 10)} />
    ) : (
      // ref = Tech House vibes cut, ttb = Tick Tick Boom instrumental; both duck about -8 dB under the voice
      <Audio src={staticFile(`cs/music/bed_${music}.wav`)} volume={(f) => (music === "ttb" ? 0.34 : 0.4) * lerp(0.4, 1, duck(f / FPS))} />
    )}
    {cues().map((c, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(c.t * FPS))} durationInFrames={Math.round((c.len ?? 2) * FPS)}>
        <Audio src={staticFile(`cs/sfx/${c.sfx}.wav`)} volume={c.vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

