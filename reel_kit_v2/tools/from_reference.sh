#!/usr/bin/env bash
# Reference mode: one video in -> an analysed dossier + a scaffolded kit-v2 reel ready to build.
#
#   bash reel_kit_v2/tools/from_reference.sh <video> <new-reel-name> [keyword]
#
# What it does
#   1. analyses the video (script, voice profile, sounds, cuts, palette) into reels/<name>/reference/
#   2. scaffolds reels/<name>/ with the kit template
#   3. copies the extracted script + word timings so scenes can be timed immediately
#   4. writes a first-pass shot map from the reference's own cuts
#
# It does NOT generate a voice: the reference's script is the input, the narration is generated afterwards
# with tools/voice_eleven.py (credits are spent there, once).
set -euo pipefail
KIT="$(cd "$(dirname "$0")/.." && pwd)"
ROOT="$(cd "$KIT/.." && pwd)"
VIDEO=${1:?usage: from_reference.sh <video> <new-reel-name> [keyword]}
NAME=${2:?usage: from_reference.sh <video> <new-reel-name> [keyword]}
KEYWORD=${3:-AGENT}
[ "$KEYWORD" = "--separate" ] && KEYWORD=AGENT
SEP=""
for a in "$@"; do [ "$a" = "--separate" ] && SEP="--separate"; done

bash "$KIT/tools/new_reel.sh" "$NAME" >/dev/null
R="$ROOT/reels/$NAME"
REF="$R/reference"
mkdir -p "$REF"

echo "→ analysing $(basename "$VIDEO")"
"$ROOT/.venv/bin/python" "$KIT/tools/analyze_reference.py" "$VIDEO" --out "$REF" $SEP

# the extracted narration becomes the reel's script (review before generating a voice)
cp "$REF/script.txt" "$R/script.txt"
cp "$REF/words.json" "$R/words.json"
cp "$REF/voiceover.srt" "$R/public/voiceover.srt" 2>/dev/null || true
cp "$REF/contact.png" "$R/reference/contact.png" 2>/dev/null || true

python3 - "$R" "$KEYWORD" "$REF/analysis.json" <<'PY'
import json, sys, os
reel, keyword, apath = sys.argv[1], sys.argv[2], sys.argv[3]
a = json.load(open(apath))
cfg = json.load(open(os.path.join(reel, 'reel.json')))
cfg['keyword'] = keyword
# tempo suggestion: raw ElevenLabs is ~160 wpm; match the reference's pace
wpm = a['voice']['wpm'] or 160
cfg['voice']['tempo'] = round(max(0.9, min(1.25, wpm / 160.0)), 2)
cfg['reference'] = {'duration': a['duration'], 'cuts': len(a['cuts']), 'wpm': wpm,
                    'look': a['palette']['look'], 'palette': a['palette']['colours'][:4]}
json.dump(cfg, open(os.path.join(reel, 'reel.json'), 'w'), indent=1)
print(f"   tempo suggested {cfg['voice']['tempo']} (reference {wpm} wpm)")
PY

echo
echo "✓ $R"
echo "   reference/ANALYSIS.md   the dossier"
echo "   script.txt              the extracted narration (edit it if you want your own wording)"
echo "   words.json              reference timings (scaffold only — regenerated when you make your voice)"
echo
echo "next:"
echo "   1. read reference/ANALYSIS.md and reference/sheet.png"
echo "   2. ELEVENLABS_API_KEY=... python3 $KIT/tools/voice_eleven.py --reel reels/$NAME --tempo <from reel.json>"
echo "   3. python3 $KIT/tools/make_data.py reels/$NAME   (then write blocks.txt + scenes)"
echo "   4. bash $KIT/tools/render_palette.sh reels/$NAME a"
echo "   5. bash $KIT/tools/export.sh reels/$NAME"
