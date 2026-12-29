# claude_plugins_30 — build notes

Same narration as the reference reel (`DfBQ1AgOC1S`), rebuilt in the house style with the mechanics that made the
reference work: the tile board that sorts itself into rows, chapter cards, a per-name list, the pick-one-row ladder, and
a comment-box CTA. Tiles carry each repo's real avatar (`build/img/`, owner avatars pulled from GitHub, 29 Oct 2026), like the reference.
The owner overrode house rule 6 (no logos/faces) for this reel on 2026-10-29 — the avatars include faces.

## Cut: 24 plugins in 4 chapters
Chapter 03 ("Big projects, fewer tokens") was dropped to shorten the reel — least coherent group, overlaps the code
chapter. Every "30" became "24"; star total recomputed for the 24: 3,383,456.

## Voice
- House `voiceover` CLI, voice **Kai** (`ICL_en_male_310M_CoreyK`), pace **punchy**, pauses **tight**. No other engine.
- 60.8 s of speech, 62.4 s total.
- Pronunciation, chosen by synthesising candidate spellings and transcribing them back:
  - `ECC=E, C, C` and `REA=R, E, A` — commas force the letters apart. Without them the TTS runs them together
    ("ECC" came back as "easy", "REA" as "RDA").
  - `UI/UX=U I, U X` — reads "UI, UX".
  - `row=roe` — plain "row" was read as "road".
  - **Removed** `Karpathy=Kar puh thee` and `Pocock=Poe-cock`: the hyphenated rescues made them sound broken
    ("Carpaw E"); plain "Karpathy" and "Pocock" read correctly.
  - Archify is unfixed on purpose — every rescue spelling made it worse.
- Unbiased Whisper transcript (no script prompt) of the final audio is clean.

## Shot list
| # | From | Shot | What is on screen |
|---|---|---|---|
| 1 | 0.00 | THE 24 | 24-tile board + total-stars counter (3.25M → 3,383,456) |
| 2 | 3.25 | SORTED BY JOB | the board splits into 4 tinted rows |
| 3 | 6.90 | ROW 01 | row 1 ringed, the others step back, `row 01` pill |
| 4 | 9.39 | CHAPTER 01 | code · 6 rows land one per name |
| 5 | 19.32 | CHAPTER 02 | research |
| 6 | 29.25 | CHAPTER 03 | design |
| 7 | 37.61 | CHAPTER 04 | writing and video |
| 8 | 45.01 | TOO MUCH | all 24 dim, NOISE stamp |
| 9 | 49.53 | PICK ONE | design row ringed, board dims, Archify lifts out |
| 10 | 53.49 | OPEN THE REPO | repo card on screen from the cut, 3 checks land on words |
| 11 | 57.72 | COMMENT | comment box types PLUGINS, keyword slam, all 24 links sent |

Every cut lands in a voice pause (`cut('word')`). Backgrounds alternate `v:1`.

## Bugs found in the frame-by-frame pass and fixed
- `at('understand')` matched the **verb** in "need to understand something big" (20.4 s) instead of the plugin
  "Understand Anything" (24.9 s), so row 03 landed 3 s early and drew outside the card. Now `understand#2`.
- The chapter card's height grew *behind* each new row, so a row could hang outside the card for ~0.2 s. The height
  now starts growing 0.18 s before the row and finishes as it lands.
- The end card said `all 30 links sent` (hard-coded).
- The headline block "there's Graphify, Agent Reach, Understand Anything, Last 30 Days, Career Ops and REA" ran to
  4 lines and pushed into the tag row. Split into two blocks; the engine also steps down to 4 lines at 44–56 px now.
- The repo shot's stage was **blank for 1.6 s** (card appeared on "repo" only); it now enters on the cut.
- Tiles were too pale to read at phone size; the default tile is stronger.

## Data
Repos, star counts and licences are in `facts.md`, checked against the GitHub API on 2026-10-29.

## Open items
- Loudness −20.1 LUFS with gain only (Kai's crest factor); needs an owner decision on a limiter if −14 is wanted.

## Audio (added 2026-10-29, owner request)

House rule 1 (voice + ticks only) was overridden for this reel: it now carries music and sound effects.

- **Music:** "Cat Walk" by **Arulo**, Mixkit Stock Music Free License (commercial use, no attribution required).
  129.49 BPM, E minor. Cut on its own downbeats: filtered build under the hook, the drop lands on chapter 01
  (9.39 s), second drop at 39.04 s (60 ms equal-power splice), CTA low-passed to 900 Hz, fade out 60.6–62.4 s.
  Side-chained −8 dB under speech (180 ms / 450 ms).
- **SFX:** 50 cues from the picture timeline, earshot 0.4 bank (MIT): 10 cut swishes, 24 row pops (one per plugin),
  12 counter ticks, NOISE stamp hit, PLUGINS slam, link-sent chip, pick lift.
- **Mix:** voice unprocessed, bed −12.5 dB under speech-active RMS, mastered to −14 LUFS / −2.3 dBTP.

Build:
```bash
.venv/bin/python reels/claude_plugins_30/audio/build_music.py
.venv/bin/python reels/claude_plugins_30/audio/make_audio.py
cd reels/claude_plugins_30 && ../../.venv/bin/python ../../tools/earshot/skills/real-sound/scripts/mix.py \
  --root . --design audio/design.json --cues audio/cues.json --out audio/out/soundtrack.wav \
  --stems audio/out/stems --report audio/out/qa/mix_report.json
cd ../.. && .venv/bin/python reels/claude_plugins_30/audio/final_mix.py
```

Credits line (optional, licence does not require it):
`Music: "Cat Walk" by Arulo (Mixkit) · Sound design: earshot`
