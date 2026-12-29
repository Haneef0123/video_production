# Reel kit v12 — setup on a new machine

This kit lets a fresh Claude Code make reels exactly like **SCRIPT v12**. That covers:
- the light Hypit "Claude Motion" look;
- the house voice (Kai) at the fast v12 pace, with snappy word-by-word captions;
- a sound on every on-screen event plus a quiet lo-fi music bed;
- the cover, caption and QA steps.

The bundled example rebuilds the approved v12 video. On the build machine, the kit's own output matched the posted v12
frame for frame, with an audio match of 1.0000.

## 1. Install (once)
1. Unzip this folder anywhere, for example `~/Documents/Video_production/`.
2. Make sure the **house TTS** works in Terminal: `voiceover --sample -o /tmp/kai-sample.mp3`. This is the `voiceover`
   wrapper around your CapCut TTS studio; it must be on PATH.
3. Open Claude Code **in this folder**. It reads `CLAUDE.md` automatically.
4. Paste **Prompt A** below.

## 2. Prompt A — first session (setup + proof)
```
You are setting up this machine to make my Instagram reels. Read CLAUDE.md, then reel_playbook/README.md and
reel_playbook/01..04 in full, and look at reel_playbook/example_script_v12 (its build/index.html scenes and sound cues,
and reel_v12_reference_output.mp4) so you understand exactly how the v12 style is built.

Then:
1. Run `bash reel_playbook/tools/setup_mac.sh` and fix anything it marks MISSING (ask me before installing anything
   that is not in that script). Never install or use a TTS other than my house `voiceover` CLI.
2. Prove the house voice works: run `voiceover --sample -o /tmp/kai-sample.mp3` and
   `ffprobe -hide_banner /tmp/kai-sample.mp3`, and report the JSON it printed and the duration.
3. Prove the whole pipeline: copy reel_playbook/example_script_v12 to reels/script_check (drop its mp4), and run the
   README workflow on it (voice.py, words.py, make_data.py, render.js --cues, sfx.py, a few --only spot checks, the full
   render, export.sh). Compare reels/script_check/reel_ig.mp4 with example_script_v12/reel_v12_reference_output.mp4
   (frames at a few times + loudness) and tell me if anything differs.
Report what worked, what failed (with the exact error), and stop. Don't start a new reel yet.
```

## 3. Prompt B — every new reel
Fill in the angle brackets:
```
Make a new reel in the v12 style, following CLAUDE.md and reel_playbook/README.md step by step.

Name: <short-name>
Comment keyword: <KEYWORD>
Script (use these exact words; you may only choose line breaks):
<paste the script>

Facts (only these may appear on screen; research the product too, but flag anything you cannot confirm):
<names, numbers with dates, links, install command, pricing caveats>

Pronunciation notes (optional): <word=how it should sound>
Reference reel to match (optional): <path>

Plan the scenes so every sentence acts out on screen, one item per spoken word, and declare a v12 sound cue for every
on-screen event (typing, one-by-one reveals, slams, pills, done moments). Do the spot checks and the QA checklist, then
give me: reel_ig.mp4, the cover PNG, caption.txt, and a short list of anything unconfirmed or any decision you need
from me. Do not post anything.
```

## 4. Prompt C — changes after review (examples)
```
Make v2 of <name>: <what to change>. Keep v1 as it is.
```
- "The pace feels rushed": the voice can go `fast` instead of `punchy`. Never edit the mp3.
- "Remove the typing sounds": delete the `typeSfx` lines in the sound-cues block, re-run `render.js --cues` + `sfx.py`
  + `export.sh`. No re-render of frames is needed.
- "Turn the music down": lower `bed.level_db` in reel.json (e.g. −24), re-run `sfx.py` + `export.sh`.

## What's inside
```
CLAUDE.md                      rules the new Claude always follows
START_HERE.md                  this file
reel_playbook/                 the system: docs 01-04, template/, tools/, example_script_v12/, reference/hypit/
reels/                         new reels are created here
```
Still open (owner decisions, not settled in v12):
- Allow a limiter on the final mix so reels reach −14 LUFS? (They're about −20 now.)
- Allow trimming the house voice's ~0.4 s silence at the start of each sentence, to get closer to the 280 wpm reference?
