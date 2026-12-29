#!/usr/bin/env bash
# Render one palette's takes from earshot's bank into <reel>/audio/palette/<x>/
# usage: render_palette.sh reels/<name> a
set -euo pipefail
KIT="$(cd "$(dirname "$0")/.." && pwd)"
REEL=${1:?usage: render_palette.sh <reel> <palette>}
PAL=${2:?palette a-e}
PY=/Users/haneefshaikh/Documents/Video_production/tools/earshot/.venv/bin/python
OUT="$REEL/audio/palette/$PAL"
mkdir -p "$OUT"
python3 - "$KIT/assets/palettes/$PAL.json" "$OUT" "$PY" <<'PY'
import json, subprocess, sys, os
cfg, out, py = sys.argv[1], sys.argv[2], sys.argv[3]
d = json.load(open(cfg))
for name, spec in d['bank'].items():
    path = os.path.join(out, f'{name}.wav')
    if os.path.exists(path): continue
    cmd = [py, '-m', 'earshot', 'sfx', 'render', spec['id'], '-o', path]
    if spec.get('pitch'): cmd += ['--pitch', spec['pitch']]
    r = subprocess.run(cmd, capture_output=True, text=True,
                       env={**os.environ, 'PATH': '/opt/homebrew/bin:' + os.environ['PATH']})
    if r.returncode != 0:
        print('FAIL', name, spec['id'], r.stderr[-160:]); sys.exit(1)
print(f"rendered {len(d['bank'])} takes -> {out}")
PY
