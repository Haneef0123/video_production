#!/bin/bash
# Generate the two fresh Haneef Shaik takes from the saved VoiceStudio profile.
set -u
cd "/Users/haneefshaikh/Documents/Video_production/reels/hypit_remotion"
API=http://127.0.0.1:3900
curl -s --retry 30 --retry-delay 3 --retry-connrefused --max-time 5 "$API/.well-known/voicestudio-speech" >/dev/null || { echo "VoiceStudio not up"; exit 1; }

gen () {
  local text="$1" out="$2" seed="$3"
  echo "=== $out (seed $seed)"
  curl -s --max-time 1200 -X POST "$API/generate" \
    -F profile_id=4aacc994 -F language=en -F speed=1.05 -F seed="$seed" \
    -F "text=$(cat "$text")" -o "$out"
  ls -la "$out" 2>/dev/null
  ffprobe -v error -show_entries format=duration -of csv=p=0 "$out" 2>/dev/null || echo "NO AUDIO"
}

gen voice/tts_long.txt  voice/take_long_s7.wav   7
gen voice/tts_tight.txt voice/take_tight_s7.wav  7
echo "DONE"
