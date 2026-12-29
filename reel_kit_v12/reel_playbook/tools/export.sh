#!/usr/bin/env bash
# Encode, mux and check: bash reel_playbook/tools/export.sh reels/<name>
# Needs build/frames/ (node render.js), build/audio/mix_final.wav (tools/sfx.py).
# Writes build/video_silent.mp4, build/final.mp4 (master) and <reel>/reel_ig.mp4 (the file to post).
set -euo pipefail
R=$(cd "${1:?usage: export.sh reels/<name>}" && pwd); B=$R/build
NF=$(python3 -c "import json;print(json.load(open('$B/meta.json'))['frames'])")
N=$(ls "$B/frames" | grep -c '^frame_.*\.png$')
[ "$N" -eq "$NF" ] || { echo "frames: have $N, need $NF (render first)"; exit 1; }
ffmpeg -y -v error -framerate 30 -i "$B/frames/frame_%05d.png" -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow -movflags +faststart "$B/video_silent.mp4"
ffmpeg -y -v error -i "$B/video_silent.mp4" -i "$B/audio/mix_final.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$B/final.mp4"
# Instagram export (house rule after Hypit): H.264 Main 4.0, stereo 44.1 kHz AAC. The mono mix is copied to both
# channels at -3 dB (0.7071) so the stereo file still measures -14 LUFS (plain c0=c0 doubling reads -11 LUFS).
ffmpeg -y -v error -i "$B/video_silent.mp4" -i "$B/audio/mix_final.wav" -map 0:v -map 1:a -c:v libx264 -profile:v main -level 4.0 -pix_fmt yuv420p -crf 18 -preset medium -r 30 -af "pan=stereo|c0=0.7071*c0|c1=0.7071*c0" -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart "$R/reel_ig.mp4"
echo "--- checks (reel_ig.mp4)"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration,size -of compact=p=0 "$R/reel_ig.mp4"
ffmpeg -nostats -i "$R/reel_ig.mp4" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep -E " I:| Peak:" | tr -s ' '
echo "targets: 1080x1920, 30/1, yuv420p, -14 +/- 0.5 LUFS, true peak <= -1 dBFS"
