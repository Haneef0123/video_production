# 02 — Voice and audio

## Voice: the house TTS only (owner rule, 2026-10-25)
- **Engine:** the house `voiceover` CLI (`~/.local/bin/voiceover` → CapCut TTS studio in
  `~/Documents/Default Project/capcut-tts-api`).
  - **Never use another engine:** no edge-tts, ElevenLabs or macOS `say`.
  - If `voiceover` fails, stop and show the error. Never substitute another engine.
- **Voice:** **Kai**, `ICL_en_male_310M_CoreyK`: natural US male, podcast style. Don't change it unless the owner asks.
  `voiceover --list` shows the 36 other English voices.
- **Pace:** set it under `"voice"` in reel.json: `natural` (default) · `fast` (1.07) · `punchy` (1.15) · `slow` (0.92).
  - If it feels rushed or slow, re-run with a different pace.
  - **Never post-process the mp3:** no atempo, pitch, EQ, compression or limiter.
- **Pauses:** `--pauses natural` puts 0.30 s between sentences in a paragraph and 0.55 s between paragraphs. `tight` and
  `dramatic` are the alternatives.
- **Pronunciation:** add `word=rescue` lines to `fixes.txt` (e.g. `Transcriptik=Transcriptic`). `niche=neesh` is always
  included (house default). **Never edit the audio** to fix a word.
- **Regenerate whenever the script changes**, so the .srt always matches the mp3. Never hand-edit timestamps.
- Audio is cached per (voice, sentence), so re-runs are cheap and repeatable.

Check that the CLI works (step 1 of the owner's instructions):
```bash
voiceover --sample -o /tmp/kai-sample.mp3 && ffprobe -hide_banner /tmp/kai-sample.mp3
# 2026-10-25: {"duration": 7.572, "cues": 2, ...}  mp3 24 kHz mono 160 kb/s
```

### script.txt format
Write the narration exactly as the owner wrote it: **one sentence per line, with a blank line between paragraphs.** No
options and no markup. The blank lines set the longer pauses.
```
Stop creating Instagram content from scratch.
Here's how to use AI to study videos with millions of views and turn their winning structures into your own original content.

First, find a viral Reel in your niche, copy its link, and head over to Transcriptik.com.

Want to try this yourself?
Comment "SCRIPT" and I'll DM you the tool and the exact prompts I use to go viral.
```
Paragraph choices shape the rhythm. Give the hook its own paragraph, put a "secret" or turn line alone in a paragraph,
and keep the CTA lines together.

### Commands
```bash
.venv/bin/python reel_playbook/tools/voice.py reels/<name>   # runs voiceover -> public/voiceover.mp3 + .srt
.venv/bin/python reel_playbook/tools/words.py reels/<name>   # word times inside each SRT cue -> words.json
```
`voice.py` runs:
```
voiceover --text script.txt --voice <voice> --pace <pace> --pauses <pauses> --fixes <niche=neesh + fixes.txt> -o public/voiceover.mp3
```
It saves the CLI's JSON (`{"audio","srt","duration","cues",...}`) to `voice/voiceover.json` and turns the .srt cues into
`voice/phrases.json`. Display text comes from script.txt; the SRT text has the fixes applied (e.g. "neesh"). It also
writes `voice/voice_final.wav`, a decoded copy for Whisper and the mix with the same audio.

**`duration` sizes the composition:** frames = max(duration, last word end + hold) × 30.

Always **listen** to `public/voiceover.mp3` before building visuals. The agent can't judge feel, so the owner signs off
the voice.

### Word timing (words.py)
The .srt gives sentence cues. The kinetic captions need word times, so each cue is cut out and transcribed **on its
own** by faster-whisper `small.en`, with that sentence as the prompt.
- **First word:** starts at the first sound in the cue, found from the audio. House TTS cues begin ~0.4 s before the
  voice, and Whisper puts word 1 at the start of the clip.
- **Unmatched words** (`25,000`, respelled names) are filled in by character length between their matched neighbours.
- **Check the output:** compare the printed `whisper heard:` line with the script. A word heard wrongly usually means a
  pronunciation problem; add a `fixes.txt` line and re-run voice.py.

## Mix (mix.py): voice + number ticks ONLY
- **Owner rule:** no music bed, no whooshes on cuts, no pops, dings or typing sounds.
- **Ticks:** one per counter step in `counters.json`.
  - A 40 ms tick: sine at `1800 + 110·k` Hz ×0.5 plus white noise ×0.35 (seed 7), attack 0.5 ms, decay τ 8 ms, gain 0.30.
  - The **last step** is 2400 Hz at gain 0.40.
- **Levels:** ticks are placed relative to the voice as if it were at −17.2 LUFS. The whole mix then gets **one plain
  gain** toward −14 LUFS, and stops early if the true peak would pass −1 dBFS. There is no limiter or EQ.
- **Known result with Kai:** the house mp3 arrives at about −20.8 LUFS with −1.9 dBFS peaks (high crest factor), so the
  gain-only mix lands near **−20 LUFS**, not −14. Reaching −14 would need a limiter on the final mix. The owner has to
  decide that (SCRIPT reel v3, 2026-10-25).

## Export (export.sh)
- `video_silent.mp4`: libx264, crf 16, preset slow, yuv420p, +faststart.
- `build/final.mp4`: master; video copy + AAC 192k.
- **`reel_ig.mp4`, the file to post:**
  - H.264 Main L4.0, crf 18, 30 fps.
  - AAC 192k **stereo 44.1 kHz**: the mono mix goes to both channels at −3 dB, so stereo measures the same as mono.
- The script prints the checks: 1080×1920, 30/1, frame count matches, loudness and true peak.

## History
Hypit and the first two SCRIPT versions used edge-tts with the Andrew voice. That is retired: do not use it. Those voice
files are kept only as an archive in `reels/script/archive_v1_v2_edge/`.
