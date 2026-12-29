# QA — Hypit (long + tight, Tick Tick Boom)

Run 2026-11-20 against `reel_hypit_v2_long_tickticboom.mp4` (1104 frames) and
`reel_hypit_v2_tight_tickticboom.mp4` (902 frames), plus `remotion_reels/src/hyp/`.

## The frame-by-frame pass
Every frame of both cuts was extracted (270×480) and (a) scanned by pixel test, (b) reviewed on
contact sheets of 100 frames each.

| Check | Long | Tight |
|---|---|---|
| Frames scanned | 1104 | 902 |
| Card pixels inside the headline band (y 180–520) | **0** | **0** |
| Text/art against the left or right frame edge | 0 (only the intentional dark outro) | 0 (same) |
| Frames with two cards on screen | **0** | **0** |

Staging rules that make the result structural rather than lucky:
1. **One card at a time.** Each card owns a closed time window (`Stage`), fades in/out inside it, and no two windows overlap. The earlier build stacked the terminal and comments cards at 33.4 s — that is now impossible by construction.
2. **The headline owns a fixed band.** y 176–520, `overflow: hidden`. Nothing else may enter it.
3. **Nothing travels far.** Cards enter from 40 px below and never translate on exit, so they cannot cross the headline band.

## Defects found and fixed in this QA loop
- Headline reverted to line 1 across the whole CTA (index computed as −1 after the last word) → keeps the last line.
- Headline went blank for ~0.1 s at every line change (block fade) → removed; per-word fades carry the entrance.
- Headline covered 15–20 words per beat (up to 5 lines, crossing the card) → one spoken line at a time, auto-sized, balanced rows, more space between words.
- Two cards visible at once (terminal + comments at 33.4 s) → closed windows.
- Script card smeared into the footer on its 3D flip → clean handoff.
- Repo card: `30,818` touching `stars` → gap.
- Name scene: the phone card clipped the white card → moved below it.
- Swap scene: the ⇄ button sat on the B phone's play button → 120 px gap, smaller button.
- Timeline was missing an **effects** row and never changed during 3.5 s → four rows, each highlighted as its word is spoken, plus the playhead sweep.
- Swap was static → the B phone changes colour as host / hook / product / language are spoken; chips fill one at a time.
- Stray cursor arrow floating over the feed → removed.
- Receipt and comments cards were taller than their content → tightened.

## Picture acceptance
- 1080×1920, 30 fps, H.264 High, facet ratio 9:16.
- Frame 0 is a finished frame (card up, first word set, counter at 20,000).
- No hard cuts: every card handoff is a fade + 40 px rise; the outro is a vignette + fade.
- Contact sheets: `contact_sheet_long_v2.png`, `contact_sheet_tight_v2.png`.

## Voice and words
- Two fresh takes from the saved **Haneef Shaik** VoiceStudio profile (4aacc994, seed 7, speed 1.05).
- Long: 117 words, 35.31 s. Tight: 91 words, 28.52 s after a 1.1× tighten.
- Alignment: 94/94 and 91/91 words; `filled` only for `31,000`, `B-roll`, `100` (numbers/spelling, times filled from neighbours).
- **Final-mix Whisper on both exported MP4s, no prompt:** every word present in order. It hears the brand as "Hibit"/"Hippit" — the reference transcript does the same; noted for the owner.

## Music
- Owner-supplied Tick Tick Boom, instrumental stem only (the rap vocal is wall-to-wall and would fight the voice).
- Two-section cut per reel; measured beat return lands on the spoken "HYPIT": **33.74 s** (long) and **27.06 s** (tight) — both exactly the word onset.
- Ducked to 0.38× under speech; music level 0.38.

## Export
| Cut | Frames | Duration | Loudness | True peak |
|---|---|---|---|---|
| long | 1104 | 36.9 s | −14.0 LUFS | −1.3 dBFS |
| tight | 902 | 30.1 s | −14.0 LUFS | **−0.6 dBFS** |

The tight cut's true peak is above the −1.5 target; linear loudnorm cannot hold both at −14 LUFS with this crest factor. Instagram re-encodes anyway, but if you want headroom, a −15 LUFS master would clear it.

## What nobody has checked
- **Nobody has listened to the mix.** The music level, the ducking curve, the SFX balance and the seam at the end of each take are measured, not heard.
- The brand name's pronunciation ("Hibit"/"Hippit" in Whisper) needs one human ear.
- Nobody has watched either cut end-to-end at speed on a phone; the frame audit proves layout, not feel.
