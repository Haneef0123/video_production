# reel_playbook_v2 — HyperFrames rendering edition

A **second, parallel version** of the reel pipeline. It renders the same reels with
[HyperFrames](https://github.com/heygen-com/hyperframes) instead of `render.js` + the ffmpeg
frames encode.

**`reel_playbook/` (v1) is untouched and still works exactly as before.** Both versions read and
write the same reel folder; they differ only in who turns `index.html` into an MP4.

| | v1 `reel_playbook/` | v2 `reel_playbook_v2/` |
|---|---|---|
| Frames | `node render.js` (Puppeteer screenshots) | `hyperframes render` (Chrome paint records) |
| speed, 54.4 s reel | 294 s | **23 s** |
| output file | `reel_ig.mp4` | `reel_ig_hf.mp4` |
| QA | contact sheet, by eye | contact sheet **plus** `hyperframes check` |
| frames on disk | `build/frames/` kept | none (encoded straight to MP4) |
| everything else | identical: script, house TTS, words.json, data.js, `build/index.html` scenes, mix.py | identical |

## Why it is faster

HyperFrames captures frames through Chrome's `drawElementImage` paint-record API instead of
`Page.captureScreenshot`, and encodes while capturing. Measured on this Mac (M4 Pro): 1633 frames
in 23.3 s (70 fps) against 294 s (5.6 fps) for v1, with the frame count and pixel content
matching — mean difference against the v1 PNG masters is 2.15/255, and v2 vs v1 video is 0.97/255.
Both are H.264 noise.

## Use it

```bash
# from Video_production/ — picks whichever version this reel was set to
bash render.sh reels/<name>          # dispatches on reel.json "renderer"
bash render.sh reels/<name> --set v2 # record v2 for this reel
```

Or run v2 directly:

```bash
bash reel_playbook_v2/tools/export_hf.sh reels/<name>     # full export -> reel_ig_hf.mp4
```

The reel is built exactly as v1 says (`reel_playbook/README.md` steps 1–6, 9): script, voice,
word times, `data.js`, scenes, `mix.py`. Only steps 7–8 and 10 change:

| # | Step | v2 command | Output |
|---|---|---|---|
| 7 | Spot check | unchanged: `cd reels/<name>/build && node render.js --only=0,1.2 --out=check` | `check/` |
| 8 | Render + QA | `bash reel_playbook_v2/tools/export_hf.sh reels/<name>` (runs the check gate, then renders) | `build/video_silent_hf.mp4` |
| 10 | Export | same command | **`reels/<name>/reel_ig_hf.mp4`** |

Useful extras:

```bash
# inspect / preview / re-render without exporting
.venv/bin/python reel_playbook_v2/tools/hf_render.py reels/<name> --project-only
npx --yes hyperframes@0.8.221 preview reels/<name>/build/hf --background

# faster, rougher pass while iterating
.venv/bin/python reel_playbook_v2/tools/hf_render.py reels/<name> --quality draft

# skip the QA gate
.venv/bin/python reel_playbook_v2/tools/hf_render.py reels/<name> --no-check
```

## What gets written

```
reels/<name>/build/
  hf/                     HyperFrames project (regenerated on every run)
    index.html            copy of build/index.html + the adapter + @font-face
    data.js               copy of build/data.js
    assets/gsap.min.js    vendored
    assets/fonts/         Plus Jakarta Sans, Geist Mono, Inter (copied from ~/Library/Fonts)
  video_silent_hf.mp4     frames + encode, no audio
  final_hf.mp4            master (video + mix, stream copy)
reels/<name>/reel_ig_hf.mp4   the file to post
```

`build/index.html`, `build/data.js`, `build/frames/`, `video_silent.mp4`, `final.mp4` and
`reel_ig.mp4` are never modified — you can run v1 and v2 on the same reel and compare.

## How the adapter works

The house engine is imperative: `renderFrame(t)` draws the entire frame for a time `t`.
HyperFrames seeks a paused timeline. So v2 wraps the page in ten lines:

```js
const tl = gsap.timeline({ paused: true });
tl.to({ p: 0 }, { p: 1, duration: window.DURATION, ease: "none",
                  onUpdate() { if (window.__isReady) window.renderFrame(tl.time()); } }, 0);
window.__timelines["main"] = tl;
```

Scene code does not change. The generated wrapper also removes the preview's `requestAnimationFrame`
loop (HyperFrames rejects wall-clock animation), sets `window.__isReady` after `measure()`, and
declares the house fonts so nothing is fetched from Google.

## Requirements

- `npx hyperframes@0.8.221` (pinned; override with `HF_VERSION=…`). Node 22+, FFmpeg.
- `hyperframes doctor` should be green for Chrome and FFmpeg. Kokoro TTS and MusicGen are optional
  and **not used** — the house voice stays the `voiceover` CLI.
- The house fonts installed per `reel_playbook/04_setup_mac.md`.

Read `02_rendering_and_qa.md` before trusting a v2 render.
