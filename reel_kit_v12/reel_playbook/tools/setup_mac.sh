#!/usr/bin/env bash
# One-time setup on a Mac: bash reel_playbook/tools/setup_mac.sh   (run from the project root)
# Creates .venv (Python 3.12), installs the Python packages, installs the 3 fonts, and checks every external tool.
# Safe to re-run. It never installs or touches the house TTS: `voiceover` must already be on PATH.
set -uo pipefail
cd "$(dirname "$0")/../.."
ok() { printf '  \033[32mOK\033[0m   %s\n' "$1"; }
bad() { printf '  \033[31mMISSING\033[0m %s\n' "$1"; FAIL=1; }
FAIL=0
echo "== external tools"
command -v brew >/dev/null && ok "Homebrew" || bad "Homebrew (https://brew.sh)"
command -v ffmpeg >/dev/null && ok "ffmpeg $(ffmpeg -version | head -1 | cut -d' ' -f3)" || { brew install ffmpeg && ok ffmpeg || bad "ffmpeg (brew install ffmpeg)"; }
command -v uv >/dev/null && ok "uv" || { brew install uv && ok uv || bad "uv (brew install uv)"; }
command -v node >/dev/null && ok "node $(node -v)" || bad "node >= 22 (brew install node)"
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
[ -x "$CH" ] && ok "Google Chrome" || bad "Google Chrome in /Applications"
if command -v voiceover >/dev/null; then ok "voiceover (house TTS) at $(command -v voiceover)"; else bad "voiceover (house TTS CLI). Install the CapCut TTS studio and put its voiceover wrapper on PATH; do NOT use another TTS"; fi

echo "== python venv (.venv, Python 3.12)"
if [ ! -x .venv/bin/python ]; then
  uv venv --python 3.12 .venv || uv venv --native-tls --python 3.12 .venv
fi
uv pip install --python .venv/bin/python -q numpy scipy librosa soundfile pyloudnorm faster-whisper pillow truststore \
  || uv pip install --native-tls --python .venv/bin/python -q numpy scipy librosa soundfile pyloudnorm faster-whisper pillow truststore
# corporate networks that intercept TLS: make Python trust the macOS keychain (harmless elsewhere)
echo 'import truststore; truststore.inject_into_ssl()' > "$(.venv/bin/python -c 'import site;print(site.getsitepackages()[0])')/sitecustomize.py"
.venv/bin/python -c "import numpy, scipy, librosa, soundfile, pyloudnorm, faster_whisper, PIL" && ok "python packages" || bad "python packages"

echo "== fonts (~/Library/Fonts)"
mkdir -p ~/Library/Fonts
B=https://github.com/google/fonts/raw/main/ofl
for f in "plusjakartasans/PlusJakartaSans%5Bwght%5D.ttf" "geistmono/GeistMono%5Bwght%5D.ttf" "inter/Inter%5Bopsz%2Cwght%5D.ttf"; do
  n=$(basename "$f" | sed 's/%5B/[/g;s/%5D/]/g;s/%2C/,/g')
  [ -f ~/Library/Fonts/"$n" ] && ok "$n" || { curl -sSfL -o ~/Library/Fonts/"$n" "$B/$f" && ok "$n (downloaded)" || bad "$n"; }
done

echo "== whisper model (small.en, first run downloads ~460 MB)"
.venv/bin/python - <<'PY' && ok "faster-whisper small.en" || bad "faster-whisper model download"
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8'); list(m.transcribe(np.zeros(16000, dtype='float32'))[0])
PY

echo "== house voice sample"
if command -v voiceover >/dev/null; then voiceover --sample -o /tmp/kai-sample.mp3 >/dev/null && ok "voiceover --sample -> /tmp/kai-sample.mp3" || bad "voiceover --sample failed (show the error to the owner)"; fi
[ $FAIL = 0 ] && echo "ALL GOOD" || echo "Fix the MISSING items above, then re-run."
