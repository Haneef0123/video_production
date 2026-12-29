# Reel Playbook — @haneefbuilds.ai

**Every new Instagram reel follows this folder.** It holds what was learned by taking apart the Hypit reel
(`HYPIT_reproduction_kit/`): the look, the motion, the voice and the build pipeline. It also holds tested tools and a page
template, so a new reel needs only a script, its facts and new scenes.

Read in this order:
1. **README.md** (this file): what we make and the step-by-step workflow.
2. **01_style_guide.md**: the visual system: layout, colours, fonts, cards, captions, motion, and a catalogue of scene patterns.
3. **02_voice_and_audio.md**: the house voiceover (`voiceover` CLI, Kai), the script.txt format, pace, pronunciation fixes, and the mix.
4. **03_rules_and_qa.md**: house rules, lessons learned and the QA checklist to run before handing off.
5. **04_setup_mac.md**: the environment on this Mac and its fixes (certificates, fonts, Chrome path).

## What a reel is
- **Format:** a 9:16 (1080×1920, 30 fps) explainer of about 35–50 s about an AI or dev tool.
- **Voice and audio:** narration from the **house TTS only** (`voiceover` CLI, voice Kai). The audio is **voice plus
  number ticks only**: no music, no whooshes.
- **How it's made:** it is not edited in an editor. The video is **one deterministic HTML page**: `renderFrame(t)` draws the
  frame for time `t`, headless Chrome screenshots every frame, and ffmpeg encodes them.
- **Timing is voice-first:** the voice is made first, Whisper finds each word's start time, and every caption word, card,
  row and counter is placed on those times.
- **Look:** light warm-grey paper with a grid, white rounded mock-UI cards, one peach accent, and kinetic headline
  captions at the top. Every frame carries the `HANEEFBUILDS.AI` header, a scene tag and a status pill, and the footer
  `● recreated demo`.

Reference frames: [reference/hypit/hypit_frame0.png](reference/hypit/hypit_frame0.png),
[reference/hypit/hypit_contact_sheet.png](reference/hypit/hypit_contact_sheet.png),
[reference/hypit/hypit_frames_strip.png](reference/hypit/hypit_frames_strip.png). The full Hypit page source is
[reference/hypit/hypit_index.html](reference/hypit/hypit_index.html) and holds 13 scene functions you can copy.

## Folder map
```
reel_playbook/
  README.md  01_style_guide.md  02_voice_and_audio.md  03_rules_and_qa.md  04_setup_mac.md
  template/          copied into every new reel's build/ folder
    index.html       the engine (Hypit's caption engine, chrome, background, components) + 4 example scenes
    render.js        frame renderer (finds Chrome on macOS; prints page errors)
    node_modules/puppeteer-core/index.js   tiny CDP shim (no npm install needed)
    cover.html       cover template
  tools/
    new_reel.sh      scaffold reels/<name>/
    voice.py         script.txt -> house `voiceover` CLI -> public/voiceover.mp3 + .srt -> voice/phrases.json
    words.py         Whisper word times inside each SRT cue -> words.json
    make_data.py     words.json + blocks.txt + reel.json -> build/data.js (+ counters.json)
    mix.py           voice + counter ticks -> build/audio/mix_final.wav (-14 LUFS)
    export.sh        frames -> video_silent.mp4 -> final.mp4 + reel_ig.mp4 (+ checks)
    sheet.py         contact sheet of spot-check frames
  reference/hypit/   Hypit frames, cover, page source, earlier JOBS reel contact sheet
  example_reel/      the first end-to-end test reel (12.9 s). Its VOICE was made with the retired edge-tts tools, so
                     copy its scenes and reel.json, not its script.txt or voice/. reels/script/ is the current example
```
New reels live in `Video_production/reels/<name>/`.

## Workflow (run from `Video_production/`)
| # | Step | Command / action | Output |
|---|---|---|---|
| 0 | Scaffold | `bash reel_playbook/tools/new_reel.sh <name>` | `reels/<name>/` |
| 1 | Inputs | Fill in `script.txt` (the narration as written: one sentence per line, a blank line between paragraphs), `facts.md`, and `reel.json` (keyword, counters, voice/pace) | |
| 2 | Voice | `.venv/bin/python reel_playbook/tools/voice.py reels/<name>` (house TTS), then **listen** to `public/voiceover.mp3`. Wrong word? Add it to `fixes.txt`. Wrong feel? Change `pace`. Then re-run | `public/`, `voice/` |
| 3 | Word times | `.venv/bin/python reel_playbook/tools/words.py reels/<name>` | `words.json` |
| 4 | Headline blocks | `.venv/bin/python reel_playbook/tools/make_data.py reels/<name>` creates `blocks.txt`. Add `[box]` and `<pill>` marks, then re-run | `build/data.js` |
| 5 | Scene plan | Write the shot list: one scene per sentence or idea, cut in voice pauses with `cut('word')`. See 01_style_guide §8 | |
| 6 | Scenes | Edit the SCENES section of `build/index.html`. Use `at('word')` and `end('word')` for timings, never raw seconds | |
| 7 | Spot check | `cd reels/<name>/build && node render.js --only=0,1.2,... --out=check`, then `sheet.py check`. **Look at every frame** | `check/contact.png` |
| 8 | Render | `node render.js --out=frames` (about 6 fps, ~2 min for 45 s) | `build/frames/` |
| 9 | Mix | `.venv/bin/python reel_playbook/tools/mix.py reels/<name>` | `build/audio/mix_final.wav` |
| 10 | Export | `bash reel_playbook/tools/export.sh reels/<name>` | **`reels/<name>/reel_ig.mp4`** |
| 11 | Cover | Edit `cover/cover.html`, then screenshot it (command in the file) | `cover.png` |
| 12 | QA and hand-off | Go through 03_rules_and_qa.md. The owner posts by hand | |

When the script or voice changes, re-run steps 2–4 and 7–10. The .srt must always match the mp3. Scene timings follow the words automatically because
they use `at()` and `cut()`.

## What the owner gives per reel
- The **script** (final wording). I split it into phrases and pick the box and pill words.
- The **facts**: name, numbers with dates, install command and links. Only these may appear on screen.
- The **comment keyword** (e.g. `HYPIT`).
- Any **pronunciation** notes (e.g. Hypit is HIP-it).
