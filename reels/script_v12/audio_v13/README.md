# v13 audio — source-reel transplant

The attached reference reel (`e19dc724-…mp4`, 38.72 s, 100 BPM, mono) is used as the **entire sound design**:
its music bed, its break, its drops and sampled hits. No v12 synth sounds are used in `full`.

## Bed arrangement (source time → this reel)
| This reel | Source | Why |
|---|---|---|
| 0.00–8.94 | 16.00–24.94, low-passed at 1.2 kHz | filtered hook; ends on the source break |
| 8.94–22.20 | 24.94–38.20 | source drop lands exactly on “First,” |
| 22.20–54.43 | 0.00–32.24 | source drop at 24.94 lands on the CTA at ~47.2 |
| 19.95–21.45 | — | bed ducked 8 dB for the “secret” lock reveal |

- Bed level: −12 dB under the speech RMS, plus a 3 dB sidechain duck under voice.
- End fade: 2.2 s.
- Source audio is mono, so the final mix is mono (exported as dual-mono stereo, house spec).
- Master: gain only toward −14 LUFS, stopped at −1 dBFS true peak (house rule, no limiter) → **−19.9 LUFS**.

## Event sounds
`full` maps all 114 cues in `build/sfx_cues.json` to slices of the same source:
- `hit` / `low` — the 24.94 drop impact
- `riser` — the 24.38–24.94 break
- `hat`, `hat2` — source hi-hats (keys, clicks, latch, counter ticks)
- `stab`, `stab2`, `tail` — harmonic-stem slices from chord hits (dings, chimes, steps, nope)

## Build
```bash
.venv/bin/python reels/script_v12/audio_v13/mix_source.py --variant=full --bed=-12
.venv/bin/python reels/script_v12/audio_v13/mix_source.py --variant=bed  --bed=-12
```
Then mux with `build/video_silent.mp4` (see the command in the reel hand-off).

## Rights
The source audio is third-party. Instagram may claim or mute it. Confirm you have the right to use it
before posting.
