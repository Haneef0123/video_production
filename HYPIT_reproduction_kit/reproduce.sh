#!/usr/bin/env bash
# Rebuild the posted HYPIT reel from this kit and check it against final/.
# Usage: bash reproduce.sh            (full rebuild, ~5-10 min)
#        SKIP_FRAMES=1 bash reproduce.sh   (skip the 1308-frame render; re-mux audio only)
# Needs: google-chrome, node >= 20, ffmpeg (tested 7.1), python3 with numpy soundfile pyloudnorm
#        (set PY=/path/to/python if those live in a venv). Fonts: Plus Jakarta Sans, Geist Mono, Inter installed system-wide.
set -euo pipefail
cd "$(dirname "$0")"; KIT=$PWD; PY=${PY:-python3}
CHROME=${CHROME:-/usr/bin/google-chrome}
cd build
# render.js hard-codes /usr/bin/google-chrome; if Chrome lives elsewhere, symlink it there.
if [ -z "${SKIP_FRAMES:-}" ]; then
  # 1) frames (deterministic). Uses the real puppeteer-core if installed, else the bundled CDP shim.
  node --experimental-websocket render.js --out=frames --workers=4
  # 2) silent video (exact command from PROMPT.md)
  ffmpeg -y -v error -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow -movflags +faststart video_silent.mp4
else
  ffmpeg -y -v error -i "$KIT/final/final_master.mp4" -map 0:v -c copy video_silent.mp4
fi
# 3) audio: voice + 23 number ticks, mastered to -14 LUFS (writes audio/premix.wav, audio/mix_final.wav, audio/tick_cues.json)
(cd audio && "$PY" mix.py)
# 4) master mux (video copy + AAC) and the phone copy that was actually posted
ffmpeg -y -v error -i video_silent.mp4 -i audio/mix_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart final.mp4
ffmpeg -y -v error -i final.mp4 -c:v libx264 -profile:v main -level 4.1 -pix_fmt yuv420p -crf 23 -preset slow -r 30 -c:a aac -b:a 128k -ar 48000 -movflags +faststart final_phone.mp4
# 5) cover (the posted one is v=2, "100 Reels. Free.")
"$CHROME" --headless=new --no-sandbox --force-color-profile=srgb --hide-scrollbars --window-size=1080,1920 --virtual-time-budget=3000 --screenshot="$KIT/build/cover_v2.png" "file://$KIT/cover/cover.html?v=2" 2>/dev/null
# 6) checks
echo "--- checks"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration -of compact=p=0 final_phone.mp4
for f in final.mp4 final_phone.mp4; do ffmpeg -nostats -i $f -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep -E " I:| Peak:" | tr -s ' ' | tr '\n' ' '; echo " <- $f"; done
cmp -s final.mp4 "$KIT/final/final_master.mp4" && echo "final.mp4 == final/final_master.mp4 (byte-identical)" || echo "final.mp4 differs from final/final_master.mp4"
cmp -s final_phone.mp4 "$KIT/final/hypit_reel_phone.mp4" && echo "final_phone.mp4 == final/hypit_reel_phone.mp4 (byte-identical, the posted file)" || echo "final_phone.mp4 differs from the posted file (x264/ffmpeg/chrome/font versions differ?)"
cmp -s cover_v2.png "$KIT/final/cover_v2.png" && echo "cover_v2.png identical" || echo "cover_v2.png differs (check fonts)"
