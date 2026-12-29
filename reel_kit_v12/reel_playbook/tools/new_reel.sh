#!/usr/bin/env bash
# Start a new reel: bash reel_playbook/tools/new_reel.sh <name>   (run from the project root)
# Creates reels/<name>/ with the page template in build/ and empty input files to fill in.
set -euo pipefail
cd "$(dirname "$0")/../.."
NAME=${1:?usage: new_reel.sh <name>}
R=reels/$NAME
[ -e "$R" ] && { echo "$R already exists"; exit 1; }
mkdir -p "$R/build" "$R/voice" "$R/cover"
cp -R reel_playbook/template/. "$R/build/"
mv "$R/build/cover.html" "$R/cover/cover.html"
: > "$R/script.txt"   # narration only, exactly as written: one sentence per line, NO blank lines (v12 = one paragraph), NO comments: every line is spoken
: > "$R/fixes.txt"    # optional pronunciation rescues, one word=rescue per line (niche=neesh is always added)
cat > "$R/reel.json" <<'EOF'
{
 "keyword": "KEYWORD",
 "hold": 2.0,
 "header": "",
 "voice": {"voice": "ICL_en_male_310M_CoreyK", "pace": "punchy", "pauses": "tight"},
 "bed": {"on": true, "drop": "WORD-THAT-STARTS-THE-FIRST-STEP", "level_db": -21, "bpm": 112, "fade": 1.5},
 "counters": {}
}
EOF
cat > "$R/facts.md" <<'EOF'
# Facts (only these may appear on screen or in the voice). One row per claim: claim | source | date checked
EOF
echo "created $R"
