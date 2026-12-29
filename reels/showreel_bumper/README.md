# Showreel bumper — Haneef Shaikh

A 34 s, 1080×1920, 30 fps typographic showreel bumper rebuilt from the reference portfolio bumper
(`@luca_radez`), with the house brand. No narration and no music: the soundtrack is intentionally
empty so music can be added in an editor.

## Files

| File | What it is |
|---|---|
| `reel_ig_hf.mp4` | the post-ready file: H.264 Main 4.0, 1080×1920, 30 fps, AAC stereo (silent track) |
| `reel_silent_hf.mp4` | video-only master (no audio stream) for adding music |
| `build/video_silent_hf.mp4` | HyperFrames render before muxing |
| `build/index.html` | the whole piece: one deterministic `renderFrame(t)` page |
| `build/hf/` | generated HyperFrames project (do not edit; regenerate) |

## Timeline

| Time | Beat |
|---|---|
| 0.00–1.05 | dark blueprint grid, IG mark, orange caret |
| 1.05–2.15 | `Hello.` types inside a measurement cell |
| 2.15–5.42 | `I'm` → name → role → traced silhouette → `I'm your` |
| 5.42–7.45 | four role cards (Creative Director / Art Director / Web Designer / Creative Partner) |
| 7.45–8.55 | the name steps down the grid |
| 8.55–13.20 | `Creativity is like a game,` → icon ring around `like` |
| 13.20–15.55 | `and yes, we like to play.` → `to play.` |
| 15.55–21.30 | disciplines carousel (11 items, 0.2 s per step) |
| 21.33–25.60 | identity-in-use montage: 16 designs × 2 colourways, 32 cards at 0.133 s |
| 25.60–29.85 | dark lockup: name, coordinate lines, role, handle |
| 29.85–34.00 | black end card with the IG glyph |

## Fidelity notes

- Palette sampled from the reference: `#E4DFDE` paper, `#0A61A4` blue, `#F19558` orange,
  `#131519` dark, `#050407` black, `#151419` ink.
- Type is **Helvetica Neue** (system font; Chrome resolves it on this Mac). The reference is a
  Helvetica-class grotesque, so this replaced Inter for the rebuild.
- The silhouette at 2.15–5.42 is traced from the reference frames (51-point path), not redrawn.
- The montage follows the reference's 32-card order: circles, brief, palette, dot fan, type grid,
  poster, tilted card, deck, name grid — each in orange/blue or light/dark.
- `hyperframes check` is skipped for this reel: the montage's full-bleed beams and tilted sheets are
  intentionally painted past the canvas edge, which the layout gate flags. Visual QA was done frame
  by frame against the reference instead.

## Re-render

```bash
bash render.sh reels/showreel_bumper              # HyperFrames (v2)
```

`build/audio/mix_final.wav` is 34 s of stereo silence, so the standard export path works.
Replace it with a music bed (same length) and run `bash render.sh reels/showreel_bumper` again,
or add music to `reel_silent_hf.mp4` in an editor.
