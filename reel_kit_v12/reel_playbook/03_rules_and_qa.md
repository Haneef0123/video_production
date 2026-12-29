# 03 — House rules, lessons and QA

## House rules (owner decisions; never break them silently)
1. **v12 sound design** (02_voice_and_audio.md): the house voice + a palette sound on every on-screen event + counter
   ticks + a quiet lo-fi bed that drops in on the first step. No swishes on scene cuts, no pops, no deep booms on
   keywords, no end sting. Don't invent new sound types without asking.
2. **No `$` anywhere** on screen or on the cover. Write "free", "0 fees" or "no seat pricing". The posted Hypit video
   still shows "$0" because it predates this rule.
3. **No spoken "Follow" line.** The video ends on the comment keyword CTA: "Comment KEYWORD, and I'll send you the link."
   The keyword appears in the voice, in the headline as a pill, typed into the comment box, as the big slam, and in
   caption line 1.
4. **Payoff-first hook.** Say what the viewer gets (a result, a number, speed or cost) within ~3 s. Never open on a paywall,
   plan limits or "nobody tells you…".
5. **Facts only.** Every number, name and claim on screen or in the voice comes from the reel's `facts.md`, with a source
   and a date. Round honestly ("almost 25,000" for 24,891). Don't say "open source" unless the licence really is (Hypit's
   was a *modified* Apache 2.0, so it said "free").
6. **Legal and ethical tone.** Never "clone apps / copy products". No real logos, no real product UI look, no faces. Label
   fictional data `example data`. The footer always says `recreated demo`.
7. **One at a time, no empty cards, finished frame 0, clean loop** (01_style_guide §9).
8. **Connectivity:** each line hands off to the next ("Step one… Step two…", "It doesn't just… It rebuilds…", "Then…").
   If lines could be shuffled without anyone noticing, the script is a list and fails.
9. **House TTS only.** Narration comes from the `voiceover` CLI (voice Kai), never edge-tts, ElevenLabs or `say`. Never
   post-process the mp3; change `--pace` or `--fixes` instead (02_voice_and_audio.md).
10. **Fast pace (v12):** `punchy` pace, `tight` pauses, script as one paragraph, captions fade in over 0.12 s, 2.0 s end
    hold, no header. Never change the owner's words to make it faster.
11. **The owner approves before anything is posted.** Build test versions and a review copy; posting is done by hand.

## Lessons learned (what went wrong before, and the fix)
| Problem | Fix |
|---|---|
| A word is mispronounced | `fixes.txt` line `word=rescue` (house default `niche=neesh`); never edit the audio |
| House TTS cues start ~0.4 s before the voice | words.py finds the real onset from the audio |
| Kai mp3 is ~−20.8 LUFS with sharp peaks, so a gain-only mix can't reach −14 LUFS | Owner decides whether the final mix may use a limiter |
| Earlier reels had cards sitting empty for 0.5 s | A card appears with its first content, or a placeholder row that is real content |
| Lists shown before they were spoken | Every row/chip/tile has its own word time; frame 0 holds only the hook |
| Text in fallback fonts | Fonts installed; the page awaits `document.fonts` for every weight before rendering |
| Swooshes on every cut annoyed the owner | Removed; ticks only |
| Agent invented labels not in the facts | Every non-fact label is fictional and tagged `example data`; list them in the hand-off |
| Hard-coded seconds broke when the voice was regenerated | Scenes use `at('word')`, `end('word')` and `cut('word')` from words.json |
| Whisper over the whole voice file dropped the first 3 words (SCRIPT reel) | words.py transcribes each phrase on its own |
| A card's height formula didn't count its first row, so the last row hung out of the card (SCRIPT reel) | Check the frame where the LAST row lands, not just the first |
| The product site was blocked on the office network | Research it through search and directory listings; record the source in facts.md and flag anything unconfirmed |
| Gaps between scenes felt slow (66 s reel, pauses averaged 0.62 s) | punchy + tight + one paragraph: 54 s, pauses ~0.5 s |
| Owner disliked whooshes, cut pops, deep booms and the end sting | v12 palette: dings, step ticks, chimes, keys, clicks; whoosh only on slams |
| A hand-written mix script per reel drifted from the visuals | Sounds are declared in the page with sfx()/typeSfx()/stepSfx() and mixed by tools/sfx.py |
| A riser loop never ended (geometric gap shrink) and the run was killed | Put a floor on any shrinking interval |
| Stereo export read −11 LUFS | Duplicate mono at −3 dB per channel (export.sh) |
| Python 3.15 can't build faster-whisper's deps; corporate TLS breaks Python HTTPS | See 04_setup_mac.md |

## QA checklist (run on every reel before hand-off)
**Technical**
- [ ] `reel_ig.mp4`: 1080×1920, 30/1, yuv420p, H.264 Main, AAC stereo 44.1 kHz; frame count = duration × 30
- [ ] Loudness −14 ± 0.5 LUFS, true peak ≤ −1 dBFS (export.sh prints both). With Kai and gain only, expect ~−20 LUFS (see 02)
- [ ] Voice is the house `voiceover` output, unprocessed; the .srt was regenerated with the final script
- [ ] `render.js --cues` was re-run after the last scene edit; sfx.py printed the cue counts (expect ~2 cues per second)
- [ ] Every typed text has typeSfx, every list has stepSfx, every slam has whoosh, every done-moment has ding2; no sound on plain cuts
- [ ] The music bed drops on the first step and fades after the last word; nothing plays after the bed fades
- [ ] Length 35–50 s; the end card holds ~2.4 s after the last word

**Sync**
- [ ] Headline words land on their spoken words (spot-check 5 words against words.json)
- [ ] Counter ticks are heard exactly when the digits jump
- [ ] Cuts happen in pauses, never mid-word

**Visual**: render `--only` at every cut ±0.05 s and at every list item, then look at the contact sheet
- [ ] Frame 0 looks finished; the last frame is a complete end card
- [ ] No list item, row or chip before its word; no empty card at any time
- [ ] No overlap with the headline zone or chrome; nothing clipped; the headline fits in ≤ 3 lines
- [ ] No `$`, no logos, no faces, no "open source" unless true; fictional data labelled `example data`
- [ ] Consecutive shots alternate background (`v:1`) so cuts read

**Content**
- [ ] Every number matches facts.md (with date); the caption carries the honest caveats (cost, licence)
- [ ] The keyword is the same in voice, headline, comment box, slam and caption line 1

## Caption template (post copy)
```
Comment "<KEYWORD>" and I'll send you the link to the <thing>.

<What it does, 2-3 concrete sentences, second person.>

Here's how you'd run it. <install command>. <what you give the agent>. <what you get>.

Two quick heads-ups. <honest cost caveat>. <licence/limits caveat>.

<proof number> as of <date>. Repo: <owner/repo>.

Follow @haneefbuilds.ai for more AI dev tools.

#tag1 #tag2 #tag3 #tag4
```
The caption has one ask (the keyword) and 3–5 hashtags. The Follow line lives in the caption, not in the voice.

## Cover
`cover/cover.html`, same style:
- 2–4 headline words (a number plus the payoff) with one `[box]` and one `<pill>`.
- One sub line in 600 grey.
- One white card that tells the story.
- All key content between y 330 and 1590 (4:5 grid crop). No `$`, no logos, no face.

Hypit's cover was "100 Reels. Free." (`reference/hypit/cover_v2.png`).
