import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions } from "./components/Captions";
import { Frame } from "./components/Frame";
import { Hud } from "./components/Hud";
import { Logo } from "./components/Logo";
import { Overlays } from "./components/Overlays";
import { COLORS } from "./lib/wreckingBall";
import { BlueprintScene } from "./scenes/BlueprintScene";
import { PhoneScene } from "./scenes/PhoneScene";
import { PhotoScene } from "./scenes/PhotoScene";

/**
 * The full 29.77s "wrecking ball" reel, ported from
 * reels/wrecking_ball/build/index.html. One composition, one clock:
 * every scene reads the same frame number, so the impact, the counter
 * and the sound design cannot drift.
 */
export const WreckingBall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.paper, overflow: "hidden" }}>
      <PhotoScene t={t} />
      <BlueprintScene t={t} />
      <Frame t={t} />
      <PhoneScene t={t} />
      <Logo t={t} />
      <Hud t={t} />
      <Captions t={t} />
      <Overlays />
      <Audio src={staticFile("audio/wrecking_ball_mix.wav")} />
    </AbsoluteFill>
  );
};
