import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions } from "./components/Captions";
import { Hud } from "./components/Hud";
import { Overlays } from "./components/Overlays";
import { COLORS } from "./lib/wreckingBall";
import { PhotoScene } from "./scenes/PhotoScene";

/**
 * A 10-second Remotion port of the opening of the "wrecking ball" reel
 * (reels/wrecking_ball). The ball, chain and counter share one analytic
 * curve, so scrubbing in Studio never shows a seam.
 */
export const WreckingBallSample: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill
      style={{ backgroundColor: COLORS.paper, overflow: "hidden" }}
    >
      <PhotoScene t={t} />
      <Hud t={t} />
      <Captions t={t} />
      <Overlays />
      <Audio src={staticFile("audio/wrecking_ball_10s.wav")} />
    </AbsoluteFill>
  );
};
