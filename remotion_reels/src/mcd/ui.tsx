import React from "react";
import { C, DISPLAY, clamp, eInOut, eOut, lerp, ramp } from "./lib";

/**
 * Kinetic words: each word smears in from the side on its spoken time. The smear itself comes from the
 * CameraMotionBlur wrapping the whole reel, so the entrance just has to be fast.
 */
export const Kinetic: React.FC<{
  t: number;
  words: { w: string; start: number }[];
  size?: number;
  color?: string;
  accent?: string;
  accentWords?: string[];
  weight?: number;
  width?: number;
  align?: "center" | "left";
  from?: number; // entrance offset in px (+ = from the right)
  style?: React.CSSProperties;
}> = ({ t, words, size = 96, color = "#fff", accent = C.yellow, accentWords = [], weight = 800, width = 900, align = "center", from = 1, style }) => (
  <div
    style={{
      width,
      display: "flex",
      flexWrap: "wrap",
      justifyContent: align === "center" ? "center" : "flex-start",
      columnGap: size * 0.24,
      rowGap: size * 0.02,
      fontFamily: DISPLAY,
      fontWeight: weight,
      fontSize: size,
      lineHeight: 1.04,
      letterSpacing: "-0.04em",
      color,
      ...style,
    }}
  >
    {words.map(({ w, start }, i) => {
      const p = ramp(t, start - 0.03, start + 0.16);
      const isAccent = accentWords.includes(w.toLowerCase().replace(/[^a-z']/g, ""));
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            opacity: clamp(p * 2.5),
            transform: `translateX(${(1 - eOut(p)) * size * 1.6 * from}px) scaleX(${1 + (1 - eOut(p)) * 0.5})`,
            transformOrigin: "left center",
            color: isAccent ? accent : undefined,
          }}
        >
          {w}
        </span>
      );
    })}
  </div>
);

/** Golden arches, drawn with a stroke so it can draw itself on. p: 0..1 draw progress. */
export const Arches: React.FC<{ size?: number; p?: number; color?: string; style?: React.CSSProperties }> = ({
  size = 300,
  p = 1,
  color = C.yellow,
  style,
}) => {
  const d = "M22 196 C22 70 42 22 74 22 C104 22 114 92 120 150 C126 92 136 22 166 22 C198 22 218 70 218 196";
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 240 216" style={{ overflow: "visible", display: "block", ...style }}>
      <path d={d} fill="none" stroke={color} strokeWidth={34} strokeLinecap="butt" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(p)} />
    </svg>
  );
};

/** The red app-icon tile with the arches. */
export const Tile: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.23,
      background: `linear-gradient(160deg, #E8382B 0%, ${C.red} 55%, #B71D12 100%)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: `0 ${size * 0.08}px ${size * 0.2}px rgba(150,20,10,.35)`,
      ...style,
    }}
  >
    <Arches size={size * 0.66} />
  </div>
);

/** Hand cursor; the fingertip is at (34, 10) of its box. */
export const Cursor: React.FC<{ x: number; y: number; press?: number; size?: number }> = ({ x, y, press = 0, size = 92 }) => (
  <div style={{ position: "absolute", left: x - (34 * size) / 92, top: y - (10 * size) / 92, width: size, height: size }}>
    <div style={{ transform: `scale(${1 - press * 0.16})`, transformOrigin: "37% 11%" }}>
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path
          d="M9 2.5c.9 0 1.6.7 1.6 1.6v6.2l.5-.1c.9-.2 1.7.4 1.9 1.2l.1.3.4-.1c.9-.1 1.6.5 1.8 1.3l.4-.1c.9-.1 1.7.6 1.7 1.5V18c0 2.5-2 4.5-4.5 4.5h-2.3c-1.4 0-2.7-.7-3.5-1.9l-3.4-5c-.5-.7-.3-1.6.4-2.1.6-.4 1.4-.3 1.9.2l1.4 1.5V4.1c0-.9.7-1.6 1.6-1.6z"
          fill="#fff"
          stroke="#111"
          strokeWidth={1.1}
          strokeLinejoin="round"
        />
      </svg>
    </div>
    {press > 0 && (
      <div
        style={{
          position: "absolute",
          left: (34 * size) / 92 - 20 - press * 50,
          top: (10 * size) / 92 - 20 - press * 50,
          width: 40 + press * 100,
          height: 40 + press * 100,
          borderRadius: "50%",
          border: `5px solid rgba(255,199,44,${1 - press})`,
        }}
      />
    )}
  </div>
);

/** Camera keyframes: [startTime, value, duration]. Each key eases from the running value, so moves chain smoothly. */
export const keyed = (t: number, init: number[], keys: [number, number[], number][]) => {
  let v = init;
  for (const [s, k, d] of keys) {
    const p = eInOut(ramp(t, s, s + d));
    if (p <= 0) break;
    v = v.map((x, i) => lerp(x, k[i], p));
  }
  return v;
};
