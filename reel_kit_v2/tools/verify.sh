#!/usr/bin/env bash
# End-to-end gate. Runs the layout audit, the alignment audit and earshot's listening checks on a reel.
# usage: bash reel_kit_v2/tools/verify.sh reels/<name>
set -uo pipefail
KIT="$(cd "$(dirname "$0")/.." && pwd)"
ROOT="$(cd "$KIT/.." && pwd)"
REEL=$(cd "${1:?usage: verify.sh reels/<name>}" && pwd)
EPY="$ROOT/tools/earshot/.venv/bin/python"
export PATH=/opt/homebrew/bin:$PATH
FAIL=0
say() { printf '%-42s %s\n' "$1" "$2"; }

# 0. frames present
NF=$(python3 -c "import json;print(json.load(open('$REEL/build/meta.json'))['frames'])")
N=$(ls "$REEL/build/frames" 2>/dev/null | grep -c '^frame_.*\.png$')
[ "$N" -eq "$NF" ] && say "frames" "OK $N/$NF" || { say "frames" "FAIL $N/$NF"; FAIL=1; }

# 1. layout
if [ -f "$REEL/reel_ig.mp4" ] || [ -f "$REEL/build/video_silent.mp4" ]; then :; fi
(cd "$REEL/build" && node audit_layout.js --out "$REEL/qa/layout" >/tmp/kit_layout.log 2>&1)
if [ $? -eq 0 ]; then say "layout audit" "OK"; else say "layout audit" "FAIL (see qa/layout/layout.json)"; FAIL=1; fi
tail -3 /tmp/kit_layout.log | sed 's/^/    /'

# 2. alignment graph + metrics
if [ -f "$REEL/audio/out/final.wav" ]; then
  "$EPY" "$KIT/tools/audit_alignment.py" --reel "$REEL" --audio "$REEL/audio/out/final.wav" \
      ${TIMELINE:+--timeline "$TIMELINE"} >/tmp/kit_align.log 2>&1
  if [ $? -eq 0 ]; then say "alignment" "OK"; else say "alignment" "WARN (see qa/alignment.json)"; fi
  grep -E '"(cues|on_beat_pct|orphans|cuts_sounded_pct|median_cue_word_ms)"' /tmp/kit_align.log | tr -d ' ' | tr '\n' ' ' | sed 's/^/    /'; echo
else
  say "alignment" "SKIP (no audio/out/final.wav)"
fi

# 3. loudness / true peak
if [ -f "$REEL/audio/out/final.wav" ]; then
  M=$("$EPY" -m earshot measure "$REEL/audio/out/final.wav" 2>/dev/null | tail -1)
  L=$(echo "$M" | grep -oE '\-?[0-9.]+ LUFS' | head -1 | awk '{print $1}')
  TP=$(echo "$M" | grep -oE 'true peak \-?[0-9.]+' | awk '{print $3}')
  awk -v l="$L" 'BEGIN{exit !(l>=-14.5 && l<=-13.5)}' && say "loudness" "OK $L" || { say "loudness" "FAIL $L (want -14 +/-0.5)"; FAIL=1; }
  awk -v t="$TP" 'BEGIN{exit !(t<=-1.0)}' && say "true peak" "OK $TP dBTP" || { say "true peak" "FAIL $TP"; FAIL=1; }
fi

# 4. picture
if [ -f "$REEL/reel_ig.mp4" ]; then
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$REEL/reel_ig.mp4" | grep -q '1080,1920,30/1' \
    && say "container" "OK 1080x1920 30fps" || { say "container" "FAIL"; FAIL=1; }
fi

echo
[ $FAIL -eq 0 ] && echo "VERIFY: PASS" || echo "VERIFY: FAIL"
exit $FAIL
