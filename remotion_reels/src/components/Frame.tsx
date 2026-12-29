import React from "react";
import { SCENE, ramp } from "../lib/wreckingBall";

/** The rounded viewfinder that draws around the phone feed. */
export const Frame: React.FC<{ t: number }> = ({ t }) => {
  const opacity =
    ramp(t, SCENE.frameIn, SCENE.frameIn + 0.45) * (1 - ramp(t, 23.2, 23.5));

  return (
    <div
      style={{
        position: "absolute",
        left: 74,
        right: 74,
        top: 112,
        bottom: 112,
        border: "1.6px solid #45443E",
        borderRadius: 52,
        opacity,
      }}
    />
  );
};
