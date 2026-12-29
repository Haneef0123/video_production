import React from "react";
import { GEIST_MONO, INTER_TIGHT } from "../lib/fonts";
import {
  COLORS,
  counterAt,
  ramp,
  timecodeAt,
} from "../lib/wreckingBall";

const cornerBase: React.CSSProperties = {
  position: "absolute",
  width: 38,
  height: 38,
  border: "0 solid #B7B3A8",
};

/**
 * The camera HUD: REC timecode (which ramps to 2x after 4s, like the
 * source), the fake 100 FPS readout, the corner brackets, and the
 * frames-to-impact counter that is a function of the ball's gap.
 */
export const Hud: React.FC<{ t: number }> = ({ t }) => {
  const swapped = t >= 6.55;
  const count = counterAt(t);
  const countColor = count !== null && count <= 22 ? "#B2452A" : "#3B3A34";

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* corner brackets */}
      <div
        style={{
          position: "absolute",
          inset: 34,
          opacity: 1 - ramp(t, 15.35, 15.5),
        }}
      >
        <div style={{ ...cornerBase, left: 0, top: 0, borderLeftWidth: 1.5, borderTopWidth: 1.5 }} />
        <div style={{ ...cornerBase, right: 0, top: 0, borderRightWidth: 1.5, borderTopWidth: 1.5 }} />
        <div style={{ ...cornerBase, left: 0, bottom: 0, borderLeftWidth: 1.5, borderBottomWidth: 1.5 }} />
        <div style={{ ...cornerBase, right: 0, bottom: 0, borderRightWidth: 1.5, borderBottomWidth: 1.5 }} />
      </div>

      {/* REC + FPS */}
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 18,
          display: "flex",
          alignItems: "center",
          gap: 13,
          fontFamily: GEIST_MONO,
          fontSize: 19,
          letterSpacing: ".16em",
          color: "#75736B",
          opacity: swapped ? 0 : 1,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: COLORS.accent,
          }}
        />
        <span style={{ fontVariantNumeric: "tabular-nums" }}>
          {timecodeAt(t)}
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          right: 70,
          top: 18,
          fontFamily: GEIST_MONO,
          fontSize: 19,
          letterSpacing: ".16em",
          color: "#8F8D84",
          opacity: swapped ? 0 : 1,
        }}
      >
        100.000 FPS
      </div>

      {/* watch-time HUD, replaces REC at 6.55s */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 18,
          textAlign: "center",
          fontFamily: GEIST_MONO,
          fontSize: 18,
          letterSpacing: ".14em",
          color: "#8F8D84",
          opacity: swapped ? 1 : 0,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: COLORS.accent,
            marginRight: 12,
            verticalAlign: 1,
          }}
        />
        watching {(t + 0.2).toFixed(1)}s
      </div>

      {/* frames to impact */}
      {count !== null ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1452,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: INTER_TIGHT,
              fontSize: 16,
              letterSpacing: ".42em",
              color: "#9B988F",
              fontWeight: 500,
              textTransform: "uppercase",
            }}
          >
            Frames to impact
          </div>
          <div
            style={{
              marginTop: 16,
              fontFamily: INTER_TIGHT,
              fontWeight: 300,
              fontSize: 96,
              letterSpacing: ".02em",
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
              color: countColor,
            }}
          >
            {String(count).padStart(3, "0")}
          </div>
        </div>
      ) : null}
    </div>
  );
};
