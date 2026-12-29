import React from "react";
import { C, MONO, DISPLAY, clamp, eBack, eOut, lerp, ramp } from "./lib";

/**
 * Illustration kit for the Content Skills reel, in the reference's look: ink outlines (3 px #1A1A1E), flat
 * orange-peach fills, cream panels, mono micro-labels. All original drawings; every prop is a pure function of its
 * inputs so scenes can animate them from t.
 */

const STROKE = { stroke: C.ink, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/* ------------------------------------------------------------------ paper background with × marks */
export const Paper: React.FC<{ drift?: number }> = ({ drift = 0 }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(175deg, ${C.paper} 0%, ${C.paper2} 100%)`, overflow: "hidden" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <pattern id="xmarks" width={120} height={120} patternUnits="userSpaceOnUse" patternTransform={`translate(${drift * 0.3} ${drift})`}>
          <path d="M28 30 l10 10 M38 30 l-10 10 M88 86 l8 8 M96 86 l-8 8" stroke="#E0B8A6" strokeWidth={2} strokeLinecap="round" opacity={0.55} />
        </pattern>
      </defs>
      <rect width={1080} height={1920} fill="url(#xmarks)" />
    </svg>
  </div>
);

/* ------------------------------------------------------------------ micro chrome (scene tags like the reference) */
export const Chrome: React.FC<{ left: string; right: string; t: number; a: number }> = ({ left, right, t, a }) => {
  const p = ramp(t, a - 0.4, a + 0.25);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 70, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 22, letterSpacing: "0.08em", color: C.sub, opacity: 0.85 * p }}>
      <span>// {left}</span>
      <span>{right}</span>
    </div>
  );
};

/* ------------------------------------------------------------------ crane + tower ("Instagram agency") */
export const Tower: React.FC<{ floors: number; sign: number; lights: number; width?: number }> = ({ floors, sign, lights, width = 420 }) => {
  const fh = 82;
  const rows = 6;
  return (
    <svg width={width + 40} height={rows * fh + 200} viewBox={`0 0 ${width + 40} ${rows * fh + 200}`} style={{ overflow: "visible" }}>
      {/* sign */}
      <g opacity={clamp(sign * 2)} transform={`translate(${width / 2 + 20 - 150} ${10 + (1 - eOut(sign)) * -60})`}>
        <rect x={0} y={0} width={300} height={96} rx={10} fill={C.dark} {...STROKE} />
        <text x={150} y={42} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill={C.white} letterSpacing="0.04em">INSTAGRAM</text>
        <text x={150} y={78} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill={C.white} letterSpacing="0.04em">AGENCY</text>
        <circle cx={-6} cy={14} r={10} fill={C.accent} {...STROKE} />
      </g>
      {Array.from({ length: rows }, (_, r) => {
        const idx = rows - 1 - r; // floors stack from the bottom
        const p = clamp(floors - idx);
        if (p <= 0) return null;
        const y = 120 + r * fh;
        return (
          <g key={r} transform={`translate(20 ${y - (1 - eOut(p)) * 260})`} opacity={clamp(p * 3)}>
            <rect x={0} y={0} width={width} height={fh} fill={C.white} {...STROKE} />
            {Array.from({ length: 4 }, (_, c) => {
              const lit = (r * 4 + c) * 0.618 % 1 < lights;
              return <rect key={c} x={22 + c * ((width - 44) / 4)} y={16} width={(width - 44) / 4 - 20} height={fh - 32} rx={6} fill={lit ? C.accent : C.peachLt} {...STROKE} strokeWidth={2.5} />;
            })}
          </g>
        );
      })}
      <line x1={-40} y1={120 + rows * fh} x2={width + 80} y2={120 + rows * fh} {...STROKE} />
    </svg>
  );
};

export const Crane: React.FC<{ hookY: number; swing: number }> = ({ hookY, swing }) => (
  <svg width={720} height={1100} viewBox="0 0 720 1100" style={{ overflow: "visible" }}>
    {/* mast */}
    <rect x={560} y={120} width={44} height={612} fill="none" {...STROKE} />
    {Array.from({ length: 10 }, (_, i) => (
      <path key={i} d={`M560 ${120 + i * 60} L604 ${180 + i * 60} M604 ${120 + i * 60} L560 ${180 + i * 60}`} {...STROKE} strokeWidth={2} />
    ))}
    {/* jib */}
    <rect x={40} y={92} width={640} height={28} fill="none" {...STROKE} />
    {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${40 + i * 40} 120 L${60 + i * 40} 92 L${80 + i * 40} 120`} {...STROKE} strokeWidth={2} fill="none" />)}
    <rect x={560} y={70} width={60} height={50} fill={C.accent} {...STROKE} />
    {/* cable + hook */}
    <g transform={`rotate(${swing} 200 120)`}>
      <line x1={200} y1={120} x2={200} y2={hookY} {...STROKE} strokeWidth={2.5} />
      <path d={`M200 ${hookY} q0 22 -16 22 q-12 0 -12 -12`} fill="none" {...STROKE} />
    </g>
  </svg>
);

/* ------------------------------------------------------------------ progress bar "build ... COMPLETE" */
export const BuildBar: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ width: 640, fontFamily: MONO, fontSize: 20, color: C.sub }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
      <span>// build</span>
      <span style={{ color: p >= 1 ? C.accent : C.sub, fontWeight: 700 }}>{p >= 1 ? "COMPLETE ✓" : `${Math.round(p * 100)}%`}</span>
    </div>
    <div style={{ height: 14, borderRadius: 7, background: C.line, overflow: "hidden" }}>
      <div style={{ width: `${clamp(p) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${C.peach}, ${C.accent})` }} />
    </div>
  </div>
);

/* ------------------------------------------------------------------ price tag + rubber stamp */
export const PriceTag: React.FC<{ text: string }> = ({ text }) => (
  <svg width={180} height={130} viewBox="0 0 180 130">
    <path d="M30 20 H160 V110 H30 L6 65 Z" fill={C.white} {...STROKE} />
    <circle cx={34} cy={65} r={7} fill={C.paper} {...STROKE} />
    <text x={98} y={78} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill={C.ink}>{text}</text>
  </svg>
);

export const Stamp: React.FC<{ text: string; p: number; size?: number; rot?: number }> = ({ text, p, size = 120, rot = -14 }) => {
  if (p <= 0) return null;
  const s = lerp(2.4, 1, eOut(clamp(p * 1.4)));
  return (
    <div
      style={{
        display: "inline-block",
        padding: `${size * 0.08}px ${size * 0.2}px`,
        border: `${size * 0.06}px solid ${C.accent}`,
        borderRadius: size * 0.1,
        color: C.accent,
        fontFamily: DISPLAY,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: "0.06em",
        lineHeight: 1,
        transform: `rotate(${rot}deg) scale(${s})`,
        opacity: clamp(p * 4) * 0.92,
        mixBlendMode: "multiply",
      }}
    >
      {text}
    </div>
  );
};

/* ------------------------------------------------------------------ split-flap board */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const SplitFlap: React.FC<{ lines: string[]; t: number; a: number; per?: number }> = ({ lines, t, a, per = 0.05 }) => (
  <div style={{ background: C.dark, borderRadius: 26, padding: "34px 30px", border: `3px solid ${C.ink}`, boxShadow: "0 30px 60px rgba(30,20,10,.35)" }}>
    <div style={{ fontFamily: MONO, fontSize: 18, color: "#9C968E", marginBottom: 18, letterSpacing: "0.1em" }}>// LOBBY</div>
    {lines.map((line, li) => (
      <div key={li} style={{ display: "flex", gap: 10, marginBottom: li < lines.length - 1 ? 14 : 0 }}>
        {line.split("").map((ch, ci) => {
          const settle = a + (li * line.length + ci) * per + 0.25;
          const done = t >= settle;
          const g = done ? ch : GLYPHS[Math.floor((t * 37 + ci * 7 + li * 13) % 26)];
          const flip = done ? 1 - ramp(t, settle, settle + 0.08) : (t * 20) % 1;
          return (
            <div key={ci} style={{ width: 74, height: 100, borderRadius: 10, background: "#2A2730", border: `2px solid #3A3640`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
              <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: done && li === 1 ? C.accent : C.white, transform: `scaleY(${1 - flip * 0.7})` }}>{ch === " " ? "" : g}</span>
              <div style={{ position: "absolute", left: 0, right: 0, top: 49, height: 2, background: "#141216" }} />
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ avatars (procedural, deterministic) */
const SKIN = ["#F2C9A8", "#E3A982", "#C98B62", "#9C6644", "#704A31", "#F5D6BF"];
const HAIR = ["#1A1A1E", "#3B2618", "#6B4226", "#C47A2C", "#8A8780", "#2D2D44"];
const SHIRT = [C.accent, "#3E8E5E", "#D9A63A", "#3E6EA8", "#7B5BB0", C.peach];
export const Avatar: React.FC<{ seed: number; size?: number; ring?: string; shirt?: boolean }> = ({ seed, size = 80, ring, shirt }) => {
  const r = (k: number) => Math.floor(((Math.sin(seed * 91.7 + k * 13.3) + 1) / 2) * 1000);
  const skin = SKIN[r(1) % SKIN.length];
  const hair = HAIR[r(2) % HAIR.length];
  const style = r(3) % 4;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <circle cx={50} cy={50} r={46} fill={ring ?? C.white} {...STROKE} />
      {shirt && <path d="M18 92 Q50 64 82 92" fill={SHIRT[r(4) % SHIRT.length]} {...STROKE} />}
      <circle cx={50} cy={48} r={24} fill={skin} {...STROKE} />
      {style === 0 && <path d="M26 44 Q28 20 50 20 Q72 20 74 44 Q64 32 50 32 Q36 32 26 44 Z" fill={hair} {...STROKE} />}
      {style === 1 && <path d="M26 46 Q24 18 50 18 Q76 18 74 46 L74 56 Q68 36 50 34 Q32 36 26 56 Z" fill={hair} {...STROKE} />}
      {style === 2 && <path d="M28 40 Q32 22 50 22 Q68 22 72 40 Z" fill={hair} {...STROKE} />}
      {style === 3 && <circle cx={50} cy={20} r={10} fill={hair} {...STROKE} />}
      <circle cx={42} cy={50} r={2.6} fill={C.ink} />
      <circle cx={58} cy={50} r={2.6} fill={C.ink} />
      <path d="M43 59 Q50 64 57 59" fill="none" {...STROKE} strokeWidth={2.5} />
    </svg>
  );
};

/* ------------------------------------------------------------------ chips, cards */
export const AIChip: React.FC<{ size?: number }> = ({ size = 110 }) => (
  <div style={{ width: size, height: size * 0.7, background: C.dark, borderRadius: 14, border: `3px solid ${C.ink}`, color: C.white, fontFamily: DISPLAY, fontWeight: 800, fontSize: size * 0.32, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, transform: "rotate(-8deg)" }}>
    AI <span style={{ color: C.accent }}>✱</span>
  </div>
);

export const Card: React.FC<{ w: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, style, children }) => (
  <div style={{ width: w, height: h, background: C.white, borderRadius: 26, border: `3px solid ${C.ink}`, boxShadow: `8px 10px 0 ${C.ink}`, padding: 26, boxSizing: "border-box", position: "relative", ...style }}>{children}</div>
);

export const GitIcon: React.FC<{ size?: number; color?: string }> = ({ size = 40, color = C.ink }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx={6} cy={5} r={2.4} fill="none" stroke={color} strokeWidth={2} />
    <circle cx={6} cy={19} r={2.4} fill="none" stroke={color} strokeWidth={2} />
    <circle cx={18} cy={8} r={2.4} fill="none" stroke={color} strokeWidth={2} />
    <path d="M6 7.5 V16.5 M18 10.5 C18 15 9 13 6.8 16.8" fill="none" stroke={color} strokeWidth={2} />
  </svg>
);

export const Lock: React.FC<{ open: number; size?: number }> = ({ open, size = 90 }) => {
  const o = clamp(open);
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" style={{ overflow: "visible" }}>
      <g transform={`translate(${o * 10} ${-o * 6}) rotate(${o * 34} 42 26)`}>
        <path d="M18 26 V17 Q18 7 30 7 Q42 7 42 17 V26" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      </g>
      <rect x={12} y={24} width={36} height={30} rx={7} fill={o > 0.5 ? C.accent : C.dark} stroke={C.ink} strokeWidth={3} />
      <circle cx={30} cy={37} r={4} fill={C.white} />
    </svg>
  );
};

/* ------------------------------------------------------------------ ID badge on a lanyard */
export const Badge: React.FC<{ role: string; sub: string; seed: number }> = ({ role, sub, seed }) => (
  <div style={{ width: 250, background: C.white, border: `3px solid ${C.ink}`, borderRadius: 18, overflow: "hidden", boxShadow: `6px 8px 0 ${C.ink}` }}>
    <div style={{ background: C.dark, color: C.white, fontFamily: MONO, fontSize: 16, padding: "8px 14px", letterSpacing: "0.1em" }}>ID · AGENCY</div>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: 16 }}>
      <Avatar seed={seed} size={110} ring={C.peachLt} shirt />
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, marginTop: 10, color: C.ink, letterSpacing: "0.02em" }}>{role}</div>
      <div style={{ fontFamily: MONO, fontSize: 16, color: C.sub }}>// {sub}</div>
      <div style={{ display: "flex", gap: 3, marginTop: 12 }}>
        {Array.from({ length: 22 }, (_, i) => <div key={i} style={{ width: (i * 7) % 3 === 0 ? 5 : 3, height: 34, background: C.ink }} />)}
      </div>
    </div>
  </div>
);

/* ------------------------------------------------------------------ trend card with a rising line */
export const TrendCard: React.FC<{ p: number; tag: number }> = ({ p, tag }) => {
  const pts = [0, 0.15, 0.1, 0.32, 0.25, 0.55, 0.48, 0.9];
  const n = Math.max(2, Math.floor(pts.length * clamp(p)));
  const d = pts.slice(0, n).map((y, i) => `${i ? "L" : "M"}${20 + i * 44} ${170 - y * 130}`).join(" ");
  return (
    <Card w={380} h={300}>
      <div style={{ fontFamily: MONO, fontSize: 16, color: C.sub }}>// your niche</div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 34, color: C.ink }}>TRENDS</div>
      <svg width={340} height={190} style={{ position: "absolute", left: 20, bottom: 14, overflow: "visible" }}>
        <path d={d} fill="none" stroke={C.accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        {p > 0.95 && <path d="M328 40 l-26 -2 m26 2 l-8 24" stroke={C.accent} strokeWidth={6} strokeLinecap="round" />}
      </svg>
      {tag > 0 && (
        <div style={{ position: "absolute", left: 100, top: 120, background: C.dark, color: C.white, fontFamily: DISPLAY, fontWeight: 700, fontSize: 26, padding: "8px 18px", borderRadius: 22, transform: `scale(${eBack(clamp(tag))}) rotate(-4deg)` }}>#yourniche</div>
      )}
    </Card>
  );
};

/* ------------------------------------------------------------------ job cards hanging on strings */
export const JobCard: React.FC<{ role: string; kind: "hook" | "script" | "edit"; p: number; t: number }> = ({ role, kind, p, t }) => (
  <div style={{ width: 280, height: 470, background: C.white, border: `3px solid ${C.ink}`, borderRadius: 20, overflow: "hidden", boxShadow: `6px 8px 0 ${C.ink}`, position: "relative" }}>
    <div style={{ background: kind === "hook" ? C.dark : C.accent, color: C.white, fontFamily: DISPLAY, fontWeight: 800, fontSize: 26, textAlign: "center", padding: "14px 0", letterSpacing: "0.04em" }}>{role}</div>
    {kind === "hook" && (
      <svg width={274} height={380} style={{ position: "absolute", left: 0, top: 60 }}>
        <line x1={137} y1={0} x2={137} y2={160 + Math.sin(t * 4) * 6} {...STROKE} />
        <path d={`M137 ${160 + Math.sin(t * 4) * 6} q0 40 -26 40 q-22 0 -22 -22`} fill="none" {...STROKE} strokeWidth={5} />
        <g opacity={p} transform={`translate(${60} ${205 + Math.sin(t * 4) * 6}) rotate(-6)`}>
          <rect width={150} height={46} rx={10} fill={C.peachLt} {...STROKE} />
          <text x={75} y={31} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={20}>"Stop scrolling"</text>
        </g>
        {[300, 318, 336].map((y) => <path key={y} d={`M20 ${y} q30 -10 60 0 t60 0 t60 0 t60 0`} fill="none" stroke={C.peach} strokeWidth={3} />)}
      </svg>
    )}
    {kind === "script" && (
      <div style={{ padding: 22 }}>
        <div style={{ fontFamily: MONO, fontSize: 16, color: C.accent, marginBottom: 14 }}>SCENE 1</div>
        {[1, 0.8, 0.95, 0.6, 0.85, 0.7].map((w, i) => (
          <div key={i} style={{ height: 12, borderRadius: 6, background: C.ink, marginBottom: 16, width: `${w * 100 * clamp(p * 6 - i)}%` }} />
        ))}
        <svg width={80} height={80} style={{ position: "absolute", right: 30, bottom: 40, transform: `translate(${-Math.sin(t * 9) * 8}px, 0) rotate(-35deg)` }}>
          <rect x={30} y={0} width={18} height={64} fill={C.accent} {...STROKE} />
          <path d="M30 64 L39 80 L48 64 Z" fill={C.peachLt} {...STROKE} />
        </svg>
      </div>
    )}
    {kind === "edit" && (
      <div style={{ padding: 18 }}>
        <div style={{ height: 150, borderRadius: 12, background: C.peachLt, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Avatar seed={7} size={100} />
        </div>
        {[C.accent, "#3E8E5E", C.dark].map((c, i) => (
          <div key={i} style={{ display: "flex", gap: 6, marginTop: 16 }}>
            {Array.from({ length: 4 }, (_, k) => (
              <div key={k} style={{ flex: 1 + ((k + i) % 3), height: 26, borderRadius: 6, background: c, opacity: clamp(p * 5 - (i * 4 + k) * 0.25) }} />
            ))}
          </div>
        ))}
        <div style={{ position: "absolute", top: 230, left: 18 + clamp(p) * 230, width: 4, height: 150, background: C.accent }} />
      </div>
    )}
  </div>
);

/* ------------------------------------------------------------------ phone with comments */
export const Phone: React.FC<{ w?: number; h?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w = 380, h = 760, children, style }) => (
  <div style={{ width: w, height: h, background: C.dark, borderRadius: 54, padding: 14, boxShadow: `10px 12px 0 ${C.ink}`, boxSizing: "border-box", position: "relative", ...style }}>
    <div style={{ width: "100%", height: "100%", background: C.white, borderRadius: 42, overflow: "hidden", position: "relative" }}>{children}</div>
    <div style={{ position: "absolute", left: w / 2 - 50, top: 26, width: 100, height: 26, borderRadius: 13, background: C.dark }} />
  </div>
);

export const Comment: React.FC<{ seed: number; text: string; p: number; hot?: boolean }> = ({ seed, text, p, hot }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", opacity: clamp(p * 3), transform: `translateY(${(1 - eOut(clamp(p))) * 30}px)` }}>
    <Avatar seed={seed} size={50} />
    <div style={{ background: hot ? C.peachLt : "#F3F1EE", border: hot ? `2px solid ${C.accent}` : "2px solid transparent", borderRadius: 16, padding: "10px 14px", fontFamily: DISPLAY, fontWeight: 600, fontSize: 22, color: C.ink }}>{text}</div>
  </div>
);

/* ------------------------------------------------------------------ puppets (team members on strings) */
export const Puppet: React.FC<{ color: string; seed: number }> = ({ color, seed }) => (
  <svg width={130} height={230} viewBox="0 0 130 230" style={{ overflow: "visible" }}>
    <rect x={40} y={200} width={18} height={26} rx={9} fill={color} stroke={C.ink} strokeWidth={3} />
    <rect x={72} y={200} width={18} height={26} rx={9} fill={color} stroke={C.ink} strokeWidth={3} />
    <rect x={20} y={92} width={90} height={114} rx={42} fill={color} stroke={C.ink} strokeWidth={3} />
    <rect x={4} y={104} width={17} height={62} rx={8} fill={color} stroke={C.ink} strokeWidth={3} />
    <rect x={109} y={104} width={17} height={62} rx={8} fill={color} stroke={C.ink} strokeWidth={3} />
    <g transform="translate(25 6)">
      <Avatar seed={seed} size={80} />
    </g>
  </svg>
);

export const Tag: React.FC<{ text: string; hot?: boolean }> = ({ text, hot }) => (
  <div style={{ background: hot ? C.accent : C.dark, color: C.white, fontFamily: DISPLAY, fontWeight: 800, fontSize: 22, padding: "8px 14px", borderRadius: 10, border: `3px solid ${C.ink}`, letterSpacing: "0.04em" }}>{text}</div>
);

/* ------------------------------------------------------------------ Claude tile, plug, robot */
export const ClaudeTile: React.FC<{ size?: number; glow?: number }> = ({ size = 240, glow = 0 }) => (
  <div style={{ width: size, height: size, background: C.white, borderRadius: size * 0.16, border: `3px solid ${C.ink}`, boxShadow: `8px 10px 0 ${C.ink}, 0 0 ${glow * 80}px ${glow * 20}px rgba(226,105,74,${0.35 * glow})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 100 100">
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={46} y={8} width={8} height={40} rx={4} fill={C.accent} transform={`rotate(${i * 30} 50 50)`} />
      ))}
    </svg>
    <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: size * 0.15, color: C.ink, marginTop: size * 0.02 }}>Claude</div>
  </div>
);

export const SkillsBox: React.FC<{ size?: number }> = ({ size = 230 }) => (
  <div style={{ width: size, height: size * 0.82, background: C.dark, borderRadius: 22, border: `3px solid ${C.ink}`, padding: 18, boxSizing: "border-box", boxShadow: `8px 10px 0 ${C.ink}` }}>
    <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: size * 0.1, color: C.white }}>Content Skills</div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 5, marginTop: 14 }}>
      {Array.from({ length: 54 }, (_, i) => <div key={i} style={{ width: size * 0.06, height: size * 0.06, borderRadius: 3, background: i % 7 === 0 ? C.accent : "#4A4650" }} />)}
    </div>
  </div>
);

export const Robot: React.FC<{ t: number }> = ({ t }) => (
  <svg width={200} height={240} viewBox="0 0 200 240" style={{ overflow: "visible" }}>
    <line x1={100} y1={18} x2={100} y2={40} {...STROKE} />
    <circle cx={100} cy={14} r={8} fill={C.accent} {...STROKE} />
    <rect x={30} y={40} width={140} height={110} rx={30} fill={C.white} {...STROKE} />
    <rect x={52} y={64} width={96} height={56} rx={20} fill={C.dark} {...STROKE} />
    {[78, 122].map((x) => <circle key={x} cx={x} cy={92} r={Math.sin(t * 3) > 0.96 ? 2 : 9} fill={C.accent} />)}
    <rect x={60} y={156} width={80} height={60} rx={16} fill={C.peachLt} {...STROKE} />
    <circle cx={100} cy={186} r={10} fill={C.accent} {...STROKE} />
  </svg>
);

/* ------------------------------------------------------------------ the YOU node */
export const YouNode: React.FC<{ size?: number }> = ({ size = 110 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: C.dark, border: `3px solid ${C.ink}`, color: C.white, fontFamily: DISPLAY, fontWeight: 800, fontSize: size * 0.28, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `5px 6px 0 ${C.ink}` }}>YOU</div>
);
