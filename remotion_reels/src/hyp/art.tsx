import React from "react";
import { C, DISPLAY, MONO, clamp, eBack, eOut, lerp, ramp } from "./lib";

/**
 * Hypit reel — the reference's "product UI on paper" kit: cream grid paper, white window cards, peach accents,
 * mono micro-labels, a design-tool selection box around the headline, a name-tagged cursor. Original drawings.
 */

export const GridBg: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: C.bg, overflow: "hidden" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="grid" width={78} height={78} patternUnits="userSpaceOnUse">
          <path d="M78 0 H0 V78" fill="none" stroke={C.grid} strokeWidth={1.4} />
        </pattern>
        <radialGradient id="glowA" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F6D9C4" stopOpacity={0.36} />
          <stop offset="100%" stopColor="#F6D9C4" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="glowB" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F3D6C0" stopOpacity={0.26} />
          <stop offset="100%" stopColor="#F3D6C0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#grid)" />
      <ellipse cx={880} cy={260 + Math.sin(t * 0.3) * 12} rx={520} ry={420} fill="url(#glowA)" />
      <ellipse cx={180} cy={1480 + Math.cos(t * 0.26) * 14} rx={480} ry={380} fill="url(#glowB)" />
    </svg>
    {/* paper vignette */}
    <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 180px rgba(120,90,70,0.10)" }} />
  </div>
);

export const TopChrome: React.FC<{ p?: number }> = ({ p = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 128, textAlign: "center", fontFamily: MONO, fontSize: 21, letterSpacing: "0.42em", color: C.muted, opacity: p }}>
    HANEEFBUILDS.AI
  </div>
);

export const FooterNote: React.FC<{ p?: number }> = ({ p = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 214, textAlign: "center", fontFamily: MONO, fontSize: 19, letterSpacing: "0.08em", color: C.muted, opacity: p }}>
    • recreated demo
  </div>
);

export const SectionTag: React.FC<{ left: string; right?: string; p: number; chip?: "peach" | "green" | "white" }> = ({ left, right, p, chip = "white" }) => {
  if (p <= 0) return null;
  const dot = chip === "green" ? C.green : C.peach;
  return (
    <>
      <div style={{ position: "absolute", left: 62, top: 540, display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 22, letterSpacing: "0.22em", color: C.grey, opacity: clamp(p * 2) }}>
        <span style={{ width: 13, height: 13, borderRadius: 3, background: C.peach, display: "inline-block" }} />
        {left}
      </div>
      {right ? (
        <div style={{ position: "absolute", right: 62, top: 528, display: "flex", alignItems: "center", gap: 10, background: C.white, border: `1px solid ${C.line}`, boxShadow: C.shadow, borderRadius: 24, padding: "9px 20px", fontFamily: MONO, fontSize: 20, color: C.grey, opacity: clamp(p * 2) }}>
          <span style={{ width: 10, height: 10, borderRadius: 5, background: dot }} />
          {right}
        </div>
      ) : null}
    </>
  );
};

export const IgTag: React.FC<{ p?: number }> = ({ p = 1 }) => (
  <div style={{ position: "absolute", right: 56, top: 512, display: "flex", alignItems: "center", gap: 10, opacity: p }}>
    <svg width={34} height={34} viewBox="0 0 100 100">
      <rect x={8} y={8} width={84} height={84} rx={26} fill="none" stroke={C.muted} strokeWidth={7} />
      <circle cx={50} cy={50} r={21} fill="none" stroke={C.muted} strokeWidth={7} />
      <circle cx={74} cy={26} r={6} fill={C.muted} />
    </svg>
    <span style={{ fontFamily: MONO, fontSize: 18, letterSpacing: "0.12em", color: C.muted }}>@HANEEFBUILDS.AI</span>
  </div>
);

/* ------------------------------------------------------------------ cursor with a name tag */
export const Cursor: React.FC<{ x: number; y: number; p?: number; press?: number; label?: string }> = ({ x, y, p = 1, press = 0, label }) => {
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: clamp(p * 3), transform: `scale(${1 - Math.sin(clamp(press) * Math.PI) * 0.16})`, transformOrigin: "0 0" }}>
      <svg width={46} height={54} viewBox="0 0 46 54" style={{ filter: "drop-shadow(0 4px 10px rgba(60,40,30,.25))" }}>
        <path d="M4 3 L40 26 L23 29 L18 48 Z" fill={C.ink} stroke={C.white} strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
      {label ? (
        <div style={{ position: "absolute", left: 30, top: 34, background: C.peach, color: C.white, fontFamily: DISPLAY, fontWeight: 600, fontSize: 22, padding: "3px 12px", borderRadius: 8 }}>{label}</div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ window card */
export const Card: React.FC<{
  x?: number; y?: number; w?: number; h?: number; title?: string; icon?: React.ReactNode; right?: React.ReactNode;
  children?: React.ReactNode; style?: React.CSSProperties; scale?: number; rot?: number;
}> = ({ x = 90, y = 600, w = 900, h = 780, title, icon, right, children, style, scale = 1, rot = 0 }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: w, minHeight: h, background: C.white, borderRadius: 28,
      border: `1px solid ${C.line}`, boxShadow: C.shadow, overflow: "hidden",
      transform: `scale(${scale}) rotate(${rot}deg)`, transformOrigin: "50% 30%", ...style,
    }}
  >
    <div style={{ height: 56, borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 20px", position: "relative" }}>
      <div style={{ display: "flex", gap: 8 }}>
        {["#F5A07B", "#F3C9AE", "#D9D5CE"].map((c) => <span key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c, display: "inline-block" }} />)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: MONO, fontSize: 21, color: C.grey, letterSpacing: "0.02em", display: "flex", alignItems: "center", justifyContent: "center", gap: 9 }}>
        {icon}{title}
      </div>
      {right ? <div style={{ marginLeft: "auto", position: "relative", zIndex: 2 }}>{right}</div> : null}
    </div>
    {children}
  </div>
);

export const Chip: React.FC<{ children: React.ReactNode; tone?: "ghost" | "peach" | "solid" | "green"; style?: React.CSSProperties }> = ({ children, tone = "ghost", style }) => {
  const map = {
    ghost: { background: C.white, color: C.grey, border: `1px solid ${C.line}` },
    peach: { background: C.peachL, color: C.peachD, border: `1px solid #F3C3A6` },
    solid: { background: C.peach, color: C.white, border: `1px solid ${C.peach}` },
    green: { background: "#E6F5EC", color: "#2E7D53", border: "1px solid #BFE4CE" },
  }[tone];
  return <div style={{ display: "inline-flex", alignItems: "center", gap: 8, borderRadius: 22, padding: "5px 15px", fontFamily: MONO, fontSize: 19, ...map, ...style }}>{children}</div>;
};

/* ------------------------------------------------------------------ small glyphs */
export const RepoIcon: React.FC<{ size?: number; color?: string }> = ({ size = 26, color = C.peachD }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z" fill="none" stroke={color} strokeWidth={1.8} /><path d="M5 17a3 3 0 0 1 3-3h11" fill="none" stroke={color} strokeWidth={1.8} /></svg>
);
export const StarIcon: React.FC<{ size?: number }> = ({ size = 76 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M50 6l13 30 32 3-24 22 7 32-28-17-28 17 7-32L5 39l32-3Z" fill={C.peach} /></svg>
);
export const PlayBtn: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: C.white, boxShadow: "0 4px 14px rgba(60,40,30,.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg width={size * 0.4} height={size * 0.4} viewBox="0 0 20 20"><path d="M5 3 L17 10 L5 17 Z" fill={C.ink} /></svg>
  </div>
);
export const IgGlyph: React.FC<{ size?: number; color?: string }> = ({ size = 90, color = C.white }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={8} y={8} width={84} height={84} rx={26} fill="none" stroke={color} strokeWidth={6} />
    <circle cx={50} cy={50} r={21} fill="none" stroke={color} strokeWidth={6} />
    <circle cx={74} cy={26} r={6} fill={color} />
  </svg>
);

/* ------------------------------------------------------------------ reel thumbnail (peach gradient card) */
export const ReelThumb: React.FC<{ w?: number; h?: number; views?: string; p?: number; seed?: number; tone?: string }> = ({ w = 220, h = 300, views, p = 1, seed = 0, tone }) => (
  <div style={{ width: w, height: h, borderRadius: 22, overflow: "hidden", position: "relative", background: tone ?? `linear-gradient(165deg, #FBD9C4 0%, ${seed % 2 ? "#F5A47C" : "#F7B48D"} 55%, #EE8A57 100%)`, opacity: clamp(p * 2) }}>
    <div style={{ position: "absolute", left: 12, top: 12, width: 40, height: 40, borderRadius: 20, background: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: 15, color: C.ink }}>AK</div>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><PlayBtn size={Math.min(64, w * 0.28)} /></div>
    <div style={{ position: "absolute", left: 16, right: 16, bottom: 54 }}>
      <div style={{ height: 7, borderRadius: 4, background: "rgba(255,255,255,.85)", marginBottom: 8, width: "82%" }} />
      <div style={{ height: 7, borderRadius: 4, background: "rgba(255,255,255,.65)", width: "60%" }} />
    </div>
    {views ? <div style={{ position: "absolute", left: 14, bottom: 12, background: "rgba(43,41,38,.86)", color: C.white, borderRadius: 14, padding: "3px 11px", fontFamily: MONO, fontSize: 17 }}>▶ {views}</div> : null}
  </div>
);

/* ------------------------------------------------------------------ repo card with the star counter */
export const RepoCard: React.FC<{ count: number; p: number; spark: number; badge?: number }> = ({ count, p, spark, badge = 1 }) => (
  <Card y={620} h={800} title="repository" icon={<span style={{ width: 16, height: 16, borderRadius: 3, background: C.peach, display: "inline-block" }} />}>
    <div style={{ padding: "26px 34px 34px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <RepoIcon size={30} />
        <span style={{ fontFamily: MONO, fontSize: 26, color: C.grey }}>hypit-ai / <b style={{ color: C.ink }}>hypit</b></span>
      </div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 92, color: C.ink, letterSpacing: "-0.03em", marginTop: 14, lineHeight: 1 }}>Hypit</div>
      <div style={{ fontFamily: DISPLAY, fontSize: 34, color: C.grey, marginTop: 8 }}>AI agent workflow for viral video formats</div>
      <div style={{ marginTop: 16 }}><Chip tone="peach"><span style={{ width: 9, height: 9, borderRadius: 5, background: C.peach, display: "inline-block" }} />agent skill</Chip></div>
      <div style={{ height: 1, background: C.line, margin: "26px 0 14px" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <StarIcon size={72} />
        <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 150, color: C.ink, letterSpacing: "-0.045em", lineHeight: 1 }}>{count.toLocaleString("en-US")}</span>
        <span style={{ fontFamily: DISPLAY, fontSize: 40, color: C.grey, marginTop: 46, marginLeft: 8 }}>stars</span>
      </div>
      <svg width={800} height={110} style={{ marginTop: 8, overflow: "visible" }}>
        <path d="M6 84 C 180 82, 320 66, 470 44 C 590 27, 680 18, 790 12" fill="none" stroke={C.peach} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - clamp(spark)} />
        <path d="M6 84 C 180 82, 320 66, 470 44 C 590 27, 680 18, 790 12" fill="none" stroke="#EFE6DF" strokeWidth={3} strokeLinecap="round" opacity={0.9} transform="translate(0,14)" />
        <circle cx={6 + spark * 784} cy={84 - spark * 72} r={11} fill={C.white} stroke={C.peach} strokeWidth={5} opacity={clamp(spark * 3)} />
      </svg>
      {badge > 0 ? (
        <div style={{ position: "absolute", right: 34, top: 236, background: C.peach, color: C.white, borderRadius: 20, padding: "7px 18px", fontFamily: DISPLAY, fontWeight: 600, fontSize: 30, transform: `scale(${eBack(clamp(badge))})`, boxShadow: "0 10px 24px rgba(226,118,74,.35)" }}>
          almost 31K
        </div>
      ) : null}
    </div>
  </Card>
);

/* ------------------------------------------------------------------ node graph: reels → AI agents → new reels */
export const NodeGraph: React.FC<{ p: number; flow: number }> = ({ p, flow }) => (
  <div style={{ position: "absolute", inset: 0, opacity: p }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {[
        { d: "M330 900 C 420 900, 440 900, 520 900", i: 0 },
        { d: "M760 900 C 820 900, 830 860, 860 820", i: 1 },
        { d: "M760 900 C 820 900, 830 940, 860 980", i: 2 },
      ].map((c) => (
        <path key={c.i} d={c.d} fill="none" stroke={C.peach} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - clamp(flow * 1.6 - c.i * 0.18)} opacity={0.9} />
      ))}
      <circle cx={520} cy={900} r={7} fill={C.peach} opacity={clamp(flow * 2)} />
    </svg>
    <div style={{ position: "absolute", left: 118, top: 742 }}><ReelThumb w={210} h={286} views="1.2M" p={ramp(p, 0, 0.4)} /></div>
    <div style={{ position: "absolute", left: 200, top: 1064 }}><ReelThumb w={150} h={200} views="840K" p={ramp(p, 0.1, 0.5)} seed={1} /></div>
    <div style={{ position: "absolute", left: 548, top: 828, width: 210, height: 150, borderRadius: 26, background: C.ink, color: C.white, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, transform: `scale(${eBack(clamp(flow))})` }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 32 }}>AI agents</div>
      <div style={{ fontFamily: MONO, fontSize: 16, color: "#B9B3AA" }}>claude code · codex</div>
    </div>
    <div style={{ position: "absolute", left: 806, top: 660 }}><ReelThumb w={170} h={230} views="new" p={ramp(flow, 0.6, 1)} /></div>
    <div style={{ position: "absolute", left: 826, top: 926 }}><ReelThumb w={170} h={230} views="new" p={ramp(flow, 0.7, 1)} seed={1} /></div>
    <div style={{ position: "absolute", left: 806, top: 1190 }}><ReelThumb w={150} h={200} views="new" p={ramp(flow, 0.8, 1)} /></div>
  </div>
);

/* ------------------------------------------------------------------ feed card (step one) */
export const FeedCard: React.FC<{ p: number; reveal: number; pick: number }> = ({ p, reveal, pick }) => (
  <Card y={620} h={780} title="your feed" icon={<span style={{ width: 14, height: 18, borderRadius: 3, border: `2px solid ${C.peachD}`, display: "inline-block" }} />} right={<Chip>example data</Chip>}>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, padding: 30 }}>
      {[
        { views: "1.2M", hot: true },
        { views: "840K" },
        { views: "310K" },
        { views: "96K" },
      ].map((r, i) => {
        const on = ramp(reveal, 0.08 + i * 0.08, 0.34 + i * 0.08);
        return (
          <div key={i} style={{ display: "flex", gap: 16, alignItems: "center", opacity: clamp(on * 2), transform: `translateY(${(1 - eOut(on)) * 28}px)`, position: "relative", padding: i === 0 && pick > 0 ? 0 : 0 }}>
            <ReelThumb w={120} h={160} p={on} seed={i % 2} />
            <div>
              <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, color: C.ink, lineHeight: 1 }}>{r.views}</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 22, color: C.grey }}>views</div>
              <div style={{ width: 96, height: 9, borderRadius: 5, background: C.bg2, marginTop: 12 }} />
              <div style={{ width: 130, height: 9, borderRadius: 5, background: C.bg2, marginTop: 7 }} />
            </div>
            {r.hot && pick > 0 ? (
              <div style={{ position: "absolute", left: 6, right: 6, top: -6, bottom: -6, border: `3px solid ${C.peach}`, borderRadius: 16, opacity: pick }} />
            ) : null}
            {r.hot && pick > 0 ? (
              <div style={{ position: "absolute", left: 26, bottom: 8, background: C.peach, color: C.white, borderRadius: 12, padding: "3px 12px", fontFamily: MONO, fontSize: 17, opacity: clamp((pick - 0.3) * 2) }}>already working?</div>
            ) : null}
          </div>
        );
      })}
    </div>
  </Card>
);

/* ------------------------------------------------------------------ coding agent card (step two) */
export const AgentCard: React.FC<{ typed: number; chips: number; prompt: string }> = ({ typed, chips, prompt }) => (
  <Card y={620} h={600} title="coding agent" icon={<span style={{ width: 16, height: 16, borderRadius: 8, background: C.peach, display: "inline-block" }} />} right={<Chip>input</Chip>}>
    <div style={{ padding: 30 }}>
      <div style={{ fontFamily: MONO, fontSize: 19, color: C.muted, letterSpacing: "0.1em", marginBottom: 14 }}>▸ PROMPT</div>
      <div style={{ background: C.bg2, borderRadius: 18, padding: "24px 26px", minHeight: 220, fontFamily: MONO, fontSize: 30, lineHeight: 1.5, color: C.ink }}>
        <span style={{ color: C.peachD }}>&gt;</span> {prompt.slice(0, Math.floor(typed * prompt.length))}
        <span style={{ opacity: Math.floor(typed * 8) % 2 ? 0.2 : 1 }}>|</span>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 26, opacity: clamp(chips * 2), transform: `translateY(${(1 - eOut(chips)) * 20}px)` }}>
        <Chip tone="solid" style={{ fontSize: 22, padding: "9px 20px" }}>Claude Code</Chip>
        <Chip style={{ fontSize: 22, padding: "9px 20px" }}>Codex</Chip>
      </div>
      <div style={{ marginTop: 22, fontFamily: MONO, fontSize: 18, color: C.muted, letterSpacing: "0.1em" }}>→ builds footage · captions · b-roll · effects</div>
    </div>
  </Card>
);

/* ------------------------------------------------------------------ script.txt card */
export const ScriptCard: React.FC<{ p: number; copy: number }> = ({ p, copy }) => (
  <Card y={620} h={600} title="script.txt" icon={<span style={{ width: 14, height: 17, borderRadius: 3, border: `2px solid ${C.peachD}`, display: "inline-block" }} />} right={<Chip>{copy > 0.5 ? "format" : "copy"}</Chip>}>
    <div style={{ padding: 32, fontFamily: MONO, fontSize: 30, lineHeight: 1.9, color: C.ink }}>
      {["Hook: stop scrolling", "Line 2: here's the trick", "Line 3: nobody tells you", "Line 4: try it today"].map((l, i) => (
        <div key={i} style={{ opacity: clamp(p * 3 - i * 0.5), display: "flex", gap: 14 }}>
          <span style={{ color: C.peach }}>0{i + 1}</span>
          <span>{l}</span>
        </div>
      ))}
      <div style={{ marginTop: 22, opacity: clamp(copy * 2) }}>
        <Chip tone="peach">same words · different film</Chip>
      </div>
    </div>
  </Card>
);

/* ------------------------------------------------------------------ timeline card */
export const TimelineCard: React.FC<{ p: number; prog: number; playhead: number; rows: number; hi?: number }> = ({ p, prog, playhead, rows, hi = 0 }) => (
  <Card y={620} h={680} title="timeline" icon={<span style={{ width: 16, height: 16, borderRadius: 3, background: C.peach, display: "inline-block" }} />} right={<Chip>rebuilt</Chip>}>
    <div style={{ padding: "26px 30px 10px", display: "flex", gap: 22, alignItems: "flex-start" }}>
      <ReelThumb w={128} h={170} p={p} />
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: MONO, fontSize: 28, color: C.ink }}>reel.mp4</div>
        <div style={{ fontFamily: DISPLAY, fontSize: 24, color: C.grey, marginTop: 6 }}>rebuilt from the words</div>
        <div style={{ marginTop: 18, height: 12, borderRadius: 6, background: C.bg2, overflow: "hidden" }}>
          <div style={{ width: `${clamp(prog) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${C.peachL}, ${C.peachD})` }} />
        </div>
        <div style={{ marginTop: 18 }}>
          <Chip tone="solid" style={{ fontSize: 26, padding: "10px 22px" }}>◈ whole format</Chip>
        </div>
      </div>
    </div>
    <div style={{ padding: "10px 30px", position: "relative" }}>
      {[
        { label: "video", tone: "#F6B58D" },
        { label: "captions", tone: C.peach },
        { label: "B-roll", tone: "#FADDC9" },
        { label: "effects", tone: "#F7C9AC" },
      ].map((r, ri) => (
        <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: ri === 0 ? 6 : 12, opacity: clamp(rows * 2 - ri * 0.4) }}>
          <span style={{ width: 118, fontFamily: MONO, fontSize: 22, color: hi === ri && ri > 0 ? C.ink : C.grey, fontWeight: hi === ri && ri > 0 ? 600 : 400 }}>{r.label}</span>
          <div style={{ display: "flex", gap: 8, flex: 1 }}>
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} style={{ flex: 1 + ((i * 7 + ri * 3) % 3) * 0.18, height: 42, borderRadius: 7, background: r.tone, opacity: (0.5 + 0.5 * (((i + ri) % 3) / 2)) * (hi === ri && ri > 0 ? 1 : 0.86), outline: hi === ri && ri > 0 ? `3px solid ${C.peachD}` : "none" }}>
                <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,.75)", margin: "9px 10px 0", width: `${40 + ((i * 23) % 45)}%` }} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 30 + 118 + 16 + clamp(playhead) * 620, top: 6, bottom: 22, width: 2, background: C.ink, opacity: 0.8 }}>
        <div style={{ position: "absolute", top: -10, left: -6, width: 0, height: 0, borderLeft: "7px solid transparent", borderRight: "7px solid transparent", borderTop: `10px solid ${C.ink}` }} />
      </div>
    </div>
  </Card>
);

/* ------------------------------------------------------------------ swap card (step three) */
export const SwapCard: React.FC<{ p: number; split: number; swap: number; swaps?: number[]; idx?: number }> = ({ p, split, swap, swaps = [], idx = 0 }) => (
  <Card y={620} h={620} title="your reel" icon={<span style={{ width: 16, height: 16, borderRadius: 3, background: C.peach, display: "inline-block" }} />} right={<Chip tone="peach">step 3</Chip>}>
    <div style={{ display: "flex", justifyContent: "center", gap: 120, padding: "34px 30px 0", position: "relative" }}>
      <div style={{ transform: `translateX(${lerp(0, -26, split)}px) rotate(${lerp(0, -4, split)}deg)` }}>
        <ReelThumb w={250} h={340} views="original" p={p} />
        <div style={{ marginTop: 14, textAlign: "center" }}><Chip>A</Chip></div>
      </div>
      <div style={{ position: "absolute", left: 540 - 38, top: 160, zIndex: 5, transform: `scale(${eBack(clamp(swap))})`, background: C.ink, color: C.white, borderRadius: 22, width: 76, height: 76, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: 40 }}>
        ⇄
      </div>
      <div style={{ transform: `translateX(${lerp(0, 26, split)}px) rotate(${lerp(0, 4, split)}deg)` }}>
        <ReelThumb w={250} h={340} views="new" p={p} seed={1} tone={["linear-gradient(165deg,#E8D6F5 0%,#B98FE0 55%,#8E5BB5 100%)","linear-gradient(165deg,#D9EFDC 0%,#8FD9A8 55%,#3E8E5E 100%)","linear-gradient(165deg,#FBE6C2 0%,#F2C46B 55%,#D9A63A 100%)","linear-gradient(165deg,#D6E4F5 0%,#8FB6E8 55%,#3E6EA8 100%)"][Math.min(idx,3)]} />
        <div style={{ marginTop: 14, textAlign: "center" }}><Chip tone="solid">B</Chip></div>
      </div>
    </div>
    <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap", padding: "22px 40px 0", opacity: clamp((split - 0.2) * 2) }}>
      {["host", "hook", "product", "language"].map((c, i) => (
        <Chip key={c} tone={idx > i ? "peach" : "ghost"} style={{ fontSize: 22, padding: "8px 18px", transform: `scale(${eBack(clamp(idx - i))})` }}>{c}</Chip>
      ))}
    </div>
  </Card>
);

/* ------------------------------------------------------------------ 100 variants */
export const VariantsCard: React.FC<{ p: number; fill: number }> = ({ p, fill }) => (
  <Card y={620} h={800} title="variants" icon={<span style={{ width: 16, height: 16, borderRadius: 3, background: C.peach, display: "inline-block" }} />} right={<Chip tone="green">100 ready</Chip>}>
    <div style={{ padding: "24px 30px 30px" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 16 }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 132, lineHeight: 0.9, color: C.ink, letterSpacing: "-0.05em" }}>100</span>
        <span style={{ fontFamily: DISPLAY, fontSize: 40, color: C.grey, marginBottom: 12 }}>variants</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 8, marginTop: 22 }}>
        {Array.from({ length: 60 }, (_, i) => {
          const on = clamp(fill * 72 - i);
          return <div key={i} style={{ height: 52, borderRadius: 6, background: on > 0 ? (i % 7 === 0 ? C.peach : "#F8D3BA") : C.bg2, opacity: 0.35 + 0.65 * on, transform: `scale(${0.6 + 0.4 * on})` }} />;
        })}
      </div>
      <div style={{ marginTop: 20 }}><Chip tone="solid" style={{ fontSize: 24 }}>1 workflow → 100 variants</Chip></div>
    </div>
  </Card>
);

/* ------------------------------------------------------------------ cost card */
export const CostCard: React.FC<{ p: number; checks: number }> = ({ p, checks }) => (
  <Card y={664} h={520} title="what it costs" icon={<span style={{ width: 18, height: 18, borderRadius: 9, border: `2px solid ${C.peachD}`, display: "inline-block" }} />} right={<Chip tone="green"><span style={{ width: 9, height: 9, borderRadius: 5, background: C.green, display: "inline-block" }} />free</Chip>}>
    <div style={{ padding: "26px 32px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 62, height: 62, borderRadius: 31, background: C.peachL, display: "flex", alignItems: "center", justifyContent: "center" }}><RepoIcon size={30} /></div>
          <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, color: C.ink }}>Hypit</span>
        </div>
        <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 128, color: C.ink, letterSpacing: "-0.04em" }}>free</span>
      </div>
      <div style={{ height: 1, background: C.line, margin: "24px 0 18px" }} />
      {["no seat pricing", "no watermark", "no per-render fees"].map((c, i) => {
        const on = clamp(checks * 3 - i);
        return (
          <div key={c} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: i ? 14 : 0, opacity: clamp(on * 2), transform: `translateX(${(1 - eOut(on)) * -40}px)` }}>
            <span style={{ width: 34, height: 34, borderRadius: 17, background: C.green, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={18} height={18} viewBox="0 0 20 20"><path d="M4 10 l4 4 l8 -9" fill="none" stroke={C.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 36, color: C.ink }}>{c}</span>
          </div>
        );
      })}
    </div>
  </Card>
);

/* ------------------------------------------------------------------ receipt card */
export const ReceiptCard: React.FC<{ p: number; models: number }> = ({ p, models }) => (
  <Card y={664} h={440} title="RECEIPT" icon={<span style={{ width: 16, height: 16, borderRadius: 3, background: C.peach, display: "inline-block" }} />}>
    <div style={{ padding: "24px 34px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: DISPLAY, fontWeight: 600, fontSize: 40, color: C.ink }}>
        <span>Hypit</span><span style={{ color: C.green }}>free</span>
      </div>
      <div style={{ height: 1, background: C.line, margin: "20px 0" }} />
      <div style={{ fontFamily: MONO, fontSize: 20, color: C.muted, letterSpacing: "0.14em" }}>YOU PAY FOR →</div>
      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        {["model A", "model B", "your API key"].map((m, i) => (
          <div key={m} style={{ opacity: clamp(models * 3 - i), transform: `translateY(${(1 - eOut(clamp(models * 3 - i))) * 18}px)` }}>
            <Chip tone={i === 2 ? "peach" : "ghost"} style={{ fontSize: 21 }}>{m}</Chip>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 22, fontFamily: DISPLAY, fontSize: 25, color: C.grey }}>only the models you choose</div>
    </div>
  </Card>
);

/* ------------------------------------------------------------------ terminal card */
export const TerminalCard: React.FC<{ p: number; typed: number; done: number }> = ({ p, typed, done }) => (
  <Card y={664} h={560} title="terminal" icon={<span style={{ width: 18, height: 14, borderRadius: 3, border: `2px solid ${C.peachD}`, display: "inline-block" }} />} right={<Chip tone="peach">install</Chip>}>
    <div style={{ margin: "30px 30px 0", background: "#26241F", borderRadius: 18, padding: "26px 26px", fontFamily: MONO, fontSize: 25, lineHeight: 1.7, color: "#F2EDE6", minHeight: 210 }}>
      <div><span style={{ color: C.peach }}>$</span> {CMD.slice(0, Math.floor(typed * CMD.length))}<span style={{ opacity: Math.floor(typed * 10) % 2 ? 0.2 : 1 }}>▌</span></div>
      {done > 0 ? <div style={{ color: "#9BD8B4", opacity: clamp(done * 2) }}>skill added: hypit</div> : null}
    </div>
    <div style={{ margin: "20px 30px 0" }}>
      <Chip tone="solid" style={{ fontSize: 23 }}>one command</Chip>
    </div>
  </Card>
);
const CMD = "npx skills add hypit-ai/hypit -g";

/* ------------------------------------------------------------------ comments card */
export const CommentsCard: React.FC<{ p: number; typed: number; sent: number }> = ({ p, typed, sent }) => (
  <Card y={1014} h={520} title="Comments" icon={<span style={{ fontSize: 22 }}>💬</span>}>
    <div style={{ padding: "20px 30px" }}>
      {["HYPIT", "HYPIT"].map((c, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: i ? 16 : 0 }}>
          <div style={{ width: 44, height: 44, borderRadius: 22, background: i ? "#F6C9AC" : "#F6D9C7", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 15, color: C.ink }}>{i ? "MO" : "RJ"}</div>
          <div>
            <div style={{ width: 92, height: 9, borderRadius: 5, background: C.bg2 }} />
            <div style={{ fontFamily: DISPLAY, fontSize: 26, color: C.grey, marginTop: 4 }}>{c}</div>
          </div>
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 24 }}>
        <div style={{ width: 44, height: 44, borderRadius: 22, background: C.peach, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: 16, fontWeight: 600 }}>you</div>
        <div style={{ flex: 1, height: 60, borderRadius: 30, border: `2px solid ${C.peach}`, display: "flex", alignItems: "center", padding: "0 20px", fontFamily: MONO, fontSize: 24, color: C.ink }}>
          {typed ? "HYPIT".slice(0, Math.floor(typed * 5)) : ""}
          <span style={{ opacity: Math.floor(typed * 6) % 2 ? 0.2 : 1 }}>|</span>
        </div>
      </div>
      {sent > 0 ? <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 19, color: C.green, opacity: clamp(sent * 2) }}>✓ link ready to send</div> : null}
    </div>
  </Card>
);

/* ------------------------------------------------------------------ giant HYPIT band */
export const HypitBand: React.FC<{ p: number; y: number }> = ({ p, y }) => (
  <div style={{ position: "absolute", left: -40, right: -40, top: y, height: 300, background: C.band, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", transform: `translateY(${(1 - eOut(p)) * 60}px)`, opacity: clamp(p * 2) }}>
    <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 300, letterSpacing: "-0.05em", color: "rgba(90,80,72,.55)", lineHeight: 1 }}>HYPIT</div>
  </div>
);

/* ------------------------------------------------------------------ dark outro */
export const Outro: React.FC<{ p: number; ig: number }> = ({ p, ig }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: "#0B0908", opacity: p }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(closest-side at 50% 45%, transparent 20%, rgba(0,0,0,.85) 88%)", opacity: p * 0.9 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 780, display: "flex", flexDirection: "column", alignItems: "center", gap: 24, opacity: ig }}>
      <div style={{ width: 160, height: 160, borderRadius: 44, background: C.white, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${eBack(clamp(ig))})` }}>
        <IgGlyph size={112} color={C.peach} />
      </div>
      <div style={{ fontFamily: MONO, fontSize: 19, letterSpacing: "0.26em", color: "#C8BEB6" }}>@HANEEFBUILDS.AI</div>
    </div>
  </>
);
