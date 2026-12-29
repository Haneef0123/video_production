# ig_reels_connector — build notes

The owner's script, built in the house style: light paper, white mock-UI cards, peach accent, kinetic headline
captions, music and sound. Rendered with **v2 (HyperFrames)**. Voice: **ElevenLabs "Chris"** (owner request,
2026-10-31 — overrides the house Kai rule for this reel).

## Cut

| # | from | tag | shot |
|---|---|---|---|
| 1 | 0.00 | CLAUDE · CONNECTOR | abstract Reel → plug → transcript panel; the plug wire draws on "connector" |
| 2 | 2.90 | CONNECT | claude and reels ports; the link snaps and goes green on "why" |
| 3 | 4.18 | CAN IT READ? | "can't read it" (red ✕) above a dimmed "with the connector" row that lights up on "but" |
| 4 | 10.85 | PASTE LINKS | three paste slots fill one per link, then transcripts and captions rows go green |
| 5 | 17.91 | ANALYSE | one transcript with HOOK / STORY / STRUCTURE bands drawing on their words, then PATTERN FOUND |
| 6 | 25.84 | MULTI-REEL | three Reels → IN COMMON chips → three fresh ideas for your niche |
| 7 | 33.25 | THE SHIFT | type only: "guessing" struck out, "reverse-engineering" slammed and underlined |
| 8 | 38.24 | COMMENT | comment box types SCRIPT, keyword slam, link sent |

Every cut is `cut('word')` (mid-pause). Backgrounds alternate `v:1`. **44.67 s** including a 2.4 s hold.

## Voice — ElevenLabs
- **Voice:** ElevenLabs premade **Chris** — "Chris - Charming, Down-to-Earth", `iP95p4xoKVk53GoZ742B`
  (the voice from `reel_pack_v16/voice_poc/4_elevenlabs_chris_plain.mp3`).
- **Model:** `eleven_multilingual_v2`; natural pace (no atempo, no EQ). The final read is 42.70 s.
- **Hook (owner pick #9, 2026-11-01):** "I stopped guessing hooks the day I found this Claude connector."
  Generated as its own take (`voice/hook9_line.mp3`, 63 credits) and spliced onto the existing narration at the
  4.62 s pause with a 20 ms fade — the full script reads 11 words shorter than the first version.
- **Generated through the ElevenLabs MCP** (`creative_generate_speech`), because the OAuth connector token is
  scoped to the MCP endpoint and the REST API returns 403. The first full take is `voice/el_take.mp3`.
- **Headline:** the hook block is `I [stopped guessing] hooks the day I found this <Claude connector>.`; the
  engine pre-reveals the first 0.5 s of words so frame 0 reads "I stopped guessing", not a single pronoun.
- **Word times:** `audio/el_words.py` — one whole-file Whisper pass (`small.en`, VAD, no prompt: a long prompt made
  it hallucinate the opening line), aligned to `script.txt` with difflib, then each sentence boundary snapped to the
  nearest acoustic silence so cuts and word reveals land in silence. 118 words, 9 sentence cues.
- The read is clean: "Claude", "connector", "Reels" and "SCRIPT" are correct (Whisper transcribes "Claude" as
  "Clod", a known small.en quirk).
- Audio: −14.0 LUFS / −2.2 dBTP in the delivered MP4.

## Music and sound (owner request, 2026-10-31)

House rule 1 (voice only) was overridden for this reel: it now carries a music bed and sound effects.

- **Music:** "Cat Walk" by **Arulo**, Mixkit Stock Music Free License. 129.49 BPM, E minor.
  New edit for this cut: filtered 900 Hz intro to 2.90, drop on "And here's why" (2.90), breakdown at the
  multi-reel beat (25.84), second drop on the CTA (38.24), low-passed under the last line, fade out 42.7–44.67.
  Side-chained −8 dB under speech (180 ms / 450 ms), bed −12.7 dB under speech-active RMS.
- **SFX:** **"Sound Effects By Motionix"** UI pack (owner-supplied) for the clicks, pops, whooshes, data collect
  and typing; house kick/sub/punch/bell for the two type slams and the link-sent chime.
- **51 cues** from the picture timeline (`audio/cues.json`), every one on a visible action: 7 cuts, 3 link slots,
  5 rows, 10 chips, 7 wire draws, 3 data pulls, 2 checks, 2 impacts, 1 reverse slam, 4 typed letters and the
  keyword slam (kick + sub + punch), 3 notifies and 2 bells. No cue in the last 2.4 s hold.
- **Mix:** `audio/build_music.py` → `audio/build_audio.py` → earshot `mix.py` → `audio/final_mix.py`.
  Voice unprocessed; mastered to −14.0 LUFS / −3.1 dBTP **in stereo** (music keeps its width, voice dual-mono).
  `reel_playbook_v2/tools/export_hf.sh` now pans only a mono mix and passes a stereo mix through untouched.
- **Earshot pass:** 82% of cues hit within one frame, 98% within 100 ms (median 12 ms), every cut within 100 ms.
  Verdict **launch-grade**, 21 of 23 metrics, 0 critical / 0 major.

Build:
```bash
# voice: one ElevenLabs MCP take (see voice/el_take.mp3), then
.venv/bin/python reels/ig_reels_connector/audio/el_words.py reels/ig_reels_connector
.venv/bin/python reel_playbook/tools/make_data.py reels/ig_reels_connector
.venv/bin/python reels/ig_reels_connector/audio/build_music.py
.venv/bin/python reels/ig_reels_connector/audio/build_audio.py
.venv/bin/python tools/earshot/skills/real-sound/scripts/mix.py --root reels/ig_reels_connector \
  --design audio/design.json --out audio/out/soundtrack.wav --stems audio/out/stems \
  --report audio/out/qa/mix_report.json
.venv/bin/python reels/ig_reels_connector/audio/final_mix.py
bash render.sh reels/ig_reels_connector
```
Credits line (Mixkit does not require it): `Music: "Cat Walk" by Arulo (Mixkit) · SFX: Motionix`

## Cover
`cover/cover.png` — **Your `competitors` `know.`** with the sub *Their Reels show you what works.*, and a card showing
Reel → transcript → HOOK / STORY / STRUCTURE. The cover phrase is intentionally a status threat, not a feature list.

## Copy and facts
- The script never names the connector and the owner supplied no link, handle or numbers, so the reel stays
  generic: "the connector" / "connector link". Nothing is invented. Every Reel card, handle and count on screen is
  abstract and the cards carry `example data`.
- CTA keyword **SCRIPT** appears in the voice, in the headline pill, typed in the comment box, as the big slam, and
  in the caption.

## Open items
- If the owner wants the connector named on screen, add the name to `facts.md`, then change the titlebar chip and
  the CTA line (re-run voice + words, then v2).
- The ElevenLabs MCP OAuth token expires every hour; `opencode mcp auth elevenlabs` refreshes it. A new narration
  needs a new take from the MCP (`creative_generate_speech`, voice `iP95p4xoKVk53GoZ742B`, model
  `eleven_multilingual_v2`).
- House rule on TTS now has an exception for this reel. If ElevenLabs becomes the default, update
  `reel_playbook/03_rules_and_qa.md` and `02_voice_and_audio.md`.
