# 09 — Reference mode (video in → reel out)

## Command
```
bash reel_kit_v2/tools/from_reference.sh <video> <new-reel-name> [KEYWORD]
```

## What it extracts
| layer | how | output |
|---|---|---|
| script | Whisper `small.en`, word timestamps | `script.txt`, `transcript.txt`, `words.json`, `voiceover.srt` |
| voice profile | Whisper + librosa `pyin` | wpm, pauses, pitch median/sd, words per sentence |
| sounds | earshot `timeline` + `sheet` | sections, events, beat grid, cuts, annotated sheet |
| picture | ffmpeg scene sampling | contact sheet, cuts per second |
| look | PIL quantisation of 12 frames | palette hex list, light/dark read |

## What it writes
- `reels/<name>/reference/ANALYSIS.md` — the dossier (script, voice numbers, sections, cuts, events, palette)
- `reels/<name>/reference/analysis.json` — the same as data
- `reels/<name>/script.txt` — the extracted narration, ready to edit
- `reels/<name>/reel.json` — with a suggested `tempo` matching the reference's wpm

## What it does not do
- **It does not generate a voice.** That is the one paid step and it should follow a script you have read.
- **It does not clone.** The kit has one voice (Chris); the reference’s voice is measured, not imitated.
- **Separation is optional.** `--separate` tries demucs; if it is not installed the dossier says so and the
  voice numbers come from the full mix (pace and pauses are still exact; pitch is an estimate).

## After it runs
1. read `reference/ANALYSIS.md` + `reference/sheet.png`
2. rewrite or approve `script.txt`
3. generate the voice (`voice_eleven.py`, tempo from `reel.json`)
4. write `blocks.txt` and the scenes, using the reference’s cut rhythm as the shot rhythm
5. palette + track, then `export.sh` (which runs the gate)
