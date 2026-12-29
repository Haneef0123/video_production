# v14 audio — licensed music + earshot SFX

The SCRIPT reel's soundtrack, rebuilt from licensed material only. This supersedes `audio_v13` (the transplant of the
reference reel's own audio), which was never safe to post.

## What plays

| layer | source | licence |
|---|---|---|
| Music bed (54.4 s edit) | **"Cat Walk" — Arulo**, Mixkit Stock Music | Mixkit Stock Music Free License (commercial use, no attribution required; credit given anyway) |
| All 37 effects | **earshot 0.4 sound bank** (code-made, MIT) | MIT |
| Narration | house `voiceover` CLI, voice Kai | house |

No third-party recordings are used apart from the one Mixkit track. `credits` below is what to paste in the caption.

## Why this edit

Cat Walk measured (librosa + earshot `measure`): **129.49 BPM**, bar 1.8534 s, **E minor**, sections
`intro −25 dB → build −18 → DROP −11.5 (bar 16) → breakdown −20 (bar 32) → 2nd drop −11 (bar 48)`.

The reel wants the reference reel's arc, so the bed is cut to it:

| film time | what happens | source |
|---|---|---|
| 0.00 – 9.27 | low-passed build under the hook, filter opens on the turn | 20.04 – 29.31 (the 9.3 s **before** the drop) |
| 9.27 | **the drop lands on "First,"** | 29.309 |
| 9.27 – 38.93 | 16 bars of the drop section | 29.309 – 58.964 |
| 38.93 | **second drop** for the analysis/CTA lift (only splice in the bed, 60 ms equal-power) | 88.619 |
| 48.80 – 52.60 | CTA: low-pass 900 Hz + −6 dB so the voice owns the frame | — |
| 53.00 – 54.43 | exponential fade to silence | — |

Also baked in: `secret.` (20.35–22.30) narrows to 600 Hz + −3 dB; a **−8 dB sidechain** under speech
(180 ms attack / 450 ms release, per the music-sfx-selection skill).

## Effects

41 designed events in 54.43 s (19 of them are < 100 ms ticks/keys), from `cues.json`; the cue times come from
`build/sfx_cues.json` and `counters.json`, i.e. from the picture, not from typing. Every mallet is tuned to the
track's key (E minor: E / G / B / D) — `bell_e5 → g5 → b5 → d6` on hook formula → curiosity gap → story → payoff.

One palette: plastic/wood pops and tocks for UI, a single click voice, one keyboard voice, felt mallets for reveals,
one reversed swell, one kick/punch pair.

## Build

```bash
.venv/bin/python reels/script_v12/audio_v14/build_music.py     # music/bed.wav + edit_map.json
bash reels/script_v12/audio_v14/render_sfx.sh                  # 37 takes from the earshot bank
.venv/bin/python reels/script_v12/audio_v14/make_design.py     # cues.json + design.json
cd reels/script_v12 && PATH=/opt/homebrew/bin:$PATH \
  ../../tools/earshot/.venv/bin/python -I ../../tools/earshot/skills/real-sound/scripts/mix.py \
  --root . --design audio_v14/design.json --cues audio_v14/cues.json \
  --out audio_v14/out/soundtrack.wav --stems audio_v14/out/stems --report audio_v14/qa/mix_report.json
```

## Credits

```
Music: "Cat Walk" by Arulo — Mixkit Stock Music (free licence, mixkit.co/license/#musicFree)
Sound design: earshot 0.4 sound bank (MIT)
```

## Result (measured on `reel_ig_v14.mp4`)

| metric | value | target |
|---|---|---|
| integrated loudness | **−14.0 LUFS** | −14 ± 0.5 |
| true peak | **−2.1 dBTP** | ≤ −1.5 dBTP |
| LRA | 2.6 LU | 2–6 LU (narration-led) |
| music under speech | −9.5 … −10 dB | −12.5 dB nominal (v15: 2.5 dB lower than v14) |
| effects vs voice | +2 … +11 dB (peak) | clear, never in 1–4 kHz |
| intro → drop lift | **≈ 9 dB** + filter opening at 9.27 s | the drop is the moment |
| duration / frames | 54.43 s / 1633 | matches the picture |

`reel_ig_v15.mp4` is the delivered balance: effects raised 5 dB on the SFX bus, music lowered 2.5 dB. `earshot critique` (vs 7 professional launch films): **close — 20 of 23 metrics in range**, 0 critical, 1 major.
Sync: 60 % of cuts have an onset within one frame, 100 % within 100 ms.

### Accepted exceptions (not defects)
1. **Salient hit density 1.9/s** (refs 0.1–1.66). The music is 129 BPM four-on-the-floor: the kick alone is 2.15/s.
   The reference reel (103 BPM, kick on every beat) carries the same trait. Softening the effects further would not
   move this metric — it is the bed.
2. **Mid 1–4 kHz share −6.5 dB** (refs −19…−10.5). That band is the house voice (Kai); the house rule forbids
   processing the voice, so it stays. Effects were kept out of 1–4 kHz instead.
3. **Narrow stereo (side/mid ≈ −16 dB at mix level).** The narration is mono and dominates; the music bed itself is
   widened to side/mid −3.5 dB.
4. **"Vocal chop" tags in `earshot timeline`:** CLAP hears narration over music. The bed alone (`music/bed.wav`)
   tags no vocals; the Mixkit track is instrumental.
