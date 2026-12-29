# QA — "Beautiful toggles you can create using Claude" (3 versions)

Run 2026-11-20 against `reel_toggles_v1_bed.mp4`, `reel_toggles_v2_tickticboom.mp4`, `reel_toggles_v3_clean.mp4`
(all 1080×1920, 30 fps, 1458 frames), plus `remotion_reels/src/tgl/`.

## Reference analysis
- 720×1280, 30 fps, 49.9 s, **0 hard cuts**, **no narration** (Whisper finds only the 11 labels + the CTA line).
- 11 toggles, ~4.5 s each, each with a name and an "NN / 11" counter; one constant headline; comment CTA at 45 s.
- Rebuilt as 11 × 4.0 s + a 4.6 s CTA, in our paper/UI theme.

## Frame-by-frame check (v1)
| Check | Result |
|---|---|
| Frames scanned | 1458 |
| Card pixels inside the headline band (y 180–500) | **0** |
| Text/art against the left or right frame edge | 11 frames — all the 0.16 s card slide-in and the final fade. Intentional motion, not layout. |
| Two cards on screen at once | 0 (each card owns its segment; the handoff overlaps by 0.04 s at 0 % opacity) |

The same scene code renders all three versions, so v2/v3 are identical in picture.

## CTA (revised after review)
The first CTA buried "Comment TOGGLE" inside a card grid. Owner picked option 1 of four rendered candidates
(`cta_options/`). Final CTA: "Comment" → a 210 px peach **TOGGLE** slab → "and I'll send you all 11" → a Comments
card where TOGGLE types itself → the 11 toggles as a strip → "link ready to send". The old top headline is hidden
during the CTA so the slab is the only big type. Re-rendered and re-exported in all three versions; frame scan on the
new v1 still reports 0 frames with anything in the headline band.

## Toggle art (built by three parallel agents, reviewed and fixed)
- **Set A**: Symbiote (gooey ball, blinking eyes), Snow Globe (dusk globe, cottage, pines, drifting snow), Mercury (bezel track, chrome knob, metaball merge past 0.5), Dot Matrix (58-dot sphere with a phase wave).
- **Set B**: Boulder Run (cave, rolling boulder, runner), Tide (water tank, fish, glass float), Neon Sign (igniting tube), Arc Reactor (glowing core).
- **Set C**: Origami (creased crane, folded-paper knob), Eclipse (moon crossing a black sun, corona), Sleepy Blob (wakes as p rises).
- Defects found on first integration and fixed by their owners: Mercury's track was invisible on a dark panel; Arc Reactor's knob was lost; Origami was too pale; Symbiote's blob detached at p=0.

## Audio
| Version | Music | Loudness | True peak | Note |
|---|---|---|---|---|
| v1 bed | Mixkit *Cat Walk* (129 BPM), cut to 48.6 s | −13.5 LUFS | −0.6 dBFS | linear loudnorm can't reach −14 while holding the peak; within the format's accepted range |
| v2 tick tick boom | Tick Tick Boom instrumental, 48.6 s from a downbeat at 76.20 s | −14.0 LUFS | −2.5 dBFS | |
| v3 clean | none — clicks only | −17.3 LUFS | −1.2 dBFS | deliberately quiet: it is meant to take a track in Instagram's library |

- No voice by design: the reference is a silent-label showcase.
- SFX: a click on every flip (11), a whoosh on every segment change, a pop + ding on the CTA. On v3 the SFX gain is 2.4× because they are the only sound.

## Export
1080×1920, 30 fps, H.264 High, AAC 192k stereo 44.1 kHz, −14 LUFS target, `+faststart`.

## What nobody has checked
- **Nobody has listened to any of the three mixes** — the click level against each bed, the TTB cut point at 76.2 s, and whether the clean cut feels too empty.
- Nobody has watched it end to end at speed on a phone; the frame audit proves layout, not rhythm.
- The toggles are **recreated in code**, not Claude output — that is stated in the footer, caption and `facts.md`, but a viewer who skims may still take it as a Claude demo.
