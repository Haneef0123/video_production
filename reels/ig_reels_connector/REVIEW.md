# REVIEW — ig_reels_connector (44.67 s, 1080×1920, 30 fps)

## Creative calls
- **One card per beat, one subject per card.** The script is a chain of claims, so each sentence gets a mock UI that
  acts it out: a Reel that becomes text, two ports that connect, a canvas that can't read, three paste slots, a
  highlighted transcript, three Reels and their common pattern, then a type-only thesis.
- **The thesis shot has no card.** Seven cards in a row would flatten the peak, so "guessing → reverse-engineering"
  is set as type only, with a red strike and a peach underline.
- **Nothing is named.** The owner's script never names the connector and supplied no link, so the reel says "the
  connector" and "connector link". No numbers, handles, view counts or prices are claimed; every Reel card is
  abstract and the cards carry `example data`.
- **Voice over music** (owner request, 2026-10-31): ElevenLabs **Chris** over a licensed bed and UI sound effects.
  The opening hook is the owner's pick #9: *"I stopped guessing hooks the day I found this Claude connector."*
  Music: "Cat Walk" — Arulo (Mixkit). SFX: the owner's Motionix UI pack plus house impacts.
- Storylines I did not build: a "creator feed" opener (too close to an Instagram UI), and a talking-head version
  (no presenter was asked for).

## Measured vs looked at
- **Measured:** 1340 frames, 44.667 s, 1080×1920, 30/1, H.264 Main, AAC 44.1 kHz stereo; **−14.0 LUFS, −2.2 dBTP**;
  no clipping; speech 0.03–42.26 s, music out by 43.5 s, then the hold; `hyperframes check` clean on
  lint/runtime/layout/motion.
- **Looked at:** a 20-frame contact sheet across every beat (0, 0.8, 1.8, 2.6, 3.4, 4.8, 6.0, 9.0, 12.0, 18.6,
  21.0, 26.5, 28.5, 30.5, 34.0, 35.6, 37.0, 38.5, 40.0, 44.5), plus frame 0 at full size after the hook change,
  and a 14-frame strip across all seven cuts (±0.05 s).
- **Not checked:** the mix was measured, not heard. Nobody has listened to the Chris read or the music/SFX balance
  end to end; the owner signs off the feel. The music sits 12.2 dB under speech-active RMS and the loudest effects
  are the two type slams, by design.

## Second pass (owner review, 2026-10-31)
The owner found three layout bugs by eye; a full 0.5 s pass over the delivered file found the rest.

- **Hook headline was 4 lines at 58 px and clipped by the headline window** — the last line ("Instagram Reels.")
  was cut off and the block had no air. Leading is now 1.16, the engine steps a 3-line block down as far as 46 px
  instead of clipping, and key groups carry a 0.22 em margin on both sides so pills and boxes never touch the next
  word. The hook now sets at 54 px in 3 lines, fully inside the zone.
- **Analysis tags overflowed the transcript panel** — bars are capped at 400 px, the highlight band is 420 px, and the
  HOOK / STORY / STRUCTURE chips moved from x 560 to x 458, inside the panel border.
- **Multi-reel section was cramped** — card moved to y 590 and grown to 940 px, tiles → label 16 px, label → panel
  26 px, panel 156 px, ideas label 22 px above three 700 × 52 rows on a 64 px pitch. The three idea rows now exist as
  skeletons from the cut, so the card is never half empty for the 4 s before "generate fresh ideas".
- **Pattern panel / example-data chips sat on the card edge** — analysis card 840 px with the chip at 772, multi card
  940 px with the chip at 888.
- **Shot 3's status pill said "reading" from the hook's first "connector"** (2.04 s) because `at('connector')` matched
  the wrong occurrence; now `connector#2`. The "normally" row is drawn from the cut, so there is no 0.5 s empty card.
- **A stray arrowhead** sat in the dimmed "with the connector" row before its cue; it now appears only when the
  connector line finishes drawing.

## Audio pass (owner request, 2026-10-31)
House rule 1 was overridden for this reel: it now carries a bed and effects.

- **Music:** "Cat Walk" — Arulo (Mixkit). New edit for this cut: 900 Hz filtered intro to 5.86, drop on "And here's
  why", breakdown (lifted 4 dB) at 30.37, second drop at 44.14 held 1.3 s before the CTA low-pass, fade out from
  48.8. Side-chained −8 dB under speech, bed −12.8 dB under speech-active RMS.
- **SFX:** the owner's Motionix UI pack (clicks, pops, whooshes, data collect, typing) plus house kick/sub/punch/
  bell for the two type slams and the link-sent chime. **51 cues**, each on a visible action; 54 placements, 0
  unsounded cues.
- **Listened (earshot 0.4, `timeline` + `critique`):** 51 cues, 54 placements, 0 unsounded; **82% of cues within one
  frame, 98% within 100 ms**, median 12 ms; every cut inside 100 ms. `critique` verdict **launch-grade, 21 of 23
  metrics, 0 critical / 0 major**.
- **Fixed from the listening pass:** three cues had no audible transient at their mark (cut at 7.84, the reverse
  slam, link-sent bell) — the swish family, slam layers and bell were re-levelled and sharpened; UI clicks and rows
  were lifted out of the bed (they were at 0 dB prominence); the CTA low-pass now runs to the end (the full drop had
  been coming back under the end card); the outro no longer leaves a 1.2 s dead tail.
- **Two minor findings kept:** stereo width is narrow because the narration is mono in 100% of the windows;
  1–4 kHz share is slightly high — that is the voice's intelligibility band, and the house never processes the
  voice. The music bus already has a −2 dB 2 kHz cut.
- **Not heard by a human:** every number above is measured. Nobody has auditioned the ElevenLabs Chris read or the
  bed balance on speakers; the owner still signs off the feel.

## Warnings kept on purpose
- **2 contrast findings, non-blocking** (`reel_playbook_v2/02`): the dimmed "WITH THE CONNECTOR" row at 35% before
  it lights up (2.85:1), and the peach-ink chips (`#9A5A3E` on `#FDF1EA`, ~3.6:1). Both are the approved house
  look, not text that has to be read at that moment.
- **`film_silent`**: audio is muxed outside the composition by design (v2 gotcha 1), so the page has no sound.
- **4k `line_unread` craft warnings**: the engine redraws every element each frame, so the checker sees each label
  enter and leave constantly. The lines are on screen for whole sentences.

## Weakest shot and what I'd change
The hook card (0–5.8 s) is still the quietest frame: an abstract Reel, a wire and a transcript panel, with only
"This" in the headline at frame 0. The hook headline now has to sit at 54 px to fit three lines, smaller than every
later block; with more time I'd rewrite the on-screen hook into two short beats so it can run at 78 px. Also worth a
pass: the dimmed "with the connector" row can read as disabled rather than upcoming; a small "off → on" cue would help.

## Files
- `reel_ig_hf.mp4` — the file to post (v2 / HyperFrames).
- `cover/cover.png` — 1080×1920 cover, key content inside the 4:5 crop.
- `caption.txt` — post copy, one ask (comment SCRIPT), five hashtags.
- `build/index.html` — the page; `build/hf/` — the HyperFrames project regenerated by `export_hf.sh`.
