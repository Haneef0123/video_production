# plugins_motion — 24 Claude plugins, restyled

1080×1920, 30 fps, 47.5 s, Kai VO + 120 BPM bed. The same content as `claude_plugins_30`,
rebuilt with the visual system from `motion_film`: paper / ink / one orange, Inter Display,
canvas `renderFrame(t)`, no footage, no gradients.

**This reel does not use v1 or v2.** The style only exists in the canvas engine (`build/src.html`),
so `render.sh` is not the path here — commands are below.

## Files
- `build/src.html` — composition (fonts are `__FD500__` / `__FD700__` placeholders)
- `build/build.js` — inlines the two Inter Display subsets → `build/index.html`
- `build/render.js` — headless Chrome → `build/frames/` (`--only=t1,t2` for stills)
- `build/data.js` — chapter + word timings, generated from `words.json`
- `audio/score.py` — bed, foley and voice mix → `public/mix.wav`
- `reel_motion.mp4` — 2.7 MB, H.264 + AAC 320k
- `public/verify_sheet.png` — every plugin name checked against the frame where it is spoken
- `reel_motion_silent.mp4` — picture only
- `public/sheet.png` — six-frame overview

## Render
```bash
cd build && node build.js && node render.js --out=frames --workers=6
ffmpeg -y -framerate 30 -i frames/frame_%05d.png -c:v libx264 -profile:v high -crf 16 \
  -preset slow -pix_fmt yuv420p -movflags +faststart ../reel_motion_silent.mp4
cd .. && /Users/haneefshaikh/Documents/Video_production/.venv/bin/python audio/score.py
ffmpeg -y -i reel_motion_silent.mp4 -i public/mix.wav -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest reel_motion.mp4
```

## Timing map (voice-driven)
| t | what |
|---|---|
| 0.00 | `24.` + CLAUDE PLUGINS / THAT REPLACE A / $2,000/MONTH HIRE. The full stop is the orange dot |
| 3.43 | hook out, four job rows in, dot flies to row 01 |
| 4.60 | rows 02–04 dim, the dot claims CODE |
| 7.06 | cut to `01 / 04 — CODE`; six numbered slots open |
| 8.35 | names land on their spoken words (six per chapter) |
| 15.46 | `02 — RESEARCH` |
| 22.64 | `03 — DESIGN` |
| 29.96 | `04 — WRITE + VIDEO` |
| 37.97 | black: `ALL 24.` (dot lands on "four"), then ONE ROW / ONE PLUGIN / READ WHAT IT RUNS |
| 43.91 | CTA: `plugins` in a comment box, dot becomes the tittle of the i at 44.49 |
| 47.50 | hold |

Name timings come from `voice/words.json`; chapter cuts sit on the SRT cue starts.
Pronunciation: `ECC=E, C, C`, `REA=R E A` (spaces, not commas — the comma form made the engine add a
trailing "A"), `UI/UX=U I, U X`. The caution line is spoken as "Don't install all twenty-four of them."
so the engine does not clip the final "four".
`public/verify_sheet.png` is one frame per name at (spoken word + 0.25 s) — all 24 in order.

## Sound
- House `voiceover` CLI, Kai (`ICL_en_male_310M_CoreyK`), punchy, tight. 46.5 s.
- Bed: Am9 / Fmaj7 / Cmaj7 / G6 pad, sub, soft kick on 1 & 3, offbeat hats — ducked up to 9 dB
  under speech (45 ms RMS, 270 ms smoothing).
- Foley no longer lands on a syllable: chapter hits sit 0.12 s *before* the cut, the swoosh ends
  before the voice starts, and the per-name ticks are gone (only the first name of each chapter
  gets a quiet one, 0.10 s late).
- The voice is summed after the bed/foley soft-clipper, so nothing squashes it; a lookahead
  limiter only touches the peaks. −14.4 LUFS, −1.8 dBTP.

## Type spacing (fixed rule)
- Letter gap: 0.10 em of ink between every pair, measured from rasterised glyph profiles over the
  whole glyph (0.02–0.62 em above the baseline). The band must include the baseline: `L` keeps all
  its ink at the foot, and excluding it merged the two `L`s in `ALL`.
- Word gap: **0.30 em of ink, every time**, independent of the letters on either side. Before this
  it was a glyph advance + tracking, which drifted with the neighbouring letter shapes.
- No px tracking anywhere: every size uses the same em ratios, so a 74 px name and a 200 px
  chapter header sit on the same optical grid.

## Notes / open
- No separate caption track: the kinetic type *is* the transcript for the names, and the chapter
  headers carry the spoken sentence. If you want burned subtitles for the connective lines,
  say so — it is a bottom layer away.
- 24 names in 45 s means 1.2–1.4 s per name; if it feels fast, drop the four chapter intros to
  one beat each and give the names another 0.2 s.
