# haneefbuilds.ai — wrecking ball · 29.77s vertical reel

`reel.mp4` — 1080×1920, 30 fps, 893 frames = 29.7667s, H.264 high + AAC 48k stereo.
Built to the reference frame by frame (timings measured from the source, not guessed).

## Timeline
| t | beat |
|---|---|
| 0.0–6.5 | `REC 00:00:0x:xx` (ramps to 2× after 4s, like the reference) + `100.000 FPS`. Ball enters from the left and decelerates toward the wall. `FRAMES TO IMPACT` 162 → 016 |
| 6.55 | HUD swaps to `● watching 7.2s` — counts real watch time to the last frame |
| 7.0–9.9 | "You just" → "You just watched a wrecking ball / **for 7 seconds.**" |
| 10.25–13.25 | Blueprint: wireframe ball, wall and chain on graph paper — `distance to impact = 3 mm`, `time to impact = never`, `attention = held`. Caption "A wrecking ball / **that was never there.**" |
| 13.55–15.7 | "And you're still watching, / **waiting for**" |
| 15.5 | Rounded frame draws; scene clears |
| 16.35–21.7 | Phone feed: `your.business` (this reel) → chart `$179 → $35` → SUNHAUS can. "Now imagine / **that was your business.**" |
| 20.15–21.8 | "That's what we make. / **Videos people don't scroll past.**" |
| **22.40** | **Impact.** Wall shatters into its own bricks; dust; rubble settles |
| 25.05 | Spiral mark draws + cursive **haneefbuilds.ai** |
| 26.1–29.77 | "Video for businesses, in any style." / **DM "VIDEO"** (orange rule) |

## The motion / counter sync
One analytic curve drives everything — no keyframes, so there are no seams:

```
v(t)   = 4 + 242·e^(−t)        px/s      (starts 246, ends 4 — never zero)
gap(t) = 360 − [4t + 242(1 − e^(−t))]
ball x = 465 − gap
counter = round(162 · (gap/360)^1.35)
```

| t | 0 | 0.5 | 1 | 2 | 3 | 4 | 6 | 6.5 | 10 | 16 | 21.9 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| x | 105 | 202 | 262 | 323 | 347 | 359 | 371 | 373 | 387 | 411 | 435 |
| v px/s | 240 | 147 | 91 | 36 | 16 | 8.3 | 4.6 | 4.4 | 4.0 | 4.0 | 4.0 |
| count | 162 | 106 | 75 | 46 | 36 | 31 | 27 | 26 | – | – | – |

The velocity decays monotonically to a 4 px/s floor and stays there: the ball is
always moving, and it can only move *forward*. The counter is a strictly monotone
function of the gap, so its rate is the ball's rate — same slowdown, no drift, no jump.
The chain attaches 42% of the way from the ball's apex to its radial contact point —
13.5 px right of dead centre at rest, 25 px during the swing — so the joint reads as a
lug on the shoulder rather than a pin through the crown. The ball is placed by its own
transform and never rotates with the chain.

## Build
```
build/index.html   compose (frame-driven: window.renderFrame(t), no CSS transitions)
build/render.js    Chrome screenshot renderer, 1080×1920
build/audio2.py    numpy sound design -> build/audio/mix2.wav
```
```
cd build && node render.js --out=frames --workers=6
cd .. && ffmpeg -framerate 30 -i build/frames/frame_%05d.png -i build/audio/mix2.wav \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k \
  -movflags +faststart reel.mp4
```
`frames/` is ~1.4 GB and is deleted after export; one command regenerates it.

## Type
**Inter Tight** (300–700, downloaded from Google Fonts, installed in ~/Library/Fonts)
for all copy; GeistMono for HUD numerals; Snell Roundhand for the haneefbuilds.ai wordmark.
Statements: 62px / weight 600 / `#17170F` / tracking −2.4%. Secondary: 33px / 380 / `#7C7970`.

## Sound
All synthesised, no library track. Ticks are generated from the same gap curve, so
they decelerate with the ball (58 ticks over 6.5s). Tape-stop at the HUD swap, pen ticks
on the annotations, scroll whooshes, riser into the 22.40 impact, brick clatter decaying
under the logo. Peak −2.4 dBFS.
