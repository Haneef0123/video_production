# QA — Content Skills × haneefbuilds look (v1, Tick Tick Boom)

Run 2026-11-21 against `reel_content_skills_hb_v1_tickticboom.mp4` and `remotion_reels/src/csh/` (composition `CshReel`).

## What this is
The Otto reel's script and voice, re-dressed in the haneefbuilds house palette/theme (paper grid, salmon #F4A884,
white cards, mono labels, two-tone headline with salmon chip / selection box) and built with the McDonald's motion
system (camera keyframes that never settle, `CameraMotionBlur` 180° × 16 samples, every scene ending in a move that
becomes the next one). Style frames approved first: `video_production_2/style_frames/content_skills_v2/board.png`.

## Voice
- Base: `reels/content_skills_otto/voice/take_haneef_final.wav` (owner's VoiceStudio take, 28.25 s).
- Line 3 changed "54" → "50+" (owner, 2026-11-21). Re-taken with the Haneef Shaik profile (`4aacc994`), seeds 7/21/42;
  **seed 21** kept (3.13 s, loudness within 0.2 dB of the original line).
- Spliced into the take's own digital-silence gap (5.03–8.22 s), new speech at 5.06 s, no time-stretch, 40 ms
  fade-in. The take length is unchanged (28.248 s), so every later word — and the music's beat return on "AGENCY" —
  keeps its original time.
- A first splice with an 8 ms fade-in made Whisper hear "a 50 plus" (hard onset); the 40 ms fade reads "50 plus".
- `words.json`: Otto's verified times everywhere except words 15–21 (re-aligned); `50+` = 5.06–5.60 by hand.

## Picture
- 11 scenes, 19 headline phrases, all keyed to word indices (`script.tsx`).
- Transitions: push into the repo title → salmon chip grows to full frame → frame collapses into the grid's first
  tile → tiles collapse into the YOU node → whip-pan → card-to-card pan → fly-up → rise → window morphs skills/ →
  Claude → tilt down to Ootto → push into the phone, lights out → salmon diagonal wipe → AGENCY slam.
- Fixed in review (3 render passes): overlapping desk cards; empty lower half on the Claude beat; ~0.3 s of blank
  paper after the wipe; spec credit colliding with the footer (now merged into the footer on the end beat).
- Contact sheets inspected: `contact_sheet_v1.png` (2 fps) plus full-res stills at 24 moments.

## Export
- 1080×1920, 30/1, **891 frames** (29.8 s), H.264 High, AAC LC 44.1 kHz stereo ~200 kb/s.
- Two-pass loudnorm: **−14.0 LUFS**, true peak **−1.3 dBFS**.

## Final-mix word check (Whisper small.en, no prompt, on the exported mp4)
All 94 script words heard in order. Differences, all expected: "50+" → "50 plus"; "Ootto" → "auto";
a trailing "Bye." at 27.98 s with 0.25 confidence (Whisper filler on the outro; same voice + sting as the Otto reel).
"Comment AGENCY" at 26.06–26.76 s; the bed's beat return is unchanged at ~26.2 s.

## Not verified
- **Nobody has listened to the mix** (splice seam at 5.06 s, SFX balance, music level).
- Not watched at full speed on a phone.
- Repo numbers on screen (520 stars, 81 forks) are from 2026-11-20 — re-check before posting.
- Render note: port 3000 was taken by another app mid-session (404 on assets); renders now pass `--port=3417`.
