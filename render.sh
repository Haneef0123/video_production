#!/usr/bin/env bash
# Render + export a reel with whichever version the owner picked for it.
#   bash render.sh reels/<name>              # uses reel.json "renderer"
#   bash render.sh reels/<name> --set v2     # record the choice for this reel (no render)
#   bash render.sh reels/<name> --dry-run    # show what would run
#   RENDERER=v1 bash render.sh reels/<name>  # one-off override
#
# v1 = reel_playbook/      (render.js + ffmpeg, ~5 min, keeps build/frames/)
# v2 = reel_playbook_v2/   (HyperFrames, ~25 s, writes reel_ig_hf.mp4)
set -euo pipefail
cd "$(dirname "$0")"
R=${1:-}
[ -n "$R" ] || { echo "usage: render.sh reels/<name> [--set v1|v2] [--dry-run]"; exit 1; }
[ -d "$R" ] || { echo "no such reel: $R"; exit 1; }
J=$R/reel.json
DRY=0
shift
while [ $# -gt 0 ]; do
  case $1 in
    --set) V=${2:?--set needs v1 or v2}; shift 2;;
    --dry-run) DRY=1; shift;;
    *) echo "unknown option: $1"; exit 1;;
  esac
done

if [ -n "${V:-}" ]; then
  case $V in v1|v2) ;; *) echo "--set takes v1 or v2"; exit 1;; esac
  python3 - "$J" "$V" <<'PY'
import json, sys
path, value = sys.argv[1], sys.argv[2]
data = json.load(open(path)) if __import__("os").path.exists(path) else {}
data["renderer"] = value
open(path, "w").write(json.dumps(data, indent=1) + "\n")
PY
  echo "renderer for $R set to $V"
  [ "$DRY" = 1 ] || exit 0
fi

VER=${RENDERER:-$(python3 -c "import json,sys;print(json.load(open('$J')).get('renderer',''))" 2>/dev/null || echo "")}
if [ -z "$VER" ]; then
  cat <<EOF
$R has no renderer chosen yet. Ask the owner, then run one of:
  bash render.sh $R --set v1    # v1: render.js + ffmpeg   (~5 min, keeps frames/)
  bash render.sh $R --set v2    # v2: HyperFrames           (~25 s, reel_ig_hf.mp4)
EOF
  exit 1
fi

case $VER in
  v1)
    echo "rendering $R with v1 (render.js)"
    [ "$DRY" = 1 ] && { echo "  cd $R/build && node render.js --out=frames"; \
                        echo "  bash reel_playbook/tools/export.sh $R"; exit 0; }
    ( cd "$R/build" && node render.js --out=frames )
    bash reel_playbook/tools/export.sh "$R"
    ;;
  v2)
    echo "rendering $R with v2 (HyperFrames)"
    [ "$DRY" = 1 ] && { echo "  bash reel_playbook_v2/tools/export_hf.sh $R"; exit 0; }
    bash reel_playbook_v2/tools/export_hf.sh "$R"
    ;;
  *)
    echo "unknown renderer '$VER' in $J (expected v1 or v2)"; exit 1;;
esac
