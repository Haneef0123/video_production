# QA — "run Claude Code for free" (FreeLLMAPI), 3 versions

Run 2026-11-21 against `reel_freellmapi_v1_bed.mp4`, `reel_freellmapi_v2_tickticboom.mp4`,
`reel_freellmapi_v3_clean.mp4` (all 1080×1920, 30 fps, 1131 frames) and `remotion_reels/src/fla/`.

## Reference
1080×1920, 30 fps, 39.4 s, 126 words (3.19 w/s), 16 spoken lines, 0 hard cuts. Rebuilt as 16 scenes keyed to the
words, in the house paper/UI theme.

## The number change (owner request, after the first pass)
The reference says **34 providers / 7 billion tokens**, true in the README from 2026-08-23 to 2026-11-11.
Re-checked today: **87 free providers, 1,313 endpoints, 10.1B tokens/month**. The owner asked to update, so:
- the voice was **re-recorded** (Haneef Shaik profile, same settings) with "eighty seven" and "ten billion";
- the on-screen counter now runs to **10,100,000,000**;
- the provider tray badge and the section label both read **87 PROVIDERS**;
- the repo card is dated **as of Nov 2026**.

## Checks on the final export (v1)
| Check | Result |
|---|---|
| Frames scanned | 1131 |
| Card pixels in the headline band (y 180–500) | **0** |
| Text/art against the frame edge | 9 frames — all the final dark fade. Intentional. |
| Whisper on the exported mix (no prompt) | all 16 lines, "87 AI providers" and "10 billion tokens a month" present |
| Frames / duration | 1131 / 37.8 s |
| Loudness / peak | −14.0 / −1.4 (bed, TTB); −14.1 / −1.2 (clean) |

## Fixed during the QA passes
- Token counter smeared into ghosts (the digits changed inside the 16 motion-blur samples) → the counter now samples
  once per output frame; crisp.
- Counter overflowed the card → mono digits at 78 px.
- The provider section label still said 34 after the numbers changed → 87.
- Highlight set was boxing whole phrases → trimmed to the load-bearing nouns.
- The stale render/export job from the first take was killed before it could overwrite the new files.

## Headline overflow fix (after delivery)
The line "Add your free keys, and that's up to 10 billion tokens a month." ran past the right margin — the balanced
wrap only respected its balance target, never the frame width. The row breaker now also breaks at 948 px and the font
search rejects any size whose widest row exceeds it. Re-checked all 16 lines offline: every line fits (widest 922 px
at 68 px, every height ≤ 316 px), and the exported v1 was re-scanned (0 cards in the headline band, 9 edge frames =
the final fade).

## What nobody has checked
- **Nobody has listened to any of the three mixes** — voice level against each bed, the TTB cut at 90.5 s, the click
  levels, and whether the clean cut feels empty.
- Nobody has watched it end-to-end on a phone.
- The repo's numbers move weekly; 87 / 10.1B is a 2026-11-21 snapshot.
