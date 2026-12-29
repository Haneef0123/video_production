# Reel Kit v2 — @haneefbuilds.ai

The 40-second format: one licensed track that starts on its drop, one earshot palette, ElevenLabs narration,
our paper/peach design, and a verification gate that runs before anything is exported.

`reel_playbook/` is the older 55 s voice+ticks system. This kit supersedes it for new work; they live side by side.

## What is here

```
README.md                  this file
01_style.md                canvas, safe zones, headline engine, cards, motion
02_voice.md                ElevenLabs narration, tempo, emphasis
03_music.md                licensed bed, drop on frame 0, ducking, CTA
04_sfx.md                  the five palettes and the cue policy
05_qa.md                   the three test layers and their gates
06_facts_and_licences.md   what may be claimed, what to credit
07_costs.md                when credits are spent, when they are not
08_lessons.md              the bug log behind the rules
09_reference_mode.md       one video in -> analysis -> a ready reel
template/                  engine, renderer, layout auditor
tools/                     voice, music, variants, audits, export
assets/                    palettes (earshot ids) and measured tracks
```

## Workflow

| # | step | command |
|---|---|---|
| 0 | scaffold | `bash reel_kit_v2/tools/new_reel.sh <name>` |
| 1 | script + facts | edit `reels/<name>/script.txt` and `facts.md` |
| 2 | voice | `ELEVENLABS_API_KEY=… python3 reel_kit_v2/tools/voice_eleven.py --reel reels/<name>` |
| 3 | word times | `python3 reel_playbook/tools/words.py reels/<name>` *(or supplied by step 2)* |
| 4 | data | `python3 reel_playbook/tools/make_data.py reels/<name>` |
| 5 | blocks + scenes | edit `blocks.txt`, then the SCENES/SHOTS section of `build/index.html` |
| 6 | spot check | `cd build && node render.js --only=…` + `audit_layout.js` |
| 7 | render | `node render.js --out=frames` |
| 8 | palette takes | `bash reel_kit_v2/tools/render_palette.sh reels/<name> a` |
| 9 | bed | `python3 reel_kit_v2/tools/music_build.py --reel reels/<name> --track "Deep Urban"` |
| 10 | mix + master | earshot `mix.py` + the final_mix step (see 03) |
| 11 | export | `bash reel_kit_v2/tools/export.sh reels/<name>` |
| 12 | verify | runs inside export; `bash reel_kit_v2/tools/verify.sh reels/<name>` |

## Length

Driven by the voice, not a stopwatch. Write 100–125 words; ElevenLabs reads ~160 wpm, so the raw take is ~40 s.
If the script is longer, cut lines — do not speed the voice past 1.15× to force a length.

## The one-command variants

`python3 reel_kit_v2/tools/variants.py --reel reels/<name> --pairs "a=Deep Urban,b=Hazy After Hours,c=Minimal Emotion"`

Rebuilds the mix with different music and palettes on the same voice and frames. **Zero credits.**

## Reference mode

`bash reel_kit_v2/tools/from_reference.sh <video> <name> [KEYWORD]` — analyses a video (script, voice, sounds,
cuts, palette), writes a dossier, and scaffolds the reel. See 09.
