#!/usr/bin/env bash
# Start a reel: bash reel_kit_v2/tools/new_reel.sh <name>
set -euo pipefail
KIT="$(cd "$(dirname "$0")/.." && pwd)"
ROOT="$(cd "$KIT/.." && pwd)"
NAME=${1:?usage: new_reel.sh <name>}
R="$ROOT/reels/$NAME"
[ -e "$R" ] && { echo "$R already exists"; exit 1; }
mkdir -p "$R/build" "$R/voice" "$R/public" "$R/cover" "$R/audio/out" "$R/qa"
cp "$KIT/template/index.html" "$KIT/template/render.js" "$KIT/template/audit_layout.js" "$R/build/"
cp -R "$KIT/template/node_modules" "$R/build/"
cp "$KIT/template/cover.html" "$R/cover/cover.html"
: > "$R/script.txt"
cat > "$R/reel.json" <<'EOF'
{
 "keyword": "AGENT",
 "hold": 2.0,
 "header": "HANEEFBUILDS.AI",
 "voice": {"engine": "elevenlabs", "voice": "iP95p4xoKVk53GoZ742B", "model": "eleven_v4", "tempo": 1.0},
 "music": {"track": "Deep Urban", "palette": "a"},
 "counters": {}
}
EOF
cat > "$R/facts.md" <<'EOF'
# Facts — one row per claim that may appear on screen or in the voice

| claim | source | date checked |
|---|---|---|
EOF
echo "created $R — put the script in script.txt, then: voice_eleven.py, make_data.py, scenes, export.sh"
