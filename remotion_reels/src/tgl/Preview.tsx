import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FPS } from "./lib";
import { DotMatrix, Mercury, SnowGlobe, Symbiote } from "./TogglesA";
import { ArcReactor, BoulderRun, NeonSign, Tide } from "./TogglesB";
import { Eclipse, Origami, SleepyBlob } from "./TogglesC";

/**
 * QA sheet for the toggle art: renders one set (A/B/C) at three knob positions.
 *   npx remotion still TglPreview out/tgl_A.png --props='{"set":"A"}'
 */

const SETS = {
  A: [["Symbiote", Symbiote], ["Snow Globe", SnowGlobe], ["Mercury", Mercury], ["Dot Matrix", DotMatrix]],
  B: [["Boulder Run", BoulderRun], ["Tide", Tide], ["Neon Sign", NeonSign], ["Arc Reactor", ArcReactor]],
  C: [["Origami", Origami], ["Eclipse", Eclipse], ["Sleepy Blob", SleepyBlob]],
} as const;

export const TglPreview: React.FC<{ set?: "A" | "B" | "C" }> = ({ set = "A" }) => {
  const t = useCurrentFrame() / FPS;
  const items = SETS[set];
  return (
    <AbsoluteFill style={{ background: C.paper, padding: 30 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {items.map(([name, Comp], i) => (
          <div key={name} style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ width: 120, fontFamily: "Geist Mono", fontSize: 16, color: C.grey }}>{name}</div>
            {[0, 0.5, 1].map((p) => (
              <div key={p} style={{ width: 300, height: 140, background: C.white, borderRadius: 12, overflow: "hidden" }}>
                <svg width={300} height={140} viewBox="0 0 900 420">
                  <Comp p={p} t={t} />
                </svg>
              </div>
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
