#!/usr/bin/env bash
# reel_playbook_v2 — mux and export a reel with the HyperFrames-rendered silent video.
#   bash reel_playbook_v2/tools/export_hf.sh reels/<name>
# Needs build/audio/mix_final.wav (reel_playbook/tools/mix.py, unchanged) and runs hf_render.py.
# Writes build/video_silent_hf.mp4, build/final_hf.mp4 and <reel>/reel_ig_hf.mp4.
# v1's outputs (build/frames, video_silent.mp4, final.mp4, reel_ig.mp4) are never touched.
set -euo pipefail
cd "$(dirname "$0")/../.."
R=$(cd "${1:?usage: export_hf.sh reels/<name>}" && pwd); B=$R/build
[ -f "$B/audio/mix_final.wav" ] || { echo "missing $B/audio/mix_final.wav — run reel_playbook/tools/mix.py first"; exit 1; }

.venv/bin/python reel_playbook_v2/tools/hf_render.py "$R" "${@:2}"

# The house mix.py writes mono; a mono mix is panned to both channels at -3 dB. A stereo mix (earshot
# masters, music-led reels) is passed through untouched so its width survives.
CH=$(ffprobe -v error -select_streams a:0 -show_entries stream=channels -of csv=p=0 "$B/audio/mix_final.wav")
if [ "$CH" = "1" ]; then AF="pan=stereo|c0=0.7071*c0|c1=0.7071*c0"; else AF="anull"; fi

# Same encode settings as reel_playbook/tools/export.sh, so the only difference between
# reel_ig.mp4 and reel_ig_hf.mp4 is the renderer.
ffmpeg -y -v error -i "$B/video_silent_hf.mp4" -i "$B/audio/mix_final.wav" -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$B/final_hf.mp4"
ffmpeg -y -v error -i "$B/video_silent_hf.mp4" -i "$B/audio/mix_final.wav" -map 0:v -map 1:a \
  -c:v libx264 -profile:v main -level 4.0 -pix_fmt yuv420p -crf 18 -preset medium -r 30 \
  -af "$AF" -c:a aac -b:a 192k -ar 44100 -shortest \
  -movflags +faststart "$R/reel_ig_hf.mp4"

echo "--- checks (reel_ig_hf.mp4)"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration,size -of compact=p=0 "$R/reel_ig_hf.mp4"
ffmpeg -nostats -i "$R/reel_ig_hf.mp4" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep -E " I:| Peak:" | tr -s ' '
echo "targets: 1080x1920, 30/1, yuv420p, -14 +/- 0.5 LUFS, true peak <= -1 dBFS"
