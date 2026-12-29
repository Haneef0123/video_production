# 04 — Setting up a Mac

Run once, from the project root:
```bash
bash reel_playbook/tools/setup_mac.sh
```
It checks or installs everything below and prints OK or MISSING for each item. It never installs or replaces the house
TTS.

| Need | What | Notes |
|---|---|---|
| **House TTS** | `voiceover` on PATH (the CapCut TTS studio wrapper, voice Kai) | **Required and the only allowed TTS.** Check with `voiceover --sample -o /tmp/kai-sample.mp3` (expect JSON with `duration`, then ffprobe shows a 24 kHz mono mp3) |
| Python | `.venv`, **Python 3.12** (via `uv`) | Python 3.13+ may fail to build faster-whisper's audio dependency |
| Packages | numpy, scipy, librosa, soundfile, pyloudnorm, faster-whisper, pillow, truststore | `sitecustomize.py` makes Python trust the macOS keychain, needed on networks that intercept TLS (`CERTIFICATE_VERIFY_FAILED`). Use `uv ... --native-tls` there |
| Whisper | `small.en` (~460 MB, downloaded on first use to `~/.cache/huggingface`) | words.py passes audio as an array because PyAV file decoding breaks in some faster-whisper builds |
| Chrome | `/Applications/Google Chrome.app` | render.js finds it; override with `CHROME=/path/to/chrome` |
| Node | v22+ | Has `WebSocket` built in, so the bundled shim needs no npm install |
| ffmpeg | Homebrew | encode, mux, loudness checks |
| Fonts | Plus Jakarta Sans, Geist Mono, Inter in `~/Library/Fonts` | Missing fonts render as fallbacks, which shows in the spot check |

## Speed
- Rendering runs at about 5–6 frames/s with 6 workers, so a 54 s reel (1633 frames) takes about 5 min.
- The house voice takes about 8–16 s per new sentence (4 in parallel). Cached sentences are instant.
- Whisper takes about 20 s.
- Spot-check `--only` renders take seconds, and `render.js --cues` takes about 2 s.

## Gotchas seen so far
- **Office network blocks a product site** (it shows a "non-compliant action" page): don't try to bypass it. Research
  through search and directory listings, and mark unconfirmed claims in facts.md.
- **A process killed with exit 137:** something ran out of memory, usually an endless loop. Find it with small tests.
- **The 24 kHz voice sample rate** caps synthesised sounds at 12 kHz. sfx.py clamps its filters for this.
