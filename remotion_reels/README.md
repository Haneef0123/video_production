# Remotion reels

A second render engine for the house reels, built with [Remotion](https://www.remotion.dev)
(Remotion 4 + React 19).

Two compositions, both 1080×1920 at 30 fps:

| Composition | Length | Output |
|---|---|---|
| **`WreckingBall`** | 29.77 s (893 frames) | `out/wrecking_ball_remotion.mp4` |
| `WreckingBallSample` | 10.0 s (300 frames) | `out/wrecking_ball_remotion_10s.mp4` |

The full composition is a frame-for-frame remake of `reels/wrecking_ball`:
ball and chain, HUD, blueprint, phone feed, impact, and the logo end card.
Audio is the reel's own mix (`build/audio/mix2.wav`); the 10 s sample uses a
trimmed copy with a 0.45 s fade.

## Commands

```bash
bun install                 # once
bun run dev                 # Remotion Studio → http://localhost:3000
bun run render              # full reel  → out/wrecking_ball_remotion.mp4
bun run render:sample       # 10 s cut   → out/wrecking_ball_remotion_10s.mp4
bun run still -- --frame=0  # single frame for QA
```

`bun run dev` opens the Studio, where the timeline can be scrubbed,
frame-stepped and edited with hot reload.

## Why the config points at Chrome

This Mac's network policy blocks `remotion.media`, so Remotion cannot download
its managed `chrome-headless-shell`. `remotion.config.ts` therefore sets
`Config.setBrowserExecutable()` to the installed Google Chrome, and renders use
that. On an unrestricted machine the line can be deleted.

## How the port is organised

```
src/
  Root.tsx                  registers both compositions
  WreckingBall.tsx          full reel: scene stack + full mix
  WreckingBallSample.tsx    10 s cut
  scenes/PhotoScene.tsx     SVG stage: wall, spiral, chain, ball; debris + dust after impact
  scenes/BlueprintScene.tsx graph-paper wireframe, annotations, moving dimension line
  scenes/PhoneScene.tsx     512×1022 phone with the three-card feed
  components/Hud.tsx        REC timecode, 100.000 FPS, brackets, frames-to-impact counter
  components/Frame.tsx      the rounded viewfinder around the feed
  components/Logo.tsx       self-drawing spiral + wordmark
  components/Captions.tsx   every spoken beat and the two accent rules
  components/Overlays.tsx   film grain + vignette
  lib/wreckingBall.ts       geometry, seeded bricks/debris, gap curve, counter, beats
  lib/fonts.ts              local Inter Tight 300–700 + Geist Mono
public/
  fonts/                    the reels' TTFs, loaded offline via @remotion/fonts
  audio/                    full mix + 10 s trimmed mix
```

## Fidelity notes

The port keeps the source's one-curve motion instead of replacing it with
keyframes:

```
v(t)   = 4 + 242.4·e^(−t)                  px/s
gap(t) = 360 − [4t + 242.4(1 − e^(−t))]
angle  = asin((−235 − gap) / 1180)
count  = round(162 · (gap/360)^1.35)
```

so the ball, chain angle and counter are read from the same quantity and cannot
drift apart. The debris is generated from the original seeded LCG in the same
RNG order as the page, so every shard is the brick it used to be, thrown on the
same ballistic arc.

Verified against the source: **SSIM 0.959 (Y 0.942)** over all 893 frames. The
remaining delta is font rasterisation (the page used the variable Inter Tight;
this uses the installed static weights) and Chrome/AAC encode differences.

To diff a frame: `ffmpeg -ss 23 -i reels/wrecking_ball/reel.mp4 -frames:v 1 /tmp/a.png`
and `bun run still -- --frame=690`, then compare side by side.
