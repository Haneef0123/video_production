# v2 — rendering, QA and the differences that matter

Read this once before handing off a v2 render. Everything here was measured on this Mac while
building the edition.

## The QA gate

`export_hf.sh` runs `hyperframes check` before rendering and **stops** on `lint`, `runtime`,
`layout` or `motion` problems. It reports `contrast` findings without blocking.

What it catches that a contact sheet does not:

| Finding | What it means in this reel |
|---|---|
| `content_overlap` | caption text colliding with the scene tag or the status pill |
| `text_occluded` | text hidden under an opaque card or thumbnail |
| `escaped_container` | an element positioned outside its scene (usually a missing `position:relative`) |
| `connector_orphan` | a drawn line visible while its endpoints are off stage |
| `first_frame_empty` | frame 0 is bare background — that frame is the thumbnail in the feed |
| `line_unread` | the closing line is on screen under 2 s |
| `text_below_floor` | labels under 28 px, unreadable on a phone |
| `page_error` | a real JS/network failure in the page; the render would be wrong anyway |

**Known, accepted:** the kicker/caption grey `#8A8780` on the paper ground `#E9E7E3` measures
**2.93:1** — just under the 3:1 WCAG floor for large text. It is the approved look, so the gate
only notes it. If it ever needs fixing: `#807D76` clears 3:1 without changing the feel.

## House rules that still apply

- **Voice:** `voiceover` CLI (Kai) only, via `reel_playbook/tools/voice.py`. Never a different TTS.
  v2 does not touch audio: it renders video only and `export_hf.sh` muxes `mix_final.wav`.
- **Audio:** `mix.py` is the authority. `export_hf.sh` uses the same `-3 dB` pan law and 44.1 kHz
  stereo AAC as v1, so `reel_ig_hf.mp4` measures the same loudness as `reel_ig.mp4`
  (measured: −20.0 vs −19.8 LUFS, peak −4.0 dBFS both).
- **Timing:** scenes still use `at('word')` / `cut('word')`. v2 changes nothing about timing.
- **Facts:** only `facts.md` content on screen.

## Gotchas found while building this

1. **Never put the audio in the HyperFrames page.** If a `<audio>` element is present,
   HyperFrames upmixes our mono mix as dual-mono at 0 dB — exactly +3.01 dB —
   because it does not apply v1's `0.7071` pan law. Keeping audio out of the page and muxing with
   ffmpeg avoids it. If you ever do need audio inside the composition, set `data-volume="0.708"`.
2. **Do not use `window.__hf` or `window.__hyperframes` for anything of your own.** HyperFrames
   owns those names; setting `window.__hf = true` crashes its runtime with
   `Cannot create property 'leasePausedMedia' on boolean 'true'`.
3. **Fonts must be declared and vendored.** Chrome under the render server rejects
   `local()`-only `@font-face` faces, and the engine's `document.fonts.load(...)` then rejects with
   `NetworkError` — the page renders blank. v2 copies the three variable fonts into
   `build/hf/assets/fonts/` and declares them with `local()` **and** `url()`.
   `Inter Tight` and `JetBrains Mono` stay declared-but-unloaded (they are only stack fallbacks).
4. **`check` takes a project folder, not a file**, and `../` asset paths are rejected. That is why
   the composition lives in `build/hf/` with its own copy of `data.js`.
5. **The gate is pinned to 0.8.221.** `HF_VERSION=latest` will pick up new checks that may fail old
   reels; bump deliberately and re-run a known reel.
6. **`--experimental-fast-capture` (on by default on Apple Silicon) is where the speed comes from.**
   It self-verifies against screenshot frames and falls back automatically if a reel is
   incompatible — if a render suddenly takes 4 minutes, that fallback is what happened.
7. **Frames are deterministic; MP4 bytes are not.** Two renders of the same reel gave identical
   frames at every sampled time (0.000 difference) but files differing by ~500 bytes of encoder
   metadata. Compare frames, never `md5`.

## Numbers from the reference reel (`reels/script`, 54.4 s, 1633 frames)

| | v1 | v2 |
|---|---|---|
| frame capture | 294 s | 23 s |
| full export (incl. check + encode) | ~325 s | **45 s** |
| silent master | 6.7 MB | 8.1 MB |
| delivered file | 6.7 MB | 7.5 MB |
| v2 vs v1 frames | — | 0.97/255 mean |
| still frames (content holds) | 734 | 720, longest run 22 @ 48.10 s |

## When to use which

- **v2** for normal production: it is ~7× faster end to end and adds a machine-checked QA gate.
- **v1** when you need something v2 cannot do yet: `build/frames/` on disk (frame-level work,
  manual fix-ups), `render.js --only` spot checks while iterating (still the fastest way to look at
  three frames), or any HyperFrames regression blocking you.
- Both write different filenames, so a side-by-side A/B on one reel is free.
