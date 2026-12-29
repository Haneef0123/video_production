import React from "react";
import { SCENE, clamp, eInOut, eOut, ramp, spiralPath } from "../lib/wreckingBall";

const MARK = spiralPath(0, 0, 150, 3.15, 1.2);

/**
 * End card: the spiral mark draws itself on, then the wordmark rises.
 * `pathLength={1}` lets the draw be a pure dash offset, which is stable
 * in every render worker.
 */
export const Logo: React.FC<{ t: number }> = ({ t }) => {
  const lg = ramp(t, SCENE.logoIn, SCENE.logoIn + 0.9);
  const draw = eInOut(clamp(lg));
  const word = ramp(t, SCENE.wordIn, SCENE.wordIn + 0.7);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: lg > 0 ? 1 : 0,
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="-180 -180 360 360"
        width={300}
        height={300}
        style={{ position: "absolute", left: 540, top: 548, marginLeft: -150 }}
      >
        <path
          d={MARK}
          fill="none"
          stroke="#14140F"
          strokeWidth={9}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - draw}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 880,
          textAlign: "center",
          fontFamily: "'Snell Roundhand', 'Apple Chancery', cursive",
          fontWeight: 700,
          fontSize: 112,
          lineHeight: 1,
          color: "#141410",
          letterSpacing: "-.01em",
          opacity: word,
          translate: `0px ${(1 - eOut(word)) * 14}px`,
        }}
      >
        haneefbuilds.ai
      </div>
    </div>
  );
};
