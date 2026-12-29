# 02 — Voice, sound design and mix (v12)

v12 is the owner-approved style (SCRIPT reel, 2026-10-25). Its audio has three layers:
1. **The house voice**, fast.
2. **A sound on every on-screen event**, declared in the page next to the visual.
3. **A quiet lo-fi music bed** that drops in when the first step starts.

There is no end sting.

## 1. Voice: the house TTS only
- **Engine:** the `voiceover` CLI (CapCut TTS). **Never** use edge-tts, ElevenLabs or macOS `say`. If `voiceover` is
  missing or fails, stop and show the error. Never substitute another engine.
- **Voice:** **Kai**, `ICL_en_male_310M_CoreyK`. Change it only if the owner asks (`voiceover --list` shows 36 more).
- **v12 settings** (reel.json `"voice"`):
  - `"pace": "punchy"` (1.15×) with `"pauses": "tight"` (0.18 s between sentences).
  - The script is **one paragraph**: one sentence per line, **no blank lines**. Blank lines add 0.35 s paragraph pauses.

  This is the fastest the rules allow: about 188 wpm overall. The fast reference ran at 280 wpm.
- **Never post-process the mp3:** no atempo, pitch, EQ, compression, limiter or trimming. If it feels slow or rushed,
  change `pace`/`pauses` and re-run.
- **Pronunciation:** add `word=rescue` lines to `fixes.txt`. `niche=neesh` is always added. Never edit the audio.
- **The script is the owner's words.** Never change them. Only the line breaks are yours.
- **Regenerate when the script changes,** so the .srt always matches the mp3. Never hand-edit timestamps.
- **Each sentence clip starts with ~0.4 s of silence.** words.py finds the real onset from the audio.

```bash
voiceover --sample -o /tmp/kai-sample.mp3 && ffprobe -hide_banner /tmp/kai-sample.mp3   # check the CLI first
.venv/bin/python reel_playbook/tools/voice.py reels/<name>   # -> public/voiceover.mp3 + .srt, voice/phrases.json
.venv/bin/python reel_playbook/tools/words.py reels/<name>   # word times inside each SRT cue -> words.json
```
**Check the result:** compare the `whisper heard:` line with the script (a word heard wrongly means a pronunciation
problem), and listen to `public/voiceover.mp3`.

## 2. Sound design: declare a sound for every on-screen event
Sounds live in the page, next to the visuals, using the same `at()` / `end()` / `cut()` times. Put them in the "sound
cues" block after `SHOTS` in `build/index.html`:
```js
sfx('ding', at('videos'));                                    // one sound
sfx('step', at('ai'), { k: 3, db: -2 });                       // k = note for 'step', db shifts the default level
sfx('riser', at('analyze'), { dur: at('identify') - 0.1 - at('analyze') });   // riser/chart need dur
typeSfx('transcriptik.com', tu, tu + 0.55);                    // one key click per typed character (same args as typed())
stepSfx([at('find'), at('a'), at('reel')]);                    // a list filling one item at a time: ticks climb a scale
window.__cues = CUES;                                          // keep this line last
```
Then:
```bash
(cd reels/<name>/build && node render.js --cues)                    # -> build/sfx_cues.json
.venv/bin/python reel_playbook/tools/sfx.py reels/<name>            # -> build/audio/mix_final.wav
.venv/bin/python reel_playbook/tools/sfx.py reels/<name> --demo     # also palette_demo.wav: every sound once
```

### The v12 palette: when to use each sound
Every sound is synthesised in tools/sfx.py, so no sample files are needed. The default level is dB relative to the voice
peak, with the voice at −17.2 LUFS.

| Name | Sound | Use it for | Default level |
|---|---|---|---|
| `ding` | pure E6 tone (1317 Hz), soft 0.1 s attack, ~0.35 s, dry | a **new card or panel lands** (the main content of a beat) | −16 |
| `ding2` | two notes, B6 then E6 | **"done"** moments: ✓ done, sent, completed | −16 |
| `whoosh` | bright noise burst, 10 ms attack, 0.2 s | a **pill, card or keyword SLAMS in** (from scratch, STEP pill, lock, keyword slam). **Never on scene cuts** | −16 |
| `thump` | ~50 Hz sine, 24 ms attack | a **meter or counter maxing out** (once per reel at most) | −12 |
| `swell` | ~45 Hz sine rising for 0.21 s | **one big reveal** (brand / product name appearing) | −12 |
| `key` | mechanical keyboard click | **every typed character**, via `typeSfx` | −27 |
| `step` | short pure tone, climbing E6 F#6 G#6 B6 C#7 E7 | **one-by-one reveals**, via `stepSfx` (rows, tiles, chips, lines, view counts, segments) | −22 |
| `chime` | small high bell | a **pill or chip** lands ("original", "viral ↑", "all in one go", "why it works") | −20 |
| `strike` | pencil strike | **crossing something out** | −20 |
| `click` | two-part mouse click | **copy, paste, button press, send button** | −19 |
| `latch` | three tiny metal clicks | a **lock opening** | −16 |
| `riser` | tick cloud getting denser (needs `dur`) | a **progress bar** filling | −26 |
| `chart` | faint rising tone (needs `dur`) | a **chart line** drawing | −28 |
| `nope` | soft two-note fall | something **rejected or fading out** ("guessing") | −20 |
| `send` | quick rising chirp | a **message or comment posting** | −20 |

Automatic layers:
- **Counter ticks:** one per step in `counters.json`. A 40 ms tick rising 1800 + 110·k Hz; the last step is 2400 Hz.
- **Music bed** (reel.json `"bed"`):
  - Soft plucked F#m–D–A–E arpeggio at 112 BPM during the hook. Sub bass, kick and hats **drop in at
    `cut(drop)`**, which is the pause before the word in `"drop"`.
  - Use the word that starts the first step ("First," in the SCRIPT reel).
  - It sits **−21 dB under the speech** (`level_db`) and fades out over 1.2 s after the last word + `fade`.
  - `"on": false` turns it off.

**Density in v12:** about 114 cues in 54 s. Every reveal, typed character, slam, pill and done-moment gets a sound, so
something is audible roughly every 0.5 s, all well under the voice. `example_script_v12/build/index.html` shows exactly
where each one goes, scene by scene. Copy that pattern.

**Owner rejected these (don't use them):**
- swishes or whooshes on **scene cuts**;
- pops (cut pops or row pops);
- deep sub booms on keywords;
- a loud **end sting** after the last word;
- the airy noise whoosh from early tests.

The palette's `whoosh` is only for slams, and `thump` and `swell` are at most once each.

## 3. Mix (inside sfx.py)
- The voice is scaled to −17.2 LUFS. That's a level change only; the mp3 itself is never processed.
- Cues are placed at their default level + `db`, relative to the voice peak.
- Counter ticks are added (×0.5·10^(−3.2/20)), then the bed (−21 dB under the speech RMS).
- One plain gain toward −14 LUFS is applied, stopped at **−1 dBFS true peak** (no limiter). With the house voice's sharp
  peaks this lands near **−20 LUFS**. Whether a limiter may be used to reach −14 is still the owner's open decision.

## 4. Export (export.sh)
- `video_silent.mp4`: libx264 crf 16, yuv420p.
- `build/final.mp4`: master, video copy + AAC.
- **`reel_ig.mp4`, the file to post:**
  - H.264 Main 4.0, crf 18, 30 fps.
  - AAC 192k stereo 44.1 kHz: the mono mix goes to both channels at −3 dB.

  It prints the format, loudness and true-peak checks.

## History
- **Hypit** and the first SCRIPT versions used edge-tts. That is retired.
- **v3–v5** found that the house voice needs `voiceover`.
- **v6–v9** made it faster: punchy pace, tight pauses, one paragraph, snappy captions.
- **v10–v12** added the reference sound layer, then a sound for every event plus the music bed, with no sting.
