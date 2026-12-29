# Reel Playbook v12 — @haneefbuilds.ai

**Every reel follows this folder.** v12 is the owner-approved style, from the SCRIPT reel (2026-10-25):
- **Look:** the Hypit "Claude Motion" light look: warm-grey paper with a grid, white mock-UI cards, one peach accent,
  kinetic headline captions.
- **Voice:** the house voice (Kai) at the fastest allowed pace, with snappy captions.
- **Sound:** a sound on every on-screen event, plus a quiet lo-fi music bed.

The finished example is [example_script_v12/reel_v12_reference_output.mp4](example_script_v12/reel_v12_reference_output.mp4).

Read in this order:
1. **README.md** (this file): the workflow.
2. **01_style_guide.md**: layout, colours, fonts, cards, captions, motion, and a catalogue of scene patterns.
3. **02_voice_and_audio.md**: the house voice, the **sound palette and how to declare sounds**, the music bed, the mix.
4. **03_rules_and_qa.md**: house rules, lessons learned, the QA checklist, and the caption and cover templates.
5. **04_setup_mac.md**: installing everything on a Mac.

## Folder map
```
reel_playbook/
  template/            copied into every new reel's build/
    index.html         engine: v12 captions, chrome, background, components, sound-cue API, 4 small example scenes
    render.js          frame renderer; `--cues` exports the page's sound cues
    node_modules/puppeteer-core/index.js   tiny Chrome DevTools shim (no npm install)
    cover.html         cover template
  tools/
    new_reel.sh        scaffold reels/<name>/ with v12 defaults
    voice.py           script.txt -> house `voiceover` CLI -> public/voiceover.mp3 + .srt -> voice/phrases.json
    words.py           word times inside each SRT cue (faster-whisper) -> words.json
    make_data.py       words + blocks.txt + reel.json -> build/data.js, counters.json, meta.json
    sfx.py             voice + sound cues + counter ticks + music bed -> build/audio/mix_final.wav (v12 palette)
    export.sh          frames -> video_silent.mp4 -> final.mp4 + reel_ig.mp4 (+ checks)
    sheet.py           contact sheet of spot-check frames
    setup_mac.sh       one-time machine setup (venv, packages, fonts, checks)
  example_script_v12/  THE worked example: every input file + build/index.html with all 10 scenes and ~114 sound cues
  reference/hypit/     the original Hypit reel: page source (13 more scene patterns), frames, cover
```
New reels go in `reels/<name>/` next to `reel_playbook/`.

## Workflow (run every command from the project root)
| # | Step | Command / action | Output |
|---|---|---|---|
| 0 | Scaffold | `bash reel_playbook/tools/new_reel.sh <name>` | `reels/<name>/` |
| 1 | Inputs | Fill in `script.txt` (owner's words exactly, one sentence per line, no blank lines), `facts.md` (claims + sources), `reel.json` (keyword, counters, `bed.drop` = first word of step 1), and `fixes.txt` only if needed | |
| 2 | Voice | `.venv/bin/python reel_playbook/tools/voice.py reels/<name>`. **Listen** to `public/voiceover.mp3`. Wrong word? `fixes.txt`. Wrong feel? Change `pace` | `public/`, `voice/` |
| 3 | Word times | `.venv/bin/python reel_playbook/tools/words.py reels/<name>`. Check the `whisper heard:` line | `words.json` |
| 4 | Headline | `.venv/bin/python reel_playbook/tools/make_data.py reels/<name>` creates `blocks.txt`. Add `[box]` and `<pill>` marks (1–3 per block), then re-run | `build/data.js` |
| 5 | Scene plan | One scene per sentence or idea. Cut in pauses with `cut('word')`. Pick patterns from `example_script_v12` and `reference/hypit` (01 §8) | |
| 6 | Scenes + sounds | Edit `build/index.html`: write the scenes in the SCENES section, then **declare a sound for every on-screen event** in the sound-cues block after `SHOTS` (02 §2). Use only `at()`, `end()` and `cut()` times | |
| 7 | Spot check | `cd reels/<name>/build && node render.js --only=0,1.2,... --out=check`, then `../../../.venv/bin/python ../../../reel_playbook/tools/sheet.py check`. **Look at every frame** | `check/contact.png` |
| 8 | Render | `node render.js --out=frames --workers=6` (about 6 fps) and `node render.js --cues` | `build/frames/`, `build/sfx_cues.json` |
| 9 | Sound | `.venv/bin/python reel_playbook/tools/sfx.py reels/<name>` | `build/audio/mix_final.wav` |
| 10 | Export | `bash reel_playbook/tools/export.sh reels/<name>` | **`reels/<name>/reel_ig.mp4`** |
| 11 | Cover | Edit `cover/cover.html` (search-style or number + payoff headline, no `$`), then screenshot it (command in the file) | `cover.png` |
| 12 | Caption + QA | Write `caption.txt` from the template in 03. Go through the QA checklist in 03. Send the owner the mp4, the cover and the caption | |

**Re-running:**
- **The script changes:** re-run steps 2–4 and 7–10. Scenes and sounds follow the words automatically because they use
  `at()` and `cut()`.
- **Only the scenes or sounds change:** re-run steps 7–10.

## What the owner gives per reel
- The **script**, final wording. Never change it; only the line breaks are yours.
- The **facts**: names, numbers with dates, links, install command. If the product site can't be opened, research it
  and mark what's unconfirmed.
- The **comment keyword** (e.g. `SCRIPT`).
- Optionally, pronunciation notes and a reference reel to match.
