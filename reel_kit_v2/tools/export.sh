#!/usr/bin/env bash
# Frames -> video_silent.mp4 -> reel_ig.mp4 (audio from audio/out/final.wav), then run the gate.
# usage: bash reel_kit_v2/tools/export.sh reels/<name>
set -euo pipefail
KIT="$(cd "$(dirname "$0")/.." && pwd)"
R=$(cd "${1:?usage: export.sh reels/<name>}" && pwd); B=$R/build
NF=$(python3 -c "import json;print(json.load(open('$B/meta.json'))['frames'])")
N=$(ls "$B/frames" | grep -c '^frame_.*\.png$')
[ "$N" -eq "$NF" ] || { echo "frames: have $N, need $NF (render first)"; exit 1; }
export PATH=/opt/homebrew/bin:$PATH
ffmpeg -y -v error -framerate 30 -i "$B/frames/frame_%05d.png" -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow -movflags +faststart "$B/video_silent.mp4"
ffmpeg -y -v error -i "$B/video_silent.mp4" -i "$R/audio/out/final.wav" -map 0:v -map 1:a \
  -c:v libx264 -profile:v main -level 4.0 -pix_fmt yuv420p -crf 18 -preset medium -r 30 \
  -c:a aac -b:a 192k -ar 44100 -movflags +faststart "$R/reel_ig.mp4"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,sample_rate,channels:format=duration,size -of compact=p=0 "$R/reel_ig.mp4"
bash "$KIT/tools/verify.sh" "$R" || true
