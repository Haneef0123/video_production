#!/usr/bin/env bash
# Verify the five v16 versions: container, frames, loudness, true peak, scorecard, SFX audibility.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1      # reels/script_v12
PY=/Users/haneefshaikh/Documents/Video_production/tools/earshot/.venv/bin/python
export PATH=/opt/homebrew/bin:$PATH
for v in a b c d e; do
  f=reel_ig_v16$v.mp4
  [ -f "$f" ] || { echo "$v MISSING"; continue; }
  frames=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of default=nw=1 "$f")
  dur=$(ffprobe -v error -show_entries format=duration -of default=nw=1 "$f")
  echo "== $v  $frames  $dur"
  $PY -m earshot measure "$f" 2>/dev/null | tail -1 | sed 's/^/   /'
  $PY -m earshot critique "$f" 2>/dev/null | grep -E "^VERDICT" | sed 's/^/   /'
  $PY -I /Users/haneefshaikh/Documents/Video_production/tools/earshot/skills/real-sound/scripts/qa.py \
    --root . --design audio_v14/var_$v/design.json --cues audio_v14/var_$v/cues.json \
    --report audio_v14/var_$v/out/mix_report.json --trace audio_v14/var_$v/out/adds.json \
    --layers --stems audio_v14/var_$v/out/stems --out audio_v14/var_$v/out/qa.json 2>/dev/null \
    | grep -E "audibility|harshness|sync:" | sed 's/^/   /'
done
