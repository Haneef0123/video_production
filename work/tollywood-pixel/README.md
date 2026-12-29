# Tollywood, minimal pixel — series

Iconic South Indian film frames, rebuilt as 13-second vertical pixel loops.
Everything is code: no image assets, no stock footage, no editor.

**01 — BAAHUBALI · THE LINGAM** → `out/01-baahubali-the-lingam.mp4` (1080×1920, 30 fps, 13 s, with score)

## What it's built on

The [Pixel Studio](https://github.com/MuhammadaliMS/pixel-studio) engine (MIT), used unmodified at
`../pixel-studio/`. Scenes are plain JS; the engine enforces the rules that make it read as real
pixel art — 180×320 indexed canvas, no anti-aliasing, palette slots only, dithering instead of alpha,
12 fps stepped motion.

```
scenes/baahubali-lingam.js   the scene (all drawing + timing)
tools/score.py               the music bed (numpy, synthesised)
out/                         deliveries
```

## The 6-beat recipe (reusable for every episode)

| beat | time | what happens |
|---|---|---|
| 1 · settle | 0.0–3.0 | dither up from black, rain and rumble build, drone rises |
| 2 · first step | 3.0 | 5 px body compression, splash ring, temple drum + thud |
| 3 · reveal | 4.6 | lightning: 3 frames of bolt + a short 0.17 flash |
| 4 · second step | 5.6 | — | 
| 5 · the divine turn | 8.2 | second strike, warm bloom climbs the stone, choir enters, bell rings |
| 6 · title | 9.6–11.6 | typewriter "BAAHUBALI" + "THE LINGAM", then dithered fade to black |

The turn at 8.2 is the whole trick: the scene starts cool monochrome, then one warm accent
(slots 10–11) is introduced over the hero prop. That contrast is what people screenshot.

## Build commands

```bash
# stills while iterating
node ../pixel-studio/tools/render.mjs scenes/baahubali-lingam.js 2.0 9.9 --scale 6 --out /tmp/check

# sound
node ../pixel-studio/tools/render.mjs scenes/baahubali-lingam.js --wav out/sfx.wav
python3 tools/score.py 13 3.0,5.6,8.2 out/bed.wav
ffmpeg -y -i out/bed.wav -i out/sfx.wav -filter_complex \
  "[1:a]volume=0.80[s];[0:a][s]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[m]" \
  -map "[m]" out/mix.wav

# picture + mux
node ../pixel-studio/tools/render.mjs scenes/baahubali-lingam.js --mp4 out/_silent.mp4 --fps 30 --silent
ffmpeg -y -i out/_silent.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 256k -shortest \
  -movflags +faststart out/01-baahubali-the-lingam.mp4
```

## Palette

```
0 #04060a  1 #0a1018  2 #121c28  3 #1d2b3b  4 #2d4457  5 #48647a  6 #7d9aac  7 #e9f3f8
8 #3a1507  9 #8f3f13 10 #df8a2c 11 #ffd98a          <- the warm accent, used sparingly
```

Three tonal bands keep the frame legible: waterfall 5–7, wet stone 2–4, hero 0–1.
The hero is the darkest thing on screen and the highest-contrast shape — that's the rule.

## Caption draft

> BAAHUBALI (2015) — the lingam.
> 13 seconds, 180×320 pixels, zero art assets. Every drop of rain is code.
> Day 1 of rebuilding the most celebrated frames in Telugu cinema, one pixel at a time.
> #baahubali #prabhas #rajamouli #pixelart #tollywood #telugu #pixelanimation

## Next episodes, with the shot that sells them

- **RRR — Komaram Bheem's tiger hand-off** (fire, low angle, torchlight)
- **Eega — the fly on the balcony rail** (tiny subject, huge negative space)
- **Magadheera — the cliff leap on horseback** (vertical fall, speed lines)
- **Pushpa — the "thaggede le" shoulder turn** (red sandalwood dust, one warm pop)
- **Baahubali 2 — Bhallaladeva's statue fall** (silhouette against the crowd)
