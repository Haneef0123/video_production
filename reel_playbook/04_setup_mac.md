# 04 — Environment on this Mac (set up and tested on 2026-10-25)

| Need | State | Notes |
|---|---|---|
| Python | `Video_production/.venv`, **Python 3.12** (made with `uv`) | The system Python 3.15 can't build `av` for faster-whisper |
| Narration | `voiceover` (house TTS) on PATH: `~/.local/bin/voiceover` → `~/Documents/Default Project/capcut-tts-api` (own venv) | The only allowed TTS. Check it with `voiceover --sample -o /tmp/kai-sample.mp3` |
| Packages | numpy, librosa, soundfile, pyloudnorm, faster-whisper, pillow, truststore (edge-tts is also installed but **must not be used**) | |
| TLS | `.venv/.../site-packages/sitecustomize.py` runs `truststore.inject_into_ssl()` | The network intercepts TLS (self-signed root); Python HTTPS (e.g. model downloads) fails with `CERTIFICATE_VERIFY_FAILED` without it. Use `uv ... --native-tls` for installs |
| Whisper | `small.en`, cached under `~/.cache/huggingface` | words.py passes audio as an array, because PyAV file decoding in this faster-whisper build throws `metadata_errors` |
| Chrome | `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` | render.js finds it automatically; override with `CHROME=` |
| Node | v26 (fnm) | Has `WebSocket` built in, so the CDP shim needs no flag and there's no npm install |
| ffmpeg | 9.0 (Homebrew) | |
| Fonts | `~/Library/Fonts`: PlusJakartaSans[wght].ttf, PlusJakartaSans-Italic[wght].ttf, GeistMono[wght].ttf, Inter[opsz,wght].ttf (Google Fonts repo) | |

## Rebuild from scratch
```bash
brew install uv ffmpeg
cd ~/Documents/Video_production
uv venv --native-tls --python 3.12 .venv
uv pip install --native-tls --python .venv/bin/python numpy librosa soundfile pyloudnorm faster-whisper pillow truststore
echo 'import truststore; truststore.inject_into_ssl()' > .venv/lib/python3.12/site-packages/sitecustomize.py
```
Download the four font files from https://github.com/google/fonts/tree/main/ofl (folders plusjakartasans, geistmono,
inter) into `~/Library/Fonts`.

## Speed
- Rendering runs at about 6.5 frames/s with 4 workers, so a 45 s reel (1350 frames) takes about 3.5 min.
- The house voiceover takes about 8–16 s per new sentence (4 in parallel). Cached sentences are instant.
- Whisper takes about 20 s.
- The spot-check `--only` renders take seconds. Use them freely.
