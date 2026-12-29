# Pre-production gate report: b_pass

Rule: every numeric check >= 85, every pass/fail check PASS. Production (voice, audio, index.html, render) starts only after an attempt shows GATE: PASSED.

## Attempt 1 (2026-10-23 03:39 UTC)

Change since last attempt: attempt 1: b_pass draft

Spoken hook: "Free, no editing. Your best reel, 100 times."

| Check | Tool | Threshold | Result | Pass |
|---|---|---|---|---|
| G1 Hook candidates ranked | `hookscore.py hooks.txt` | >= 3 candidates | 100.0 STRONG "Free, no editing. Your best reel, 100 times."; 93.8 STRONG "Stop editing reels by hand. This free repo rebuilds 100 for you."; 84.2 STRONG "This free repo turns your best reel into 100 new ones. No editing."; 38.6 WEAK "This GitHub repo hit almost 25,000 stars, and it clones viral videos with AI agents." | PASS |
| G2 Spoken first line hook score | `hookscore.py --hook` | >= 85, STRONG, no dealbreaker | 100.0 STRONG weakest=LENGTH flags=none | PASS |
| G3 Beat sheet clean | `beats.py --target 40` | no flags/notes; hook <= 3 s; beats <= 4 s; loop; length +/-10% | ~40.73s; flags=none; problems=none; loop=yes | PASS |
| G4 Script human score | `detect.py script_display.txt` | >= 85 (and PASS) | 90.3 PASS | PASS |
| G5 Caption lint | `caption.py --keywords` | VERDICT READY (every line PASS) | READY; all PASS | PASS |
| G6 Caption human score | `detect.py caption.txt` | >= 85 (and PASS) | 90.5 PASS | PASS |
| G7 voice.md alignment | `gate/manual.md (agent + owner)` | every box ticked | 9 ticked, 0 open | PASS |
| G8 ig-plan fit | `gate/manual.md (agent + owner)` | every box ticked | 5 ticked, 1 open | **FAIL** |

**GATE: FAILED**
