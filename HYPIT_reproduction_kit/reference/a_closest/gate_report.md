# Pre-production gate report: a_closest

Rule: every numeric check >= 85, every pass/fail check PASS. Production (voice, audio, index.html, render) starts only after an attempt shows GATE: PASSED.

## Attempt 1 (2026-10-23 03:39 UTC)

Change since last attempt: attempt 1: a_closest draft

Spoken hook: "This GitHub repo hit almost 25,000 stars, and it clones viral videos with AI agents."

| Check | Tool | Threshold | Result | Pass |
|---|---|---|---|---|
| G1 Hook candidates ranked | `hookscore.py hooks.txt` | >= 3 candidates | 100.0 STRONG "Free, no editing. Your best reel, 100 times."; 93.8 STRONG "Stop editing reels by hand. This free repo rebuilds 100 for you."; 84.2 STRONG "This free repo turns your best reel into 100 new ones. No editing."; 38.6 WEAK "This GitHub repo hit almost 25,000 stars, and it clones viral videos with AI agents." | PASS |
| G2 Spoken first line hook score | `hookscore.py --hook` | >= 85, STRONG, no dealbreaker | 38.6 WEAK weakest=STAKES flags=none | **FAIL** |
| G3 Beat sheet clean | `beats.py --target 44` | no flags/notes; hook <= 3 s; beats <= 4 s; loop; length +/-10% | ~42.18s; flags=['beat 1: hook runs 5.5s, past the 3s mark', 'beat 1: 5.5s on one beat', 'beat 4: 4.7s on one beat', 'beat 9: 4.7s on one beat']; problems=['Beat 1 takes 5.5s to say. Cut it to 8 words or fewer, or the hook lands after the decision has been made.', 'Beat(s) 1, 4, 9 run past 4s. Either split the line or change what is on screen inside it. A static frame is where people leave.', 'Beats 5-7 have nothing concrete in them. Put a number, a name or a price in one of them.', 'Beats 11-13 have nothing concrete in them. Put a number, a name or a price in one of them.', 'No loop. The last beat shares no word with the hook, so the video ends flat. Echoing one word from beat 1 is the cheapest replay you get.']; loop=NO | **FAIL** |
| G4 Script human score | `detect.py script_display.txt` | >= 85 (and PASS) | 64.3 REVIEW | **FAIL** |
| G5 Caption lint | `caption.py --keywords` | VERDICT READY (every line PASS) | READY; all PASS | PASS |
| G6 Caption human score | `detect.py caption.txt` | >= 85 (and PASS) | 90.5 PASS | PASS |
| G7 voice.md alignment | `gate/manual.md (agent + owner)` | every box ticked | 7 ticked, 2 open | **FAIL** |
| G8 ig-plan fit | `gate/manual.md (agent + owner)` | every box ticked | 5 ticked, 1 open | **FAIL** |

**GATE: FAILED**

## Attempt 2 (2026-10-23 03:44 UTC)

Change since last attempt: attempt 2: owner picked A + HYPIT; line 11 -> 'It's free, with no seat pricing and no watermark.'; caption license wording fixed

Spoken hook: "This GitHub repo hit almost 25,000 stars, and it clones viral videos with AI agents."

| Check | Tool | Threshold | Result | Pass |
|---|---|---|---|---|
| G1 Hook candidates ranked | `hookscore.py hooks.txt` | >= 3 candidates | 100.0 STRONG "Free, no editing. Your best reel, 100 times."; 93.8 STRONG "Stop editing reels by hand. This free repo rebuilds 100 for you."; 84.2 STRONG "This free repo turns your best reel into 100 new ones. No editing."; 38.6 WEAK "This GitHub repo hit almost 25,000 stars, and it clones viral videos with AI agents." | PASS |
| G2 Spoken first line hook score | `hookscore.py --hook` | >= 85, STRONG, no dealbreaker | 38.6 WEAK weakest=STAKES flags=none | **FAIL** |
| G3 Beat sheet clean | `beats.py --target 44` | no flags/notes; hook <= 3 s; beats <= 4 s; loop; length +/-10% | ~41.82s; flags=['beat 1: hook runs 5.5s, past the 3s mark', 'beat 1: 5.5s on one beat', 'beat 4: 4.7s on one beat', 'beat 9: 4.7s on one beat']; problems=['Beat 1 takes 5.5s to say. Cut it to 8 words or fewer, or the hook lands after the decision has been made.', 'Beat(s) 1, 4, 9 run past 4s. Either split the line or change what is on screen inside it. A static frame is where people leave.', 'Beats 5-7 have nothing concrete in them. Put a number, a name or a price in one of them.', 'Beats 11-13 have nothing concrete in them. Put a number, a name or a price in one of them.', 'No loop. The last beat shares no word with the hook, so the video ends flat. Echoing one word from beat 1 is the cheapest replay you get.']; loop=NO | **FAIL** |
| G4 Script human score | `detect.py script_display.txt` | >= 85 (and PASS) | 64.4 REVIEW | **FAIL** |
| G5 Caption lint | `caption.py --keywords` | VERDICT READY (every line PASS) | READY; all PASS | PASS |
| G6 Caption human score | `detect.py caption.txt` | >= 85 (and PASS) | 85.6 PASS | PASS |
| G7 voice.md alignment | `gate/manual.md (agent + owner)` | every box ticked | 7 ticked, 2 open | **FAIL** |
| G8 ig-plan fit | `gate/manual.md (agent + owner)` | every box ticked | 5 ticked, 1 open | **FAIL** |

**GATE: FAILED**
