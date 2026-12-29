# Character study — the rooftop reference

Source: `ref/full_01.png`, a frame from the user's reference video (1080×1920).
Method: the reference is pixel-art-styled illustration, so **4 screen px = 1 art px**
(verified by block structure and by the pixel rhythm at 7× zoom). Every character
below was read out at that grid, not redrawn by eye.

## The grid

| | value |
|---|---|
| video | 1080 × 1920, 25 fps, 25.4 s |
| art canvas | **270 × 480** |
| one art pixel | 4 × 4 screen px |
| character colours | sampled per cell, not guessed |

## Figures found

Two characters, both **facing left**, both **rim-lit from behind**, both seated
on the roof ridge with the parapet crossing their lower body.

### Boy — 50 × 59 art px

- **Flat cap** with a long peak that juts left and slightly down. The crown is
  the highest point of the silhouette, offset right of centre.
- **Hair** breaks the silhouette at the nape in a jagged mass, reaching the collar.
- **Face** is in shadow: brow, nose (1 px protrusion), chin. A single lighter cell
  reads as the cheek.
- **Collar**: a short V from the neck into the chest, with a rim highlight on it.
- **Near arm** hangs from the shoulder, elbow bent, forearm vertical, hand resting
  near the knee. The forearm carries the brightest continuous rim on the body.
- **Knees up**: the near knee is a rounded mass at lower left, separated from the
  torso by a **2-px gap of sky** — this gap is the single most recognisable cue in
  the silhouette.
- **Tones**: `#0c0d3d` fill (90%+), `#1a1a4a`, `#2f2a5c`, rim up to `#e2d8ea`/white.

### Dog — 60 × 48 art px

- **Two erect pointed ears**, separated by a 4-px notch — the topmost feature.
- **Long muzzle** pointing left and slightly down, with a jaw notch beneath.
- **Back**: one long straight slope from behind the ears down to the rump at ~30°.
  This line carries the strongest rim in the whole reference image.
- **Chest** dropped low at the front, front legs straight down, paw visible.
- **Tail** curls up behind the rump.
- **Tones**: same indigo ramp as the boy.

## Lighting rule (the thing that makes it look right)

The rim is not an outline. It appears only on the **up-left** contour, is
**1–2 px** thick, and steps through three values:

```
fill #0c0d3d  ->  inner lip #2f2a5c  ->  highlight #e2d8ea -> white
```

Interior is almost flat. Detail comes from the silhouette and the rim, not shading.

## What I got wrong the first time

- I drew a generic standing figure with a round head and a halo outline.
- The **cap** (and its left-pointing peak) is the character's identity — without it
  the shape is nobody.
- The **dog faces left**, same as the boy. I had it facing right.
- The rim is **directional and bright**, not a uniform sticker outline.
- The knee/sky gap and the collar V are what make the pose readable.

## Files

- `tools/readchar.py` — dump one character as an ASCII tone map + palette
- `tools/emit_chars.py` — read both, clean, and write `scenes/characters.js`
- `scenes/characters.js` — the sheet
- `out/03-characters.png` — render
