# QA — Content Skills × Ootto (v1, Tick Tick Boom)

Run 2026-11-20 against `reel_content_skills_otto_v1_tickticboom.mp4` and `remotion_reels/src/cso/`.

## Reference analysis (step 1)
- `ffprobe`: 720×1280, 30 fps, HEVC, 34.30 s, audio.
- `scdet`: **0 cuts detected** → the reference is continuous motion, not cuts.
- Transcript (Whisper small.en): 94 words in 32.5 s = **2.90 words/s**; 12 spoken beats.
- Sheets: 1 fps (scene order), 4 fps (shot ends), 12 fps × 7 (transition construction), plus a 24–34 s end sheet.
- Shot list + transition names live in `reference/` and in the header of `src/cso/CsoReel.tsx`.

## Script (step 3)
- `script.txt` is the reference script **verbatim** (owner instruction). 94 words, 8 sentences, one sentence per line.
- Anchors are word indices, so a new take re-times every scene with no code change.

## Voice (step 4)
- VoiceStudio profile **Haneef Shaik** (`4aacc994`), take `voice/take_haneef_final.wav` (28.25 s).
- The keyword line was re-taken with `agency` lowercase and spliced at 26.22 s (the `04_voice.md` all-caps lesson).
- `align_words.py`: 94/94 words aligned, `filled: []`.
- Plain Whisper on the take: "Comment agency" audible at 26.22–26.74; "Ootto" heard as "auto" (expected).
- **Final-mix Whisper on the exported MP4** (no prompt, per `10_qa_export_delivery.md`): all 94 words present in order, "comment agency" at 25.90–26.30. No swallowed keyword.

## Music (step 9)
- Owner-supplied Tick Tick Boom; **instrumental stem only** under the voice (the rap vocal is wall-to-wall otherwise).
- Bed cut with `cut_song_bed.py` in two steady sections; measured in the bed: break **24.34–26.12 s**, beat return onset **26.169 s**.
- In the final mix: lowest point at **25.72 s**, onset at **26.239 s**; "AGENCY" starts at **26.22 s** → the slam lands within one frame of the keyword.
- Ducking: 0.38× under speech with 120 ms ramps; bed level 0.38. 50–200 Hz band energy confirms the groove is present across the reel and drops in the break.

## Picture (steps 5–7)
- 13 beats, each keyed to a spoken word; **no hard cuts** — push-into-sign, split-flap flip, collapse-to-node, badge drop, whip-pans, card fly-up, tilt, checker dissolve, shared Claude tile, desaturate crossfade, peach wave wipe.
- `CameraMotionBlur shutterAngle 180 samples 16`; camera on a keyframe track that never settles.
- Contact sheets inspected: `contact_sheet_v1.png` (2 fps) and `contact_sheet_v1_6fps_transitions.png` (6 fps).
- Full-resolution stills pulled at 0.0, 3.05, 4.6, 7.4, 10.5, 13.6, 15.6, 17.5, 18.6, 21.0, 23.2, 23.6, 24.6, 25.5, 26.5, 27.5, 28.4, 28.8, 29.2.
- Defects found and fixed in this pass: checker wipe painting paper over a whole scene at p=0; the headline staying white after the night scene (invisible CTA words); a clamp/render of the mast past the ground; badge/stamp/caption clipping; a dead black beat in the Ootto→office handoff; the GitHub card peeking in early.

## Export checks (step 10)
- 1080×1920, `30/1`, **891 frames** (29.717 s), H.264 High, AAC 192k stereo 44.1 kHz.
- Loudnorm two-pass: **−14.0 LUFS**, true peak **−1.4 dBFS**.
- Frame 0 is a finished frame; the end card holds 1.7 s after the last spoken word.

## What is verified vs not
Verified: frame count/size/fps, loudness, peak, word alignment, final-mix transcript, beat timing vs the keyword, and that every on-screen headline word is driven by its `words.json` start time.
Not verified: **nobody has listened to the mix** (music level, the 26.22 s splice seam, SFX balance), and nobody has watched it at full speed on a phone — the judgment calls on pace and the 29.7 s length are visual/structural only.
