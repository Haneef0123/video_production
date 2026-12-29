import React from "react";
import { C, DISPLAY, MONO, clamp, eBack, eOut, lerp } from "./lib";

/* ------------------------------------------------------------------ the agency blueprint (a phone-shaped building) */
export const Blueprint: React.FC<{ w?: number; h?: number; fill: number; t: number }> = ({ w = 330, h = 620, fill, t }) => {
  const cols = 3;
  const rows = 6;
  const inner = 20;
  const gw = (w - inner * 2 - 10 * (cols - 1)) / cols;
  const gh = (h - inner * 2 - 10 * (rows - 1) - 54) / rows;
  return (
    <div style={{ width: w, height: h, position: "relative", background: C.white, border: `3px solid ${C.ink}`, borderRadius: 44, boxShadow: `10px 12px 0 ${C.ink}` }}>
      <div style={{ position: "absolute", left: w / 2 - 42, top: 14, width: 84, height: 16, borderRadius: 8, background: C.ink }} />
      {Array.from({ length: cols * rows }, (_, i) => {
        const p = clamp(fill * (cols * rows) - i);
        if (p <= 0) return null;
        const c = i % cols;
        const r = Math.floor(i / cols);
        const lit = i % 4 === 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: inner + c * (gw + 10),
              top: 44 + r * (gh + 10),
              width: gw,
              height: gh,
              borderRadius: 8,
              background: lit ? C.accent : C.peachLt,
              border: `2px solid ${C.ink}`,
              transform: `scale(${eBack(clamp(p))})`,
              opacity: clamp(p * 3),
            }}
          >
            <div style={{ position: "absolute", left: 8, top: 8, right: 8, height: 3, borderRadius: 2, background: lit ? "rgba(255,255,255,.7)" : C.peach }} />
            <div style={{ position: "absolute", left: 8, bottom: 8, width: 10, height: 10, borderRadius: 5, border: `2px solid ${C.ink}`, opacity: 0.5 }} />
          </div>
        );
      })}
      {/* scaffolding ticks */}
      <div style={{ position: "absolute", right: -26, top: 80, width: 22, height: 300, borderTop: `2px dashed ${C.ink}`, borderRight: `2px dashed ${C.ink}`, opacity: 0.25 }} />
      <div style={{ position: "absolute", left: 12, right: 12, bottom: 14, height: 4, borderRadius: 2, background: C.line, opacity: 0.8 }}>
        <div style={{ width: `${clamp(fill) * 100}%`, height: "100%", borderRadius: 2, background: C.accent }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, textAlign: "center", fontFamily: MONO, fontSize: 13, letterSpacing: "0.18em", color: C.sub }}>
        {Math.round(clamp(fill) * 100)}%
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ a small sign that drops onto the roof */
export const AgencySign: React.FC<{ p: number; w?: number }> = ({ p, w = 380 }) => (
  <div
    style={{
      width: w,
      background: C.dark,
      border: `3px solid ${C.ink}`,
      borderRadius: 12,
      padding: "12px 8px 14px",
      boxShadow: `8px 10px 0 ${C.ink}`,
      transform: `translateY(${(1 - eOut(clamp(p))) * -90}px) scale(${lerp(0.9, 1, eOut(clamp(p)))})`,
      opacity: clamp(p * 2),
    }}
  >
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 31, color: C.white, textAlign: "center", letterSpacing: "0.06em", lineHeight: 1.05 }}>INSTAGRAM</div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 31, color: C.white, textAlign: "center", letterSpacing: "0.06em", lineHeight: 1.1 }}>AGENCY</div>
    <div style={{ position: "absolute", marginTop: -46, marginLeft: 14, width: 18, height: 18, borderRadius: 9, background: C.accent, border: `3px solid ${C.ink}` }} />
  </div>
);

/* ------------------------------------------------------------------ hanging price tag */
export const Tag4: React.FC<{ text: string; w?: number }> = ({ text, w = 190 }) => (
  <svg width={w} height={130} viewBox="0 0 190 130" style={{ overflow: "visible" }}>
    <path d="M34 18 H170 V112 H34 L6 65 Z" fill={C.white} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
    <circle cx={38} cy={65} r={7} fill={C.paper} stroke={C.ink} strokeWidth={3} />
    <text x={104} y={79} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={38} fill={C.ink}>{text}</text>
  </svg>
);

/* ------------------------------------------------------------------ checker dissolve (outgoing scene breaks into squares) */
export const Checker: React.FC<{ p: number; cols?: number; rows?: number; color?: string; seed?: number }> = ({
  p, cols = 10, rows = 18, color = C.paper, seed = 0,
}) => {
  const sw = 1080 / cols;
  const sh = 1920 / rows;
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const d = (c / cols) * 0.55 + (r / rows) * 0.45;
        const jitter = ((seed * 37 + i * 17) % 11) / 40;
        const local = clamp((p - (d * 0.7 + jitter)) / 0.3);
        if (local >= 1) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c * sw,
              top: r * sh,
              width: sw + 1,
              height: sh + 1,
              background: color,
              transform: `scale(${1 - local}) rotate(${local * 30}deg)`,
              opacity: 1 - local,
            }}
          />        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ night office: projector cone, bust, desk, BOSS plate */
export const NightBg: React.FC<{ t: number; dim?: number }> = ({ t, dim = 0 }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% 30%, #241B28 0%, #140F19 55%, #0B080E 100%)`, overflow: "hidden" }}>
    {Array.from({ length: 70 }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: (i * 137) % 1080, top: (i * 251) % 1920, width: 3, height: 3, borderRadius: 2, background: "#6E5A78", opacity: 0.25 + 0.2 * Math.sin(t * 1.3 + i) }} />
    ))}
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(closest-side at 50% 52%, rgba(0,0,0,${0.15 + dim * 0.5}) 40%, rgba(0,0,0,${0.55 + dim * 0.4}) 100%)` }} />
  </div>
);

export const Projector: React.FC<{ t: number; p?: number }> = ({ t, p = 1 }) => (
  <svg width={1080} height={1400} style={{ position: "absolute", left: 0, top: 120, opacity: p, overflow: "visible" }}>
    <defs>
      <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFF3E4" stopOpacity={0.26} />
        <stop offset="70%" stopColor="#FFF3E4" stopOpacity={0.08} />
        <stop offset="100%" stopColor="#FFF3E4" stopOpacity={0} />
      </linearGradient>
    </defs>
    <path d="M486 0 L594 0 L830 1120 L250 1120 Z" fill="url(#cone)" />
    <path d="M486 0 L594 0 L830 1120 L250 1120 Z" fill="none" stroke="#FFE9D2" strokeOpacity={0.14} strokeWidth={2} />
  </svg>
);

export const Bust: React.FC<{ x?: number; y?: number; s?: number }> = ({ x = 540, y = 980, s = 1 }) => (
  <svg width={360} height={420} viewBox="0 0 360 420" style={{ position: "absolute", left: x - 180, top: y - 300, transform: `scale(${s})`, overflow: "visible" }}>
    <path d="M180 96 C214 96 232 126 232 166 C232 196 220 216 210 224 L210 250 C210 262 232 268 252 278 L330 322 C350 334 356 352 352 374 L344 420 L16 420 L8 374 C4 352 10 334 30 322 L108 278 C128 268 150 262 150 250 L150 224 C140 216 128 196 128 166 C128 126 146 96 180 96 Z" fill="#0D0A11" stroke="#4A3B52" strokeWidth={3} />
    <path d="M180 100 C200 100 214 118 220 146" fill="none" stroke="#8A6E7E" strokeWidth={3} opacity={0.5} />
  </svg>
);

export const Desk: React.FC<{ x?: number; y?: number; w?: number }> = ({ x = 540, y = 1210, w = 700 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y, width: w }}>
    <div style={{ height: 26, background: "#3A2A24", border: "3px solid #0B080E", borderRadius: 6, boxShadow: "0 0 40px rgba(255,200,150,.12)" }} />
    <div style={{ height: 10, background: "#2A1E1A" }} />
    <div style={{ position: "absolute", left: 40, top: 36, width: w - 80, height: 150, background: "#241A17", border: "3px solid #0B080E", borderRadius: 4 }} />
    <div style={{ position: "absolute", left: 70, top: 62, width: 120, height: 46, background: "#33241D", border: "2px solid #4A3B52", borderRadius: 4 }} />
    <div style={{ position: "absolute", right: 70, top: 62, width: 120, height: 46, background: "#33241D", border: "2px solid #4A3B52", borderRadius: 4 }} />
  </div>
);

export const BossPlate: React.FC<{ p: number; x?: number; y?: number }> = ({ p, x = 540, y = 1236 }) => (
  <div style={{ position: "absolute", left: x - 150, top: y, width: 300, height: 74, borderRadius: 8, background: "linear-gradient(180deg,#F6D27A,#C99B3C)", border: "3px solid #2A1B08", boxShadow: `0 ${10 * clamp(p)}px ${26 * clamp(p)}px rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.5)`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${lerp(0.6, 1, eBack(clamp(p)))})`, opacity: clamp(p * 2) }}>
    <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, letterSpacing: "0.34em", color: "#2A1B08", paddingLeft: "0.34em" }}>BOSS</span>
  </div>
);

export const Crown: React.FC<{ size?: number }> = ({ size = 190 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 190 137" style={{ overflow: "visible" }}>
    <defs>
      <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFE9A8" />
        <stop offset="55%" stopColor="#F0C75E" />
        <stop offset="100%" stopColor="#B98A2C" />
      </linearGradient>
    </defs>
    <path d="M14 118 L6 34 L52 70 L95 12 L138 70 L184 34 L176 118 Z" fill="url(#gold)" stroke="#2A1B08" strokeWidth={5} strokeLinejoin="round" />
    <rect x="14" y="118" width="162" height="15" rx="4" fill="#E7B94F" stroke="#2A1B08" strokeWidth={4} />
    <circle cx="95" cy="96" r="11" fill="#C0392B" stroke="#2A1B08" strokeWidth={3} />
    <circle cx="52" cy="96" r="7" fill="#8E5BB5" stroke="#2A1B08" strokeWidth={3} />
    <circle cx="138" cy="96" r="7" fill="#3E8E5E" stroke="#2A1B08" strokeWidth={3} />
  </svg>
);

/* ------------------------------------------------------------------ peach wave wipe (the reference's organic sweep) */
export const WaveWipe: React.FC<{ p: number; color?: string }> = ({ p, color = C.accent }) => {
  if (p <= 0 || p >= 1) return null;
  const x = lerp(1500, -1500, p);
  return (
    <svg width={2600} height={1920} style={{ position: "absolute", left: x, top: 0 }} viewBox="0 0 2600 1920">
      <path
        d="M420 0 C300 260 520 420 360 700 C250 900 420 1080 300 1320 C200 1530 380 1700 300 1920 L2600 1920 L2600 0 Z"
        fill={color}
      />
      <path
        d="M520 0 C400 260 620 420 460 700 C350 900 520 1080 400 1320 C300 1530 480 1700 400 1920"
        fill="none"
        stroke={C.ink}
        strokeWidth={4}
        opacity={0.35}
      />
    </svg>
  );
};

/* ------------------------------------------------------------------ comment UI + sent DM */
export const CommentCard: React.FC<{ typed: string; send: number; press: number; w?: number }> = ({ typed, send, press, w = 900 }) => (
  <div style={{ width: w, background: C.white, border: `3px solid ${C.ink}`, borderRadius: 22, boxShadow: `10px 12px 0 ${C.ink}`, padding: "24px 30px 26px", boxSizing: "border-box" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, color: C.ink }}>
      Comments
      <span style={{ fontFamily: MONO, fontWeight: 400, fontSize: 17, color: C.sub, letterSpacing: "0.04em" }}>· @haneefbuilds.ai · reply to unlock</span>
    </div>
    <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ width: 62, height: 62, borderRadius: 31, border: `3px solid ${C.ink}`, background: C.peachLt, overflow: "hidden", flex: "none" }}>
        <svg width={56} height={56} viewBox="0 0 100 100">
          <circle cx={50} cy={44} r={22} fill="#E3A982" stroke={C.ink} strokeWidth={3} />
          <path d="M24 42 Q26 16 50 16 Q74 16 76 42 Q64 30 50 30 Q36 30 24 42 Z" fill="#1A1A1E" stroke={C.ink} strokeWidth={3} />
          <path d="M18 96 Q50 66 82 96" fill={C.accent} stroke={C.ink} strokeWidth={3} />
        </svg>
      </div>
      <div style={{ flex: 1, height: 84, borderRadius: 42, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", padding: "0 26px", fontFamily: DISPLAY, fontWeight: 700, fontSize: 36, color: C.ink, background: "#FCFBF9" }}>
        {typed}
        <span style={{ opacity: Math.floor(press * 4) % 2 ? 0.15 : 1, color: C.ink }}>|</span>
        <div style={{ marginLeft: "auto", width: 68, height: 68, borderRadius: 34, background: C.accent, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - Math.sin(clamp(send) * Math.PI) * 0.14})` }}>
          <svg width={34} height={34} viewBox="0 0 40 40"><path d="M8 20 H32 M22 10 L32 20 L22 30" fill="none" stroke={C.white} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </div>
  </div>
);

export const DMBubble: React.FC<{ w?: number; link?: number }> = ({ w = 700, link = 0 }) => (
  <div style={{ width: w, background: C.dark, borderRadius: 26, border: `3px solid ${C.ink}`, boxShadow: `8px 10px 0 ${C.ink}`, padding: "20px 24px", transform: "rotate(-1.5deg)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 19, color: "#E7E1D7", letterSpacing: "0.06em" }}>
      <span style={{ width: 34, height: 34, borderRadius: 17, background: C.accent, display: "inline-block" }} /> sent you the link
    </div>
    <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 12, background: C.white, borderRadius: 40, padding: "10px 22px", width: "fit-content", transform: `scale(${lerp(0.7, 1, eBack(clamp(link)))})`, opacity: clamp(link * 2) }}>
      <svg width={26} height={26} viewBox="0 0 40 40"><path d="M16 24 L24 16 M18 10 h8 a8 8 0 0 1 0 16 h-4 M22 30 h-8 a8 8 0 0 1 0 -16 h4" fill="none" stroke={C.accent} strokeWidth={4.5} strokeLinecap="round" /></svg>
      <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 28, color: C.ink }}>link</span>
    </div>
  </div>
);

/* ------------------------------------------------------------------ instagram glyph */
export const IgGlyph: React.FC<{ size?: number; color?: string }> = ({ size = 110, color = C.white }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={8} y={8} width={84} height={84} rx={26} fill="none" stroke={color} strokeWidth={6} />
    <circle cx={50} cy={50} r={22} fill="none" stroke={color} strokeWidth={6} />
    <circle cx={74} cy={26} r={6} fill={color} />
  </svg>
);

/* ------------------------------------------------------------------ "paid add-on" chip, kept on screen for honesty */
export const PaidChip: React.FC<{ p?: number }> = ({ p = 1 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.white, border: `2px solid ${C.ink}`, borderRadius: 20, padding: "4px 14px", fontFamily: MONO, fontSize: 16, letterSpacing: "0.06em", color: C.ink, opacity: clamp(p * 2) }}>
    <span style={{ width: 9, height: 9, borderRadius: 5, background: C.accent }} /> paid add-on
  </div>
);
