import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FPS } from "./lib";
import { ProviderTray, RouteDiagram } from "./Art";

/** QA sheet for the custom diagram art:  npx remotion still FlaPreview out/fla_art.png --props='{"which":"all"}' */
export const FlaPreview: React.FC<{ which?: "tray" | "route" | "all" }> = ({ which = "all" }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: C.paper, padding: 24, gap: 20, display: "flex", flexDirection: "column" }}>
      {which !== "route" ? (
        <div style={{ width: 1030, height: 344, background: "#fff", borderRadius: 16, overflow: "hidden" }}>
          <ProviderTray p={0.75} t={t} />
        </div>
      ) : null}
      {which !== "tray" ? (
        <div style={{ width: 1030, height: 600, background: "#fff", borderRadius: 16, overflow: "hidden" }}>
          <RouteDiagram p={0.75} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
