# HyperFrames evaluation — @haneefbuilds.ai reel pipeline

Date: 2026-10-30 · Machine: M4 Pro / 24 GB / macOS 27.2 · HyperFrames 0.8.221
Repo: https://github.com/heygen-com/hyperframes (Apache-2.0)

## What it is

A CLI + engine that renders HTML to MP4: it seeks a paused GSAP timeline in headless Chrome,
captures each frame, and encodes with FFmpeg. Same architecture as `reel_playbook/`, but
productised: preview studio, linter, layout/contrast/motion inspectors, 448-block registry,
word-level transcription, and local/cloud/Lambda render targets.

## Test 1 — drop our existing engine in (no rewrite)

Wrapped `reels/script/build/index.html` (`renderFrame(t)`) in a HyperFrames composition:
`data-*` on `#root`, one paused timeline with a dummy tween whose `onUpdate` calls
`renderFrame(tl.time())`, audio as a single `<audio>`. Ten lines of glue.

| Same 54.4 s reel (1633 frames) | Time | Rate |
|---|---|---|
| `reel_playbook` render.js (4 workers) | **294 s** | 5.6 fps |
| HyperFrames `render` (3 workers) | **23.3 s** | 70 fps |

**12.6× faster**, and HyperFrames' number includes encode + audio mux, which our 294 s does not.

Fidelity: 1633 frames out of 1633 in. Mean pixel difference vs our PNG masters **2.17/255**
(our own H.264 encode differs by 1.51/255 — both are just compression noise). Sampled frames at
1.2 / 5 / 12 / 25 / 40 / 52 s are visually identical.

Not a frozen-render artefact: still-frame count 720 vs our 734, longest static run 22 frames at
the same 48.10 s in both — i.e. the content's own holds.

Why it is fast: `--experimental-fast-capture` (on by default on Apple Silicon) reads Chrome's
paint records via `drawElementImage` instead of `Page.captureScreenshot`.

## Test 2 — author natively in HyperFrames (declarative GSAP)

Rebuilt 12.6 s of the same scenes (hook card + 3 reels → AI → structure → your reel) in the house
look with real word timings: 378 frames rendered in **13.0 s** (~29 fps).

Friction found, in order of pain:

1. **`fromTo` does not back-fill.** An element that animates at 3.3 s is visible from 0 s at its
   authored opacity. Our `renderFrame(t)` cannot have this bug — every frame is a pure function of
   `t`. In HyperFrames you must `tl.set(el, {opacity:0}, 0)` for everything that appears later.
   This cost the most iterations.
2. **Absolute layout needs `position:relative` on every parent.** Two rows (`#scratchpill`,
   `#aipill`) silently fell into normal flow and floated to the top of the frame. Invisible in
   code review, obvious in a frame.
3. **Nested scenes are flagged** (`nested_structure_needs_subcomposition`): the intended model is
   one sub-composition file per scene mounted with `data-composition-src`. Our single-file engine
   has no equivalent constraint, and splitting is real work per reel.
4. **No equivalent of `measure()`.** Our caption engine auto-fits words into 2 lines with measured
   x-positions and pill boxes. In HyperFrames you hand-split blocks and hope the flex wrap behaves.
   My first two attempts overflowed into the card and the status pill.
5. Word-by-word captions still need codegen — 33 tweens were generated from `words.json`, not
   written by hand. So it is not "no build step" in practice for our caption style.

## What the QA tooling caught that we do not

This is the strongest part of the product.

- `inspect` reported, unprompted: caption text overlapping the status pill (`content_overlap`),
  reel cards "rendering far outside their offset parent" (`escaped_container`), and a connector
  line visible while both endpoints were off-stage (`connector_orphan`).
- Contrast check: our house caption grey **#8A8780 on #E9E7E3 = 2.93:1**, below the 3:1 WCAG floor
  for large text. A real (if borderline) defect in the current look that we have never checked.
- Type floor: flagged 22–24 px labels as below the 28 px phone-readable floor.
- Closing-line timing: flagged last lines held under 2 s.
- Font contract: refuses to guess a family; either a bundled font or an explicit `@font-face`.

Our QA is a contact sheet plus eyes. This is machine-checked and specific.

## Things to know before adopting

| Area | Finding |
|---|---|
| **Audio level** | HyperFrames upmixes our mono mix as dual-mono at 0 dB; `export.sh` applies a −3.01 dB pan law. Result: **+3.01 dB louder** (−19.9 → −16.9 LUFS). Fix: `data-volume="0.708"` on the `<audio>`. Also outputs 48 kHz vs our 44.1 kHz. |
| **Fonts** | It fetched Plus Jakarta Sans / Geist Mono / Inter from Google and cached them, rather than using the installed copies. Works, but adds a network dependency unless you declare `@font-face` with `local()`. |
| **Determinism** | It rejects `performance.now()`, `requestAnimationFrame`, unseeded randomness — worth knowing the wrapper must not leak those. |
| **Namespace** | Setting `window.__hf` yourself breaks the runtime (`Cannot create property 'leasePausedMedia' on boolean 'true'`). Avoid `window.__hf` / `window.__hyperframes`. |
| **House voice** | Untouched: we would keep the `voiceover` CLI and `mix.py`. Its `tts` (Kokoro) and `transcribe` (whisper) exist but are not needed. |
| **Output quality** | Default `--quality looks` = CRF 16, H.264 High. Our delivered file was 782 kbps; HyperFrames gave 1.2 Mbps from the same frames. `--quality delivery`, `--crf`, `--video-bitrate`, `--keyframe-interval` all exposed. |

## Verdict

**Yes, useful — but as the renderer and QA layer, not as an authoring rewrite.**

- **Speed: adopt.** 12.6× on our real reel, pixel-identical, no change to how scenes are written.
  Each render saves ~4.5 minutes; a 4-cut iteration loop saves ~20 minutes.
- **Quality: adopt the checks.** The layout/contrast/timing inspectors found three real defects in
  a 12-second sample, including one in the house palette we ship every reel.
- **Authoring: do not migrate.** Our `renderFrame(t)` procedural engine does things declarative
  GSAP makes hard (measured captions, per-frame geometry, pure-function frames). The scene code
  stays as it is.
- **IG delivery:** −16.9 LUFS is closer to the −14 platform target than our current −19.8, so the
  gain change may be desirable — but it must be a decision, not a side effect.

## If we adopt: minimal change to the playbook

1. Keep `render.js` for `--only` spot checks (it is fine at low frame counts).
2. Add `hyperframes render` as the frame+encode step of `export.sh`, replacing
   `node render.js --out=frames` + the `video_silent.mp4` ffmpeg call.
3. Set `data-volume="0.708"` so loudness matches the current mix, or accept +3 dB deliberately.
4. Add `npx hyperframes check` to `03_rules_and_qa.md` before hand-off.
5. File the `@font-face local()` declarations once in the template.

Artifacts: `work/hf_test/` — `hf-ours-script/` (adapter, 54 s), `hf-portrait/` (native, 12.6 s),
`compare_ours_vs_hf.png`, `gen_native.py`.
