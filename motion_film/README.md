# Opus — Motion (15s, 1920×1080, 60fps)

Single-file canvas film. Every pixel is a function of `t` inside `renderFrame(t)`;
no CSS transitions, timers or state between frames.

## Files
- `index.html` — the whole film (Inter Display inlined, 197 KB). Open it in a browser; `window.renderFrame(seconds)` draws any frame.
- `src/film.html` — editable source (fonts are `__FD500__` / `__FD700__` placeholders).
- `build.js` — inlines the subset Inter Display (opsz 32, 500/700) fonts into `index.html`.
- `build/InterD-*.subset.ttf` — instanced from the Inter variable font, subset to ASCII + `ı`.
- `render.js` — headless Chrome → PNG sequence (`--only=t1,t2` for stills).
- `opus_motion.mp4` — 900 frames, H.264 high CRF 15 + AAC 320 kbps, 5.1 MB.
- `opus_motion_silent.mp4` — the same picture without the mix.
- `audio/score.py` — synthesises the whole soundtrack (no samples, no external track).
- `audio/score.wav` — 48 kHz stereo master, -15.2 LUFS, true peak -1.5 dBTP.
- `stills_final/` — toggle, graph, kinetic type, end card stills.

## Render
```bash
node build.js
node render.js --out=frames --workers=6
ffmpeg -y -framerate 60 -i frames/frame_%05d.png -c:v libx264 -profile:v high -crf 15 \
  -preset slow -pix_fmt yuv420p -movflags +faststart opus_motion_silent.mp4
```
Stills: `node render.js --only=0.52,3.45,7.0,10.6 --out=stills`

Audio + mux:
```bash
.venv/bin/python audio/score.py
ffmpeg -i opus_motion_silent.mp4 -i audio/score.wav -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest opus_motion.mp4
```

## Beat map — 120 BPM, one beat = 0.5 s
| # | t | action |
|---|---|---|
| 0 | 0.00 | Settings row holds, toggle off |
| 1 | 0.50 | Cursor click, knob springs right |
| 2 | 1.00 | Letters bend, "Reduce" exits, dot leaves the knob |
| 3 | 1.50 | "Motion" locks, dot becomes the tittle of the i |
| 4 | 2.00 | Dot jumps off the word |
| 5 | 2.50 | Dot lands on the graph origin, curve starts |
| 6 | 3.00 | Curve overshoots its peak |
| 7 | 3.50 | +38% callout rises, dot settles |
| 8 | 4.00 | Dot shoots the line, graph clears |
| 9 | 4.50 | Orange disc fills the frame |
| 10 | 5.00 | Black square rotates inside |
| 11 | 5.50 | Square stretches into a pill |
| 12 | 6.00 | Contracts to one dot on black |
| 13 | 6.50 | Type ring builds |
| 14 | 7.00 | Ring orbits |
| 15 | 7.50 | Letters open out |
| 16 | 8.00 | Halftone resolves |
| 17 | 8.50 | Field expands past the edges |
| 18 | 9.00 | Dots swallow the frame |
| 19 | 9.50 | Flip reveals the end card |
| 20 | 10.00 | Dot lands on the i, role rises |
| 21 | 10.50 | Card holds (1.8% push) |
| 22 | 11.00 | Card holds |
| 23 | 11.50 | Dot lifts, card exits |
| 24 | 12.00 | Halftone flash |
| 25 | 12.50 | Graph rewinds under the dot |
| 26 | 13.00 | Toggle returns, dot merges into the knob |
| 27 | 13.50 | Knob springs off |
| 28 | 14.00 | Loop frame restored |
| 29 | 14.50 | Hold to 15.00 — frame 899 is pixel-identical to frame 0 |

## Motion rules
- Springs are closed-form (`spring(t, ζ, ωn)`), no keyframe easing on the physics.
- The graph is drawn from the same `resp(t)` that positions the dot; ζ = 0.294 → +38% overshoot, peak at 0.45 s.
- The toggle, dot, disc, square and pill share one anchor: `(960, 540)`.
- The dot is one element across every scene; it is never faded or scaled in as a new object.
- Type is Inter Display (opsz 32). Layouts are built **after** `document.fonts.ready` (`initLayouts()`);
  building them at parse time measured a fallback font and every gap was wrong.
- Glyphs are placed by rasterised ink profiles (`glyphProfile` + `pairStep`), so the closest visible
  gap in the x-height band is 0.075 em for every pair and the word space is 0.27 em — at 116, 168 and 300 px.
- Text moves as a lockup while it resizes, so letters never collide mid-morph.
- Palette: paper `#F2EDE3`, ink `#0D0D0B`, orange `#FF4D00`.

## Sound
- 120 BPM, A minor, 15.000 s; the beat grid is the cut grid, so the picture and the score share
  the same 0.5 s clock. A minor pad, sub bass, 4-on-floor kick and a 16th pluck carry the body;
  the drums drop out at 9.2 s for the flip and return under the card.
- Foley is placed on the visible actions, not on the bar: click 0.50, morph whoosh 0.98,
  tittle tick 1.36, jump 2.00, land 2.50, peak ping 2.95, shoot 4.00, impact 4.24, wipe 4.62,
  square lock 4.70, stretch 5.30, contract 5.78, ring ticks 6.25–6.95, open-out 7.36,
  riser 7.85, flip 9.20, card hit 9.48, chime 10.00, reverse 11.55, rewind 12.20,
  toggle click 13.18. Measured onsets land within 10 ms of the frame times.
- Mastered with a music-bus arrangement envelope so the intro, the drop and the tail breathe;
  -15.2 LUFS integrated, -1.5 dBTP, LRA 3.9.
