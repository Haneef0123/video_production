import React from "react";
import { AbsoluteFill } from "remotion";
import { Card, Chip, FooterNote, GridBg, TopChrome } from "../hyp/art";
import { C } from "./lib";
import { TOGGLES } from "./script";

/**
 * CTA design candidates for the toggles reel. Each variant is one full frame at t≈1.4 s,
 * rendered as a still so the owner can pick before it is wired into the reel.
 *   npx remotion still TglCta out/cta_1.png --props='{"variant":1}'
 */

const MiniGrid: React.FC<{ size?: number; cols?: number }> = ({ size = 74, cols = 11 }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: 8, justifyContent: "center" }}>
    {TOGGLES.map((tg) => {
      const Comp = tg.Comp;
      return (
        <div key={tg.name} style={{ width: size, height: size * 0.62, borderRadius: 10, background: tg.tint, overflow: "hidden" }}>
          <svg width="100%" height="100%" viewBox="0 0 900 420" preserveAspectRatio="xMidYMid meet"><Comp p={0.84} t={1} /></svg>
        </div>
      );
    })}
  </div>
);

const CommentBar: React.FC<{ w?: number; typed?: string; big?: boolean }> = ({ w = 860, typed = "TOGGLE", big }) => (
  <div style={{ width: w, display: "flex", alignItems: "center", gap: 14 }}>
    <div style={{ width: big ? 72 : 56, height: big ? 72 : 56, borderRadius: 36, background: C.peach, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter Tight", fontWeight: 600, fontSize: big ? 22 : 18 }}>you</div>
    <div style={{ flex: 1, height: big ? 92 : 72, borderRadius: 46, border: `2px solid ${C.peach}`, background: C.white, display: "flex", alignItems: "center", padding: "0 26px", fontFamily: "Geist Mono", fontSize: big ? 30 : 24, color: C.ink }}>
      {typed}<span style={{ opacity: 0.9 }}>|</span>
    </div>
  </div>
);

const V1: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <GridBg t={1.4} />
    <TopChrome p={1} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontFamily: "Inter Tight", fontSize: 66, fontWeight: 500, color: C.grey }}>Comment</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center" }}>
      <span style={{ display: "inline-block", background: C.peach, color: C.ink, fontFamily: "Inter Tight", fontWeight: 700, fontSize: 210, letterSpacing: "-0.05em", lineHeight: 1, padding: "6px 34px 18px", borderRadius: 14 }}>TOGGLE</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center", fontFamily: "Inter Tight", fontSize: 38, color: C.head }}>and I&apos;ll send you all 11</div>
    <div>
      <Card x={110} y={760} w={860} h={330} title="Comments">
        <div style={{ padding: "26px 34px", display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: "Inter Tight", fontSize: 24, color: C.grey }}>
            <span style={{ width: 40, height: 40, borderRadius: 20, background: C.peachL, display: "inline-block" }} /> <b style={{ color: C.ink }}>haneefbuilds.ai</b> · pinned
          </div>
          <CommentBar w={790} big />
        </div>
      </Card>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}><MiniGrid size={72} /></div>
    <FooterNote p={1} />
  </AbsoluteFill>
);

const V2: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <GridBg t={1.4} />
    <TopChrome p={1} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 190, textAlign: "center", fontFamily: "Inter Tight", fontWeight: 600, fontSize: 70, lineHeight: 1.08, color: C.head }}>
      Comment <span style={{ background: C.peach, padding: "0 12px", borderRadius: 8 }}>TOGGLE</span> and I&apos;ll send you all 11
    </div>
    <div style={{ position: "absolute", left: -40, right: -40, top: 470, height: 300, background: C.peachL, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 250, letterSpacing: "-0.05em", color: "rgba(226,118,74,.55)" }}>TOGGLE</div>
    </div>
    <Card x={90} y={840} w={900} h={320} title="Comments">
      <div style={{ padding: "26px 34px" }}><CommentBar big /></div>
    </Card>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1220, display: "flex", justifyContent: "center" }}><MiniGrid size={76} /></div>
    <FooterNote p={1} />
  </AbsoluteFill>
);

const V3: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <GridBg t={1.4} />
    <TopChrome p={1} />
    <div style={{ position: "absolute", left: 70, top: 200, fontFamily: "Geist Mono", fontSize: 24, letterSpacing: "0.22em", color: C.grey }}>// ONE WORD</div>
    <div style={{ position: "absolute", left: 64, top: 250, fontFamily: "Inter Tight", fontWeight: 700, fontSize: 168, letterSpacing: "-0.045em", color: C.ink, lineHeight: 1 }}>Comment</div>
    <div style={{ position: "absolute", left: 64, top: 420, fontFamily: "Inter Tight", fontWeight: 700, fontSize: 236, letterSpacing: "-0.055em", color: C.ink, lineHeight: 1 }}>TOGGLE</div>
    <div style={{ position: "absolute", left: 70, top: 660, width: 640, height: 12, background: C.peach, borderRadius: 6 }} />
    <div style={{ position: "absolute", left: 70, top: 700, fontFamily: "Inter Tight", fontSize: 36, color: C.grey }}>and I&apos;ll DM you the file</div>
    <div style={{ position: "absolute", left: 90, top: 830 }}><CommentBar w={900} big /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center" }}><MiniGrid size={78} /></div>
    <FooterNote p={1} />
  </AbsoluteFill>
);

const V4: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <GridBg t={1.4} />
    <TopChrome p={1} />
    <Card x={70} y={300} w={940} h={790} title="11 toggles" right={<Chip tone="peach">free</Chip>}>
      <div style={{ padding: "24px 28px 0", display: "flex", justifyContent: "center" }}><MiniGrid size={140} cols={4} /></div>
      <div style={{ padding: "30px 34px 0", textAlign: "center" }}>
        <div style={{ fontFamily: "Inter Tight", fontWeight: 500, fontSize: 52, color: C.grey }}>Comment</div>
        <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 150, letterSpacing: "-0.05em", color: C.ink, lineHeight: 1 }}>TOGGLE</div>
        <div style={{ fontFamily: "Inter Tight", fontSize: 32, color: C.grey, marginTop: 6 }}>and I&apos;ll send you the file</div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", padding: "26px 0 0" }}>
        <div style={{ background: C.ink, color: C.white, borderRadius: 30, padding: "12px 26px", fontFamily: "Geist Mono", fontSize: 22, letterSpacing: "0.1em" }}>LINK SENT ✓</div>
      </div>
    </Card>
    <FooterNote p={1} />
  </AbsoluteFill>
);

export const TglCta: React.FC<{ variant?: number }> = ({ variant = 1 }) => {
  if (variant === 2) return <V2 />;
  if (variant === 3) return <V3 />;
  if (variant === 4) return <V4 />;
  return <V1 />;
};
