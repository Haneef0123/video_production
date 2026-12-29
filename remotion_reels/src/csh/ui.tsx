import React from "react";
import { C, DISPLAY, MONO, SHADOW } from "./lib";

/** House-theme primitives (white cards, browser bar, mono pills). Everything is a pure function of its props. */

export const Card: React.FC<{ w: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, style, children }) => (
  <div style={{ width: w, height: h, background: C.card, border: `2px solid ${C.cardLine}`, borderRadius: 30, boxShadow: SHADOW, overflow: "hidden", position: "relative", ...style }}>{children}</div>
);

export const Bar: React.FC<{ title: React.ReactNode }> = ({ title }) => (
  <div style={{ position: "relative", height: 84, display: "flex", alignItems: "center", padding: "0 30px", borderBottom: "2px solid #EFECE7" }}>
    {["#EE9A92", "#EED38E", "#CFCBC4"].map((c) => (
      <span key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c, marginRight: 10 }} />
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 30, fontWeight: 500, color: "#3A3833" }}>{title}</div>
  </div>
);

export const Pill: React.FC<{ text: string; dot?: string; size?: number; style?: React.CSSProperties; display?: boolean }> = ({ text, dot = C.peach, size = 26, style, display }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.46, background: C.card, borderRadius: 40, padding: `${size * 0.46}px ${size}px`, fontFamily: display ? DISPLAY : MONO, fontWeight: display ? 800 : 400, fontSize: size, color: C.ink, boxShadow: "0 8px 20px -8px rgba(70,58,46,.28)", whiteSpace: "nowrap", ...style }}>
    <span style={{ width: size * 0.46, height: size * 0.46, borderRadius: "50%", background: dot }} />
    {text}
  </span>
);

export const Tag: React.FC<{ text: string; kind?: "green" | "grey" | "salmon" | "dark"; size?: number; style?: React.CSSProperties }> = ({ text, kind = "grey", size = 28, style }) => {
  const k = {
    green: { bg: C.greenBg, fg: C.greenT, bd: "#BFE3C6" },
    grey: { bg: C.soft, fg: "#5A574F", bd: C.cardLine },
    salmon: { bg: C.peachLt, fg: C.peachD, bd: "#F2C9B4" },
    dark: { bg: C.ink, fg: "#fff", bd: C.ink },
  }[kind];
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 10, background: k.bg, color: k.fg, border: `2px solid ${k.bd}`, borderRadius: 30, padding: `${size * 0.32}px ${size * 0.82}px`, fontFamily: MONO, fontSize: size, whiteSpace: "nowrap", ...style }}>{text}</span>;
};

export const Av: React.FC<{ t: string; size?: number; bg?: string }> = ({ t, size = 72, bg = "linear-gradient(135deg,#F7C3A6,#E48F69)" }) => (
  <span style={{ display: "inline-grid", placeItems: "center", width: size, height: size, borderRadius: "50%", background: bg, fontFamily: DISPLAY, fontWeight: 800, fontSize: size * 0.36, color: "#3A1F12", flex: "none" }}>{t}</span>
);

export const ClaudeMark: React.FC<{ size: number; color?: string }> = ({ size, color = C.peachInk }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    {Array.from({ length: 12 }, (_, k) => (
      <rect key={k} x={-6} y={-46} width={12} height={k % 2 ? 32 : 42} rx={6} fill={color} transform={`rotate(${k * 30})`} />
    ))}
  </svg>
);

export const RepoIcon: React.FC<{ size?: number; color?: string }> = ({ size = 38, color = C.peachInk }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
    <path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z" />
    <path d="M5 18a2 2 0 0 1 2-2h11" />
  </svg>
);

export const Star: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z" fill={C.peach} stroke={C.peachLn} strokeWidth={1.2} />
  </svg>
);

export const Bubble: React.FC<{ size: number; color?: string }> = ({ size, color = C.ink }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinejoin="round">
    <path d="M4 5h16v11H9l-5 4z" />
  </svg>
);

export const Play: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" fill={color} />
  </svg>
);

/** Four corner squares, like a selected text box. */
export const Ticks: React.FC<{ s?: number; off?: number; color?: string; k?: number }> = ({ s = 20, off = -11, color = C.peachLn, k = 1 }) => (
  <>
    {[
      { left: off, top: off },
      { right: off, top: off },
      { left: off, bottom: off },
      { right: off, bottom: off },
    ].map((p, i) => (
      <i key={i} style={{ position: "absolute", width: s, height: s, background: color, borderRadius: 3, transform: `scale(${k})`, ...p }} />
    ))}
  </>
);

export const Cursor: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M4 2l15 9-6.5 1.6L16 20l-3 1.4-3.4-7.3L4 18z" fill={C.ink} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);
