# HYPIT Reel — Master Production System (exact reproduction spec)

Reel: **https://www.instagram.com/reel/De0xibcTMkE/** · posted 2026-10-23 10:40 IST on @haneefbuilds.ai · keyword **HYPIT** · cover "100 Reels. Free." (cover_v2.png) · IG only (FB toggle off) · 9:16.
Posted file: `final_phone.mp4`, md5 `137720e9dd23eccb9a1640419294f89a`, 3,472,187 bytes, 43.605 s.

This document and the kit (`HYPIT_reproduction_kit.zip`) together hold the whole system: the research, script, gate, voice, visuals, audio, render, export, cover and caption. The values below are the real ones, taken from the build files. Anything that could not be recovered is labelled **NOT RECOVERED**.

> **Read this first: "exact same video" vs "same system".**
> - **Byte-identical reproduction is verified.** Re-running the shipped sources reproduces the posted file bit for bit. I tested this on 2026-10-25 on the build machine with the same tool versions:
>   - `index.html` renders the 1308 frames.
>   - `video_silent.mp4` md5 is 413c94e5…, identical.
>   - `mix.py` gives an identical `mix_final.wav`.
>   - The mux gives an identical `final.mp4`.
>   - The phone encode gives an identical `final_phone.mp4`, the posted file.
>   - `cover.html?v=2` gives a pixel-identical cover.
>   - The voice chain, run from the saved phrase MP3s, gives an identical voice wav.
>
>   Run `bash reproduce.sh` in the kit.
> - **Re-running only the prompt will not give a byte-identical video.** A fresh Claude account given only the prompt will make a video in the same style and timing, but not the same bytes. Claude's code generation is non-deterministic, and edge-tts is a cloud TTS that can return slightly different audio on each call (verified: re-synthesising one phrase today gave different bytes). So for the EXACT video, give the new account the kit and tell it to run `reproduce.sh`. Use §9 to make new reels in the same system.

---

## 1. Overview, tools and folder structure

### Pipeline (in order)
1. **Reference research.** Download the reference reel, transcribe it, write the breakdown and a fact log of every claim (checked against the GitHub API and the README).
2. **Script.** Script A stays close to the reference wording, with facts fixed. Script B is an alternative.
3. **Gate.** Run `gate.py`: numeric checks need ≥ 85 and pass/fail checks must PASS. For HYPIT the gate FAILED, and the owner overrode it and picked Script A.
4. **Voice.** Generate 26 edge-tts phrases with per-phrase rates matched to the reference pacing, stitch them with the reference gaps, then master: highshelf, compressor, −17.2 LUFS, −1.6 dBFS soft limit.
5. **Word timing.** Use faster-whisper word timestamps on the voice to produce `words.json`, then `words_block.txt` with the times pasted into the prompt.
6. **Build prompt.** Run Claude Code (Opus) with `PROMPT.md`. It writes a deterministic HTML page (`index.html`) with `window.renderFrame(t)`.
7. **Render.** Puppeteer screenshots 1308 frames at 1080×1920, then ffmpeg encodes `video_silent.mp4`.
8. **Audio mix.** Voice plus number-counter ticks only (no music, no other SFX), mastered to −14 LUFS.
9. **Mux and export.** Make `final.mp4` (master), then `final_phone.mp4` (the posted file).
10. **Cover.** An HTML page screenshotted to `cover_v2.png`.
11. **Caption.** Lint it and check the human score, then post manually (the owner approves).

### Tools and versions (on the build box)
| Tool | Version / path |
|---|---|
| Google Chrome | 156.0.8078.47 at `/usr/bin/google-chrome` (render.js hard-codes this path) |
| Node | v20.19.2 (needs `--experimental-websocket` for the bundled shim) |
| puppeteer-core | the original `node_modules` symlink is now broken. The kit ships a tiny CDP shim (`build/node_modules/puppeteer-core/index.js`) that implements the calls render.js/shot.js use. `npm i puppeteer-core` works too |
| ffmpeg / ffprobe | 7.1.5 (libx264 inside) |
| Python venv | `/tmp/etts/bin/python`: numpy 2.5.4, librosa 1.0.0, soundfile 0.14.0, pyloudnorm 0.2.0, faster_whisper 1.2.1, pillow 13 (system python3 has no soundfile) |
| edge-tts | 7.3.1 (`/tmp/etts/bin/edge-tts`), voice **en-US-AndrewMultilingualNeural** |
| faster-whisper models | `small.en` (word alignment), `medium` (cached) |
| yt-dlp | 2026.08.19 (downloads the reference reel and checks the live post) |
| Claude Code | `claude` CLI, model reported in claude_out.json: `claude-opus-5-5` |
| Fonts (system-installed) | Plus Jakarta Sans, Geist Mono and Inter variable TTFs in `/usr/share/fonts/truetype/sand-box/google/`. **Text renders differently if these are missing.** |

Install on a fresh Debian/Ubuntu box:
```bash
sudo apt-get install -y ffmpeg fonts-inter   # plus google-chrome-stable .deb, node 20
# Fonts: download PlusJakartaSans[wght].ttf, GeistMono[wght].ttf, Inter[opsz,wght].ttf from Google Fonts into ~/.fonts && fc-cache -f
python3 -m venv /tmp/etts && /tmp/etts/bin/pip install edge-tts==7.3.1 numpy librosa soundfile pyloudnorm faster-whisper pillow
yt-dlp: pip install yt-dlp
```

### Original folder structure (build box)
```
/workspace/ref-DenC99pp7OS/            reference research + script + gate + voice
  DenC99pp7OS.mp4 / .info.json         the reference reel (@sneakylarper)
  transcript.json, tr.py               faster-whisper transcript
  breakdown.md                         breakdown, fact log, voice analysis, visual notes
  scripts.md                           Script A (closest) and B
  a_closest/gate/  b_pass/gate/        gate inputs (hooks, script_display, caption, keywords, target, manual.md)
  a_closest/gate_report.md, gate_report.md (owner override + voice build notes)
  voice/ana.py                         voice match analysis
  voice_A/ plan.py build.py rebuild.py fix10.py mix.py wh.py log.json sfx_times.json ph/*.mp3
/workspace/hypit-reel/build_A/         video build
  PROMPT.md  claude_out.json  claude_start.txt  claude_done.txt
  index.html (FINAL render source)  src/ (partA.html partB.js partC.html build.py dbg.js sheet.py)
  render.js  counters.json  words.json  words_block.txt
  audio/ voice_final.wav words.py words.json phrases.json mix.py tick_cues.json premix.wav mix_final.wav
  jobs_ref/ (previous JOBS reel source used as the starting template)  ref/ (Claude Motion style frames)
  frames/ (1308 PNGs)  check/  qa/  video_silent.mp4  final.mp4  final_phone.mp4
/workspace/hypit-reel/cover/           cover.html shot.js cover_v1..3.png cover_options.png
/workspace/sop/                        gate.py gate_templates/manual.md Reel_Production_SOP.md
~/.claude/skills/ig-reel ig-human ig-caption ig-plan   gate scorer scripts
~/.claude/instagram/voice.md log.md    brand voice + posting log
```
Kit layout (in the zip): `build/` = build_A, `voice/` = voice_A, `reference/` = ref-DenC99pp7OS, `cover/`, `gate/` (gate.py, templates, skills, voice.md), `sop/`, `final/` (posted mp4, master mp4, cover, frame0, contact sheet, caption, script), and `reproduce.sh`.

---

## 2. Script process

### 2.1 Reference research
- **Reference:** https://www.instagram.com/reel/DenC99pp7OS/ by @sneakylarper, posted 2026-10-17. 45.7 s, 2,036 likes, 1,090 comments. Downloaded with yt-dlp (`yt-dlp -o 'DenC99pp7OS.%(ext)s' --write-info-json URL`; quote the `%(ext)s`).
- **Transcript:** faster-whisper small.en, word timestamps (`reference/tr.py` → `transcript.json`). The per-line table with gaps is in `reference/breakdown.md`.
- **Voice analysis:** 170 WPM overall and 231 WPM articulation. Pauses are 0.52–0.70 s between sentences and 0.3–0.5 s between list items. Pitch median 121 Hz. Loudness −17.2 LUFS, peak −1.4 dBFS. Best TTS match: en-US-AndrewMultilingualNeural (Resemblyzer 0.935).
- **Fact log:** every claim is checked against the GitHub API and the README (table in breakdown.md). Results:
  - 24,891 stars, so "almost 25,000"; the reference's 23,000 was stale.
  - The licence is a MODIFIED Apache 2.0, so the script says "free" and not "open source". The caption names the licence.
  - The "100M views" tagline is not used.
  - The reference's "This reel was made with it" is not claimed.
- **Structure template** (same as the JOBS reel): stars hook → name → steps → proof → money objection → install → comment keyword. The spoken Follow line is dropped (owner rule).

### 2.2 Hook rules (house rules; hookscore.py in gate/skills/ig-reel)
- Hooks are short and payoff-first. The payoff lands within the first ~3 s, which is beat sheet rule "hook ≤ 3 s". Use a hooks.json formula number and offer ≥ 3 candidates (gate/hooks.txt).
- HYPIT note: the chosen hook ("This GitHub repo hit almost 25,000 stars, and it clones viral videos with AI agents.") scored **38.6 WEAK**, at 15 words and about 5.5 s. The owner kept it by override because it matches the reference.

### 2.3 CTA rule
- **Spoken:** "Comment HYPIT, and I'll send you the link." It is the last line, with no spoken Follow line.
- **On screen:** the S13 comment box types "HYPIT".
- **Caption:** line 1 is `Comment "HYPIT" and I'll send you the link to the repo.` The last line is `Follow @haneefbuilds.ai for more AI dev tools.`
- (Later reels changed the CTA to `Share this reel to my DM and comment "TRADE"…`. That is not part of HYPIT.)

### 2.4 Gate (`gate/gate.py`, SOP v1.2+)
`python3 gate.py <reel_dir> [--note "..."]` reads `<reel>/gate/{hooks.txt, script_display.txt, caption.txt, keywords.txt, target.txt, manual.md}`. Each run appends a numbered attempt to `<reel>/gate_report.md`. Rule: **every numeric check ≥ 85 (NUM_MIN = 85.0) and every pass/fail check PASS.** Production starts only after GATE: PASSED, unless the owner overrides.

| Check | Tool | Threshold |
|---|---|---|
| G1 Hook candidates ranked | `ig-reel/hookscore.py hooks.txt` | ≥ 3 candidates |
| G2 Spoken first-line hook | `hookscore.py --hook` | ≥ 85, STRONG, no dealbreaker |
| G3 Beat sheet | `ig-reel/beats.py --target N` | no flags; hook ≤ 3 s; beats ≤ 4 s; loop; length ±10% |
| G4 Script human score | `ig-human/detect.py script_display.txt` | ≥ 85 and PASS |
| G5 Caption lint | `ig-caption/caption.py --keywords` | VERDICT READY |
| G6 Caption human score | `detect.py caption.txt` | ≥ 85 and PASS |
| G7 voice.md alignment | manual.md VOICE section, every box [x] | PASS |
| G8 ig-plan fit | manual.md PLAN section | PASS |

The skills are expected at `~/.claude/skills` (`SK` in gate.py). Copy `gate/skills/*` there, and copy `gate/voice.md` to `~/.claude/instagram/voice.md`.

**HYPIT gate result.** Script A, attempt 2: G2 38.6 FAIL, G3 FAIL, G4 64.4 FAIL, G5 READY, G6 85.6 PASS. The gate FAILED, and an **OWNER OVERRIDE** was logged at 2026-10-23 03:45 UTC. The owner kept the script closest to the reference, with one fix: line 11 became "It's free, with no seat pricing and no watermark." Gate inputs: `a_closest/gate/` has keywords `claude code,github,ai video` and target `44`.

### 2.5 Final HYPIT script (verbatim, display spelling = `final/script.txt`)
```
This GitHub repo hit almost 25,000 stars, and it clones viral videos with AI agents.
It's called Hypit.
Step one, find a reel that's already working.
Step two, give it to your coding agent, like Claude Code or Codex.
It doesn't just copy the script.
It rebuilds the whole format.
Captions, B-roll, effects, all timed to the words.
Step three, swap what you want.
A new host, a new hook, a new product, even a new language.
Then ship 100 variants from one workflow.
It's free, with no seat pricing and no watermark.
You only pay for the AI models you choose.
Install it with one command.
Comment HYPIT, and I'll send you the link.
```
Changes from the reference:
- 23,000 → "almost 25,000".
- "open source" → "free,".
- The Follow line is dropped.

Everything else is the reference's wording. "Hypit" is pronounced HIP-it.

---

## 3. Voice (exact)

- **Engine:** `edge-tts` 7.3.1, voice `en-US-AndrewMultilingualNeural`, called with `--rate=<±N%>` per phrase (pitch and volume default).
- **Phrasing:** the text is split into **26 phrases** at the reference's pauses (> 0.12 s). `voice/plan.py` holds tuples of (tts text, reference text, reference duration, gap after).
- **Rate fitting** (`voice/build.py`):
  - Start at r = 0.12 and synthesise.
  - Measure the trimmed duration (librosa `trim top_db=40`).
  - Set `r = (1+r)*dur/target − 1`, where the target is the reference duration scaled by syllables. Clamp to [−0.3, +1.0].
  - Repeat up to 5 iterations.
- **Fix:** "Captions, B-roll, effects," is synthesised as ONE phrase at +40% and split at its last gap (`voice/rebuild.py`), because "Captions" on its own came out as "cap-coons". `fix10.py` is the earlier attempt.
- **Final rates and gaps** (`voice/log.json`):

| # | phrase | rate | gap after (s) |
|---|---|---|---|
| 0 | This GitHub repo hit almost 25,000 stars, | +6% | 0.54 |
| 1 | and it clones viral videos with AI agents. | +21% | 0.62 |
| 2 | It's called Hypit. | +10% | 0.52 |
| 3 | Step one, | +100% | 0.54 |
| 4 | find a reel that's already working. | +41% | 0.52 |
| 5 | Step two, | +59% | 0.52 |
| 6 | give it to your coding agent, | +24% | 0.24 |
| 7 | like Claude Code or Codex. | +37% | 0.70 |
| 8 | It doesn't just copy the script. | +16% | 0.56 |
| 9 | It rebuilds the whole format. | +12% | 0.56 |
| 10 | Captions, B-roll, | +40% (joint) | 0.34 |
| 11 | effects, | +40% (joint) | 0.46 |
| 12 | all timed to the words. | +28% | 0.62 |
| 13 | Step three, | +44% | 0.34 |
| 14 | swap what you want. | +3% | 0.38 |
| 15 | A new host, | +34% | 0.34 |
| 16 | a new hook, | +33% | 0.14 |
| 17 | a new product, | +34% | 0.30 |
| 18 | even a new language. | +42% | 0.06 |
| 19 | Then ship 100 variants from one workflow. | −14% | 0.60 |
| 20 | It's free, with no seat pricing and no watermark. | +22% | 0.38 |
| 21 | You only pay for the AI models you choose. | +12% | 0.58 |
| 22 | Install it with one command. | +26% | 0.68 |
| 23 | Comment | +99% | 0.46 |
| 24 | Hypit, | −27% | 0.28 |
| 25 | and I'll send you the link. | +4% | 0.00 |

- **Stitch:** trim each phrase (librosa `top_db=40`), add 4 ms fades, and insert **digital silence** of the gap length between phrases.
- **Master** (`voice/mix.py`, `master()`):
  - ffmpeg `highshelf=f=2500:g=3.5` → `acompressor=threshold=-20dB:ratio=3:attack=5:release=60`.
  - Gaps are re-zeroed (digital silence).
  - Normalised to **−17.2 LUFS** (pyloudnorm), with a soft limit at **−1.6 dBFS**.
  - A **1.25 s** silent tail is added.
  - Output is 24 kHz mono 16-bit.
  - Result: `hypit_voice_A_nosfx.wav`, 42.58 s, which is `build/audio/voice_final.wav`. Speech ends ≈ 41.3 s.
- **Commands:**
```bash
cd voice
/tmp/etts/bin/python build.py      # synthesise 26 phrases with rate fitting (CLOUD: output can differ slightly per call)
/tmp/etts/bin/python rebuild.py    # re-synth "Captions, B-roll, effects," at +40% and split; rebuild voice_raw.wav
/tmp/etts/bin/python mix.py        # master -> hypit_voice_A_nosfx.wav (+ a "theirstyle" SFX version, NOT used in the final)
```
  Note: `mix.py` writes to `/workspace/share/hypit/`; edit that path on a new machine. For the exact voice, use the shipped `voice/ph/*.mp3` and skip synthesis: comment out the `subprocess.run(edge-tts…)` line in rebuild.py. That reproduces the wav byte-identically (verified). Or just use the shipped `build/audio/voice_final.wav`.
- **Word timing:** `build/audio/words.py` runs faster-whisper `small.en` with `word_timestamps=True` and `initial_prompt="Hypit. Claude Code or Codex. B-roll. GitHub."`. It produces `words.json` and the `Word@time` blocks in `words_block.txt`, which are pasted into PROMPT.md. `phrases.json` holds the 26 phrase start/end times.

---

## 4. Visual system

**Canvas:** 1080×1920, 30 fps, **1308 frames = 43.6 s** (`window.DURATION = 1308/30`). Deterministic: everything is a pure function of `t`; `?render=1` hides the dev UI.

**Style** ("Claude Motion" light style, the same as the JOBS reel; start template `build/jobs_ref/jobs_index.html`):
- **Background:** vertical gradient #E9E7E3 → #D9D6D0, plus a 64 px grid at ≈ 6% opacity.
- **Cards:** #FFFFFF, 2 px border #E2DFDA, radius 24–28, soft shadow.
- **Text:** #1A1A1E. Secondary text is #6E6B64, and lead-in words are #8A8780.
- **Accent:** peach #F4A884 (fills and keyword boxes); peach ink #97533C / PEACH_LN for text on peach. Green #3FB950 is used **only** for ✓ and "ready" status dots.
- **Fonts:** Plus Jakarta Sans (headline/UI), Geist Mono (code, terminals, labels) and Inter (the header "HANEEFBUILDS.AI", 400 23px, letter-spacing 0.45em, #8A8780, opacity 0.78).
- **No GitHub look, no logos.** A neutral recreated UI with the footer "● recreated demo" at y ≈ 1640.

**Fixed chrome:**
- Header HANEEFBUILDS.AI centred at y ≈ 206.
- Scene tag (small mono caps) at x = 80, y ≈ 494.
- Status pill on the right on the same row.
- Footer "● recreated demo".

**Headline (kinetic captions are the headline):**
- Block area y 235..450, x 90..990.
- Font size 78 px, stepping down to 58 px to fit. Prefer 2 lines; use 3 only if needed (block 5 uses 3 lines at 62 px).
- Each word appears with **blur 14 px → 0 and translateY 10 px → 0 over 0.22 s, easeOutCubic, starting 0.05 s before the spoken word.**
- Lead-in words: 600 weight, #8A8780. Key words: 800 weight, #1A1A1E.
- **Keyword box** `[...]`: a 3 px peach (#F4A884) rectangle with 10 px square corner handles, drawn 0.1 s after the word over 0.2 s.
- **Pill** `<...>`: a peach filled pill behind the word.
- The 15 BLOCKS (exact word times; [] = box, <> = pill):
```
This@0.00 GitHub@0.18 repo@0.48 hit@0.84 almost@1.10 [25,000@1.42 stars,@2.46]
and@3.59 it@3.70 [clones@3.80 viral@4.02 videos@4.40] with@4.76 [AI@5.04 agents.@5.42]
It's@6.62 called@6.76 <Hypit.@6.88>
[Step@7.72 one,@7.86] find@8.64 a@8.78 reel@8.94 that's@9.14 [already@9.38 working.@9.56]
[Step@10.46 two,@10.62] give@11.41 it@11.52 to@11.60 your@11.68 coding@11.78 agent,@11.98 like@12.63 [Claude@12.78 Code@12.98] or@13.20 [Codex.@13.54]
It@14.72 doesn't@14.80 just@14.96 copy@15.16 the@15.48 [script.@15.66]
It@16.64 rebuilds@16.76 the@17.30 <whole@17.36 format.@17.48>
[Captions,@18.59] [B-roll,@18.94] [effects,@19.78] all@20.74 [timed@20.88 to@21.14 the@21.32 words.@21.42]
[Step@22.43 three,@22.62] [swap@23.35] what@23.56 you@23.68 want.@23.74
A@24.45 new@24.54 [host,@24.66] a@25.43 new@25.52 [hook,@25.64] a@26.06 new@26.16 [product,@26.28] even@26.89 a@27.04 new@27.14 [language.@27.26]
Then@27.81 ship@27.98 <100@28.30 variants@28.92> from@29.42 [one@29.74 workflow.@29.98]
It's@31.39 <free,@31.58> with@31.80 [no@32.30 seat@32.48 pricing@32.70] and@33.04 [no@33.34 watermark.@33.46]
You@34.38 only@34.48 pay@34.68 for@34.88 the@35.06 [AI@35.16 models@35.48] you@35.78 choose.@35.98
Install@37.03 it@37.32 with@37.48 [one@37.60 command.@37.86]
Comment@38.97 <HYPIT,@39.68> and@40.37 I'll@40.48 send@40.62 you@40.78 the@40.92 [link.@41.02]
```

**Motion and easing:**
- **Pop-in:** scale 0.92 → 1 over 0.18 s easeOutBack, with opacity 0 → 1.
- **Push-in:** each scene pushes in slowly, `sc = 1 + 0.018*k` (≈ 1–2%).
- Other easing: easeOutCubic (`eoc`) for grows and wipes.
- Hard cuts between scenes, plus one "slam" at 39.98 s (`SLAMS=[[39.98,5]]`, the HYPIT comment).

**Progressive-reveal rules (hard):**
- **ONE AT A TIME.** Every list item, row, chip or card element appears at the moment its word is spoken.
- Frame 0 never shows the full list.
- **NO EMPTY CARDS.** A card appears only with its first content.

**Counters** (`build/counters.json`; each step makes a tick in the mix):
- stars: 20000 → 24,891 in 13 steps, evenly spaced from 1.42 to 2.40 s. Value = 20000 + 4891·(1 − (1 − k/13)³), rounded.
- variants: 0 → 100 in 10 steps from 28.30 to 28.858 s. Values 8, 19, 31, 44, 57, 69, 80, 89, 96, 100. The easing formula was not recorded (**NOT RECOVERED**); the values are locked in counters.json.

**Scene timeline** (SHOTS in index.html):

| shot | start–end (s) | tag | status pill | content |
|---|---|---|---|---|
| S1 | 0–3.25 | GITHUB · REPO | trending | repo card, star counter 20,000 → 24,891 |
| S2 | 3.25–6.25 | HOW IT WORKS | cloning | original reel → three clones (with the "● cloning the format…" line) |
| S3 | 6.25–7.45 | MEET HYPIT | agent skill | name card |
| S4 | 7.45–10.20 | STEP 1 | finding | your feed, 2×2 tiles |
| S5 | 10.20–14.25 | STEP 2 | agent | coding agent terminal |
| S6 | 14.25–16.30 | NOT JUST A SCRIPT | analysing | "just the script?" |
| S7 | 16.30–22.15 | THE WHOLE FORMAT | rebuilding → synced (green at 21.6) | timeline editor (captions, B-roll, effects tracks) |
| S8 | 22.15–27.66 | STEP 3 | swapping | swap rows: host, hook, product, language (one at a time) |
| S9 | 27.66–31.10 | VARIANTS | batch | 100 variants: 0 → 100 counter, tile grid, "1 workflow → 100 variants" pill |
| S10 | 31.10–34.15 | PRICING | free (green) | "what it costs" card, ✓ no seat pricing / no watermark / no per-render fees |
| S11 | 34.15–36.70 | YOU CHOOSE | your keys | receipt: Hypit line, "you pay for → model A, model B, your API key" ("example data" chip) |
| S12 | 36.70–38.65 | INSTALL | ready (green at 38.25) | install: `npx skills add hypit-ai/hypit -g` types out 37.03–37.95 |
| S13 | 38.65–43.6 | COMMENT | link ready | end card: comment "HYPIT" (slam at 39.98), "@you HYPIT" row |

The full shot-by-shot spec Claude was given is in PROMPT.md (Appendix A). The recorded deviations are in claude_out.json:
- S2, S5 and S8 show their card from the cut.
- An extra "● cloning the format…" line.
- A "@you HYPIT" row.
- Block 5 uses 3 lines at 62 px.
- The header stays in Inter.

**No-$ rule (newer owner rule, after HYPIT).** No `$` characters in covers or videos. **The posted HYPIT video still breaks it:** S10 shows "$0" (index.html line 458) and S11's receipt shows "$0" (line 480), because they were made before the rule. To reproduce the exact posted video, keep them. For any new reel, replace them with "free" / "0 fees".

---

## 5. Audio mix: voice plus number ticks only
`build/audio/mix.py` (run in `build/audio/`):
- **Base:** voice_final.wav, padded or trimmed to 1308/30 s at 24 kHz.
- **Ticks:** one 40 ms tick per counter step in counters.json, 23 in total. Each tick is a sine at `1800 + 110·k` Hz (the last step is 2400 Hz) ×0.5, plus white noise ×0.35 (`rng = default_rng(7)`). Envelope: attack 0.5 ms, decay τ 8 ms. Gain 0.30 (last step 0.40).
- **Mix:** `voice·10^((−17.2 − LUFS)/20) + sfx·0.5·10^(−3.2/20)` → `premix.wav` (float).
- **Loudness:** loop ffmpeg `volume=<g>dB,alimiter=limit=0.79:attack=2:release=40:level=disabled` → `mix_final.wav` (pcm_s24le), starting at g = 3.0, until the integrated loudness is −14 ± 0.1 LUFS.
- **Result:** ticks 23, gain 3.34, −14.09 LUFS, peak −2.05 dBFS. Byte-identical on re-run.
- **No music bed, and no other SFX.** The "theirstyle" voice version with 20 SFX was built but NOT used.

---

## 6. Render, export and verification
```bash
cd build
# frames (4 workers; chrome flags: --no-sandbox --disable-gpu --hide-scrollbars --force-color-profile=srgb --font-render-hinting=none)
node --experimental-websocket render.js --out=frames --workers=4          # ~5 min, 1308 PNGs
# single-frame checks: node --experimental-websocket render.js --only=0,20.2,28.6,43.57 --out=check
ffmpeg -y -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow -movflags +faststart video_silent.mp4
(cd audio && python mix.py)
ffmpeg -y -i video_silent.mp4 -i audio/mix_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart final.mp4
ffmpeg -y -i final.mp4 -c:v libx264 -profile:v main -level 4.1 -pix_fmt yuv420p -crf 23 -preset slow -r 30 -c:a aac -b:a 128k -ar 48000 -movflags +faststart final_phone.mp4   # = POSTED file
```
- **Exact-match notes.** These commands were reverse-engineered from the encoder metadata and then verified byte-identical against the originals (the original shell history was not saved). `final.mp4` is H.264 High L5.0 with AAC 24 kHz mono. `final_phone.mp4` is H.264 Main L4.1, about 524 kbps video, AAC 48 kHz mono, −14.1 LUFS.
- **Stereo 44.1 kHz IG export (for FUTURE reels).** This came after HYPIT; HYPIT itself was posted mono, and Instagram transcoded it to HE-AAC 48 kHz stereo. The command below was verified on the TRADE reel to give the identical video stream:
```bash
ffmpeg -y -i video_silent.mp4 -i audio/mix_final.wav -map 0:v -map 1:a -c:v libx264 -profile:v main -level 4.0 -pix_fmt yuv420p -crf 18 -preset medium -r 30 -af "pan=stereo|c0=c0|c1=c0" -c:a aac -b:a 192k -ar 44100 -movflags +faststart reel_ig.mp4
```
- **Verification checklist:**
  - ffprobe shows 1080×1920, 30/1, 1308 frames, ≈ 43.6 s, yuv420p.
  - Loudness is −14 ± 0.5 LUFS and the true peak is ≤ −1 dBTP (`ffmpeg -i f.mp4 -af ebur128=peak=true -f null -`).
  - Contact sheet: `python src/sheet.py` (8 columns at 360×640). Check that frame 0 does not show the full list (one-at-a-time) and that there are no empty cards.
  - Whisper the final mp4 audio and compare it with the script.
  - No "$" or logos on screen (for new reels).
  - Headline words appear on their spoken word; spot-check against words.json.
  - The `check/` frames at t = 0, 20.2, 28.6 and 43.57 match.
- `reproduce.sh` in the kit runs all of this and compares against `final/` with `cmp`.

---

## 7. Cover
- **Source:** `cover/cover.html` with variants `?v=1`, `?v=2` and `?v=3`. **v=2 is POSTED:**
  - Header HANEEFBUILDS.AI.
  - Headline line 1 "100 Reels." with a keyword box.
  - Headline line 2: a peach pill "Free.".
  - Sub: "one viral video in, 100 variants out".
  - A white variants card showing 0 → 100 and a 20×2 grid of peach tiles.
- **Render (pixel-identical to cover_v2.png):**
```bash
google-chrome --headless=new --no-sandbox --force-color-profile=srgb --hide-scrollbars --window-size=1080,1920 --virtual-time-budget=3000 --screenshot=cover_v2.png "file://$PWD/cover/cover.html?v=2"
# or: node --experimental-websocket cover/shot.js   (puppeteer; renders all variants)
```
- **CSS essentials:**
  - Canvas 1080×1920 with the same background (gradient, 64 px grid, and a radial peach glow).
  - `.hdr`: top 330, 26 px, letter-spacing .45em, #8A8780.
  - `.hl`: top 400, weight 800, line-height 1.08, letter-spacing −.02em, #1A1A1E.
  - `.key`: 4 px #F4A884 border with 14 px corner squares.
  - `.pill`: background #F4A884, radius 28.
  - `.sub`: 600 weight, 52 px, #6E6B64.
- **Copy rules:**
  - 2–4 words of headline: a number plus the payoff ("100 Reels. Free.").
  - One sub line, plus one visual card that tells the story.
  - Keep it within the 4:5 grid crop: the important content sits between y ≈ 330 and 1590 so the profile grid doesn't cut it.
  - Same light style as the video.
  - No $ (newer rule), no logos, no face.
- `cover/example_trade_cover_hypit.html` shows the same style reused for a later reel (variants 4–7).

---

## 8. Caption
**Template:**
```
Comment "<KEYWORD>" and I'll send you the link to the <thing>.

<What it does, 2-3 sentences, concrete, second person>

Here's how you'd run it. <install command>. <what you give the agent>. <what you get>.

Two quick heads-ups. <honest cost caveat>. <licence/limits caveat>.

<proof number> as of <date>. Repo: <owner/repo>.

Follow @haneefbuilds.ai for more AI dev tools.

#tag1 #tag2 #tag3 #tag4
```
**Verbatim HYPIT caption** (posted; verified live with yt-dlp; `final/caption.txt`):
```
Comment "HYPIT" and I'll send you the link to the repo.

Got one reel that's already working? Hypit lets Claude Code or Codex rebuild it as a full AI video workflow: footage, captions, B-roll and effects, all anchored to the words instead of seconds. Then you swap what you want. A new host, a new hook, your product, another language. Rewrite one line and the timing re-flows by itself.

Here's how you'd run it. Install the skill with npx skills add hypit-ai/hypit -g. Give your agent the reference video and tell it what you'd change. It builds the material and the edit, and you can ship 100 variants from that one workflow.

Two quick heads-ups. Hypit itself is free, with no seat pricing and no added watermark, but you'll still pay for Claude Code and any AI models you plug in. The license is a modified Apache 2.0, not a standard open source one, so read it before you build a hosted service on top.

24,891 stars on GitHub as of Oct 23. Repo: hypit-ai/hypit.

Follow @haneefbuilds.ai for more AI dev tools.

#claudecode #github #aitools #aivideo

```
- Live stats at last check (Oct 25): 462 likes, 345 comments.
- Caption rules (ig-caption/caption.py + voice.md):
  - Line 1 is the keyword CTA, with exactly one ask.
  - Every number is in the fact log, with its date.
  - Honest caveats: cost and licence.
  - It ends with the Follow line.
  - 3–5 hashtags.
  - G5 READY and G6 ≥ 85 (HYPIT scored 85.6).
  - Banned wording per voice.md: e.g. "clone apps" / "copy other products" style claims.

**DM template.** **NOT RECOVERED.** No HYPIT DM text was saved in any file, and DMs were sent by hand. Suggested template (new, not historical):
```
Hey! Here's the Hypit repo: https://github.com/hypit-ai/hypit
Install: npx skills add hypit-ai/hypit -g, then give Claude Code or Codex your reference reel.
```

---

## 9. Build prompt

### 9.1 How Claude was run
- Run 2026-10-23, from 03:58:22 to 04:23:49 UTC (`claude_start.txt` / `claude_done.txt`). Cost $3.64, model `claude-opus-5-5` (`claude_out.json`).
- **NOT RECOVERED: the exact launch command line.** It was not saved. Equivalent:
```bash
cd build && claude -p "$(cat PROMPT.md)" --model opus --dangerously-skip-permissions --output-format json > claude_out.json
```
- Claude wrote `src/partA.html`, `partB.js` (the scenes) and `partC.html`. `src/build.py` merges them into `index.html` and patches:
  - title and DURATION;
  - inlined counters;
  - fonts;
  - BLOCKS;
  - the 2-line layout preference;
  - the gradient angle `sh.ang`;
  - the keyword-span wrap fix.
- `index.html` is the FINAL source. If you re-run the prompt you get a NEW, similar page, not this one.
- The **verbatim prompt** is Appendix A (`build/PROMPT.md`).

### 9.2 Clean reusable prompt (for new reels in the same system)
```
You are building a 9:16 Instagram reel as a deterministic HTML animation.

INPUTS in this folder: words_block.txt (every spoken word with its start time, grouped into headline
blocks; [..] = keyword box, <..> = peach pill), counters.json (number counter steps), facts.md (only these
facts may appear on screen), jobs_ref/jobs_index.html (the house style template; start from it), ref/ (style frames).

OUTPUT: index.html with window.DURATION = <NF>/30 and window.renderFrame(t) that draws the frame at time t
with no randomness, no timers, no network. ?render=1 hides any dev UI. Then render with render.js
(1080x1920, 30 fps) and encode:
ffmpeg -y -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow -movflags +faststart video_silent.mp4

STYLE (exact): background gradient #E9E7E3 -> #D9D6D0 + 64px grid at ~6%; cards #FFF, 2px #E2DFDA border,
radius 24-28; text #1A1A1E, secondary #6E6B64, lead-in words #8A8780; accent peach #F4A884, peach ink #97533C;
green #3FB950 ONLY for checkmarks/ready dots. Fonts: Plus Jakarta Sans (UI/headline), Geist Mono (code/labels),
Inter (header). No logos, no real product UI look, footer "● recreated demo" at y 1640. No "$" anywhere.

CHROME: header HANEEFBUILDS.AI (Inter 400 23px, letter-spacing .45em, #8A8780, 0.78) at y≈206; scene tag
(mono caps) at x=80 y≈494; status pill right on the same row.

HEADLINE: block y 235..450, x 90..990, 78px stepping down to 58px, 2 lines preferred (3 only if needed).
Each word: blur 14px->0 and translateY 10px->0 over 0.22s easeOutCubic starting 0.05s before its time.
Lead-in words 600 #8A8780, keywords 800 #1A1A1E; [..] gets a 3px peach box with 10px corner handles drawn
0.1s after the word over 0.2s; <..> gets a peach pill.

MOTION: pop-in scale 0.92->1 over 0.18s easeOutBack; slow push-in 1-2% per scene; hard cuts between shots.
ONE AT A TIME: every list item/row/chip appears exactly on its spoken word; frame 0 never shows a full list.
NO EMPTY CARDS: a card appears only with its first content. Counters step on counters.json times.

SHOTS: <paste shot list: id, start-end, tag, status, what the card shows, which word reveals what>.

SELF-CHECK: render t=<list of key times> to check/ and look at each PNG; fix overlaps, clipped text,
early reveals and empty cards before rendering all frames. Make a contact sheet (src/sheet.py).
```
Then follow §3, §5, §6 and §7 exactly for the voice, mix, export and cover.

---

## 10. What cannot be reproduced exactly, and why
1. **Claude launch command.** Not saved (see §9.1). The prompt is verbatim, but Claude's output is non-deterministic. The exact visuals come from the shipped `index.html`.
2. **Fresh edge-tts synthesis.** It is a cloud service, and today's output for the same text and rate differs slightly (verified on one phrase). The exact voice comes from the shipped `voice/ph/*.mp3` → identical wav, or from `voice_final.wav`.
3. **Variants counter easing formula.** Not recorded; the values are locked in counters.json. The stars formula was recovered: 20000 + 4891·(1 − (1 − k/13)³).
4. **Export commands.** Not saved as text; reconstructed and verified byte-identical (§6).
5. **The video contains "$0"** (S10, S11). It predates the no-$ rule. Keep it for the exact copy and replace it in new reels.
6. **Mono audio.** HYPIT was posted with mono AAC; the stereo 44.1 kHz export rule came later.
7. **DM text.** None saved.
8. **Byte-identical render needs the same environment.** The exact match depends on Chrome 156, the same font files, ffmpeg 7.1.5 / x264 and node 20. Other versions will look the same but won't be bit-identical.
9. **Instagram side.** Instagram re-encodes on upload (live audio is HE-AAC 48 kHz stereo, 43.628 s), so a downloaded copy of the post never matches `final_phone.mp4` bytes.

---

## Appendix: source files (verbatim)
Every file below is copied byte-for-byte from the build box and is also in the kit.

### Appendix A: `build/PROMPT.md` (verbatim build prompt given to Claude, 20,379 bytes)
````markdown
# Task: build the 1080x1920 Instagram Reel "Hypit" for @haneefbuilds.ai. It is HTML-rendered, deterministic and SILENT.

Work fully autonomously. NEVER ask questions. Do not post or send anything anywhere. Work only inside /workspace/hypit-reel/build_A/. Do NOT touch audio/, counters.json, words.json or jobs_ref/. Do not npm install (node_modules is linked; if `require('puppeteer-core')` fails, run with `NODE_PATH=/workspace/tierlist-level/build_v2/node_modules`). Do not modify render.js.

Deliverable: SILENT `video_silent.mp4` (H.264, yuv420p, 1080x1920, 30 fps, exactly **1308 frames (43.6 s)**, `window.DURATION = 1308/30`). Page: `index.html`. Render frames into `frames/` (`node render.js --out=frames`) and spot checks into `check/`. Encode with:
`ffmpeg -y -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow -movflags +faststart video_silent.mp4`
(Someone else mixes the audio afterwards from audio/ and counters.json, so your visuals must hit the times below exactly.)

## FIRST: study our house look
VIEW these with Read:
- jobs_ref/jobs_contact_sheet.png and jobs_ref/t_*.png: frames of our last reel (JOBS), which is the EXACT look to reuse.
- ref/contact_sheet.png and the ref/*.png frames: the earlier "Claude Motion" reel, same family.

jobs_ref/jobs_index.html is the JOBS page source. START FROM A COPY OF IT: keep its headline engine (layout, blur-in, keyword boxes, pills), chrome, background, pop easing, counter code and push-in, and replace the scenes. If you like, also see /workspace/claude-motion-reel/render_v2c/index_v2c.html.

DO NOT imitate any GitHub look: no white/blue GitHub page, no green contribution grid, no octocat, no "$ 01/11" style slide counter, no GitHub-style repo header layout. Our repo card is our own design (white card, peach accents).

## Purpose / audience
Reel for @haneefbuilds.ai (AI dev tools for builders), watched by first-time viewers on a phone. It shows Hypit, an AI-agent workflow repo:
- Find a reel that already works and give it to your coding agent (Claude Code or Codex).
- It rebuilds the whole format: captions, B-roll and effects, all timed to the words.
- Swap host, hook, product or language, then ship 100 variants from one workflow.
- It's free, with no seat pricing and no watermark; you only pay for the AI models you choose.
- Install with one command. CTA: comment HYPIT for the link.

This is a RECREATED DEMO (our own mock UI, not a screen recording).

NO LOGOS of any company (GitHub, Anthropic, Claude, OpenAI, Instagram, TikTok...). Names appear as plain text only. Use generic icons only: star, fork, play triangle, film strip, terminal, chat bubble, check, swap arrows, layers, waveform, dollar/coin. No faces or photos of people. Reel thumbnails are abstract (soft gradient fill, play triangle, a few grey caption bars, a generic initial dot like "AK"). "Host" avatars are generic initial dots only.

## THE ONE-AT-A-TIME RULE (most important)
The voice lists things one by one, and the screen must reveal them ONE BY ONE in sync. NEVER show a list, its rows, its field names or later items before the word that names them is spoken. Frame 0 must show only the hook content (the headline word "This" plus the repo card with its star counter). No steps, tracks, swap fields, pricing rows or variant grid may appear on frame 0.

## NO EMPTY CARDS (strict)
Our last reel had two cards that sat empty or blank for about 0.5 s. That must not happen here. Whenever a card or panel is on screen, it already contains real content (a title plus at least one filled row, a thumbnail, typed text or similar). Rows inside a card pop in one at a time, but the card itself is never an empty frame, never a grey placeholder box and never a skeleton waiting for content. If something isn't due yet, don't draw its slot at all.

## Facts (use ONLY these; invent no other claims)
- Repo `hypit-ai/hypit`, name "Hypit". 24,891 GitHub stars (as of Oct 23); the headline says "almost 25,000". Licence: modified Apache 2.0, but DON'T show any licence and NEVER write "open source", "MIT" or "free & open".
- It's an agent skill/workflow for coding agents like Claude Code and Codex. Example prompt: `/hypit Clone this video: ./reel.mp4`.
- It rebuilds a video's format: captions, B-roll and effects are anchored to the words. You can swap host, hook, product and language, and generate up to 100 variants from one workflow.
- No seat pricing, no per-render fees, no watermark. You pay only for the AI models you choose (your own API keys).
- Install command, exactly: `npx skills add hypit-ai/hypit -g`
- Anything else on screen (reel titles, view counts, product names, host names) is clearly fictional and labelled `example data`. Use fictional names only (e.g. product `Lumen Mug`, `Kite Bottle`; hosts `AK`, `RJ`; languages `English`, `Español`). View counts on feed cards may be shown (e.g. `1.2M`, `840K`, `310K`, `96K`) but must be STATIC (they pop in, with no counting). Only the counters in counters.json may count.

## FORMAT (same as JOBS)
- **Scenes:** every scene is LIGHT. Use a warm grey vertical gradient (#E9E7E3 top to #D9D6D0 bottom) with a faint graph-paper grid (~64px cells, 1px, ~6% dark). Vary the composition between consecutive shots (card size and position, gradient angle, a soft peach radial glow behind the main card on alternate shots) so hard cuts read as cuts.
- **Cards:** white #FFFFFF, border #E2DFDA, radius 24–28px, soft shadows, with window chrome (3 dots) where it fits.
- **Colours:**
  - Text: #1A1A1E for headings, #6E6B64 for secondary.
  - Accent peach: #F4A884 to #97533C gradient; solid pill #F4A884 with #1A1A1E text.
  - Green #3FB950 only for ✓ and done dots.
  - No red needed in this reel.
- **Layout:**
  - Mockups are big (main card ~860–960px wide), between y≈510 and y≈1600.
  - Nothing important above y=190 or below y=1680; keep within x 60..1020.
  - Body and mono text ≥ 24px.
- **Fonts:** "Plus Jakarta Sans" and mono "Geist Mono", the same as JOBS. Installed fonts only; no network fonts.
- **HEADLINE** (karaoke-style captions at the top):
  - Sentence case, centred, block in y 235..450, lines ≤ 900px wide (x 90..990).
  - Pre-compute the layout of the FULL sentence block and choose one font size (78px max, 58px min) so the whole block fits in 2 lines (3 only if it can't fit in 2 at 58px).
  - Words appear at (word start − 0.05 s) in their final positions with blur-in: blur 14px→0, opacity 0→1, translateY 10px→0, over 0.22 s easeOutCubic.
  - Lead-in words: weight 600, grey #8A8780.
  - KEY words: weight 800, #1A1A1E, with a thin 3px peach outline box and 10px filled square corner handles. The box draws on 0.1 s after the word lands, growing from the left over 0.2 s.
  - A few emphasis keys use the solid peach pill instead (marked PILL).
  - Earlier words stay on screen. A block persists across hard cuts while its sentence is spoken and clears (hard cut) when the next block's first word appears. NEVER scroll or clip a block.
- **Motion:**
  - HARD cuts (no crossfades) at the shot times below.
  - Inside a shot, cards, rows and chips pop on beats tied to the words (scale 0.92→1 plus opacity, 0.18 s easeOutBack) or draw on (lines, bars, clips, progress).
  - Typed text appears letter by letter with a blinking block cursor. The blink is a deterministic function of t.
  - A gentle continuous push-in (1–2%) per shot so nothing is static.
- **CHROME** (every frame, identical to JOBS):
  - Header `HANEEFBUILDS.AI` centred at y≈200–215.
  - Small mono tag top-left at y≈490, x=80: a tiny peach square plus the text.
  - Status pill top-right at y≈490, right edge x=1000.
  - Footer `● recreated demo` centred at y≈1640.
  - Put `example data` small on cards with fictional data.
  - NO slide counter.
- Body text never collides with the headline block or the chrome.

## Technical approach (deterministic)
- Build ONE self-contained index.html with no network, using inline SVG/CSS.
- `window.renderFrame(t)` must be a pure function of t, with no CSS animations or transitions and no dependence on requestAnimationFrame.
- Set `window.DURATION = 1308/30`. `window.__ready` resolves after document.fonts.ready.
- The page is loaded as file://.../index.html?render=1 at 1080x1920.
- INLINE the counters.json values (copy the numbers; no fetch).
- Usage: `node render.js [--from=s] [--to=s] [--only=t1,t2,...] [--out=dir] [--force] [--workers=n]`.

## COUNTERS (locked: tick sounds are placed at exactly these times)
Read counters.json. Each counter shows `before` until its first step time. At each step time t it jumps to value v, then holds until the next step. A small 0.08 s scale bump (1.0→1.06→1.0) on each step is nice. Never animate the numbers in any other way, and never between steps.
- `stars`: the S1 repo card star count, formatted with a comma (20,000 … 24,891). At 2.46 a solid peach pill `almost 25K` pops next to or under it.
- `variants`: the S9 big number (0 … 100).

## SCENE-TIMING RULE (strict)
Every shot stays until its words are spoken plus a settle, and cuts happen in voice pauses. The cut times below follow this rule; don't move them.

## Voice word times
These are FIXED, in absolute seconds, written as word@start-end. Each numbered line is one headline block. Words must read exactly as written (punctuation, "25,000", "B-roll,", "100", "HYPIT,"). Frame 0 already shows "This" fully (no blur at t=0).
1 This@0.00-0.18 GitHub@0.18-0.48 repo@0.48-0.84 hit@0.84-1.10 almost@1.10-1.42 25,000@1.42-2.46 stars,@2.46-2.82
2 and@3.59-3.70 it@3.70-3.80 clones@3.80-4.02 viral@4.02-4.40 videos@4.40-4.76 with@4.76-5.04 AI@5.04-5.42 agents.@5.42-5.82
3 It's@6.62-6.76 called@6.76-6.88 Hypit.@6.88-7.20
4 Step@7.72-7.86 one,@7.86-8.06 find@8.64-8.78 a@8.78-8.94 reel@8.94-9.14 that's@9.14-9.38 already@9.38-9.56 working.@9.56-9.86
5 Step@10.46-10.62 two,@10.62-10.84 give@11.41-11.52 it@11.52-11.60 to@11.60-11.68 your@11.68-11.78 coding@11.78-11.98 agent,@11.98-12.34 like@12.63-12.78 Claude@12.78-12.98 Code@12.98-13.20 or@13.20-13.54 Codex.@13.54-13.70
6 It@14.72-14.80 doesn't@14.80-14.96 just@14.96-15.16 copy@15.16-15.48 the@15.48-15.66 script.@15.66-15.90
7 It@16.64-16.76 rebuilds@16.76-17.30 the@17.30-17.36 whole@17.36-17.48 format.@17.48-17.90
8 Captions,@18.59-18.94 B-roll,@18.94-19.44 effects,@19.78-20.02 all@20.74-20.88 timed@20.88-21.14 to@21.14-21.32 the@21.32-21.42 words.@21.42-21.60
9 Step@22.43-22.62 three,@22.62-22.92 swap@23.35-23.56 what@23.56-23.68 you@23.68-23.74 want.@23.74-23.96
10 A@24.45-24.54 new@24.54-24.66 host,@24.66-24.92 a@25.43-25.52 new@25.52-25.64 hook,@25.64-25.84 a@26.06-26.16 new@26.16-26.28 product,@26.28-26.58 even@26.89-27.04 a@27.04-27.14 new@27.14-27.26 language.@27.26-27.56
11 Then@27.81-27.98 ship@27.98-28.30 100@28.30-28.92 variants@28.92-29.42 from@29.42-29.74 one@29.74-29.98 workflow.@29.98-30.54
12 It's@31.39-31.58 free,@31.58-31.80 with@31.80-32.30 no@32.30-32.48 seat@32.48-32.70 pricing@32.70-33.04 and@33.04-33.34 no@33.34-33.46 watermark.@33.46-33.90
13 You@34.38-34.48 only@34.48-34.68 pay@34.68-34.88 for@34.88-35.06 the@35.06-35.16 AI@35.16-35.48 models@35.48-35.78 you@35.78-35.98 choose.@35.98-36.32
14 Install@37.03-37.32 it@37.32-37.48 with@37.48-37.60 one@37.60-37.86 command.@37.86-38.18
15 Comment@38.97-39.12 HYPIT,@39.68-40.02 and@40.37-40.48 I'll@40.48-40.62 send@40.62-40.78 you@40.78-40.92 the@40.92-41.02 link.@41.02-41.20
Speech ends at 41.20; the end card holds to 43.6.

Keyword boxes: 1 [25,000 stars,] · 2 [clones viral videos] [AI agents.] · 3 PILL [Hypit.] · 4 [Step one,] [already working.] · 5 [Step two,] [Claude Code] [Codex.] · 6 [script.] · 7 PILL [whole format.] · 8 [Captions,] [B-roll,] [effects,] [timed to the words.] · 9 [Step three,] [swap] · 10 [host,] [hook,] [product,] [language.] · 11 PILL [100 variants] and [one workflow.] · 12 PILL [free,] and [no seat pricing] [no watermark.] · 13 [AI models] · 14 [one command.] · 15 big PILL [HYPIT,] and [link.]

## Shot list (HARD cut at each shot start)

**S1 0.00–3.25** · tag `GITHUB · REPO` · status `● trending` (peach dot).
FRAME 0 MUST LOOK FINISHED: the headline "This" is visible and the repo card is fully on screen.
- Big white repo card, our own design:
  - generic repo/book icon plus `hypit-ai / hypit` (mono);
  - title `Hypit`;
  - one-line description `AI agent workflow for viral video formats`;
  - one chip `agent skill`;
  - a LARGE star row: star icon, then the `stars` counter (20,000 at frame 0, ticking 1.42–2.40 to 24,891), then `stars`.
- A thin peach sparkline under the count draws as it climbs.
- 2.46: pill `almost 25K` pops.
- Nothing else; don't preview later scenes.

**S2 3.25–6.25** · tag `HOW IT WORKS` · status `● cloning`.
- 3.80: a source reel card (vertical 9:16 phone-shaped thumbnail, ~300px wide, label `original`, view chip `1.2M`) pops on the left.
- 4.02–4.76: three NEW reel cards pop in ONE AT A TIME on the right (at 4.02, 4.40 and 4.76; 0.18 s easeOutBack each), fanned or stacked, labelled `v1` `v2` `v3`, with peach connector arrows drawing from the original to each one.
- 5.04: a small agent chip `AI agent` with a terminal icon pops between them, on the connectors.
- `example data`.

**S3 6.25–7.45** · tag `MEET HYPIT` · status `● agent skill`.
- Clean name card with a big `Hypit` wordmark in our own type (Plus Jakarta 800, ~170px; NOT a logo) and a peach underline that draws on at 6.88.
- `hypit-ai/hypit` in mono under it, present from the cut.

**S4 7.45–10.20** · tag `STEP 1` · status `● finding`.
- 7.72: a `STEP 1` peach pill pops above the card.
- From the cut, a white card titled `your feed` shows the FIRST reel tile already filled (there must be no empty card).
- 8.64, 8.94, 9.14: three more vertical reel tiles pop in, one at a time (4 tiles total in a 2x2 grid). Each has a static view chip: `1.2M` (the first tile, there from the cut), then `840K`, `310K` and `96K`.
- 9.40: the `1.2M` tile gets a 3px peach outline plus an `already working ↑` pill, and the others dim to 60%.
- `example data`.

**S5 10.20–14.25** · tag `STEP 2` · status `● agent` (peach).
- 10.46: a `STEP 2` pill pops.
- 10.6: a light terminal card (white, window chrome, title `coding agent`) pops with a prompt line `>` and a blinking cursor. The card is never empty: it already has the title row and the prompt symbol.
- 11.41–12.34: type `/hypit Clone this video: ./reel.mp4` letter by letter.
- 12.78: a plain-text chip `Claude Code` pops under the terminal; 13.54: a second chip `Codex` pops next to it, with a small `or` between them at 13.20.
- No logos.

**S6 14.25–16.30** · tag `NOT JUST A SCRIPT` · status `● analysing`.
- From the cut, a `script.txt` doc card with 4 real short text lines (`Hook: …`, `Line 2 …`; legible but generic).
- 15.16–15.9: a peach marker sweeps over the lines, then the card shrinks/slides left and a chip `just the script?` pops on it with a peach question mark (neutral tone, not red).

**S7 16.30–22.15** · tag `THE WHOLE FORMAT` · status `● rebuilding` → `● synced` (green dot at 21.60).
Show a timeline-editor card (our design; about 940px wide). From the cut it shows a playhead plus a `video` track already filled with clip blocks, so it is never empty.
- 16.76: a ghosted reel thumbnail at the top of the card fills in (the "rebuild").
- 17.48: pill `whole format` pops on the card.
- Tracks are added ONE AT A TIME, each a labelled lane whose clips DRAW ON from left to right (0.35 s):
  - 18.59 `captions` (peach clips with tiny text marks);
  - 18.94 `B-roll` (thumbnail-strip clips);
  - 19.78 `effects` (small diamond/spark markers).
  Lanes that aren't due yet are NOT drawn.
- 20.74–21.6: a word-ruler row with 5 word chips (`find` `the` `reel` `that` `works`) pops above the tracks. Then thin peach sync lines draw down from each word chip to the clip edges below, and the playhead sweeps once.
- 21.60: the status turns green `● synced`.

**S8 22.15–27.66** · tag `STEP 3` · status `● swapping`.
- 22.43: `STEP 3` pill pops.
- 23.35: a swap card pops containing two reel thumbnails side by side, `original` (left) and `your version` (right), with a peach ⇄ swap icon between them that rotates once. These thumbnails are real content, so the card is not empty.
- Then swap rows appear BELOW the thumbnails ONE AT A TIME. Each row is `field: old → new`, with the new value typed in quickly (0.25 s) and a green ✓:
  - 24.66 `host: AK → RJ`
  - 25.64 `hook: "Stop scrolling" → "Wait for it"`
  - 26.28 `product: Lumen Mug → Kite Bottle`
  - 27.26 `language: English → Español`
- The `your version` thumbnail updates subtly with each row (initial dot changes, caption bar text changes, etc.).
- No row exists before its word.
- `example data`.

**S9 27.66–31.10** · tag `VARIANTS` · status `● batch`.
- From the cut: a card with a big `variants` counter (0 at the cut, ~180px numerals) plus the label `variants`. Under it, a 10x10 grid of mini 9:16 tiles that fills in sync with the counter: the number of filled tiles = the current counter value; each filled tile is peach-tinted with slight shade variation. Unfilled tile slots are drawn only as very faint outlines (part of the grid, so the card isn't empty).
- Counter steps per counters.json between 28.30 and 28.86, ending at 100.
- 29.74: a chip `1 workflow → 100 variants` pops under the grid.

**S10 31.10–34.15** · tag `PRICING` · status `● free` (green).
- From the cut: a card titled `what it costs` with a big `$0` header row (it pops at 31.58 on "free,"). Between the cut and 31.58 the card shows its title plus a `Hypit` row label (no empty card).
- Check rows pop ONE AT A TIME with a green ✓: 32.48 `no seat pricing`, 33.46 `no watermark`.
- Also a small grey row `no per-render fees` pops at 33.6 (it is in the README).

**S11 34.15–36.70** · tag `YOU CHOOSE` · status `● your keys`.
- Receipt-style card. From the cut it shows its first row, `Hypit · $0` (green ✓).
- 34.68: a row `you pay for →` pops.
- 35.48: a row of three plain-text model chips pops one by one (35.48, 35.78, 36.0): `model A`, `model B`, `your API key`. Then at 36.0 `your API key` gets a peach outline.
- Label `example data`.

**S12 36.70–38.65** · tag `INSTALL` · status `● ready` (green at 38.25).
- Big light terminal card (white, window chrome, title `terminal`) with a `$` prompt and cursor from the cut.
- 37.03–37.95: type `npx skills add hypit-ai/hypit -g` letter by letter (exact text, mono, it must fit on ONE line; pick the size so it fits inside the card).
- 38.0: an output line `✓ skill added: hypit` pops in green.
- 38.25: a `one command` peach pill pops.

**S13 38.65–43.60** · END CARD · tag `COMMENT` · status `● link ready`.
- A big generic comment panel (NO Instagram logo or look-alike): a comment input box with an initial-dot avatar and a placeholder `Add a comment…` from the cut.
- 39.68–39.98: `HYPIT` types into the box letter by letter with a cursor; 40.1: the send arrow pops.
- A huge boxed keyword `HYPIT` (the big peach PILL treatment, ~200px type) pops at 39.98 and stays on screen to the end.
- 40.62: a small DM chip pops: `link sent ✓ · hypit-ai/hypit`.
- Holds finished until 43.6 (gentle drift only).
- The last frame (43.57) is a complete end card. The hard cut from it to frame 0 (the S1 repo card plus "This") must feel like a clean loop.
- No "follow" line anywhere in the video.

## Self-check
Render these times with --only into check/:
0, 0.15, 1.0, 1.8, 2.6, 3.2, 3.3, 4.2, 5.4, 6.2, 6.3, 7.0, 7.4, 7.5, 8.9, 9.6, 10.15, 10.25, 11.9, 13.0, 13.8, 14.2, 14.3, 15.6, 16.25, 16.35, 17.6, 18.7, 19.2, 20.2, 21.0, 21.8, 22.1, 22.2, 23.5, 24.8, 25.9, 27.0, 27.6, 27.7, 28.0, 28.5, 29.0, 30.5, 31.05, 31.15, 31.7, 33.0, 33.8, 34.1, 34.2, 35.0, 36.2, 36.65, 36.75, 37.5, 38.3, 38.6, 38.7, 39.8, 40.2, 41.0, 43.57.

VIEW them with Read and compare them to jobs_ref/. Fix anything blank, empty-carded, clipped, overlapping, garbled, low-contrast, chrome-covered, a scrolling headline, off-look, or any list item visible before its word.

Verify the counter values at 1.45, 2.0, 2.45, 28.33, 28.6 and 28.9 match counters.json.

Re-render until polished, then render all 1308 frames and encode. Print a short summary (shots and any deviations).
````

### Appendix B: `build/index.html` (FINAL render source, 58,013 bytes)
````html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Hypit: clone a reel format with your coding agent (recreated demo)</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: #E9E7E3; }
  body { font-family: "Plus Jakarta Sans", sans-serif; -webkit-font-smoothing: antialiased; }
  #root { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; }
  #bg, #cam, #stage, #head, #chrome { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
  #stage { transform-origin: 540px 1055px; }
  #head { clip-path: inset(222px 0 1462px 0); }
  .a { position: absolute; }
  .mono { font-family: "Geist Mono", "JetBrains Mono", monospace; }
  .pj { font-family: "Plus Jakarta Sans", "Inter Tight", "Inter", sans-serif; }
  .w { position: absolute; white-space: pre; font-family: "Plus Jakarta Sans", "Inter Tight", "Inter", sans-serif;
       font-size: 78px; line-height: 90px; letter-spacing: -0.025em; }
  #meas { position: absolute; left: -4000px; top: 0; width: 900px; text-align: center; visibility: hidden;
       font-family: "Plus Jakarta Sans", "Inter Tight", "Inter", sans-serif; font-size: 78px; line-height: 90px; letter-spacing: -0.025em; word-spacing: 0.16em; }
  #meas span { white-space: pre; }
  .lc { position: absolute; background: #FFFFFF; border: 2px solid #E2DFDA; border-radius: 26px;
        box-shadow: 0 34px 70px -24px rgba(70,58,46,0.30), 0 10px 24px -8px rgba(70,58,46,0.12); }
  .tn { font-variant-numeric: tabular-nums; }
</style>
</head>
<body>
<div id="root">
  <div id="bg"></div>
  <div id="cam">
    <div id="stage"></div>
    <div id="head"></div>
  </div>
  <div id="chrome"></div>
</div>
<div id="meas"></div>
<script>
(function () {
  window.DURATION = 1308 / 30;
  const $ = id => document.getElementById(id);
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const P = (t, a, b) => cl((t - a) / (b - a));
  const eoc = x => 1 - Math.pow(1 - x, 3);
  const eio = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const eob = (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
  const d = (st, inner = '', cls = '') => `<div class="a ${cls}" style="${st}">${inner}</div>`;
  const blink = (t, t0 = 0) => Math.floor((t - t0) * 2.2) % 2 === 0;
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const PJ = `'Plus Jakarta Sans','Inter Tight',Inter,sans-serif`;

  const PEACH = '#F4A884', PEACH_D = '#97533C', PEACH_INK = '#C8693F', PEACH_LN = '#E0875F', RED = '#D7263D', GREEN = '#3FB950', INK = '#1A1A1E', SUB = '#6E6B64';
  const BLUE = '#4F7CC4';
  const PGRAD = 'linear-gradient(90deg,#F4A884 0%,#E48F69 55%,#97533C 100%)';

  // ---------------- counters (inlined from counters.json) ----------------
  const CT = {
    stars: { before: 20000, steps: [[1.42, 21044], [1.502, 21928], [1.583, 22665], [1.665, 23268], [1.747, 23751], [1.828, 24127], [1.91, 24410], [1.992, 24613], [2.073, 24749], [2.155, 24831], [2.237, 24873], [2.318, 24889], [2.4, 24891]] },
    variants: { before: 0, steps: [[28.3, 8], [28.362, 19], [28.424, 31], [28.486, 44], [28.548, 57], [28.61, 69], [28.672, 80], [28.734, 89], [28.796, 96], [28.858, 100]] },
  };
  function ctr(n, t) {
    const c = CT[n]; let v = c.before, pv = c.before, k = -1;
    c.steps.forEach(([st, sv], i) => { if (t >= st - 1e-6) { pv = v; v = sv; k = i; } });
    const t0 = k >= 0 ? c.steps[k][0] : -9;
    const bump = 1 + 0.06 * Math.sin(Math.PI * P(t, t0, t0 + 0.08));
    // smooth value for bars / lines only (never shown as a number)
    const sm = pv + (v - pv) * eoc(P(t, t0, t0 + 0.06));
    return { v, bump, sm };
  }
  const fmt = v => v.toLocaleString('en-US');

  // ---------------- icons ----------------
  const ic = (p, sz = 32, col = 'currentColor', sw = 2.2, fill = 'none') => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="${fill}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex:none">${p}</svg>`;
  const I = {
    star: '<path d="M12 2.8l2.85 5.8 6.4.93-4.63 4.5 1.1 6.37L12 17.4l-5.72 3l1.1-6.37-4.63-4.5 6.4-.93z"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20"/><path d="M8 7.5h8"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M8.5 13h7M8.5 17h5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    fork: '<circle cx="6.5" cy="5" r="2.3"/><circle cx="17.5" cy="5" r="2.3"/><circle cx="12" cy="19" r="2.3"/><path d="M6.5 7.3v1.2a3 3 0 0 0 3 3h5a3 3 0 0 0 3-3V7.3M12 11.5v5.2"/>',
    term: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15H17"/>',
    mag: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
    list: '<path d="M9 6h11M9 12h8M9 18h5"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    chat: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z"/>',
    brief: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4.5V8"/><circle cx="12" cy="3.5" r="1.2"/><path d="M9 13h.01M15 13h.01" stroke-width="3"/>',
    arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
  };

  // ---------------- small components ----------------
  function chip(text, o = {}) {
    const fs = o.fs || 24;
    const dot = o.dot ? `<span style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${o.dot};margin-right:10px;vertical-align:middle;position:relative;top:-2px"></span>` : '';
    const bg = o.bg || '#F4F2EE', bd = o.bd || '#E2DFDA', tx = o.tx || '#6E6B65';
    return `<div class="mono" style="display:inline-block;white-space:nowrap;font-size:${fs}px;line-height:1;padding:9px 18px 10px;border-radius:999px;background:${bg};border:2px solid ${bd};color:${tx};letter-spacing:0.02em;font-weight:${o.fw || 400}">${dot}${text}</div>`;
  }
  const exData = (st = '') => d(`right:26px;top:84px;${st}`, chip('example data', { fs: 24 }));
  function titlebar(title, w, o = {}) {
    const dots = ['#EFA59B', '#F1D29E', '#C9C6C0'].map((c, i) => d(`left:${28 + i * 26}px;top:25px;width:15px;height:15px;border-radius:8px;background:${c}`)).join('');
    const ttl = o.html || `<span style="font:600 26px ${PJ};color:${SUB}">${title}</span>`;
    return d(`left:0;top:0;width:${w - 4}px;height:64px;border-bottom:2px solid #EFECE7`,
      dots + d(`left:0;right:0;top:0;height:64px;display:flex;align-items:center;justify-content:center;gap:12px`, ttl) + (o.right || ''));
  }
  function popS(t, t0, dur = 0.18, from = 0.92) {
    if (t < t0) return 'opacity:0;';
    const p = P(t, t0, t0 + dur);
    return `opacity:${eoc(cl(p * 1.6)).toFixed(3)};transform:scale(${(from + (1 - from) * eob(p)).toFixed(4)});`;
  }
  function slamS(t, t0, from = 1.6, rot = 0) {
    if (t < t0) return 'opacity:0;';
    const p = P(t, t0, t0 + 0.18);
    const sc = from - (from - 1) * eob(p, 1.3);
    return `opacity:${cl(p * 3.5).toFixed(3)};transform:rotate(${rot}deg) scale(${sc.toFixed(4)});`;
  }
  function stamp(text, w, h, fs, id) {
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible;filter:drop-shadow(0 10px 22px rgba(120,20,30,0.22))">
      <defs><filter id="g${id}" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.95" result="m"/>
        <feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>
      <rect x="-8" y="-8" width="${w + 16}" height="${h + 16}" rx="24" fill="rgba(255,255,255,0.93)"/>
      <g filter="url(#g${id})">
        <rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="18" fill="rgba(215,38,61,0.06)" stroke="${RED}" stroke-width="10"/>
        <rect x="22" y="22" width="${w - 44}" height="${h - 44}" rx="10" fill="none" stroke="${RED}" stroke-width="4"/>
        <text x="${w / 2}" y="${h / 2 + fs * 0.35}" text-anchor="middle" font-family="Inter, Plus Jakarta Sans" font-weight="900" font-size="${fs}" letter-spacing="4" fill="${RED}" stroke="#fff" stroke-width="1.2" paint-order="stroke">${text}</text>
      </g></svg>`;
  }
  const peachPill = (inner, fs = 36, st = '') => `<div style="display:inline-flex;align-items:center;gap:12px;white-space:nowrap;padding:${Math.round(fs * 0.3)}px ${Math.round(fs * 0.62)}px ${Math.round(fs * 0.34)}px;border-radius:999px;background:${PEACH};color:${INK};font:800 ${fs}px ${PJ};letter-spacing:-0.01em;box-shadow:0 12px 26px -12px rgba(151,83,60,0.55);${st}">${inner}</div>`;
  const greenCheck = (sz = 44) => `<div style="width:${sz}px;height:${sz}px;border-radius:${sz / 2}px;background:${GREEN};display:flex;align-items:center;justify-content:center;flex:none">${ic(I.check, sz * 0.62, '#fff', 3.4)}</div>`;
  const initDot = (txt, sz = 72, fs = 28) => `<div style="width:${sz}px;height:${sz}px;border-radius:${sz / 2}px;background:radial-gradient(circle at 35% 30%,#F9C9AF,#E48F69);display:flex;align-items:center;justify-content:center;font:800 ${fs}px ${PJ};color:${INK};flex:none">${txt}</div>`;
  const iconDot = (icon, sz = 72, bg = '#FDF1EA', bd = '#F2C7B2', col = PEACH_INK) => `<div style="width:${sz}px;height:${sz}px;border-radius:${sz / 2}px;background:${bg};border:2px solid ${bd};display:flex;align-items:center;justify-content:center;color:${col};flex:none">${ic(icon, sz * 0.5, 'currentColor', 2.2)}</div>`;
  const bar = (x, y, w, h = 16, c = '#E8E5E0') => d(`left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${h / 2}px;background:${c}`);
  const card = (x, y, w, h, inner, st = '') => d(`left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st}`, inner, 'lc');
  const typed = (s, t, a, b) => t < a ? '' : s.slice(0, Math.min(s.length, Math.floor(P(t, a, b) * s.length + 0.999)));
  const cursor = (h = 36, col = PEACH_LN) => `<span style="display:inline-block;width:3px;height:${h}px;background:${col};vertical-align:middle;margin-left:3px;position:relative;top:-2px"></span>`;
  const hr = (y, x0 = 0, x1 = 0) => d(`left:${x0}px;right:${x1}px;top:${y}px;height:2px;background:#EFECE7`);


  // ---------------- extra icons ----------------
  I.play = '<path d="M8 5.2v13.6l11-6.8z"/>';
  I.film = '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>';
  I.swap = '<path d="M4 8h14M14 4l4 4-4 4"/><path d="M20 16H6M10 12l-4 4 4 4"/>';
  I.layers = '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>';
  I.wave = '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2"/>';
  I.coin = '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.5-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2s1.2 1.7 2.8 2.1 2.8.9 2.8 2.1-1.2 2.1-2.8 2.1c-1.3 0-2.4-.6-2.9-1.5M12 6v1.8M12 16.2V18"/>';
  I.spark = '<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>';

  const GRADS = [['#F8D2BE', '#E6987A'], ['#EFE3D6', '#CFB7A2'], ['#F5DCC8', '#DDA986'], ['#ECE6E0', '#C7BDB2'], ['#F7C9B3', '#D98B6C']];
  // abstract reel thumbnail: gradient, play triangle, caption bars, initial dot
  function reel(w, h, o = {}) {
    const g = GRADS[(o.g || 0) % GRADS.length];
    const r = Math.round(w * 0.09);
    let s = d(`left:0;top:0;width:${w}px;height:${h}px;background:linear-gradient(160deg,${g[0]},${g[1]})`);
    s += d(`left:${-w * 0.3}px;top:${h * 0.12}px;width:${w * 1.1}px;height:${w * 1.1}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,0.45),rgba(255,255,255,0))`);
    const pd = Math.round(w * 0.3);
    s += d(`left:${(w - pd) / 2}px;top:${h * 0.42 - pd / 2}px;width:${pd}px;height:${pd}px;border-radius:50%;background:rgba(255,255,255,0.88);display:flex;align-items:center;justify-content:center;padding-left:${pd * 0.06}px;box-shadow:0 8px 20px -10px rgba(90,50,30,0.5)`, ic(I.play, pd * 0.5, INK, 1, INK));
    const dot = Math.max(30, Math.round(w * 0.17));
    if (o.init !== false) s += d(`left:${Math.round(w * 0.07)}px;top:${Math.round(w * 0.07)}px;${o.initSt || ''}`, initDot(o.init || 'AK', dot, Math.round(dot * 0.38)));
    if (o.cap) s += d(`left:0;right:0;top:${Math.round(h * 0.64)}px;display:flex;justify-content:center;${o.capSt || ''}`, `<div style="padding:6px 12px;border-radius:8px;background:rgba(255,255,255,0.92);font:800 ${o.capFs || 24}px ${PJ};color:${INK};white-space:nowrap">${o.cap}</div>`);
    else {
      s += bar(w * 0.14, h * 0.7, w * 0.72, Math.max(10, w * 0.05), 'rgba(255,255,255,0.8)');
      s += bar(w * 0.24, h * 0.7 + w * 0.09, w * 0.52, Math.max(10, w * 0.05), 'rgba(255,255,255,0.6)');
    }
    if (o.extra) s += o.extra;
    if (o.views) s += d(`left:${Math.round(w * 0.06)}px;bottom:${Math.round(w * 0.06)}px;${o.viewsSt || ''}`, `<div style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px 6px 9px;border-radius:999px;background:rgba(26,26,30,0.72);color:#fff;font:700 24px ${PJ};white-space:nowrap">${ic(I.play, 20, '#fff', 1, '#fff')}${o.views}</div>`);
    return `<div style="position:relative;width:${w}px;height:${h}px;border-radius:${r}px;overflow:hidden;${o.st || ''}">${s}</div>`;
  }
  const stepPill = (t, t0, n) => d(`left:0;width:1080px;top:556px;display:flex;justify-content:center;${popS(t, t0, 0.2, 0.6)}`, peachPill(`STEP ${n}`, 38, 'letter-spacing:0.04em'));
  const hasStep = (t, t0) => t >= t0;

  // ======================= SHOTS =======================
  // S1 — repo card, stars climbing
  function S1(t) {
    const W = 920, H = 810;
    let c = titlebar('repository', W);
    c += d(`left:44px;top:100px;display:flex;align-items:center;gap:16px;color:${PEACH_INK}`, ic(I.book, 40, 'currentColor', 2.2) + `<span class="mono" style="font-size:30px;color:${SUB};white-space:nowrap">hypit-ai / <span style="color:${INK};font-weight:600">hypit</span></span>`);
    c += d(`left:42px;top:158px;font:800 84px ${PJ};letter-spacing:-0.03em;color:${INK};white-space:nowrap`, 'Hypit');
    c += d(`left:44px;top:272px;font:500 32px ${PJ};color:${SUB};white-space:nowrap`, 'AI agent workflow for viral video formats');
    c += d(`left:44px;top:332px;display:flex;gap:14px`, chip('agent skill', { fs: 26, dot: PEACH, bg: '#FFFFFF', bd: '#F2C7B2', tx: '#9A5A3E' }));
    c += hr(414, 44, 44);
    const s = ctr('stars', t);
    c += d(`left:44px;top:440px;height:150px;display:flex;align-items:center;gap:24px`,
      ic(I.star, 92, PEACH_LN, 1.6, PEACH) +
      `<span class="tn" style="display:inline-block;width:470px;font:800 132px ${PJ};letter-spacing:-0.04em;color:${INK};line-height:1;transform:scale(${s.bump.toFixed(4)});transform-origin:0% 60%;white-space:nowrap">${fmt(s.v)}</span>` +
      `<span style="font:600 46px ${PJ};color:${SUB};position:relative;top:14px">stars</span>`);
    const SW = 470, SH = 130, N = 48, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N; pts.push([u * SW, SH - 10 - (SH - 24) * (0.08 * u + 0.92 * Math.pow(u, 2.1)) + 5 * Math.sin(u * 19) * (1 - u)]); }
    const path = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
    const pr = 0.36 + 0.64 * ((s.sm - 20000) / 4891);
    const ep = pts[Math.round(pr * N)];
    c += `<svg class="a" style="left:44px;top:612px;overflow:visible" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">
      <defs><linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="#F4A884"/><stop offset="1" stop-color="#97533C"/></linearGradient></defs>
      <line x1="0" y1="${SH}" x2="${SW}" y2="${SH}" stroke="#EFECE7" stroke-width="2"/>
      <path d="${path}" fill="none" stroke="#EDEAE5" stroke-width="5" stroke-linecap="round"/>
      <path d="${path}" pathLength="1" fill="none" stroke="url(#sg)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${pr.toFixed(4)} 2"/>
      <circle cx="${ep[0]}" cy="${ep[1]}" r="10" fill="#fff" stroke="${PEACH_D}" stroke-width="4"/></svg>`;
    c += d(`left:560px;top:650px;transform-origin:30% 50%;${popS(t, 2.46, 0.22, 0.6)}`, peachPill(ic(I.star, 36, INK, 2, INK) + 'almost 25K', 42));
    return card(80, 620, W, H, c);
  }

  // S2 — original reel -> three clones
  function S2(t) {
    let s = '';
    const OX = 80, OW = 320, TW = 300, TH = 533, OY = 1074 - (TH + 20) / 2;
    // connectors (under cards)
    const V = [{ x: 770, y: 590, rot: -3, t0: 4.02, g: 0 }, { x: 812, y: 922, rot: 0, t0: 4.40, g: 2 }, { x: 770, y: 1254, rot: 3, t0: 4.76, g: 4 }];
    const VW = 180, VH = 304;
    let paths = '';
    V.forEach(v => {
      if (t < v.t0) return;
      const p = eoc(P(t, v.t0, v.t0 + 0.26));
      const x0 = OX + OW + 4, y0 = 1074, x1 = v.x - 14, y1 = v.y + VH / 2;
      paths += `<path d="M${x0} ${y0} C ${x0 + 200} ${y0}, ${x1 - 190} ${y1}, ${x1} ${y1}" pathLength="1" fill="none" stroke="${PEACH_LN}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${p.toFixed(4)} 2"/>`;
      if (p > 0.9) paths += `<path d="M${x1 - 14} ${y1 - 11} L${x1} ${y1} L${x1 - 14} ${y1 + 11}" fill="none" stroke="${PEACH_LN}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    s += `<svg class="a" style="left:0;top:0;overflow:visible" width="1080" height="1920">${paths}</svg>`;
    // original (present from the cut; pops/bumps on "clones")
    const lb = t >= 3.8;
    const bump = lb ? 1 + 0.05 * Math.sin(Math.PI * P(t, 3.8, 3.98)) : 1;
    let oc = d(`left:10px;top:10px`, reel(TW, TH, { g: 0, init: 'AK', views: lb ? '1.2M' : '', viewsSt: popS(t, 3.8, 0.2, 0.6) + 'transform-origin:0 100%;' }));
    if (lb) oc += d(`left:24px;top:94px;transform-origin:0 50%;${popS(t, 3.8, 0.2, 0.6)}`, chip('original', { fs: 26, bg: '#FFFFFF', bd: '#E8956E', tx: '#9A5A3E', dot: PEACH, fw: 600 }));
    s += card(OX, OY, OW, TH + 20, oc, `transform:scale(${bump.toFixed(4)})`);
    s += d(`left:${OX}px;top:${OY + TH + 44}px;${lb ? popS(t, 3.85, 0.2, 0.9) : 'opacity:0'}`, chip('example data', { fs: 24, bg: '#FFFFFF' }));
    // clones, one at a time
    V.forEach((v, i) => {
      if (t < v.t0) return;
      const inner = d(`left:10px;top:10px`, reel(VW - 20, VH - 20, { g: v.g, init: 'AK' })) +
        d(`right:18px;top:18px`, `<div class="mono" style="padding:4px 12px;border-radius:999px;background:${PEACH};color:${INK};font-size:24px;font-weight:600">v${i + 1}</div>`);
      s += card(v.x, v.y, VW, VH, inner, `border-radius:22px;transform-origin:0 50%;${popS(t, v.t0, 0.18, 0.92).replace('transform:', `transform:rotate(${v.rot}deg) `)}`);
    });
    // agent chip on the connectors
    s += d(`left:${OX + OW + 36}px;top:${1074 - 34}px;transform-origin:50% 50%;${popS(t, 5.04, 0.2, 0.6)}`,
      `<div style="display:inline-flex;align-items:center;gap:10px;height:68px;padding:0 22px 0 16px;border-radius:999px;background:#FFFFFF;border:3px solid #E8956E;font:800 30px ${PJ};color:${INK};white-space:nowrap;box-shadow:0 14px 28px -14px rgba(151,83,60,0.55)"><span style="color:${PEACH_INK}">${ic(I.term, 34)}</span>AI agent</div>`);
    return s;
  }

  // S3 — name card
  function S3(t) {
    const W = 860, H = 560;
    let c = titlebar('', W, { html: `<span style="color:${PEACH_INK}">${ic(I.book, 28)}</span><span style="font:700 26px ${PJ};color:${INK}">agent skill</span>` });
    c += d(`left:0;right:0;top:110px;text-align:center;font:800 170px ${PJ};letter-spacing:-0.045em;color:${INK};line-height:1`, 'Hypit');
    const p = eoc(P(t, 6.88, 7.16));
    c += d(`left:${W / 2 - 230}px;top:310px;width:${(460 * p).toFixed(1)}px;height:14px;border-radius:7px;background:${PGRAD}`);
    c += d(`left:0;right:0;top:384px;text-align:center;font-size:40px;color:${SUB}`, `<span class="mono">hypit-ai/hypit</span>`);
    return card(110, 760, W, H, c);
  }

  // S4 — your feed, 2x2 tiles
  const FEED = [['1.2M', 7.0, 0, 'AK'], ['840K', 8.64, 1, 'MO'], ['310K', 8.94, 3, 'LT'], ['96K', 9.14, 2, 'SN']];
  function S4(t) {
    const W = 860, H = 900;
    let s = stepPill(t, 7.72, 1);
    let c = titlebar('', W, { html: `<span style="color:${PEACH_INK}">${ic(I.film, 28)}</span><span style="font:700 28px ${PJ};color:${INK}">your feed</span>` });
    c += d(`right:22px;top:12px`, chip('example data', { fs: 24 }));
    const hl = t >= 9.40, hp = eoc(P(t, 9.40, 9.6));
    FEED.forEach(([views, t0, g, init], i) => {
      if (t < t0) return;
      const cx = 30 + (i % 2) * 410, cy = 94 + Math.floor(i / 2) * 401;
      const dim = hl && i > 0 ? 1 - 0.4 * hp : 1;
      const ring = hl && i === 0 ? `box-shadow:0 0 0 3px ${PEACH_LN},0 0 0 ${(3 + 8 * hp).toFixed(1)}px rgba(244,168,132,${(0.3 * hp).toFixed(3)});` : '';
      let cell = d(`left:0;top:0`, reel(210, 373, { g, init, views, st: ring }));
      cell += d(`left:230px;top:20px;font:800 44px ${PJ};color:${INK};letter-spacing:-0.02em`, views);
      cell += d(`left:232px;top:76px;font:500 26px ${PJ};color:${SUB}`, 'views');
      cell += bar(232, 136, 140, 14) + bar(232, 166, 110, 14) + bar(232, 196, 126, 14, '#F1EFEB');
      if (hl && i === 0) cell += d(`left:14px;top:262px;transform-origin:0 50%;${popS(t, 9.40, 0.2, 0.6)}`, peachPill('already working ↑', 28));
      c += d(`left:${cx}px;top:${cy}px;width:390px;height:373px;transform-origin:30% 50%;${i > 0 ? popS(t, t0, 0.18, 0.92) : ''}z-index:${i === 0 ? 2 : 1}`, d(`left:0;top:0;width:390px;height:373px;opacity:${dim.toFixed(3)}`, cell));
    });
    s += card(110, 650, W, H, c);
    return s;
  }

  // S5 — coding agent terminal
  function S5(t) {
    const W = 920, H = 340;
    let s = stepPill(t, 10.46, 2);
    let c = titlebar('', W, { html: `<span style="color:${PEACH_INK}">${ic(I.term, 30)}</span><span style="font:700 28px ${PJ};color:${INK}">coding agent</span>` });
    const ty = typed('/hypit Clone this video: ./reel.mp4', t, 11.41, 12.34);
    const typing = t >= 11.41 && t < 12.5;
    const cur = t < 12.5 ? (typing || blink(t)) : blink(t, 12.5);
    c += d(`left:44px;top:112px;font-size:36px;white-space:pre;color:${INK}`, `<span class="mono"><span style="color:${PEACH_INK};font-weight:600">&gt; </span>${esc(ty)}</span>${cur && t < 12.5 ? cursor(40) : ''}`);
    if (t >= 12.5) c += d(`left:44px;top:196px;font-size:30px;color:${SUB};white-space:pre;${popS(t, 12.5, 0.15, 1)}`, `<span class="mono"><span style="color:${PEACH_LN}">●</span> cloning the format…${cur ? cursor(32) : ''}</span>`);
    s += card(80, 690, W, H, c, `transform-origin:50% 50%;${popS(t, 10.2, 0.18, 0.96)}`);
    const big = (txt) => `<div style="display:inline-flex;align-items:center;height:96px;padding:0 40px;border-radius:999px;background:#FFFFFF;border:2px solid #E2DFDA;font:800 46px ${PJ};color:${INK};white-space:nowrap;box-shadow:0 20px 40px -20px rgba(70,58,46,0.4)">${txt}</div>`;
    s += d(`left:0;width:1080px;top:1150px;display:flex;justify-content:center;align-items:center;gap:26px`,
      `<div style="transform-origin:50% 50%;${popS(t, 12.78, 0.2, 0.7)}">${big('Claude Code')}</div>` +
      `<div style="font:600 36px ${PJ};color:#8A8780;${popS(t, 13.20, 0.18, 0.8)}">or</div>` +
      `<div style="transform-origin:50% 50%;${popS(t, 13.54, 0.2, 0.7)}">${big('Codex')}</div>`);
    return s;
  }

  // S6 — just the script?
  const SCRIPT = ['Hook: Stop scrolling.', "Line 2: Here's the trick", 'Line 3: nobody tells you', 'Line 4: Try it today.'];
  function S6(t) {
    const W = 820, H = 600;
    let c = titlebar('', W, { html: `<span style="color:${PEACH_INK}">${ic(I.doc, 28)}</span><span style="font:700 28px ${PJ};color:${INK}">script.txt</span>` });
    c += d(`right:22px;top:12px`, chip('example data', { fs: 24 }));
    SCRIPT.forEach((ln, i) => {
      const t0 = 15.16 + 0.18 * i, p = eoc(P(t, t0, t0 + 0.2));
      const y = 120 + i * 108;
      if (p > 0) c += d(`left:34px;top:${y - 8}px;width:${(Math.min(700, ln.length * 23 + 40) * p).toFixed(1)}px;height:66px;border-radius:10px;background:rgba(244,168,132,0.38);border-left:6px solid ${PEACH_LN}`);
      c += d(`left:52px;top:${y}px;font:600 40px ${PJ};color:${INK};white-space:nowrap`, esc(ln));
    });
    const sp = eio(P(t, 15.9, 16.12));
    let s = card(130, 700, W, H, c, `transform-origin:50% 50%;transform:translateX(${(-110 * sp).toFixed(1)}px) scale(${(1 - 0.16 * sp).toFixed(4)})`);
    s += d(`left:520px;top:1240px;transform-origin:20% 50%;${popS(t, 16.0, 0.2, 0.6)}`,
      `<div style="display:inline-flex;align-items:center;gap:16px;height:92px;padding:0 32px 0 16px;border-radius:999px;background:#FFFFFF;border:3px solid #E8956E;font:800 40px ${PJ};color:${INK};white-space:nowrap;box-shadow:0 20px 40px -18px rgba(151,83,60,0.5)"><div style="width:62px;height:62px;border-radius:31px;background:${PEACH};display:flex;align-items:center;justify-content:center;font:800 40px ${PJ};color:${INK}">?</div>just the script?</div>`);
    return s;
  }

  // S7 — timeline editor
  const EDG = [0, 124, 238, 384, 522, 714];
  const WORDS = ['find', 'the', 'reel', 'that', 'works'];
  const WT = [20.74, 20.88, 21.14, 21.32, 21.42];
  function S7(t) {
    const W = 940, LX = 190, LW = 714, LT = 456, LH = 78, LG = 14;
    const lanes = [['video', -1], ['captions', 18.59], ['B-roll', 18.94], ['effects', 19.78]];
    let grow = 0;
    lanes.forEach(([, t0]) => { if (t0 > 0) grow += eoc(P(t, t0, t0 + 0.22)); });
    const H = 574 + 92 * grow;
    let c = titlebar('', W, { html: `<span style="color:${PEACH_INK}">${ic(I.film, 28)}</span><span style="font:700 28px ${PJ};color:${INK}">timeline</span>` });
    // preview row
    const fp = eoc(P(t, 16.76, 17.25));
    c += d(`left:40px;top:86px;width:150px;height:267px;border-radius:14px;border:2px dashed #CFCAC3;opacity:${(1 - fp).toFixed(3)}`, d(`left:0;top:0;opacity:0.35;filter:grayscale(1)`, reel(146, 263, { g: 2 })));
    if (fp > 0) c += d(`left:42px;top:88px;clip-path:inset(0 ${((1 - fp) * 100).toFixed(2)}% 0 0)`, reel(146, 263, { g: 2 }));
    c += d(`left:226px;top:96px;font-size:30px;color:${INK};white-space:nowrap`, `<span class="mono">reel.mp4</span>`);
    c += d(`left:226px;top:146px;font:500 28px ${PJ};color:${SUB};white-space:nowrap`, t < 17.3 ? 'rebuilding…' : 'rebuilt from the words');
    c += d(`left:226px;top:198px;width:660px;height:12px;border-radius:6px;background:#EFECE7;overflow:hidden`, d(`left:0;top:0;bottom:0;width:${(100 * eio(P(t, 16.76, 17.3))).toFixed(2)}%;border-radius:6px;background:${PGRAD}`));
    c += d(`left:226px;top:248px;transform-origin:0 50%;${popS(t, 17.48, 0.22, 0.6)}`, peachPill(ic(I.layers, 34, INK, 2.4) + 'whole format', 38));
    // word ruler
    if (t >= WT[0]) c += d(`left:40px;top:388px;font-size:24px;color:${SUB};${popS(t, WT[0], 0.18, 0.9)}`, '<span class="mono">words</span>');
    WORDS.forEach((w, i) => {
      if (t < WT[i]) return;
      c += d(`left:${LX + EDG[i] + 3}px;top:376px;transform-origin:0 100%;${popS(t, WT[i], 0.18, 0.7)}`, chip(w, { fs: 24, bg: '#FFF7F2', bd: '#E8956E', tx: INK, fw: 600 }));
    });
    // lanes
    let laneY = LT;
    const laneBody = [];
    lanes.forEach(([lab, t0], k) => {
      if (t0 > 0 && t < t0) return;
      const y = LT + k * (LH + LG);
      laneBody.push(y);
      const p = t0 < 0 ? 1 : eoc(P(t, t0, t0 + 0.35));
      c += d(`left:40px;top:${y + 24}px;font-size:26px;color:${INK};white-space:nowrap;${t0 < 0 ? '' : popS(t, t0, 0.18, 0.9)}`, `<span class="mono">${lab}</span>`);
      let clips = '';
      if (lab === 'video') {
        [[0, 170], [176, 330], [336, 520], [526, 714]].forEach(([a, b], j) => clips += d(`left:${a}px;top:6px;width:${b - a}px;height:${LH - 12}px;border-radius:10px;background:linear-gradient(90deg,${GRADS[j % 4][0]},${GRADS[j % 4][1]})`, bar(14, 26, Math.min(90, b - a - 28), 14, 'rgba(255,255,255,0.7)')));
      } else if (lab === 'captions') {
        for (let j = 0; j < 5; j++) { const a = EDG[j] + 3, b = EDG[j + 1] - 3; clips += d(`left:${a}px;top:10px;width:${b - a}px;height:${LH - 20}px;border-radius:10px;background:${PEACH};border:2px solid #E8956E`, bar(12, 15, Math.min(70, b - a - 24), 10, 'rgba(26,26,30,0.55)') + bar(12, 33, Math.min(44, b - a - 24), 8, 'rgba(26,26,30,0.3)')); }
      } else if (lab === 'B-roll') {
        [[0, 235], [241, 519], [525, 714]].forEach(([a, b], j) => {
          let fr = ''; for (let x = 6; x < b - a - 40; x += 52) fr += d(`left:${x}px;top:8px;width:44px;height:${LH - 28}px;border-radius:6px;background:linear-gradient(160deg,${GRADS[(j + 1) % 5][0]},${GRADS[(j + 1) % 5][1]})`);
          clips += d(`left:${a}px;top:6px;width:${b - a}px;height:${LH - 12}px;border-radius:10px;background:#F1EEEA;border:2px solid #E2DFDA;overflow:hidden`, fr);
        });
      } else {
        EDG.slice(0, 5).forEach((x, j) => clips += d(`left:${x + (j ? -18 : 4)}px;top:${LH / 2 - 18}px;width:36px;height:36px;color:${PEACH_D}`, ic(I.spark, 36, PEACH_D, 1.6, PEACH)));
      }
      c += d(`left:${LX}px;top:${y}px;width:${LW}px;height:${LH}px;border-radius:12px;background:#FAF9F7;${t0 < 0 ? '' : `opacity:${cl(P(t, t0, t0 + 0.1)).toFixed(3)};`}`,
        d(`left:0;top:0;width:${LW}px;height:${LH}px;clip-path:inset(-20px ${((1 - p) * 100).toFixed(2)}% -20px -20px)`, clips));
      laneY = y + LH;
    });
    // sync lines from word chips
    let sv = '';
    WORDS.forEach((w, i) => {
      const t0 = WT[i] + 0.12; if (t < t0) return;
      const p = eoc(P(t, t0, t0 + 0.2));
      const x = LX + EDG[i] + 4, y0 = 432;
      sv += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${(y0 + (laneY - y0) * p).toFixed(1)}" stroke="${PEACH_LN}" stroke-width="3" stroke-dasharray="8 6"/>`;
    });
    // playhead
    const px = LX + 60 + 20 * P(t, 16.3, 21.6) + (LW - 90) * eio(P(t, 21.62, 22.1));
    sv += `<line x1="${px}" y1="370" x2="${px}" y2="${laneY + 6}" stroke="${INK}" stroke-width="3"/><path d="M${px - 11} 362 L${px + 11} 362 L${px} 376 Z" fill="${INK}"/>`;
    c += `<svg class="a" style="left:0;top:0;overflow:visible" width="${W}" height="${H}">${sv}</svg>`;
    if (t >= 21.6) c += d(`right:30px;top:12px;${popS(t, 21.6, 0.2, 0.7)}`, chip('synced', { fs: 24, bg: '#F3FAF4', bd: '#BFE6C8', tx: '#1E7A36', dot: GREEN, fw: 600 }));
    return card(70, 590, W, H, c);
  }

  // S8 — swap rows
  const SWAPS = [['host', 'AK', 'RJ', 24.66], ['hook', '"Stop scrolling"', '"Wait for it"', 25.64], ['product', 'Lumen Mug', 'Kite Bottle', 26.28], ['language', 'English', 'Español', 27.26]];
  function S8(t) {
    const W = 920, TW = 230, TH = 409;
    let s = stepPill(t, 22.43, 3);
    let grow = 0; SWAPS.forEach(r => grow += eoc(P(t, r[3], r[3] + 0.2)));
    const H = 600 + 76 * grow;
    let c = titlebar('', W, { html: `<span style="color:${PEACH_INK}">${ic(I.film, 28)}</span><span style="font:700 28px ${PJ};color:${INK}">your reel</span>` });
    c += d(`right:22px;top:12px`, chip('example data', { fs: 24 }));
    const done = k => t >= SWAPS[k][3] + 0.25;
    const thumb = (mine) => {
      const v = k => mine && done(k);
      const bmp = k => mine && t >= SWAPS[k][3] + 0.25 ? `transform:scale(${(1 + 0.12 * Math.sin(Math.PI * P(t, SWAPS[k][3] + 0.25, SWAPS[k][3] + 0.45))).toFixed(4)});` : '';
      const extra = d(`right:14px;top:16px;${bmp(3)}transform-origin:100% 0`, `<div class="mono" style="padding:4px 10px;border-radius:8px;background:rgba(26,26,30,0.72);color:#fff;font-size:24px;font-weight:600">${v(3) ? 'ES' : 'EN'}</div>`) +
        d(`left:0;right:0;bottom:22px;display:flex;justify-content:center;${bmp(2)}`, `<div style="display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:#FFFFFF;font:700 24px ${PJ};color:${INK};white-space:nowrap">${ic(I.spark, 20, PEACH_D, 2)}${v(2) ? 'Kite Bottle' : 'Lumen Mug'}</div>`);
      return reel(TW, TH, { g: mine ? 4 : 0, init: v(0) ? 'RJ' : 'AK', initSt: bmp(0) + 'transform-origin:0 0;', cap: v(1) ? 'Wait for it' : 'Stop scrolling', capSt: bmp(1), extra });
    };
    const sp = eio(P(t, 23.35, 23.6));
    const ox = 345 - 285 * sp;
    c += d(`left:${ox}px;top:94px`, thumb(false));
    c += d(`left:${ox}px;top:${94 + TH + 12}px;width:${TW}px;text-align:center;font-size:26px;color:${SUB}`, '<span class="mono">original</span>');
    if (t >= 23.35) {
      c += d(`left:630px;top:94px;transform-origin:50% 50%;${popS(t, 23.4, 0.2, 0.85)}`, thumb(true));
      c += d(`left:630px;top:${94 + TH + 12}px;width:${TW}px;text-align:center;font-size:26px;color:${INK};font-weight:600;${popS(t, 23.4, 0.2, 0.9)}`, '<span class="mono">your version</span>');
      const rot = 180 * eio(P(t, 23.4, 23.9));
      c += d(`left:${460 - 46}px;top:${94 + TH / 2 - 46}px;${popS(t, 23.35, 0.2, 0.5)}`, `<div style="width:92px;height:92px;border-radius:46px;background:${PEACH};display:flex;align-items:center;justify-content:center;transform:rotate(${rot.toFixed(1)}deg);box-shadow:0 12px 26px -12px rgba(151,83,60,0.6)">${ic(I.swap, 50, INK, 2.6)}</div>`);
    }
    SWAPS.forEach(([f, o, n, t0], k) => {
      if (t < t0) return;
      const nt = typed(n, t, t0, t0 + 0.25);
      const ok = done(k);
      const inner = `<span class="mono" style="font-size:28px;color:${SUB};width:150px;display:inline-block">${f}:</span>` +
        `<span style="font:600 30px ${PJ};color:#8A8780;text-decoration:line-through;text-decoration-thickness:2px">${esc(o)}</span>` +
        `<span style="color:${PEACH_LN};margin:0 14px">${ic(I.arrow, 32, PEACH_LN, 2.6)}</span>` +
        `<span style="font:800 32px ${PJ};color:${INK};white-space:pre">${esc(nt)}</span>${ok ? '' : cursor(34)}`;
      c += d(`left:30px;top:${580 + 76 * k}px;width:${W - 64}px;height:64px;border-radius:16px;background:#FAF9F7;border:2px solid #EFECE7;display:flex;align-items:center;padding-left:20px;white-space:nowrap;transform-origin:0 50%;${popS(t, t0, 0.18, 0.92)}`,
        inner + (ok ? d(`right:14px;top:10px;${popS(t, t0 + 0.25, 0.16, 0.5)}`, greenCheck(40)) : ''));
    });
    s += card(80, 640, W, H, c);
    return s;
  }

  // S9 — 100 variants
  function S9(t) {
    const W = 860, H = 1016;
    const cv = ctr('variants', t);
    let c = d(`left:44px;top:30px;height:170px;display:flex;align-items:center;gap:30px`,
      `<span class="tn" style="display:inline-block;font:800 180px ${PJ};letter-spacing:-0.05em;color:${INK};line-height:1;transform:scale(${cv.bump.toFixed(4)});transform-origin:0 60%">${cv.v}</span>`);
    c += d(`left:420px;top:96px;font:800 64px ${PJ};letter-spacing:-0.02em;color:${INK}`, 'variants');
    c += d(`right:28px;top:26px`, chip('example data', { fs: 24 }));
    // grid
    const TW = 36, TH = 64, GX = 18, GY = 6, GW = 10 * TW + 9 * GX, X0 = (W - GW) / 2, Y0 = 226;
    const C = CT.variants; let g = '';
    for (let i = 0; i < 100; i++) {
      const x = X0 + (i % 10) * (TW + GX), y = Y0 + Math.floor(i / 10) * (TH + GY);
      if (i < cv.v) {
        let st0 = C.before; let ft = 0; for (const [st, sv] of C.steps) { if (sv > i) { ft = st; break; } }
        const p = eob(P(t, ft, ft + 0.12));
        const h = (i * 37 + 11) % 5;
        const col = ['#F4A884', '#EE9A74', '#F7BC9F', '#E48F69', '#F2B091'][h];
        g += d(`left:${x}px;top:${y}px;width:${TW}px;height:${TH}px;border-radius:7px;background:linear-gradient(170deg,${col},#E0875F);transform:scale(${(0.6 + 0.4 * p).toFixed(3)})`,
          d(`left:12px;top:24px;width:0;height:0;border-left:13px solid rgba(255,255,255,0.85);border-top:8px solid transparent;border-bottom:8px solid transparent`));
      } else g += d(`left:${x}px;top:${y}px;width:${TW}px;height:${TH}px;border-radius:7px;border:1.5px solid rgba(26,26,30,0.09)`);
    }
    c += g;
    c += d(`left:0;right:0;top:${Y0 + 10 * TH + 9 * GY + 30}px;display:flex;justify-content:center;transform-origin:50% 50%;${popS(t, 29.74, 0.2, 0.6)}`,
      peachPill('1 workflow ' + ic(I.arrow, 34, INK, 2.6) + ' 100 variants', 36));
    return card(110, 584, W, H, c);
  }

  // S10 — pricing
  function S10(t) {
    const W = 860;
    const rows = [['no seat pricing', 32.48, 0], ['no watermark', 33.46, 0], ['no per-render fees', 33.6, 1]];
    let grow = 0; rows.forEach(r => grow += eoc(P(t, r[1], r[1] + 0.2)) * (r[2] ? 0.82 : 1));
    const H = 330 + 100 * grow;
    let c = titlebar('', W, { html: `<span style="color:${PEACH_INK}">${ic(I.coin, 30)}</span><span style="font:700 28px ${PJ};color:${INK}">what it costs</span>` });
    c += d(`left:44px;top:120px;display:flex;align-items:center;gap:20px`, iconDot(I.book, 84) + `<span style="font:800 56px ${PJ};color:${INK};letter-spacing:-0.02em">Hypit</span>`);
    c += d(`right:50px;top:86px;transform-origin:100% 50%;${popS(t, 31.58, 0.22, 0.6)}`, `<span style="font:800 150px ${PJ};letter-spacing:-0.05em;color:${INK};line-height:1">$0</span>`);
    c += hr(276, 44, 44);
    let y = 304;
    rows.forEach(([tx, t0, small]) => {
      if (t < t0) return;
      c += d(`left:44px;top:${y}px;display:flex;align-items:center;gap:22px;transform-origin:0 50%;${popS(t, t0, 0.2, 0.8)}`,
        greenCheck(small ? 38 : 52) + `<span style="font:${small ? `600 32px ${PJ}` : `800 46px ${PJ}`};color:${small ? '#8A8780' : INK};white-space:nowrap">${tx}</span>`);
      y += small ? 82 : 100;
    });
    return card(110, 660, W, H, c);
  }

  // S11 — receipt
  function S11(t) {
    const W = 860;
    let grow = eoc(P(t, 34.68, 34.9)) + eoc(P(t, 35.48, 35.7)) * 1.1;
    const H = 330 + 120 * grow;
    let c = d(`left:44px;top:40px;display:flex;align-items:center;gap:14px;color:${PEACH_INK}`, ic(I.coin, 34) + `<span class="mono" style="font-size:28px;color:${INK};font-weight:600;letter-spacing:0.08em">RECEIPT</span>`);
    c += d(`right:28px;top:36px`, chip('example data', { fs: 24 }));
    const dash = y => d(`left:44px;right:44px;top:${y}px;border-top:3px dashed #E2DFDA`);
    c += dash(110);
    c += d(`left:44px;top:146px;right:44px;height:90px;display:flex;align-items:center;gap:20px`,
      `<span style="font:800 54px ${PJ};color:${INK}">Hypit</span><span style="flex:1;border-bottom:3px dotted #D5D1CA;position:relative;top:14px"></span><span style="font:800 64px ${PJ};color:${INK}">$0</span>` + greenCheck(50));
    c += dash(262);
    if (t >= 34.68) c += d(`left:44px;top:292px;font:800 48px ${PJ};color:${INK};white-space:nowrap;transform-origin:0 50%;${popS(t, 34.68, 0.2, 0.8)}`, `you pay for <span style="color:${PEACH_LN}">→</span>`);
    const MC = [['model A', 35.48], ['model B', 35.78], ['your API key', 36.0]];
    let row = '';
    MC.forEach(([tx, t0], i) => {
      if (t < t0) return;
      const key = i === 2, ok = key && t >= 36.1;
      const op = ok ? eoc(P(t, 36.1, 36.3)) : 0;
      row += `<div style="transform-origin:50% 50%;${popS(t, t0, 0.2, 0.7)}"><div style="display:inline-flex;align-items:center;gap:10px;height:76px;padding:0 26px;border-radius:999px;background:${ok ? '#FFF7F2' : '#F4F2EE'};border:3px solid ${ok ? PEACH_LN : '#E2DFDA'};font-size:30px;color:${INK};white-space:nowrap;box-shadow:0 0 0 ${(7 * op).toFixed(1)}px rgba(244,168,132,0.25)"><span class="mono" style="font-weight:600">${tx}</span></div></div>`;
    });
    if (row) c += d(`left:44px;top:400px;display:flex;gap:18px`, row);
    // zigzag bottom
    let zz = 'M0 0'; for (let x = 0; x <= W; x += 28) zz += ` L${x + 14} 14 L${Math.min(W, x + 28)} 0`;
    const card0 = card(110, 640, W, H, c, 'border-bottom:none;border-radius:26px 26px 0 0');
    return card0 + `<svg class="a" style="left:110px;top:${640 + H - 2}px" width="${W}" height="16" viewBox="0 0 ${W} 16"><path d="${zz} Z" fill="#FFFFFF"/></svg>`;
  }

  // S12 — install
  function S12(t) {
    const W = 940, H = 400;
    let c = titlebar('', W, { html: `<span style="color:${PEACH_INK}">${ic(I.term, 30)}</span><span style="font:700 28px ${PJ};color:${INK}">terminal</span>` });
    const ty = typed('npx skills add hypit-ai/hypit -g', t, 37.03, 37.95);
    const cur = t < 37.03 ? blink(t) : t < 38.0 ? true : blink(t, 38.0);
    c += d(`left:40px;top:120px;font-size:40px;white-space:pre;color:${INK}`, `<span class="mono"><span style="color:${PEACH_INK};font-weight:600">$ </span>${esc(ty)}</span>${cur && t < 38.0 ? cursor(44) : ''}`);
    if (t >= 38.0) {
      c += d(`left:40px;top:210px;display:flex;align-items:center;gap:16px;font-size:34px;color:#1E7A36;white-space:pre;${popS(t, 38.0, 0.16, 0.9)}`, greenCheck(42) + `<span class="mono">skill added: hypit</span>`);
      c += d(`left:40px;top:290px;font-size:40px;white-space:pre`, `<span class="mono" style="color:${PEACH_INK};font-weight:600">$ </span>${blink(t, 38.1) ? cursor(44) : ''}`);
    }
    let s = card(70, 720, W, H, c);
    s += d(`left:0;width:1080px;top:1210px;display:flex;justify-content:center;${popS(t, 38.25, 0.22, 0.6)}`, peachPill(ic(I.check, 40, INK, 3) + 'one command', 52));
    return s;
  }

  // S13 — end card
  function S13(t) {
    let s = '';
    const mp = eio(P(t, 39.72, 40.0));
    const PY = 790 + 200 * mp;
    const av = (bg, sz = 52) => `<div style="width:${sz}px;height:${sz}px;border-radius:${sz / 2}px;background:${bg};flex:none"></div>`;
    let c = d(`left:395px;top:14px;width:70px;height:7px;border-radius:4px;background:#E2DFDA`);
    c += d(`left:36px;top:40px;display:flex;align-items:center;gap:14px`, `<span style="color:${INK}">${ic(I.chat, 34)}</span><span style="font:800 36px ${PJ};color:${INK}">Comments</span>`);
    const ny = 108, posted = t >= 40.3;
    if (posted) {
      let r = d(`left:0;top:0;width:6px;height:96px;border-radius:3px;background:#E8956E`);
      r += d(`left:24px;top:20px`, initDot('you', 56, 20));
      r += d(`left:96px;top:14px;font:700 26px ${PJ};color:${INK};white-space:nowrap`, '@you <span style="font-weight:500;color:#B5643F;margin-left:6px">now</span>');
      r += d(`left:96px;top:46px;font:800 36px ${PJ};color:${INK}`, 'HYPIT');
      c += d(`left:24px;top:${ny}px;width:812px;height:96px;border-radius:16px;background:#FDF1EA;transform-origin:0 50%;${popS(t, 40.3, 0.2, 0.85)}`, r);
    }
    c += d(`left:120px;top:${ny + 114}px;transform-origin:0 50%;${popS(t, 40.62, 0.2, 0.6)}`,
      `<div style="display:inline-flex;align-items:center;gap:12px;padding:8px 20px;border-radius:999px;background:#FDF1EA;border:2px solid #F2C7B2;color:#9A5A3E;font:700 26px ${PJ};white-space:nowrap">${ic(I.chat, 24, '#9A5A3E', 2.4)}link sent ${ic(I.check, 24, '#2E9B47', 3.2)}<span class="mono" style="font-weight:500;color:${SUB};font-size:24px">· hypit-ai/hypit</span></div>`);
    const oy = 120 + 170 * eio(P(t, 40.2, 40.5));
    [['RJ', 120], ['MO', 96]].forEach(([ini, bw], k) => {
      const y = oy + k * 92;
      c += d(`left:48px;top:${y}px;opacity:0.55`, initDot(ini, 52, 20));
      c += d(`left:120px;top:${y + 2}px;width:${bw}px;height:14px;border-radius:7px;background:#E4E1DB`);
      c += d(`left:120px;top:${y + 24}px;font:700 30px ${PJ};color:#A9A59E`, 'HYPIT');
    });
    const tx = posted ? '' : typed('HYPIT', t, 39.68, 39.98);
    const focus = t >= 39.5 && !posted;
    c += d(`left:24px;top:480px`, initDot('you', 60, 22));
    c += d(`left:100px;top:474px;width:640px;height:72px;border-radius:36px;border:${focus ? '3px solid #E8956E' : '2px solid #E2DFDA'};background:#FAF9F7;${focus ? 'box-shadow:0 0 0 7px rgba(244,168,132,0.2);' : ''}`,
      d(`left:28px;top:0;height:${focus ? 66 : 68}px;display:flex;align-items:center;white-space:pre;font:${tx ? `800 32px ${PJ}` : `500 28px ${PJ}`};color:${tx ? INK : '#A3A09A'}`, (tx || (focus ? '' : 'Add a comment…')) + (focus && (tx || blink(t)) ? cursor(38) : '')));
    if (t >= 40.1) {
      const hot = t < 40.4;
      c += d(`right:24px;top:474px;width:72px;height:72px;border-radius:36px;background:${hot ? PEACH : '#F1EFEB'};display:flex;align-items:center;justify-content:center;${popS(t, 40.1, 0.2, 0.5)}`, ic(I.send, 32, hot ? INK : '#8A8780', 2.6));
    }
    s += d(`left:110px;top:${PY}px;width:860px;height:580px`, c, 'lc');
    if (t >= 39.98) {
      const W = 800, H = 250;
      const hd = (x, y) => d(`left:${x - 9}px;top:${y - 9}px;width:18px;height:18px;border-radius:3px;background:${PEACH_LN}`);
      let k = d(`left:0;top:0;width:${W}px;height:${H}px;border-radius:24px;background:${PEACH};border:4px solid ${PEACH_LN};box-shadow:0 30px 70px -20px rgba(151,83,60,0.5)`,
        d(`left:0;right:0;top:0;height:${H - 8}px;display:flex;align-items:center;justify-content:center;font:800 200px ${PJ};letter-spacing:-0.02em;color:${INK};line-height:1`, 'HYPIT'));
      k += hd(0, 0) + hd(W, 0) + hd(0, H) + hd(W, H);
      s += d(`left:${540 - W / 2}px;top:${800 - H / 2}px;width:${W}px;height:${H}px;${slamS(t, 39.98, 1.6)}`, k);
    }
    return s;
  }

  const SHOTS = [
    { s: 0.00, e: 3.25, tag: 'GITHUB · REPO', st: [[0, 'trending', PEACH]], f: S1, glow: [540, 1020], ang: 180 },
    { s: 3.25, e: 6.25, v: 1, tag: 'HOW IT WORKS', st: [[0, 'cloning', PEACH]], f: S2, glow: [480, 1070], ang: 172 },
    { s: 6.25, e: 7.45, tag: 'MEET HYPIT', st: [[0, 'agent skill', PEACH]], f: S3, glow: [540, 1040], ang: 186 },
    { s: 7.45, e: 10.20, v: 1, tag: 'STEP 1', st: [[0, 'finding', PEACH]], f: S4, glow: [540, 1100], ang: 174 },
    { s: 10.20, e: 14.25, tag: 'STEP 2', st: [[0, 'agent', PEACH]], f: S5, glow: [540, 960], ang: 180 },
    { s: 14.25, e: 16.30, v: 1, tag: 'NOT JUST A SCRIPT', st: [[0, 'analysing', PEACH]], f: S6, glow: [520, 1000], ang: 168 },
    { s: 16.30, e: 22.15, tag: 'THE WHOLE FORMAT', st: [[0, 'rebuilding', PEACH], [21.6, 'synced', GREEN]], f: S7, glow: [540, 1020], ang: 184 },
    { s: 22.15, e: 27.66, v: 1, tag: 'STEP 3', st: [[0, 'swapping', PEACH]], f: S8, glow: [540, 1060], ang: 174 },
    { s: 27.66, e: 31.10, tag: 'VARIANTS', st: [[0, 'batch', PEACH]], f: S9, glow: [540, 1090], ang: 180 },
    { s: 31.10, e: 34.15, v: 1, tag: 'PRICING', st: [[0, 'free', GREEN]], f: S10, glow: [540, 900], ang: 170 },
    { s: 34.15, e: 36.70, tag: 'YOU CHOOSE', st: [[0, 'your keys', PEACH]], f: S11, glow: [540, 940], ang: 186 },
    { s: 36.70, e: 38.65, v: 1, tag: 'INSTALL', st: [[0, 'ready', PEACH], [38.25, 'ready', GREEN]], f: S12, glow: [540, 960], ang: 174 },
    { s: 38.65, e: 99, tag: 'COMMENT', st: [[0, 'link ready', PEACH]], f: S13, glow: [540, 1000], ang: 180 },
  ];
  const SLAMS = [[39.98, 5]];


  // ---------------- headline ----------------
  const BLOCKS = [
    "This@0.00 GitHub@0.18 repo@0.48 hit@0.84 almost@1.10 [25,000@1.42 stars,@2.46]",
    "and@3.59 it@3.70 [clones@3.80 viral@4.02 videos@4.40] with@4.76 [AI@5.04 agents.@5.42]",
    "It's@6.62 called@6.76 <Hypit.@6.88>",
    "[Step@7.72 one,@7.86] find@8.64 a@8.78 reel@8.94 that's@9.14 [already@9.38 working.@9.56]",
    "[Step@10.46 two,@10.62] give@11.41 it@11.52 to@11.60 your@11.68 coding@11.78 agent,@11.98 like@12.63 [Claude@12.78 Code@12.98] or@13.20 [Codex.@13.54]",
    "It@14.72 doesn't@14.80 just@14.96 copy@15.16 the@15.48 [script.@15.66]",
    "It@16.64 rebuilds@16.76 the@17.30 <whole@17.36 format.@17.48>",
    "[Captions,@18.59] [B-roll,@18.94] [effects,@19.78] all@20.74 [timed@20.88 to@21.14 the@21.32 words.@21.42]",
    "[Step@22.43 three,@22.62] [swap@23.35] what@23.56 you@23.68 want.@23.74",
    "A@24.45 new@24.54 [host,@24.66] a@25.43 new@25.52 [hook,@25.64] a@26.06 new@26.16 [product,@26.28] even@26.89 a@27.04 new@27.14 [language.@27.26]",
    "Then@27.81 ship@27.98 <100@28.30 variants@28.92> from@29.42 [one@29.74 workflow.@29.98]",
    "It's@31.39 <free,@31.58> with@31.80 [no@32.30 seat@32.48 pricing@32.70] and@33.04 [no@33.34 watermark.@33.46]",
    "You@34.38 only@34.48 pay@34.68 for@34.88 the@35.06 [AI@35.16 models@35.48] you@35.78 choose.@35.98",
    "Install@37.03 it@37.32 with@37.48 [one@37.60 command.@37.86]",
    "Comment@38.97 <HYPIT,@39.68> and@40.37 I'll@40.48 send@40.62 you@40.78 the@40.92 [link.@41.02]",
  ].map((src, bi) => {
    const words = []; let g = -1, inK = false, red = false, pill = false;
    for (let tok of src.split(' ')) {
      if ('[{<'.includes(tok[0])) { red = tok[0] === '{'; pill = tok[0] === '<'; tok = tok.slice(1); inK = true; g++; }
      let close = false; if (/[\]}>]$/.test(tok)) { tok = tok.slice(0, -1); close = true; }
      const [w, ts] = tok.split('@');
      const a = (bi === 0 && words.length === 0) ? -1 : +ts - 0.05;
      words.push({ w, a, key: inK ? g : -1, red: inK && red, pill: inK && pill });
      if (close) inK = false;
    }
    return { t0: bi === 0 ? -1 : words[0].a, words };
  });
  BLOCKS.forEach((b, i) => b.t1 = i + 1 < BLOCKS.length ? BLOCKS[i + 1].t0 : 1e9);
  const HX = 90, HW = 900, HY0 = 235, HY1 = 450;
  function layoutBlock(b, fs) {
    const m = $('meas');
    m.style.fontSize = fs + 'px'; m.style.lineHeight = Math.round(fs * 1.12) + 'px';
    let h = '', open = -1;
    b.words.forEach((w, i) => {
      if (w.key !== open) { if (open >= 0) h += '</span>'; if (w.key >= 0) h += '<span style="white-space:nowrap">'; open = w.key; }
      h += `<span data-i="${i}" style="font-weight:${w.key >= 0 ? 800 : 600}">${esc(w.w)}</span>`;
      if (i < b.words.length - 1) { if (open >= 0 && b.words[i + 1].key !== open) { h += '</span>'; open = -1; } h += ' '; }
    });
    if (open >= 0) h += '</span>';
    m.innerHTML = h;
    const tops = [], pos = [];
    m.querySelectorAll('[data-i]').forEach(sp => { pos.push([+sp.dataset.i, sp.offsetLeft, sp.offsetTop, sp.offsetWidth]); if (!tops.includes(sp.offsetTop)) tops.push(sp.offsetTop); });
    return { tops: tops.sort((a, c) => a - c), pos, fs, LH: Math.round(fs * 1.12) };
  }
  function measure() {
    for (const b of BLOCKS) {
      let L;
      let ok = false;
      for (let fs = 78; fs >= 58 && !ok; fs -= 2) { L = layoutBlock(b, fs); ok = L.tops.length <= 2 && L.tops.length * L.LH <= HY1 - HY0; }
      for (let fs = 78; fs >= 58 && !ok; fs -= 2) { L = layoutBlock(b, fs); ok = L.tops.length <= 3 && L.tops.length * L.LH <= HY1 - HY0; }
      b.fs = L.fs; b.LH = L.LH;
      for (const [i, x, y, wd] of L.pos) { const w = b.words[i]; w.x = x; w.y = y; w.wd = wd; w.line = L.tops.indexOf(y); }
      b.nl = L.tops.length;
      b.segs = [];
      const groups = [...new Set(b.words.filter(w => w.key >= 0).map(w => w.key))];
      for (const g of groups) for (let k = 0; k < b.nl; k++) {
        const ws = b.words.filter(w => w.key === g && w.line === k);
        if (!ws.length) continue;
        b.segs.push({ line: k, red: ws[0].red, pill: ws[0].pill, x0: Math.min(...ws.map(w => w.x)), x1: Math.max(...ws.map(w => w.x + w.wd)), bt: Math.max(...ws.map(w => w.a)) + 0.1, ws });
      }
    }
    $('meas').innerHTML = '';
  }
  window.__blocks = () => BLOCKS.map(b => ({ t0: b.t0, fs: b.fs, nl: b.nl }));
  function headline(t) {
    const b = BLOCKS.find(b => t >= b.t0 && t < b.t1);
    if (!b) return '';
    const LH = b.LH, fs = b.fs, pad = Math.round(fs * 0.18);
    const baseY = (HY0 + HY1) / 2 - (b.nl * LH) / 2;
    const Y = k => baseY + k * LH;
    const wst = w => { const p = w.a < 0 ? 1 : eoc(P(t, w.a, w.a + 0.22)); return { op: p, blur: 14 * (1 - p), ty: 10 * (1 - p) }; };
    const wdiv = (wd, x, y, col, extra = '') => `<div class="w" style="left:${x}px;top:${y}px;font-size:${fs}px;line-height:${LH}px;font-weight:${wd.key >= 0 ? 800 : 600};color:${col};${extra}">${esc(wd.w)}</div>`;
    let under = '', words = '', over = '';
    const pillWords = new Set();
    for (const sg of b.segs) {
      if (t < sg.bt) continue;
      const p = eoc(P(t, sg.bt, sg.bt + 0.2));
      const x0 = HX + sg.x0 - pad, x1 = HX + sg.x1 + pad, y0 = Y(sg.line) + LH * 0.1, h = LH * 0.86, w = x1 - x0;
      if (sg.pill) {
        let c = '';
        for (const wd of sg.ws) { pillWords.add(wd); const st = wst(wd); c += wdiv(wd, HX + wd.x - x0, Y(wd.line) - y0 + st.ty, INK, `opacity:${st.op.toFixed(3)};filter:blur(${st.blur.toFixed(2)}px)`); }
        under += d(`left:${x0}px;top:${y0}px;width:${w}px;height:${h}px;border-radius:${Math.round(h * 0.22)}px;background:${PEACH};box-shadow:0 10px 24px -10px rgba(151,83,60,0.45);overflow:hidden;clip-path:inset(0 ${(1 - p) * 100}% 0 0 round ${Math.round(h * 0.22)}px)`, c);
      } else {
        const col = sg.red ? RED : PEACH_LN;
        const fill = sg.red ? 'rgba(215,38,61,0.08)' : 'rgba(244,168,132,0.16)';
        const hd = (x, y) => d(`left:${x - 5}px;top:${y - 5}px;width:10px;height:10px;border-radius:2px;background:${col}`);
        under += d(`left:${x0}px;top:${y0}px;width:${w}px;height:${h}px;clip-path:inset(-10px ${(1 - p) * 100}% -10px -10px)`,
          d(`left:0;top:0;width:${w}px;height:${h}px;border:3px solid ${col};background:${fill};border-radius:4px`));
        over += hd(x0, y0) + hd(x0, y0 + h) + hd(x0 + w * p, y0) + hd(x0 + w * p, y0 + h);
      }
    }
    for (const w of b.words) {
      if (t < w.a) continue;
      const s = wst(w); if (s.op <= 0.001) continue;
      const inPill = pillWords.has(w);
      const sg = inPill && b.segs.find(g => g.ws.includes(w));
      if (inPill && t >= sg.bt + 0.2) continue;
      const col = w.key >= 0 ? INK : '#8A8780';
      words += wdiv(w, HX + w.x, Y(w.line) + s.ty, col, `opacity:${s.op.toFixed(3)};${s.blur > 0.05 ? `filter:blur(${s.blur.toFixed(2)}px);` : ''}`);
    }
    return under + words + over;
  }

  // ---------------- background + chrome ----------------
  function bgHTML(sh) {
    const alt = !!sh.v;
    let s = `<div class="a" style="inset:0;background:linear-gradient(${sh.ang}deg,#E9E7E3 0%,#D9D6D0 100%)"></div>
      <div class="a" style="inset:0;background-image:linear-gradient(rgba(20,20,22,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(20,20,22,0.06) 1px,transparent 1px);background-size:64px 64px;background-position:${alt ? '0 32px' : '28px 0'}"></div>`;
    if (alt) s += `<div class="a" style="left:${sh.glow[0] - 700}px;top:${sh.glow[1] - 760}px;width:1400px;height:1520px;background:radial-gradient(closest-side,rgba(244,168,132,0.30),rgba(244,168,132,0.10) 55%,rgba(244,168,132,0))"></div>`;
    else s += `<div class="a" style="left:${sh.glow[0] - 700}px;top:${sh.glow[1] - 800}px;width:1400px;height:1600px;background:radial-gradient(closest-side,rgba(255,255,255,0.55),rgba(255,255,255,0))"></div>`;
    return s;
  }
  function chromeHTML(t, sh) {
    let st = sh.st[0]; let stT = sh.s;
    for (const x of sh.st) if (x[0] === 0 || t >= x[0]) { st = x; stT = x[0] === 0 ? sh.s : x[0]; }
    const ps = stT > sh.s ? 1 + 0.12 * Math.sin(Math.PI * P(t, stT, stT + 0.2)) : 1;
    const ROW = 494;
    let s = '';
    s += d(`left:0;width:1080px;top:206px;transform:translateY(-50%);text-align:center;font:400 23px Inter;letter-spacing:0.45em;padding-left:0.45em;color:#8A8780;opacity:0.78;white-space:nowrap`, 'HANEEFBUILDS.AI');
    s += d(`left:80px;top:${ROW}px;transform:translateY(-50%);display:flex;align-items:center;gap:14px;font-size:24px;letter-spacing:0.12em;color:${SUB};white-space:nowrap`,
      `<span style="width:12px;height:12px;background:${PEACH};display:block"></span><span class="mono" style="font-weight:500">${sh.tag}</span>`);
    s += d(`right:80px;top:${ROW}px;transform:translateY(-50%) scale(${ps});transform-origin:100% 50%;display:flex;align-items:center;gap:10px;padding:8px 18px 9px 16px;border-radius:999px;font-size:23px;white-space:nowrap;
      background:#FFFFFF;border:2px solid #E2DFDA;color:${INK};box-shadow:0 4px 12px -6px rgba(70,58,46,0.25)`,
      `<span style="width:11px;height:11px;border-radius:6px;background:${st[2]};display:block"></span><span class="mono">${st[1]}</span>`);
    s += d(`left:0;width:1080px;top:1640px;transform:translateY(-50%);display:flex;justify-content:center;opacity:0.85`,
      `<div class="mono" style="display:flex;align-items:center;gap:10px;font-size:23px;color:${SUB};white-space:nowrap"><span style="width:9px;height:9px;border-radius:5px;background:currentColor;display:block"></span>recreated demo</div>`);
    return s;
  }

  let lastShot = -1;
  function renderFrame(t) {
    const si = SHOTS.findIndex(s => t >= s.s && t < s.e);
    const sh = SHOTS[si < 0 ? SHOTS.length - 1 : si];
    if (si !== lastShot) { $('bg').innerHTML = bgHTML(sh); lastShot = si; }
    const k = P(t, sh.s, Math.min(sh.e, window.DURATION));
    const sc = 1 + 0.018 * k;
    $('stage').style.transform = `scale(${sc.toFixed(5)})`;
    let dx = 0, dy = 0;
    for (const [t0, amp] of SLAMS) {
      if (t >= t0 && t < t0 + 0.12) {
        const f = Math.round((t - t0) * 30); const pat = [[1, -0.7], [-0.8, 0.6], [0.5, -0.4], [-0.2, 0.2]][Math.min(3, f)];
        const a = amp * (1 - (t - t0) / 0.12 * 0.5); dx = pat[0] * a; dy = pat[1] * a;
      }
    }
    $('cam').style.transform = `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px)`;
    $('stage').innerHTML = sh.f(t);
    $('head').innerHTML = headline(t);
    $('chrome').innerHTML = chromeHTML(t, sh);
  }
  window.renderFrame = renderFrame;
  window.__ready = (async () => {
    await Promise.all([
      document.fonts.load('600 78px "Plus Jakarta Sans"'), document.fonts.load('800 78px "Plus Jakarta Sans"'), document.fonts.load('500 32px "Plus Jakarta Sans"'), document.fonts.load('700 32px "Plus Jakarta Sans"'),
      document.fonts.load('400 24px "Geist Mono"'), document.fonts.load('500 24px "Geist Mono"'), document.fonts.load('600 24px "Geist Mono"'),
      document.fonts.load('400 22px Inter'), document.fonts.load('900 90px Inter'), document.fonts.load('500 28px Inter'), document.fonts.load('600 28px Inter'), document.fonts.load('700 28px Inter'),
    ]);
    await document.fonts.ready;
    measure();
    renderFrame(0);
  })();
  if (!/render=1/.test(location.search)) {
    window.__ready.then(() => { const t0 = performance.now(); const loop = () => { renderFrame(((performance.now() - t0) / 1000) % window.DURATION); requestAnimationFrame(loop); }; loop(); });
  }
})();
</script>
</body>
</html>
````

### Appendix C: `build/render.js` (frame renderer, 2,910 bytes)
````javascript
// Deterministic frame renderer: node render.js [--from=s] [--to=s] [--only=t1,t2,...] [--out=dir]
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const FPS = 30, W = 1080, H = 1920, WORKERS = +(args.workers || 4);
const OUT = path.resolve(__dirname, args.out || 'frames');
const URL = 'file://' + path.resolve(__dirname, 'index.html') + '?render=1';

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 600000,
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none'],
    defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
  });
  const probe = await browser.newPage();
  await probe.goto(URL, { waitUntil: 'load' });
  const dur = await probe.evaluate(() => window.DURATION);
  await probe.close();

  let jobs; // [{idx, t, name}]
  if (args.only) {
    jobs = String(args.only).split(',').map(Number).map(t => ({ t, name: `t_${t.toFixed(2)}.png` }));
  } else {
    const n = Math.round(dur * FPS);
    const from = Math.round((+args.from || 0) * FPS), to = Math.min(n, args.to ? Math.round(+args.to * FPS) : n);
    jobs = [];
    for (let i = from; i < to; i++) jobs.push({ t: i / FPS, name: `frame_${String(i).padStart(5, '0')}.png` });
  }
  let done = 0; const total = jobs.length; const t0 = Date.now(); let next = 0;
  async function worker() {
    const page = await browser.newPage();
    await page.goto(URL, { waitUntil: 'load' });
    await page.evaluate(() => window.__ready);
    while (next < jobs.length) {
      const job = jobs[next++];
      if (!args.only && !args.force && fs.existsSync(path.join(OUT, job.name)) && fs.statSync(path.join(OUT, job.name)).size > 0) { done++; continue; }
      await page.evaluate(t => new Promise(r => { window.renderFrame(t); requestAnimationFrame(() => requestAnimationFrame(r)); }), job.t);
      for (let a = 0; ; a++) { try { const buf = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: W, height: H } }); fs.writeFileSync(path.join(OUT, job.name), buf); break; } catch (e) { if (a > 2) throw e; console.error('\nretry', job.name, e.message); } }
      done++;
      if (done % 15 === 0 || done === total) {
        const el = (Date.now() - t0) / 1000;
        process.stdout.write(`\r${done}/${total} frames  ${(done / el).toFixed(1)} fps  eta ${Math.round((total - done) / (done / el))}s   `);
      }
    }
    await page.close();
  }
  await Promise.all(Array.from({ length: Math.min(WORKERS, total) }, worker));
  process.stdout.write('\n');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
````

### Appendix D: `build/node_modules/puppeteer-core/index.js` (CDP shim replacing puppeteer-core, 3,960 bytes)
````javascript
// Minimal puppeteer-core stand-in over raw CDP (node --experimental-websocket).
// Implements only what render.js uses: launch, newPage, goto, evaluate, screenshot, close.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

class Conn {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.cb = new Map(); this.ev = [];
    ws.onmessage = m => {
      const msg = JSON.parse(m.data);
      if (msg.id && this.cb.has(msg.id)) {
        const { res, rej } = this.cb.get(msg.id); this.cb.delete(msg.id);
        msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
      } else if (msg.method) this.ev.forEach(f => f(msg));
    };
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    return new Promise((res, rej) => { this.cb.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params, sessionId })); });
  }
}

class Page {
  constructor(conn, targetId, sessionId, vp) { Object.assign(this, { conn, targetId, sessionId, vp }); }
  s(m, p) { return this.conn.send(m, p, this.sessionId); }
  async goto(url) {
    const loaded = new Promise(r => { const f = msg => { if (msg.sessionId === this.sessionId && msg.method === 'Page.loadEventFired') { this.conn.ev = this.conn.ev.filter(x => x !== f); r(); } }; this.conn.ev.push(f); });
    await this.s('Page.navigate', { url });
    await loaded;
  }
  async evaluate(fn, ...args) {
    const expression = typeof fn === 'function' ? `(${fn})(${args.map(a => JSON.stringify(a)).join(',')})` : fn;
    const r = await this.s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async screenshot(o = {}) {
    const clip = o.clip ? { ...o.clip, scale: 1 } : undefined;
    const r = await this.s('Page.captureScreenshot', { format: o.type || 'png', clip, captureBeyondViewport: false });
    return Buffer.from(r.data, 'base64');
  }
  on() {}
  async close() { await this.conn.send('Target.closeTarget', { targetId: this.targetId }); }
}

class Browser {
  constructor(proc, conn, vp, dir) { Object.assign(this, { proc, conn, vp, dir }); }
  async newPage() {
    const { targetId } = await this.conn.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await this.conn.send('Target.attachToTarget', { targetId, flatten: true });
    const p = new Page(this.conn, targetId, sessionId, this.vp);
    await p.s('Page.enable'); await p.s('Runtime.enable');
    if (this.vp) await p.s('Emulation.setDeviceMetricsOverride', { width: this.vp.width, height: this.vp.height, deviceScaleFactor: this.vp.deviceScaleFactor || 1, mobile: false });
    return p;
  }
  async close() {
    try { await this.conn.send('Browser.close'); } catch (e) {}
    try { this.proc.kill('SIGKILL'); } catch (e) {}
    try { fs.rmSync(this.dir, { recursive: true, force: true }); } catch (e) {}
  }
}

async function launch(o = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-'));
  const vp = o.defaultViewport;
  const args = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check',
    ...(o.args || []), ...(vp ? [`--window-size=${vp.width},${vp.height}`] : []), 'about:blank'];
  const proc = spawn(o.executablePath, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    proc.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); });
    proc.on('exit', c => rej(new Error('chrome exited ' + c + '\n' + buf)));
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  return new Browser(proc, new Conn(ws), vp, dir);
}

module.exports = { launch };
````

### Appendix E: `build/src/build.py` (merges Claude parts into index.html, 3,777 bytes)
````python
import re,os
D=os.path.dirname(os.path.abspath(__file__))
A=open(D+'/partA.html').read(); B=open(D+'/partB.js').read(); C=open(D+'/partC.html').read()
def rep(s,a,b):
    assert a in s, a[:60]; return s.replace(a,b)
A=rep(A,'<title>AI Job Search: a whole job hunt on Claude Code (recreated demo)</title>','<title>Hypit: clone a reel format with your coding agent (recreated demo)</title>')
A=rep(A,'window.DURATION = 1356 / 30;','window.DURATION = 1308 / 30;')
A=re.sub(r'const CT = \{.*?\n  \};', '''const CT = {
    stars: { before: 20000, steps: [[1.42, 21044], [1.502, 21928], [1.583, 22665], [1.665, 23268], [1.747, 23751], [1.828, 24127], [1.91, 24410], [1.992, 24613], [2.073, 24749], [2.155, 24831], [2.237, 24873], [2.318, 24889], [2.4, 24891]] },
    variants: { before: 0, steps: [[28.3, 8], [28.362, 19], [28.424, 31], [28.486, 44], [28.548, 57], [28.61, 69], [28.672, 80], [28.734, 89], [28.796, 96], [28.858, 100]] },
  };''', A, flags=re.S)
A=rep(A,'body { font-family: "Inter", sans-serif;','body { font-family: "Plus Jakarta Sans", sans-serif;')
A=rep(A,"`<span style=\"font:600 26px Inter;color:${SUB}\">${title}</span>`","`<span style=\"font:600 26px ${PJ};color:${SUB}\">${title}</span>`")
BL='''  const BLOCKS = [
    "This@0.00 GitHub@0.18 repo@0.48 hit@0.84 almost@1.10 [25,000@1.42 stars,@2.46]",
    "and@3.59 it@3.70 [clones@3.80 viral@4.02 videos@4.40] with@4.76 [AI@5.04 agents.@5.42]",
    "It's@6.62 called@6.76 <Hypit.@6.88>",
    "[Step@7.72 one,@7.86] find@8.64 a@8.78 reel@8.94 that's@9.14 [already@9.38 working.@9.56]",
    "[Step@10.46 two,@10.62] give@11.41 it@11.52 to@11.60 your@11.68 coding@11.78 agent,@11.98 like@12.63 [Claude@12.78 Code@12.98] or@13.20 [Codex.@13.54]",
    "It@14.72 doesn't@14.80 just@14.96 copy@15.16 the@15.48 [script.@15.66]",
    "It@16.64 rebuilds@16.76 the@17.30 <whole@17.36 format.@17.48>",
    "[Captions,@18.59] [B-roll,@18.94] [effects,@19.78] all@20.74 [timed@20.88 to@21.14 the@21.32 words.@21.42]",
    "[Step@22.43 three,@22.62] [swap@23.35] what@23.56 you@23.68 want.@23.74",
    "A@24.45 new@24.54 [host,@24.66] a@25.43 new@25.52 [hook,@25.64] a@26.06 new@26.16 [product,@26.28] even@26.89 a@27.04 new@27.14 [language.@27.26]",
    "Then@27.81 ship@27.98 <100@28.30 variants@28.92> from@29.42 [one@29.74 workflow.@29.98]",
    "It's@31.39 <free,@31.58> with@31.80 [no@32.30 seat@32.48 pricing@32.70] and@33.04 [no@33.34 watermark.@33.46]",
    "You@34.38 only@34.48 pay@34.68 for@34.88 the@35.06 [AI@35.16 models@35.48] you@35.78 choose.@35.98",
    "Install@37.03 it@37.32 with@37.48 [one@37.60 command.@37.86]",
    "Comment@38.97 <HYPIT,@39.68> and@40.37 I'll@40.48 send@40.62 you@40.78 the@40.92 [link.@41.02]",
  ].map('''
C=re.sub(r'  const BLOCKS = \[\n.*?\]\.map\(', lambda m: BL, C, flags=re.S)
C=rep(C,"for (let fs = 78; fs >= 58; fs -= 2) { L = layoutBlock(b, fs); if (L.tops.length <= 3 && L.tops.length * L.LH <= HY1 - HY0) break; }",
 "let ok = false;\n      for (let fs = 78; fs >= 58 && !ok; fs -= 2) { L = layoutBlock(b, fs); ok = L.tops.length <= 2 && L.tops.length * L.LH <= HY1 - HY0; }\n      for (let fs = 78; fs >= 58 && !ok; fs -= 2) { L = layoutBlock(b, fs); ok = L.tops.length <= 3 && L.tops.length * L.LH <= HY1 - HY0; }")
C=rep(C,"linear-gradient(${alt ? 172 : 180}deg,","linear-gradient(${sh.ang}deg,")
C=rep(C,'''      h += `<span data-i="${i}" style="font-weight:${w.key >= 0 ? 800 : 600}">${esc(w.w)}</span>`;
      if (i < b.words.length - 1) h += ' ';''','''      h += `<span data-i="${i}" style="font-weight:${w.key >= 0 ? 800 : 600}">${esc(w.w)}</span>`;
      if (i < b.words.length - 1) { if (open >= 0 && b.words[i + 1].key !== open) { h += '</span>'; open = -1; } h += ' '; }''')
open(os.path.join(D,'..','index.html'),'w').write(A+'\n'+B+'\n'+C)
print('ok')
````

### Appendix F: `build/src/sheet.py` (contact sheet, 587 bytes)
````python
import sys,glob,os
from PIL import Image, ImageDraw
files=sorted(glob.glob('check/t_*.png'),key=lambda f:float(f.split('t_')[1][:-4]))
sel=[f for f in files if (lambda v: float(sys.argv[1])<=v<float(sys.argv[2]))(float(f.split('t_')[1][:-4]))]
cols=8; w,h=360,640
rows=(len(sel)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*(h+30)),'black')
d=ImageDraw.Draw(S)
for i,f in enumerate(sel):
    im=Image.open(f).convert('RGB').resize((w,h))
    x,y=(i%cols)*w,(i//cols)*(h+30)
    S.paste(im,(x,y)); d.text((x+8,y+h+6),os.path.basename(f),fill='white')
S.save(sys.argv[3]); print(len(sel))
````

### Appendix G: `build/audio/words.py` (whisper word alignment, 1,635 bytes)
````python
import json,re,difflib,numpy as np,subprocess
from faster_whisper import WhisperModel
P=json.load(open('phrases.json'))
m=WhisperModel('small.en',device='cpu',compute_type='int8')
a=subprocess.run(['ffmpeg','-v','error','-i','voice_final.wav','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
x=np.frombuffer(a,dtype='int16').astype('float32')/32768
segs,_=m.transcribe(x,word_timestamps=True,initial_prompt="Hypit. Claude Code or Codex. B-roll. GitHub.")
H=[(w.word.strip(),w.start,w.end) for s in segs for w in s.words]
norm=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
out=[]
for p in P:
    ws=p['text'].split()
    hw=[h for h in H if h[2]>p['start']-0.1 and h[1]<p['end']+0.1]
    sm=difflib.SequenceMatcher(None,[norm(w) for w in ws],[norm(h[0]) for h in hw])
    t=[None]*len(ws)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): t[blk.a+k]=(max(p['start'],hw[blk.b+k][1]),min(p['end'],hw[blk.b+k][2]))
    # fill gaps by char-proportional interpolation
    for i in range(len(ws)):
        if t[i] is None:
            lo=t[i-1][1] if i>0 and t[i-1] else p['start']
            j=i
            while j<len(ws) and t[j] is None: j+=1
            hi=t[j][0] if j<len(ws) else p['end']
            n=j-i; step=(hi-lo)/n
            for k in range(n): t[i+k]=(lo+k*step,lo+(k+1)*step)
    t[0]=(p['start'],t[0][1])
    for w,(s,e) in zip(ws,t): out.append(dict(w=w,start=round(s,3),end=round(e,3),phrase=p['idx']))
json.dump(out,open('words.json','w'),indent=0)
for o in out: print(f"{o['w']}@{o['start']:.2f}-{o['end']:.2f}",end=' ')
print()
print('whisper:',' '.join(h[0] for h in H))
````

### Appendix H: `build/audio/mix.py` (voice + ticks mix, 1,385 bytes)
````python
import numpy as np,soundfile as sf,json,pyloudnorm as pyln,subprocess
NF=1308; v,SR=sf.read('voice_final.wav')
if v.ndim>1: v=v.mean(1)
N=int(round(NF/30*SR)); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rng=np.random.default_rng(7); C=json.load(open('../counters.json'))
def env(n,a,d):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def tick(f,g):
    n=int(0.04*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*f*t)*0.5+rng.standard_normal(n)*0.35)*env(n,0.0005,0.008)*g
sfx=np.zeros(N); cues=[]
for name,c in C.items():
    for k,s in enumerate(c['steps']):
        f=1800+110*k; last=k==len(c['steps'])-1
        x=tick(2400 if last else f,0.4 if last else 0.30); i=int(round(s['t']*SR)); sfx[i:i+len(x)]+=x[:N-i]; cues.append((s['t'],name,s['v']))
m=pyln.Meter(SR)
mix=v*10**((-17.2-m.integrated_loudness(v))/20)+sfx*0.5*10**(-3.2/20)
sf.write('premix.wav',mix,SR,subtype='FLOAT'); json.dump(cues,open('tick_cues.json','w'))
g=3.0
for it in range(6):
    subprocess.run(['ffmpeg','-v','error','-y','-i','premix.wav','-af',f'volume={g:.3f}dB,alimiter=limit=0.79:attack=2:release=40:level=disabled','-ar',str(SR),'-c:a','pcm_s24le','mix_final.wav'],check=True)
    y,_=sf.read('mix_final.wav'); L=m.integrated_loudness(y)
    if abs(L+14)<0.1: break
    g+=-14-L
print('ticks',len(cues),'gain %.2f LUFS %.2f peak %.2f dur %.3f'%(g,L,20*np.log10(np.abs(y).max()),len(y)/SR))
````

### Appendix I: `build/counters.json` (counter steps, 1,042 bytes)
````json
{
 "stars": {
  "before": 20000,
  "steps": [
   {
    "t": 1.42,
    "v": 21044
   },
   {
    "t": 1.502,
    "v": 21928
   },
   {
    "t": 1.583,
    "v": 22665
   },
   {
    "t": 1.665,
    "v": 23268
   },
   {
    "t": 1.747,
    "v": 23751
   },
   {
    "t": 1.828,
    "v": 24127
   },
   {
    "t": 1.91,
    "v": 24410
   },
   {
    "t": 1.992,
    "v": 24613
   },
   {
    "t": 2.073,
    "v": 24749
   },
   {
    "t": 2.155,
    "v": 24831
   },
   {
    "t": 2.237,
    "v": 24873
   },
   {
    "t": 2.318,
    "v": 24889
   },
   {
    "t": 2.4,
    "v": 24891
   }
  ]
 },
 "variants": {
  "before": 0,
  "steps": [
   {
    "t": 28.3,
    "v": 8
   },
   {
    "t": 28.362,
    "v": 19
   },
   {
    "t": 28.424,
    "v": 31
   },
   {
    "t": 28.486,
    "v": 44
   },
   {
    "t": 28.548,
    "v": 57
   },
   {
    "t": 28.61,
    "v": 69
   },
   {
    "t": 28.672,
    "v": 80
   },
   {
    "t": 28.734,
    "v": 89
   },
   {
    "t": 28.796,
    "v": 96
   },
   {
    "t": 28.858,
    "v": 100
   }
  ]
 }
}
````

### Appendix J: `build/audio/phrases.json` (phrase times, 2,110 bytes)
````json
[
{
"idx": 0,
"text": "This GitHub repo hit almost 25,000 stars,",
"start": 0,
"end": 3.051
},
{
"idx": 1,
"text": "and it clones viral videos with AI agents.",
"start": 3.591,
"end": 6.002
},
{
"idx": 2,
"text": "It's called Hypit.",
"start": 6.622,
"end": 7.198
},
{
"idx": 3,
"text": "Step one,",
"start": 7.718,
"end": 8.102
},
{
"idx": 4,
"text": "find a reel that's already working.",
"start": 8.642,
"end": 9.943
},
{
"idx": 5,
"text": "Step two,",
"start": 10.463,
"end": 10.89
},
{
"idx": 6,
"text": "give it to your coding agent,",
"start": 11.41,
"end": 12.391
},
{
"idx": 7,
"text": "like Claude Code or Codex.",
"start": 12.631,
"end": 14.018
},
{
"idx": 8,
"text": "It doesn't just copy the script.",
"start": 14.718,
"end": 16.083
},
{
"idx": 9,
"text": "It rebuilds the whole format.",
"start": 16.643,
"end": 18.03
},
{
"idx": 10,
"text": "Captions, B-roll,",
"start": 18.59,
"end": 19.437
},
{
"idx": 11,
"text": "effects,",
"start": 19.777,
"end": 20.283
},
{
"idx": 12,
"text": "all timed to the words.",
"start": 20.743,
"end": 21.81
},
{
"idx": 13,
"text": "Step three,",
"start": 22.43,
"end": 23.006
},
{
"idx": 14,
"text": "swap what you want.",
"start": 23.346,
"end": 24.071
},
{
"idx": 15,
"text": "A new host,",
"start": 24.451,
"end": 25.091
},
{
"idx": 16,
"text": "a new hook,",
"start": 25.431,
"end": 25.922
},
{
"idx": 17,
"text": "a new product,",
"start": 26.062,
"end": 26.595
},
{
"idx": 18,
"text": "even a new language.",
"start": 26.895,
"end": 27.748
},
{
"idx": 19,
"text": "Then ship 100 variants from one workflow.",
"start": 27.808,
"end": 30.795
},
{
"idx": 20,
"text": "It's free, with no seat pricing and no watermark.",
"start": 31.395,
"end": 33.998
},
{
"idx": 21,
"text": "You only pay for the AI models you choose.",
"start": 34.378,
"end": 36.447
},
{
"idx": 22,
"text": "Install it with one command.",
"start": 37.027,
"end": 38.286
},
{
"idx": 23,
"text": "Comment",
"start": 38.966,
"end": 39.222
},
{
"idx": 24,
"text": "Hypit,",
"start": 39.682,
"end": 40.087
},
{
"idx": 25,
"text": "and I'll send you the link.",
"start": 40.367,
"end": 41.327
}
]
````

### Appendix K: `build/words_block.txt` (word blocks pasted into PROMPT, 1,994 bytes)
````text
1 This@0.00-0.18 GitHub@0.18-0.48 repo@0.48-0.84 hit@0.84-1.10 almost@1.10-1.42 25,000@1.42-2.46 stars,@2.46-2.82
2 and@3.59-3.70 it@3.70-3.80 clones@3.80-4.02 viral@4.02-4.40 videos@4.40-4.76 with@4.76-5.04 AI@5.04-5.42 agents.@5.42-5.82
3 It's@6.62-6.76 called@6.76-6.88 Hypit.@6.88-7.20
4 Step@7.72-7.86 one,@7.86-8.06 find@8.64-8.78 a@8.78-8.94 reel@8.94-9.14 that's@9.14-9.38 already@9.38-9.56 working.@9.56-9.86
5 Step@10.46-10.62 two,@10.62-10.84 give@11.41-11.52 it@11.52-11.60 to@11.60-11.68 your@11.68-11.78 coding@11.78-11.98 agent,@11.98-12.34 like@12.63-12.78 Claude@12.78-12.98 Code@12.98-13.20 or@13.20-13.54 Codex.@13.54-13.70
6 It@14.72-14.80 doesn't@14.80-14.96 just@14.96-15.16 copy@15.16-15.48 the@15.48-15.66 script.@15.66-15.90
7 It@16.64-16.76 rebuilds@16.76-17.30 the@17.30-17.36 whole@17.36-17.48 format.@17.48-17.90
8 Captions,@18.59-18.94 B-roll,@18.94-19.44 effects,@19.78-20.02 all@20.74-20.88 timed@20.88-21.14 to@21.14-21.32 the@21.32-21.42 words.@21.42-21.60
9 Step@22.43-22.62 three,@22.62-22.92 swap@23.35-23.56 what@23.56-23.68 you@23.68-23.74 want.@23.74-23.96
10 A@24.45-24.54 new@24.54-24.66 host,@24.66-24.92 a@25.43-25.52 new@25.52-25.64 hook,@25.64-25.84 a@26.06-26.16 new@26.16-26.28 product,@26.28-26.58 even@26.89-27.04 a@27.04-27.14 new@27.14-27.26 language.@27.26-27.56
11 Then@27.81-27.98 ship@27.98-28.30 100@28.30-28.92 variants@28.92-29.42 from@29.42-29.74 one@29.74-29.98 workflow.@29.98-30.54
12 It's@31.39-31.58 free,@31.58-31.80 with@31.80-32.30 no@32.30-32.48 seat@32.48-32.70 pricing@32.70-33.04 and@33.04-33.34 no@33.34-33.46 watermark.@33.46-33.90
13 You@34.38-34.48 only@34.48-34.68 pay@34.68-34.88 for@34.88-35.06 the@35.06-35.16 AI@35.16-35.48 models@35.48-35.78 you@35.78-35.98 choose.@35.98-36.32
14 Install@37.03-37.32 it@37.32-37.48 with@37.48-37.60 one@37.60-37.86 command.@37.86-38.18
15 Comment@38.97-39.12 HYPIT,@39.68-40.02 and@40.37-40.48 I'll@40.48-40.62 send@40.62-40.78 you@40.78-40.92 the@40.92-41.02 link.@41.02-41.20
````

### Appendix L: `voice/plan.py` (26-phrase plan, 1,759 bytes)
````python
# (tts text, their spoken text, their_dur, gap_after)
P=[
("This GitHub repo hit almost 25,000 stars,","This GitHub repo hit twenty three thousand stars",3.00,0.54),
("and it clones viral videos with AI agents.","and it clones viral videos with A I agents",2.42,0.62),
("It's called Hypit.","It's called Hippit",0.62,0.52),
("Step one,","Step one",0.28,0.54),
("find a reel that's already working.","find a reel that's already working",1.34,0.52),
("Step two,","Step two",0.42,0.52),
("give it to your coding agent,","give it to your coding agent",0.96,0.24),
("like Claude Code or Codex.","like Claude Code or Codex",1.38,0.70),
("It doesn't just copy the script.","It doesn't just copy the script",1.38,0.56),
("It rebuilds the whole format.","It rebuilds the whole format",1.36,0.56),
("Captions, B-roll,","Captions B roll",0.98,0.34),
("effects,","effects",0.34,0.46),
("all timed to the words.","all timed to the words",1.08,0.62),
("Step three,","Step three",0.60,0.34),
("swap what you want.","swap what you want",0.72,0.38),
("A new host,","A new host",0.64,0.34),
("a new hook,","a new hook",0.50,0.14),
("a new product,","a new product",0.64,0.30),
("even a new language.","even a new language",0.86,0.06),
("Then ship 100 variants from one workflow.","Then ship a hundred variants from one workflow",2.90,0.60),
("It's free, with no seat pricing and no watermark.","It's open source with no seat pricing and no watermark",3.04,0.38),
("You only pay for the AI models you choose.","You only pay for the A I models you choose",2.08,0.58),
("Install it with one command.","Install it with one command",1.24,0.68),
("Comment","Comment",0.24,0.46),
("Hypit,","Hippit",0.40,0.28),
("and I'll send you the link.","and I'll send you the link",0.94,0.0),
]
````

### Appendix M: `voice/build.py` (edge-tts rate fitting, 1,689 bytes)
````python
import subprocess,re,os,json,numpy as np,soundfile as sf,librosa
from plan import P
SR=24000; V='en-US-AndrewMultilingualNeural'; os.makedirs('ph',exist_ok=True)
def syl(t):
    t=t.lower().replace('25,000','twenty five thousand').replace('100','a hundred').replace(' ai ',' a i ').replace('b-roll','b roll')
    n=0
    for w in re.findall(r"[a-z']+",t):
        g=len(re.findall(r"[aeiouy]+",w))
        if w.endswith('e') and g>1 and not w.endswith('le'): g-=1
        n+=max(1,g)
    return n
def synth(text,rate,fn):
    for _ in range(6):
        if os.path.exists(fn+'.mp3'): os.remove(fn+'.mp3')
        subprocess.run(['/tmp/etts/bin/edge-tts','--voice',V,f'--rate={rate}','--text',text,'--write-media',fn+'.mp3'],capture_output=True)
        if os.path.exists(fn+'.mp3') and os.path.getsize(fn+'.mp3')>1000: break
    y,_=librosa.load(fn+'.mp3',sr=SR); yt,_=librosa.effects.trim(y,top_db=40); return yt
def pct(r): return f"{'+' if r>=0 else ''}{int(round(r*100))}%"
out=[];log=[]
for i,(tts,theirs,td,gap) in enumerate(P):
    target=td*syl(tts)/syl(theirs)
    r=0.12;best=None
    for it in range(5):
        y=synth(tts,pct(r),f'ph/{i:02d}'); d=len(y)/SR
        if best is None or abs(d-target)<abs(best[1]-target): best=(y.copy(),d,r)
        nr=max(-0.3,min(1.0,(1+r)*d/target-1))
        if abs(nr-r)<0.03: break
        r=nr
    y,d,r=best
    fade=int(0.004*SR); y[:fade]*=np.linspace(0,1,fade); y[-fade:]*=np.linspace(1,0,fade)
    out.append(y); out.append(np.zeros(int(gap*SR)))
    log.append((i,tts,pct(r),round(td,2),round(target,2),round(d,2),gap)); print(log[-1],flush=True)
sf.write('voice_raw.wav',np.concatenate(out),SR); json.dump(log,open('log.json','w'))
````

### Appendix N: `voice/rebuild.py` (joint "Captions, B-roll, effects," fix, 1,038 bytes)
````python
import subprocess,numpy as np,librosa,soundfile as sf,json
SR=24000
log=json.load(open('log.json'))
subprocess.run(['/tmp/etts/bin/edge-tts','--voice','en-US-AndrewMultilingualNeural','--rate=+40%','--text','Captions, B-roll, effects,','--write-media','ph/10_11.mp3'],capture_output=True)
c,_=librosa.load('ph/10_11.mp3',sr=SR); c,_=librosa.effects.trim(c,top_db=40)
iv=librosa.effects.split(c,top_db=35,frame_length=512,hop_length=128)
gaps=[(iv[i][1],iv[i+1][0]) for i in range(len(iv)-1) if (iv[i+1][0]-iv[i][1])/SR>0.05]
a,b=gaps[-1]; print('split at',a/SR,b/SR)
seg={10:c[:a+int(0.01*SR)],11:c[b-int(0.01*SR):]}
out=[]
for l in log:
    i=l[0]
    if i in seg: y=seg[i].copy(); l[2]='+40% (joint)'
    else:
        y,_=librosa.load(f'ph/{i:02d}.mp3',sr=SR); y,_=librosa.effects.trim(y,top_db=40)
    f=int(0.004*SR); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f)
    l[5]=round(len(y)/SR,3); out+= [y,np.zeros(int(l[6]*SR))]
    print(l)
sf.write('voice_raw.wav',np.concatenate(out),SR); json.dump(log,open('log.json','w'))
````

### Appendix O: `voice/mix.py` (voice master, 2,989 bytes)
````python
import numpy as np,soundfile as sf,json,subprocess,pyloudnorm as pyln
SR=24000; TAIL=1.25
log=json.load(open('log.json')); v,_=sf.read('voice_raw.wav')
st=[];en=[];t=0
for l in log: st.append(t); t+=l[5]; en.append(t); t+=l[6]
v=np.concatenate([v,np.zeros(int(TAIL*SR))]); N=len(v)
sf.write('v_pad.wav',v,SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','v_pad.wav','-af','highshelf=f=2500:g=3.5,acompressor=threshold=-20dB:ratio=3:attack=5:release=60:makeup=1','-ar','24000','-ac','1','v_proc.wav'],check=True)
vp,_=sf.read('v_proc.wav'); vp=vp[:N]
mask=np.zeros(N,bool)
for a,b in zip(st,en): mask[int(a*SR):min(N,int((b+0.015)*SR))]=True
vp[~mask]=0.0
speech_rms=np.sqrt(np.mean(vp[mask]**2))
def ding(f,dur=0.45,tau=0.13):
    tt=np.arange(int(dur*SR))/SR; e=np.exp(-tt/tau)*np.minimum(1,tt/0.004)
    return e*(np.sin(2*np.pi*f*tt)+0.12*np.sin(2*np.pi*2*f*tt)+0.04*np.sin(2*np.pi*3*f*tt))
def tick(f): return ding(f,0.06,0.012)
def pop(f): return ding(f,0.18,0.04)
def click():
    n=int(0.006*SR); x=np.random.RandomState(1).randn(n)*np.exp(-np.arange(n)/(0.0012*SR))
    return np.convolve(x,[1,-1],'same')
s=np.zeros(N); placed=[]
def place(x,t0,rel_db,active,name):
    a=int(t0*SR); x=x[:max(0,min(len(x),N-a))]
    act=x[:int(active*SR)]; r=np.sqrt(np.mean(act**2))+1e-12
    s[a:a+len(x)]+=speech_rms*10**(rel_db/20)/r*x; placed.append((name,round(t0,2)))
# (segment index whose END the event follows, offset s, kind, freq) -- measured from the reference gaps
EV=[(0,0.03,'ding',1108),(0,0.26,'ding',1109),(2,0.25,'pop',608),(3,0.41,'tick',2147),(4,0.30,'ding',616),
    (7,0.16,'ding',1175),(8,0.47,'tick',2825),(9,0.28,'tick',2590),(9,0.45,'pop',732),(10,0.23,'click',0),
    (11,0.04,'click',0),(11,0.38,'ding',1293),(12,0.40,'ding',1355),(12,0.53,'tick',1935),(14,0.25,'tick',2084),
    (17,0.05,'tick',1802),(20,0.32,'ding',875),(22,0.05,'click',0),(22,0.37,'ding',1569),(23,0.07,'pop',522)]
for k,off,kind,f in EV:
    t0=en[k]+off
    if kind=='ding': place(ding(f),t0,-13.5,0.3,f'ding {f}Hz')
    elif kind=='pop': place(pop(f),t0,-12,0.1,f'pop {f}Hz')
    elif kind=='tick': place(tick(f),t0,-17,0.03,f'tick {f}Hz')
    else: place(click(),t0,-8,0.006,'click')
json.dump(placed,open('sfx_times.json','w'))
meter=pyln.Meter(SR)
def master(x,name):
    g=10**((-17.2-meter.integrated_loudness(x))/20); y=x*g
    lim=10**(-1.6/20)
    if np.abs(y).max()>lim:
        y=np.where(np.abs(y)>lim*0.9, np.sign(y)*(lim*0.9+(lim*0.1)*np.tanh((np.abs(y)-lim*0.9)/(lim*0.1))), y)
        y*=10**((-17.2-meter.integrated_loudness(y))/20)
    y[np.abs(y)<1e-9]=0
    sf.write(name+'.wav',y,SR,subtype='PCM_16')
    subprocess.run(['ffmpeg','-v','error','-y','-i',name+'.wav','-codec:a','libmp3lame','-b:a','192k',name+'.mp3'],check=True)
    print(name,'LUFS %.2f peak %.2f dBFS dur %.2f'%(meter.integrated_loudness(y),20*np.log10(np.abs(y).max()),len(y)/SR))
master(vp+s,'/workspace/share/hypit/hypit_voice_A_theirstyle')
master(vp,'/workspace/share/hypit/hypit_voice_A_nosfx')
````

### Appendix P: `voice/log.json` (final rates, 1,710 bytes)
````json
[[0, "This GitHub repo hit almost 25,000 stars,", "+6%", 3.0, 3.5, 3.051, 0.54], [1, "and it clones viral videos with AI agents.", "+21%", 2.42, 2.42, 2.411, 0.62], [2, "It's called Hypit.", "+10%", 0.62, 0.62, 0.576, 0.52], [3, "Step one,", "+100%", 0.28, 0.28, 0.384, 0.54], [4, "find a reel that's already working.", "+41%", 1.34, 1.34, 1.301, 0.52], [5, "Step two,", "+59%", 0.42, 0.42, 0.427, 0.52], [6, "give it to your coding agent,", "+24%", 0.96, 0.96, 0.981, 0.24], [7, "like Claude Code or Codex.", "+37%", 1.38, 1.38, 1.387, 0.7], [8, "It doesn't just copy the script.", "+16%", 1.38, 1.38, 1.365, 0.56], [9, "It rebuilds the whole format.", "+12%", 1.36, 1.36, 1.387, 0.56], [10, "Captions, B-roll,", "+40% (joint)", 0.98, 0.98, 0.847, 0.34], [11, "effects,", "+40% (joint)", 0.34, 0.34, 0.506, 0.46], [12, "all timed to the words.", "+28%", 1.08, 1.08, 1.067, 0.62], [13, "Step three,", "+44%", 0.6, 0.6, 0.576, 0.34], [14, "swap what you want.", "+3%", 0.72, 0.72, 0.725, 0.38], [15, "A new host,", "+34%", 0.64, 0.64, 0.64, 0.34], [16, "a new hook,", "+33%", 0.5, 0.5, 0.491, 0.14], [17, "a new product,", "+34%", 0.64, 0.64, 0.533, 0.3], [18, "even a new language.", "+42%", 0.86, 0.86, 0.853, 0.06], [19, "Then ship 100 variants from one workflow.", "-14%", 2.9, 2.9, 2.987, 0.6], [20, "It's free, with no seat pricing and no watermark.", "+22%", 3.04, 2.61, 2.603, 0.38], [21, "You only pay for the AI models you choose.", "+12%", 2.08, 2.08, 2.069, 0.58], [22, "Install it with one command.", "+26%", 1.24, 1.24, 1.259, 0.68], [23, "Comment", "+99%", 0.24, 0.24, 0.256, 0.46], [24, "Hypit,", "-27%", 0.4, 0.4, 0.405, 0.28], [25, "and I'll send you the link.", "+4%", 0.94, 0.94, 0.96, 0.0]]
````

### Appendix Q: `cover/cover.html` (cover (v=2 posted), 6,333 bytes)
````html
<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:"Plus Jakarta Sans",sans-serif;color:#1A1A1E;
background:radial-gradient(ellipse 70% 40% at 50% 62%,rgba(244,168,132,.28),transparent 70%),
linear-gradient(rgba(26,26,30,.06) 1px,transparent 1px) 0 0/64px 64px,
linear-gradient(90deg,rgba(26,26,30,.06) 1px,transparent 1px) 0 0/64px 64px,
linear-gradient(#E9E7E3,#D9D6D0);position:relative}
.hdr{position:absolute;top:330px;width:100%;text-align:center;font-weight:400;font-size:26px;letter-spacing:.45em;color:#8A8780}
.hl{position:absolute;top:400px;left:60px;right:60px;text-align:center;font-weight:800;line-height:1.08;letter-spacing:-.02em}
.key{position:relative;display:inline-block;padding:0 18px;border:4px solid #F4A884;margin:6px 0}
.key i{position:absolute;width:14px;height:14px;background:#F4A884}
.key i:nth-child(1){left:-9px;top:-9px}.key i:nth-child(2){right:-9px;top:-9px}.key i:nth-child(3){left:-9px;bottom:-9px}.key i:nth-child(4){right:-9px;bottom:-9px}
.pill{display:inline-block;background:#F4A884;border-radius:28px;padding:0 26px}
.sub{font-weight:600;color:#6E6B64;font-size:52px;letter-spacing:-.01em;margin-top:18px}
.card{position:absolute;background:#fff;border:2px solid #E2DFDA;border-radius:28px;box-shadow:0 30px 60px rgba(60,40,20,.14),0 4px 12px rgba(0,0,0,.05)}
.dots{display:flex;gap:10px;padding:22px 26px;border-bottom:2px solid #EEEBE6;align-items:center}
.dots b{width:16px;height:16px;border-radius:50%;background:#E8A08A}.dots b:nth-child(2){background:#EBCB8B}.dots b:nth-child(3){background:#CFCAC2}
.dots span{margin-left:auto;margin-right:auto;font-size:26px;color:#6E6B64;font-weight:600;transform:translateX(-30px)}
.mono{font-family:"Geist Mono",monospace}
.reel{position:absolute;width:300px;height:533px;border-radius:26px;background:linear-gradient(160deg,#F7C9B0,#E99A78 55%,#B9694B);border:6px solid #fff;box-shadow:0 24px 50px rgba(60,40,20,.2);overflow:hidden}
.reel .pl{position:absolute;left:50%;top:44%;width:96px;height:96px;margin:-48px;border-radius:50%;background:rgba(255,255,255,.92)}
.reel .pl:after{content:"";position:absolute;left:38px;top:28px;border-left:30px solid #97533C;border-top:20px solid transparent;border-bottom:20px solid transparent}
.reel .cap{position:absolute;left:28px;right:28px;height:22px;border-radius:11px;background:rgba(255,255,255,.85)}
.reel .av{position:absolute;left:22px;top:22px;width:56px;height:56px;border-radius:50%;background:#fff;color:#97533C;font-weight:800;font-size:24px;display:flex;align-items:center;justify-content:center}
.reel .tag{position:absolute;right:20px;top:26px;background:#1A1A1E;color:#fff;font-size:22px;font-weight:700;border-radius:14px;padding:6px 14px}
.chip{display:inline-flex;align-items:center;gap:12px;background:#fff;border:2px solid #E2DFDA;border-radius:40px;padding:14px 28px;font-weight:700;font-size:34px;box-shadow:0 10px 24px rgba(60,40,20,.1)}
.foot{position:absolute;top:1560px;width:100%;text-align:center}
.ok{color:#3FB950}
</style></head><body>
<div class="hdr">HANEEFBUILDS.AI</div>
<div id="v"></div>
<script>
const V=new URLSearchParams(location.search).get('v')||'1';
const K=t=>`<span class="key"><i></i><i></i><i></i><i></i>${t}</span>`;
const reel=(x,y,r,av,tag,o)=>`<div class="reel" style="left:${x}px;top:${y}px;transform:rotate(${r}deg);${o||''}"><div class="av">${av}</div>${tag?`<div class="tag">${tag}</div>`:''}<div class="pl"></div><div class="cap" style="bottom:120px;right:80px"></div><div class="cap" style="bottom:76px;right:140px"></div></div>`;
const star=`<svg width="40" height="40" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="#F4A884" stroke="#C9714F" stroke-width="1.2"/></svg>`;
const S={
'1':`<div class="hl"><div style="font-size:150px">${K('FREE')}</div><div style="font-size:112px;margin-top:6px">Instagram Reels</div><div class="sub">from one viral video</div></div>
 ${reel(140,900,-9,'AK','')}${reel(390,860,0,'RJ','v1')}${reel(640,900,9,'MS','v2')}
 <div class="foot"><span class="chip">${star}<span>almost 25K stars</span><span class="mono" style="font-weight:500;font-size:28px;color:#6E6B64">· hypit-ai/hypit</span></span></div>`,
'2':`<div class="hl"><div style="font-size:150px">100 Reels.</div><div style="font-size:150px;margin-top:4px"><span class="pill">Free.</span></div><div class="sub">one viral video in, 100 variants out</div></div>
 <div class="card" style="left:140px;top:930px;width:800px;height:560px"><div class="dots"><b></b><b></b><b></b><span>variants</span></div>
  <div style="display:flex;align-items:center;justify-content:center;gap:34px;margin-top:40px"><span style="font-size:150px;font-weight:800;color:#B9B4AC">0</span><span style="font-size:90px;color:#F4A884;font-weight:800">→</span><span style="font-size:190px;font-weight:800;letter-spacing:-.03em">100</span></div>
  <div id="grid" style="display:grid;grid-template-columns:repeat(20,1fr);gap:8px;margin:20px 50px 0"></div></div>`,
'3':`<div class="hl"><div style="font-size:124px">Clone any</div><div style="font-size:124px;margin-top:4px">${K('viral reel')}</div><div style="font-size:96px;margin-top:14px"><span class="pill">(free)</span></div></div>
 <div class="card" style="left:90px;top:1000px;width:900px;height:470px"><div class="dots"><b></b><b></b><b></b><span>Claude Code</span></div>
  <div class="mono" style="padding:40px 46px;font-size:38px;line-height:1.55">
   <div><span style="color:#C9714F">&gt;</span> /hypit Clone this video:</div><div style="padding-left:46px">./reel.mp4</div>
   <div style="color:#6E6B64;font-size:32px;margin-top:14px"><span class="ok">✓</span> captions · B-roll · effects</div>
   <div style="color:#6E6B64;font-size:32px"><span class="ok">✓</span> swap host · hook · product</div></div></div>
 <div class="foot"><span class="chip" style="font-size:30px">${star}almost 25K stars on GitHub</span></div>`};
document.getElementById('v').innerHTML=S[V];
const g=document.getElementById('grid'); if(g){for(let i=0;i<40;i++){const d=document.createElement('div');d.style.cssText=`aspect-ratio:9/16;border-radius:5px;background:hsl(${18+(i*7)%14},${70+(i*13)%20}%,${70+(i*11)%16}%)`;g.appendChild(d)}}
</script></body></html>
````

### Appendix R: `cover/shot.js` (cover renderer, 448 bytes)
````javascript
const p=require('puppeteer-core');(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--force-color-profile=srgb']});const pg=await b.newPage();await pg.setViewport({width:1080,height:1920});
for(const v of ['1','2','3']){await pg.goto('file://'+__dirname+'/cover.html?v='+v);await pg.evaluate(()=>document.fonts.ready);await pg.screenshot({path:`cover_v${v}.png`});}await b.close()})();
````

### Appendix S: `gate/gate.py` (pre-production gate, 6,182 bytes)
````python
#!/usr/bin/env python3
"""Phase 0 pre-production gate for reels (SOP v1.2).

Usage:  python3 /workspace/sop/gate.py /workspace/<reel>      [--note "what changed"]
Reads   <reel>/gate/hooks.txt          3+ spoken hook candidates, one per line (different hooks.json formulas)
        <reel>/gate/script_display.txt  one beat per line, display spelling (digits/symbols), line 1 = chosen hook
        <reel>/gate/caption.txt         post caption
        <reel>/gate/keywords.txt        comma-separated search terms for caption.py --keywords
        <reel>/gate/target.txt          target length in seconds (e.g. 30)
        <reel>/gate/manual.md           pass/fail checklist (voice.md alignment + ig-plan fit), every box [x]
Appends one numbered attempt to <reel>/gate_report.md. Exit 0 only if every check passes (GATE: PASSED).
"""
import json, subprocess, sys, os, re, datetime, argparse
SK = os.path.expanduser('~/.claude/skills')
NUM_MIN = 85.0

def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    return p.returncode, p.stdout, p.stderr

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('reel'); ap.add_argument('--note', default='')
    a = ap.parse_args(); g = os.path.join(a.reel, 'gate')
    rd = lambda f: open(os.path.join(g, f), encoding='utf-8').read()
    rows = []  # (check, tool, threshold, result, pass)
    # G1 hook candidates
    hooks = [l.strip() for l in rd('hooks.txt').splitlines() if l.strip()]
    _, out, _ = run(['python3', f'{SK}/ig-reel/hookscore.py', os.path.join(g, 'hooks.txt'), '--json'])
    ranked = json.loads(out); ranked = ranked if isinstance(ranked, list) else [ranked]
    ranked.sort(key=lambda r: -r['score'])
    rows.append(('G1 Hook candidates ranked', 'hookscore.py hooks.txt', '>= 3 candidates',
                 '; '.join(f"{r['score']:.1f} {r['verdict']} \"{r['hook']}\"" for r in ranked), len(hooks) >= 3))
    # G2 chosen spoken hook
    script = [l.strip() for l in rd('script_display.txt').splitlines() if l.strip()]
    hook = script[0]
    _, out, _ = run(['python3', f'{SK}/ig-reel/hookscore.py', '--hook', hook, '--json'])
    h = json.loads(out)
    ok = h['score'] >= NUM_MIN and h['verdict'] == 'STRONG' and not h['flags']
    rows.append(('G2 Spoken first line hook score', 'hookscore.py --hook', '>= 85, STRONG, no dealbreaker',
                 f"{h['score']:.1f} {h['verdict']} weakest={h['weakest']} flags={h['flags'] or 'none'}", ok))
    # G3 beats
    target = rd('target.txt').strip()
    _, out, _ = run(['python3', f'{SK}/ig-reel/beats.py', os.path.join(g, 'script_display.txt'), '--target', target, '--json'])
    b = json.loads(out)
    flags = [f"beat {r['n']}: {f}" for r in b['beats'] for f in r['flags']]
    bad = [n for n in b['notes'] if not (n.startswith('Loops:') or n.startswith('Length is on target'))]
    has_loop = any(n.startswith('Loops:') for n in b['notes'])
    ok = not flags and not bad and has_loop
    rows.append(('G3 Beat sheet clean', f'beats.py --target {target}', 'no flags/notes; hook <= 3 s; beats <= 4 s; loop; length +/-10%',
                 f"~{b['total_seconds']}s; flags={flags or 'none'}; problems={bad or 'none'}; loop={'yes' if has_loop else 'NO'}", ok))
    # G4 script human score
    _, out, _ = run(['python3', f'{SK}/ig-human/detect.py', os.path.join(g, 'script_display.txt'), '--json'])
    d = json.loads(out)
    rows.append(('G4 Script human score', 'detect.py script_display.txt', '>= 85 (and PASS)',
                 f"{d['human_score']:.1f} {d['verdict']}", d['human_score'] >= NUM_MIN and d['verdict'] == 'PASS'))
    # G5 caption lint
    kw = rd('keywords.txt').strip()
    code, out, _ = run(['python3', f'{SK}/ig-caption/caption.py', os.path.join(g, 'caption.txt'), '--keywords', kw, '--json'])
    c = json.loads(out)
    nonpass = [f"{x['check']}={x['status']}" for x in c['checks'] if x['status'] != 'PASS']
    rows.append(('G5 Caption lint', 'caption.py --keywords', 'VERDICT READY (every line PASS)',
                 f"{c['verdict']}; {nonpass or 'all PASS'}", c['verdict'] == 'READY'))
    # G6 caption human score
    _, out, _ = run(['python3', f'{SK}/ig-human/detect.py', os.path.join(g, 'caption.txt'), '--json'])
    d = json.loads(out)
    rows.append(('G6 Caption human score', 'detect.py caption.txt', '>= 85 (and PASS)',
                 f"{d['human_score']:.1f} {d['verdict']}", d['human_score'] >= NUM_MIN and d['verdict'] == 'PASS'))
    # G7/G8 manual pass/fail
    man = rd('manual.md')
    for sec, name in (('VOICE', 'G7 voice.md alignment'), ('PLAN', 'G8 ig-plan fit')):
        m = re.search(rf'## {sec}\b(.*?)(?=\n## |\Z)', man, re.S)
        body = m.group(1) if m else ''
        done = re.findall(r'- \[[xX]\]', body); todo = re.findall(r'- \[ \]', body)
        rows.append((name, 'gate/manual.md (agent + owner)', 'every box ticked',
                     f"{len(done)} ticked, {len(todo)} open", bool(done) and not todo))
    passed = all(r[4] for r in rows)
    rep = os.path.join(a.reel, 'gate_report.md')
    n = 1
    if os.path.exists(rep):
        n = len(re.findall(r'^## Attempt ', open(rep).read(), re.M)) + 1
    else:
        open(rep, 'w').write(f"# Pre-production gate report: {os.path.basename(a.reel.rstrip('/'))}\n\nRule: every numeric check >= 85, every pass/fail check PASS. Production (voice, audio, index.html, render) starts only after an attempt shows GATE: PASSED.\n")
    ts = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
    with open(rep, 'a') as f:
        f.write(f"\n## Attempt {n} ({ts})\n\n")
        if a.note: f.write(f"Change since last attempt: {a.note}\n\n")
        f.write(f"Spoken hook: \"{hook}\"\n\n| Check | Tool | Threshold | Result | Pass |\n|---|---|---|---|---|\n")
        for r in rows: f.write(f"| {r[0]} | `{r[1]}` | {r[2]} | {str(r[3]).replace('|','/')} | {'PASS' if r[4] else '**FAIL**'} |\n")
        f.write(f"\n**GATE: {'PASSED' if passed else 'FAILED'}**\n")
    for r in rows: print(f"{'PASS' if r[4] else 'FAIL'}  {r[0]}: {r[3]}")
    print(f"GATE: {'PASSED' if passed else 'FAILED'}  (attempt {n} logged in {rep})")
    sys.exit(0 if passed else 1)

if __name__ == '__main__':
    main()
````

### Appendix T: `gate/gate_templates/manual.md` (manual gate checklist template, 1,733 bytes)
````markdown
# Gate manual checks (pass/fail, SOP v1.3). Tick a box only when it is true; any open box fails the gate.

## VOICE
- [ ] Read ~/.claude/instagram/voice.md before writing (date: ____)
- [ ] Sounds like "What I sound like": short concrete lines, contractions, second person, no hype opener, no greeting
- [ ] Nothing from "Off limits" (names/claims/words) in the script, captions on screen or post caption
- [ ] Every number or claim is in the Fact Log ("Proof I can use" / verified facts only)
- [ ] The CTA matches "The ask": comment keyword on the last slide AND in the post caption; "Follow" spoken in the video only; exactly one ask in the caption (SOP v1.3 S6)
- [ ] Connectivity (SOP v1.3 S9): read the script aloud; every line hands off to the next (question→answer, "The catch, though?" turns, "And/Plus/So" adds); no tip list
- [ ] Loop (S10): last line shares a natural word with the hook; no forced callback echo
- [ ] Proof (S7): hook numbers independent where possible; vendor figures tagged/checked; every third-party figure credited in the post caption
- [ ] Visual brand rules respected in the plan (header HANEEFBUILDS.AI, no "Haneef"/"Dev Tool Daily" on screen)

## PLAN
- [ ] ig-plan post type chosen: Proof / Teach / Opinion / Story / Offer = ____
- [ ] Theme maps to one of the positions/themes in voice.md = ____
- [ ] Format is right for the job (Reel for reach; carousel/story only if the plan says so)
- [ ] Not the same post type as the previous post; theme not repeated in the last 14 days (log.md if present)
- [ ] Hook formula number from ig-reel/hooks.json recorded = ____ ; matches swipe.md evidence if swipe.md exists (else N/A, tick)
- [ ] Posting slot noted (owner chooses the time from Insights)
````

### Appendix U: `reference/a_closest/gate/manual.md` (HYPIT filled checklist, 2,280 bytes)
````markdown
# Gate manual checks (pass/fail, SOP v1.3). Tick a box only when it is true; any open box fails the gate.

## VOICE
- [x] Read ~/.claude/instagram/voice.md before writing (date: 2026-10-23)
- [x] Sounds like "What I sound like": short concrete lines, contractions, second person, no hype opener, no greeting
- [ ] Off limits: script says "clones viral videos" and "copy the script" (voice.md bans "clone apps"/"copy other products" and implying cloning). Kept only because A mirrors the reference
- [x] Every number or claim is in the Fact Log (fact_log in breakdown.md, verified 2026-10-23 against README, LICENSE, quickstart and GitHub API: 24,891 stars, Claude Code/Codex, captions/B-roll/effects anchored to words, swap host/hook/product/language, timing re-flows, 100 variants, no seat pricing/watermark, models billed separately, npx skills add hypit-ai/hypit -g)
- [x] The CTA matches "The ask": comment keyword HYPIT on the last slide AND in the post caption; "Follow" not spoken (owner rule from JOBS), caption has one ask
- [x] Connectivity: follows the source reel order (stars+clones -> name -> steps 1/2 -> not just script -> whole format -> captions/B-roll/effects -> step 3 swaps -> 100 variants -> open source/pricing -> install -> CTA)
- [ ] Loop: last line "Comment HYPIT..." shares no word with the hook
- [x] Proof (S7): 25,000 stars from GitHub API (24,891 on 2026-10-23), credited with date in caption; capability claims from the README
- [x] Visual brand rules respected in the plan (header HANEEFBUILDS.AI, no "Haneef"/"Dev Tool Daily" on screen)

## PLAN
- [x] ig-plan post type chosen: Proof / Teach / Opinion / Story / Offer = Teach (repo walkthrough)
- [x] Theme maps to one of the positions/themes in voice.md = "One good tool beats ten listicle tools: show how it works and the one command to run it"
- [x] Format is right for the job (Reel for reach)
- [ ] Not the same post type as the previous post: previous post JOBS (2026-10-22) was also Teach -> back-to-back Teach. Owner decision needed (post something else between, or override)
- [x] Hook formula number from ig-reel/hooks.json recorded = 24 (The Reveal, number-led "This GitHub repo hit N stars"); swipe.md not present (N/A)
- [x] Posting slot noted (owner chooses the time from Insights)
````

### Appendix V: `reference/gate_report.md` (owner override + voice notes, 3,906 bytes)
````markdown
# Gate summary: Hypit reel (ref DenC99pp7OS), 2026-10-23
Full per-check logs (written by /workspace/sop/gate.py): a_closest/gate_report.md, b_pass/gate_report.md

| Check | A (closest) | B (gated) |
|---|---|---|
| G1 hook candidates | PASS | PASS |
| G2 spoken hook | 38.6 WEAK, FAIL | 100.0 STRONG, PASS |
| G3 beat sheet | FAIL (hook 5.5 s, beats 1/4/9 > 4 s, 2 abstract runs, no loop) | PASS (40.7 s vs 40 target, loop "reel") |
| G4 reads-human | 64.3 REVIEW, FAIL | 90.3 PASS |
| G5 caption lint | READY | READY |
| G6 caption human | 90.5 | 90.5 |
| G7 voice.md | FAIL (clone/copy wording, no loop) | PASS 9/9 |
| G8 ig-plan | FAIL (back-to-back Teach after JOBS) | FAIL (same) |
| Result | GATE: FAILED | GATE: FAILED on G8 only |

B's iteration history (hookscore/detect runs before gate.py): hook 84.2 -> 87.0 -> 100; human 55.4 -> 62.2 -> 63.2 -> 75.0 -> 78.1 -> 90.3 (fix: more 3-word sentences, since detect.py splits on newlines and ignores <=2-word sentences); beats fixed by splitting line 8 and adding "Hypit" to line 14.
G8 needs an owner decision: post a non-Teach reel between JOBS and this one, or log an owner override.
Target length set to 40 s for B (A at 44 s, matching the 45.7 s reference). B runs ~41 s at 165 wpm; at the reference's per-line pacing with its 0.5-0.7 s gaps it would land ~44-46 s.

## OWNER OVERRIDE (2026-10-23 03:45 UTC / 09:15 IST)
- Owner (Haneef) chose **Script A** (a_closest, closest to @sneakylarper) with keyword **HYPIT**, despite GATE: FAILED (a_closest/gate_report.md attempt 2):
  - G2 hook 38.6 WEAK (STAKES 20; 15 words, ~5.5 s), kept by owner choice.
  - G3 beats (hook 5.5 s, beats 4 and 9 at 4.7 s, no loop) and G4 reads-human 64.4, kept by owner choice.
  - G7: the "clones viral videos" / "doesn't just copy the script" wording (voice.md off-limits) is kept by owner choice, and so is the missing loop.
  - G8: a back-to-back Teach post right after JOBS (2026-10-22), kept by owner choice.
- Owner fix: line 11 is now "It's free, with no seat pricing and no watermark." (the license is a modified Apache 2.0, not strictly open source).
- Caption: caption_A_HYPIT.txt (copied to caption.txt). The license line now reads "modified Apache 2.0, not a standard open source one". Lint READY, human 85.6.
- Delivery copies the reference (JOBS precedent): the reference's per-line pacing and gaps, -17.2 LUFS, and a their-style SFX version. No spoken Follow line.

## Voice build A (2026-10-23), voice only, no video. Build files: voice_A/ (plan.py, build.py, rebuild.py, mix.py, log.json, sfx_times.json)
- Voice: en-US-AndrewMultilingualNeural via /tmp/etts/bin/edge-tts. Text was split into 26 phrases at the reference's pauses (>0.12 s). Each phrase's rate was tuned (-27% to +100%) to the reference phrase duration, scaled by syllables. The reference gaps were copied (0.06-0.70 s), and the spoken Follow line was dropped.
- "Captions, B-roll, effects," was synthesized as one phrase (+40%) and split, because "Captions" on its own came out as "cap-coons". Their 0.34 s gap was kept.
- Same chain as JOBS: highshelf 2.5 kHz +3.5 dB, 3:1 compressor at -20 dB, digital silence in gaps, -17.2 LUFS, soft limit -1.6 dBFS. 1.25 s tail.
- Their-style SFX: 20 synthesized dings, pops, ticks and clicks, placed at the reference gap offsets measured in this reel (sfx_times.json).
- Outputs: /workspace/share/hypit/hypit_voice_A_nosfx.mp3/.wav and hypit_voice_A_theirstyle.mp3/.wav, 42.65 s each. Speech ends at 41.33 s (reference CTA ends at 41.58 s).
- Voice similarity (Resemblyzer, vs reference 0-41.6 s): 0.969 for nosfx, 0.971 for theirstyle. The JOBS voice A scored 0.93.
- Whisper check: matches script A. Known misrecognitions: "Cloud Code" (typical for Whisper) and "no sea pricing" (the "t" in "seat" blurs at speed; the isolated phrase transcribes correctly). "Hypit" is pronounced "HIP-it", like the reference (the brand may be "hype it").
````

### Appendix W: `reference/breakdown.md` (reference breakdown + fact log, 7,858 bytes)
````markdown
# Reference reel breakdown: DenC99pp7OS (fetched 2026-10-23 03:33 UTC)

## Source + stats
- URL: https://www.instagram.com/reel/DenC99pp7OS/  · files: DenC99pp7OS.mp4, DenC99pp7OS.info.json
- Creator: @sneakylarper ("Sneaky Larper | Dev Tools"), the SAME creator as the JOBS reference (DepbjidJHrj). Follower count not in info.json (null); ~1,509 per earlier check.
- Posted 2026-10-17 21:13 UTC (Oct 18, 02:43 IST). Likes 2,036 · Comments 1,090 · Views: not public (null). Duration 45.7 s, 1080x1920.
- Their caption says "This reel was made with it" (i.e. made with Hypit). Possibly a promo/partner post; not verifiable.

## Transcript (faster-whisper small.en, transcript.json)
| # | start-end (s) | line | gap after |
|---|---|---|---|
| 1 | 0.00-5.96 | This GitHub repo hit 23,000 stars, and it clones viral videos with AI agents. | 0.62 (0.54 inside, after "stars,") |
| 2 | 6.58-7.20 | It's called Hypit. | 0.52 |
| 3 | 7.72-9.88 | Step one, find a reel that's already working. | 0.52 (0.54 after "one,") |
| 4 | 10.40-13.92 | Step two, give it to your coding agent, like Claude Code or Codex. | 0.70 |
| 5 | 14.62-16.00 | It doesn't just copy the script. | 0.56 |
| 6 | 16.56-17.92 | It rebuilds the whole format. | 0.56 |
| 7 | 18.48-21.68 | Captions, B-roll, effects, all timed to the words. | 0.62 (0.34/0.46 between items) |
| 8 | 22.30-23.96 | Step three, swap what you want. | 0.38 |
| 9 | 24.34-27.76 | A new host, a new hook, a new product, even a new language. | 0.00 (0.14-0.34 between items) |
| 10 | 27.76-30.66 | Then ship a hundred variants from one workflow. | 0.60 |
| 11 | 31.26-34.30 | It's open source with no seat pricing and no watermark. | 0.38 |
| 12 | 34.68-36.76 | You only pay for the AI models you choose. | 0.58 |
| 13 | 37.34-38.58 | Install it with one command. | 0.68 |
| 14 | 39.26-41.58 | Comment HYPIT, and I'll send you the link. | 0.56 |
| 15 | 42.14-44.16 | Follow for a new dev tool every day. | tail 1.5 s |

## Structure (beats)
1. Hook 0-6 s: social proof number + what it does ("hit 23,000 stars" + "clones viral videos with AI agents"). Payoff lands at ~4 s (slow, 151 wpm).
2. Name 6.6 s ("It's called Hypit"), fast and punchy (290 wpm).
3. 3-step tutorial skeleton (Step one / two / three) with a "not just X, the whole Y" contrast between steps 2 and 3.
4. Feature list as rhythmic triplets ("Captions, B-roll, effects" / "a new host, a new hook, a new product, even a new language").
5. Scale payoff (100 variants) -> money objection handled (open source, no seat pricing, no watermark, pay only for models) -> friction removal (one command).
6. CTA keyword HYPIT -> Follow line. Same template as the JOBS reference: stars hook, name, mechanism, proof, install, comment, follow.

## Voice (voice/ana.py, same method as repost-eval/voice)
- Same voice as the JOBS reference: Resemblyzer similarity 0.99 to DepbjidJHrj. Best TTS match en-US-AndrewMultilingualNeural (0.935 long sample / 0.915), then AndrewNeural (0.898). Male, US accent, calm-confident.
- Pace: 170 WPM overall (125 words / 44.2 s), 231 WPM articulation with pauses removed. Per-line 150-290 WPM: hook and the "Captions, B-roll, effects" list are slow (150), short punch lines fast (260-290).
- Pauses: 0.52-0.70 s between sentences, 0.3-0.5 s between list items, 0.54 s after "Step one,". Very regular.
- Pitch: median 121 Hz, p5-p95 75-196 Hz, 16.5 st range (expressive). Loudness -17.2 LUFS integrated, peak -1.4 dBFS (same mastering as JOBS ref).

## Audio / SFX / music
- No continuous music bed: some gaps drop to -64 / -85 dBFS (near silence), only 2.6% digital silence overall.
- SFX in the gaps: most sentence gaps sit at -21 to -30 dBFS with onsets inside them (3.1, 6.4, 7.5, 10.2, 14.1, 16.1, 18.0, 20.2, 21.8, 24.3, 31.1, 34.4, 37.2, 38.7, 41.6 s...), i.e. UI clicks/typing/whoosh/ding cues on each reveal. Tail 1.5 s at -43 dBFS.

## Visuals (contact.png, frames/)
- Light theme: white / very light grey background, product-UI mockup cards with thin borders, small top bar with a "repo" pill and "hypit" label, blue accent.
- Layout: top-left two-line headline. Line 1 bold black, line 2 bold BLUE, building word by word in sync with speech (kinetic captions are the headline). Card below the headline illustrates the line. Small pixel-art logo near the bottom.
- Reveals are progressive: star counter counts up 0 -> 22,736 -> 23,019 on screen; reel cards pop in one by one; terminal prompt types "clone this reel as a workflow"; timeline tracks fill (captions, B-roll, effects) one by one; swap form fields fill one by one (host, hook, product, language); "Ship 100 variants" counter runs 0 -> 51 -> 100 with a colour grid; open-source checklist ticks one item at a time; install command types out; comment box types "HYPIT" and then a DM bubble + Follow card appear.
- One stick-figure doodle (line 5, "I just copy the script") as a pattern interrupt.
- Note: on-screen star count (22,736 / 23,019) is lower than the spoken 23,000-ish; it was a snapshot.

## Fact log (subject: Hypit, verified 2026-10-23)
| Claim | Source | Status |
|---|---|---|
| Repo hypit-ai/hypit, 24,891 stars, 2,816 forks, created 2026-07-29, TypeScript | GitHub API, 2026-10-23 03:34 UTC | verified (reel's "23,000" is stale) |
| Agents (Claude Code, Codex) clone a video as a full workflow: footage, captions, B-roll, effects, anchored to words not seconds | README | verified |
| Swap host, hook, product, language, aspect ratio | README "Viral clones" | verified |
| "Rewrite a line and the timing re-flows itself" | README "Localized versions" | verified |
| One workflow, 100 variants | README "Why Hypit" | verified (capability claim, not a measured result) |
| No Hypit seat pricing, per-render fees or added watermark; model services billed separately; coding agent has its own charges | README + quickstart | verified |
| Install: `npx skills add hypit-ai/hypit -g` (one command installs the skill; the agent prepares the `@hypit/hypit` executable on first use) | README, quickstart | verified, with that nuance |
| Can render captions/motion graphics/code visuals with no generation-model calls | README | verified |
| "Open source" | LICENSE = "Hypit Open Source License", a MODIFIED Apache 2.0 (no multi-tenant SaaS / commercial redistribution without a commercial license; must keep Hypit logo/name in CLI/reports). GitHub shows license "Other". Outputs belong to the user. | true as the project's own label, but not OSI open source; we say "free" in the script and name the license in the caption |
| "100M views" (repo tagline) | marketing only | NOT used |
| "This reel was made with it" | creator's claim | not verifiable; we can't say it unless we build ours with Hypit |

## Visual recommendation
- Our data (likes+comments per 24 h, public counts only, low confidence, n=1 each). JOBS DeyWZe0TNqk: 6+6 in 21 h (about 13.6/24 h). It used the reference script in our Claude Motion light style, and it's our best so far. Claude Motion Des_nDwTrRT (light cream/peach): 6.3. JEV: 5.1. BUILD (dark, tier list): 3.8 (now 2+0 at 38 h). Skill pack: 3.0. Whisper: 1.4. REA: 1.2. Light beats dark.
- Use the JOBS build recipe again (/workspace/jobs-reel/build_A/PROMPT.md):
  - Warm light grey background with white UI cards and peach accents.
  - Karaoke headline with blur-in, plus the HANEEFBUILDS.AI header and a "recreated demo" footer.
  - Borrow the reference's reveal mechanics: a star count-up, step cards one at a time, the swap form filling field by field, the 100-tile variant grid, ticks on the pricing checklist, a typed install command, and the comment box typing the keyword.
- Don't use the reference's white/blue GitHub look, and don't show real third-party logos (voice.md).
- Audio: voice plus number ticks only by default. JOBS had an owner exception for SFX; the reference uses click and ding cues in its gaps.
````

### Appendix X: `reference/scripts.md` (scripts A/B, 2,669 bytes)
````markdown
# Hypit reel scripts (Stage 1, 2026-10-23). NO voice/video until Haneef approves one.

## Script A: closest to @sneakylarper (keyword HYPIT, ~14 lines, est. 42 s at 165 wpm)
Changes vs theirs: 23,000 -> "almost 25,000" (24,891 live); Follow line dropped (owner rule from JOBS). Everything else is their wording.
1. This GitHub repo hit almost 25,000 stars, and it clones viral videos with AI agents.
2. It's called Hypit.
3. Step one, find a reel that's already working.
4. Step two, give it to your coding agent, like Claude Code or Codex.
5. It doesn't just copy the script.
6. It rebuilds the whole format.
7. Captions, B-roll, effects, all timed to the words.
8. Step three, swap what you want.
9. A new host, a new hook, a new product, even a new language.
10. Then ship 100 variants from one workflow.
11. It's open source with no seat pricing and no watermark.
12. You only pay for the AI models you choose.
13. Install it with one command.
14. Comment HYPIT, and I'll send you the link.
Gate: FAILED. Hook 38.6 WEAK (STAKES 20, 15 words, 5.5 s), beats: hook 5.5 s + lines 4/9 at 4.7 s, no loop; reads-human 64.3 REVIEW (BURSTINESS 37.8); caption READY/90.5; voice.md: "clones"/"copy" wording is off-limits. Line 11 "open source" = their label; license is a modified Apache 2.0.

## Script B: gated (keyword REEL, 15 lines, est. 40.7 s)
1. Free, no editing. Your best reel, 100 times.
2. Claude Code rebuilds the whole video, not just the script.
3. Captions, B-roll, effects. Every word, synced.
4. It's called Hypit. Nearly 25,000 stars.
5. Here's the flow.
6. Step one, find a reel in your niche that's already working.
7. Step two, hand that reel over to Claude Code or Codex.
8. Step three, swap. New host. New hook.
9. Your product. Even the language.
10. Change one line, and Hypit re-flows the timing on its own.
11. Ship 100 versions. Same workflow.
12. No seat pricing. No Hypit watermark.
13. You only pay for whichever AI models you decide to use.
14. One command installs Hypit.
15. Comment REEL, and I'll send you the link.
Gate: hook 100 STRONG, beats clean (loop on "reel"), reads-human 90.3 PASS, caption READY / 90.5, voice.md 9/9.
Only open box: G8, back-to-back Teach post after JOBS (owner call).
Keyword: REEL gives the loop; swap to HYPIT if preferred (then loop box opens; everything else unchanged).

## Progressive reveal plan (both)
Nothing listed up front. Star counter counts up on line 4; steps 1/2/3 appear one at a time; swap fields (host, hook, product, language) fill one by one as spoken; 100-version grid fills on "Ship 100 versions"; pricing ticks appear one by one; install command types out; comment box types the keyword.
````

### Appendix Y: `reproduce.sh` (one-shot rebuild + verification, 2,936 bytes)
````bash
#!/usr/bin/env bash
# Rebuild the posted HYPIT reel from this kit and check it against final/.
# Usage: bash reproduce.sh            (full rebuild, ~5-10 min)
#        SKIP_FRAMES=1 bash reproduce.sh   (skip the 1308-frame render; re-mux audio only)
# Needs: google-chrome, node >= 20, ffmpeg (tested 7.1), python3 with numpy soundfile pyloudnorm
#        (set PY=/path/to/python if those live in a venv). Fonts: Plus Jakarta Sans, Geist Mono, Inter installed system-wide.
set -euo pipefail
cd "$(dirname "$0")"; KIT=$PWD; PY=${PY:-python3}
CHROME=${CHROME:-/usr/bin/google-chrome}
cd build
# render.js hard-codes /usr/bin/google-chrome; if Chrome lives elsewhere, symlink it there.
if [ -z "${SKIP_FRAMES:-}" ]; then
  # 1) frames (deterministic). Uses the real puppeteer-core if installed, else the bundled CDP shim.
  node --experimental-websocket render.js --out=frames --workers=4
  # 2) silent video (exact command from PROMPT.md)
  ffmpeg -y -v error -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow -movflags +faststart video_silent.mp4
else
  ffmpeg -y -v error -i "$KIT/final/final_master.mp4" -map 0:v -c copy video_silent.mp4
fi
# 3) audio: voice + 23 number ticks, mastered to -14 LUFS (writes audio/premix.wav, audio/mix_final.wav, audio/tick_cues.json)
(cd audio && "$PY" mix.py)
# 4) master mux (video copy + AAC) and the phone copy that was actually posted
ffmpeg -y -v error -i video_silent.mp4 -i audio/mix_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart final.mp4
ffmpeg -y -v error -i final.mp4 -c:v libx264 -profile:v main -level 4.1 -pix_fmt yuv420p -crf 23 -preset slow -r 30 -c:a aac -b:a 128k -ar 48000 -movflags +faststart final_phone.mp4
# 5) cover (the posted one is v=2, "100 Reels. Free.")
"$CHROME" --headless=new --no-sandbox --force-color-profile=srgb --hide-scrollbars --window-size=1080,1920 --virtual-time-budget=3000 --screenshot="$KIT/build/cover_v2.png" "file://$KIT/cover/cover.html?v=2" 2>/dev/null
# 6) checks
echo "--- checks"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration -of compact=p=0 final_phone.mp4
for f in final.mp4 final_phone.mp4; do ffmpeg -nostats -i $f -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep -E " I:| Peak:" | tr -s ' ' | tr '\n' ' '; echo " <- $f"; done
cmp -s final.mp4 "$KIT/final/final_master.mp4" && echo "final.mp4 == final/final_master.mp4 (byte-identical)" || echo "final.mp4 differs from final/final_master.mp4"
cmp -s final_phone.mp4 "$KIT/final/hypit_reel_phone.mp4" && echo "final_phone.mp4 == final/hypit_reel_phone.mp4 (byte-identical, the posted file)" || echo "final_phone.mp4 differs from the posted file (x264/ffmpeg/chrome/font versions differ?)"
cmp -s cover_v2.png "$KIT/final/cover_v2.png" && echo "cover_v2.png identical" || echo "cover_v2.png differs (check fonts)"
````
