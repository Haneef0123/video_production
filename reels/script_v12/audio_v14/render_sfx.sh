#!/usr/bin/env bash
# v14 SFX: render every take this reel uses from earshot's bank (252 code-made sounds, MIT, no samples).
# Tuned material is in the track's key (Cat Walk is in E minor): E / G / B / D.
set -euo pipefail
PY=/Users/haneefshaikh/Documents/Video_production/tools/earshot/.venv/bin/python
cd "$(dirname "$0")"
mkdir -p sfx
r() { name=$1; id=$2; shift 2; $PY -m earshot sfx render "$id" -o "sfx/$name.wav" "$@" | sed 's/^/  /'; }

# UI pops and ticks (card/row arrivals)
r pop_round  pro_pop_in/round
r pop_knock  pro_pop_in/knock
r pop_airy   pro_pop_in/airy
r pop_deep   pro_pop_in/deep
r tock       knock/plastic
r tick       hover_tick/mid
r tick_hi    hover_tick/detent
r paper      swipe/paper
r swish      swish/bright

# clicks and keys
r click      pro_click/mouse
r click_soft pro_click/soft
r key_soft   pro_typing_key/soft
r key_tick   pro_typing_key/tick
r key_blip   pro_typing_key/blip
r key_glass  pro_typing_key/glass
r typerun    pro_typing_run/soft

# tuned mallets (E minor: E G B D)
r bell_e5  mallet/celesta --pitch E5
r bell_g5  mallet/celesta --pitch G5
r bell_b5  mallet/celesta --pitch B5
r bell_d6  mallet/celesta --pitch D6
r bell_e6  mallet/celesta --pitch E6
r glock_e6 mallet/glock   --pitch E6
r flourish mallet/flourish --pitch E5
r up4      mallet/up4      --pitch E5
r final_ring pluck/kalimba_ring --pitch E5

# hits, swells, risers
r kick    cut_hit/kick    --pitch E1
r punch   cut_hit/punch   --pitch E1
r sub     cut_hit/sub     --pitch E1
r snap    fit/snap/switch_flip
r revswell reverse_swell/short
r whoosh  pro_whoosh_big/tonal
r riser   pro_riser/air_gate
r zipdown pro_zip/down
r notify  notify/mid_tine --pitch E6

echo "--- audit"
for f in sfx/*.wav; do $PY -m earshot sfx check "$f" 2>&1 | sed "s|^|$(basename "$f"): |" | head -1; done
