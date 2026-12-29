# Quickstart — from a video file to a posted reel

Everything runs from the project root:

```bash
cd /Users/haneefshaikh/Documents/Video_production
```

## 0. One-time setup (already true on this Mac)

| need | check |
|---|---|
| Chrome | `/Applications/Google Chrome.app` exists |
| Node | `export PATH=$HOME/.nvm/versions/node/v24.20.0/bin:$PATH` (not on PATH by default) |
| earshot | `/Users/haneefshaikh/Documents/Video_production/tools/earshot/.venv` |
| Python | `.venv/bin/python` (librosa, whisper, soundfile) |
| ElevenLabs key | dashboard → API keys → `export ELEVENLABS_API_KEY=sk_…` (only for the voice step) |

## 1. Analyse a reference

```bash
bash reel_kit_v2/tools/from_reference.sh \
  "/Users/haneefshaikh/Downloads/reference.mp4" \
  my_reel \
  AGENT
```

Takes ~2 minutes. Creates:

```
reels/my_reel/
  reference/ANALYSIS.md     ← read this first
  reference/sheet.png       ← earshot's listening picture
  reference/palette.json
  reference/timeline.json
  script.txt                ← extracted narration, one sentence per line
  words.json                ← word timings of the REFERENCE (scaffold only)
  build/index.html          ← kit template
```

## 2. Read the dossier

Open `reference/ANALYSIS.md`. What to look for:

- **Voice** — wpm and pauses. `189.9 wpm` means a fast read; your ElevenLabs take should land near it.
- **Script** — the full narration. Decide: keep it verbatim, or rewrite in your voice.
- **Sections / cuts** — the reference's shot rhythm; copy that rhythm, not its scenes.
- **Look** — light or dark. If dark, the template needs inverting before you start.
- **Warnings** — clipping, true peak, sections with no music.

Tip: `ANALYSIS.md` is the truth about what the reference *is*; the reel you build is what it *should be*.

## 3. Write the script

Edit `reels/my_reel/script.txt`:

- one sentence per line, no blank lines unless you want a longer pause
- 100–125 words for a ~40 s reel at ~175 wpm
- keep every claim inside `facts.md`

## 4. Generate the voice (the only paid step)

```bash
export ELEVENLABS_API_KEY=sk_…
python3 reel_kit_v2/tools/voice_eleven.py \
  --reel reels/my_reel \
  --tempo 1.19          # from reel.json's suggested tempo (reference wpm / 160)
```

Output: `voice/voice_final.wav`, `public/voiceover.mp3`, `public/voiceover.srt`, `words.json`.
Listen before going further. Wrong feel → rephrase the script, not the tempo.

## 5. Headline blocks

```bash
python3 reel_kit_v2/tools/make_data.py reels/my_reel
```

It creates `blocks.txt` (one block per sentence). Edit it:

- `[word]` = peach outline box, `<word>` = solid peach pill
- keep blocks under ~9 words; split long sentences into two or three blocks
- the block's words must be the spoken words, in order

Re-run the command after editing. It prints every block with word times and writes `build/meta.json`.

## 6. Scenes

Open `reels/my_reel/build/index.html`, find the `SCENES` section and the `SHOTS` array.

1. Copy a scene function from the template that fits the beat (repo card, score card, list, dark statement, CTA).
2. Change its copy; keep the geometry (`card(x, y, w, h)`, `titlebar`, `chip`, `peachPill`, `greenCheck`).
3. Add one shot per scene in `SHOTS`, cutting on `cut('word')`.
4. Rules: cards start at y ≥ 520, size the card to its content, one item per spoken word, alternate `v: 1`.

Spot-check while you write:

```bash
cd reels/my_reel/build
export PATH=$HOME/.nvm/versions/node/v24.20.0/bin:$PATH
node render.js --only=0,4,8,12,16,20 --out=check
node audit_layout.js --out ../qa/layout
```

`audit_layout.js` is the fast feedback loop: it names the shot and the defect
(`outside-card`, `chrome`, `empty`, `overflow`, `collide`, `late`).

## 7. Render

```bash
cd reels/my_reel/build
node render.js --out=frames          # ~5–6 fps, 3–4 min for 40 s
```

## 8. Sound

```bash
# palette takes (once per palette)
bash reel_kit_v2/tools/render_palette.sh reels/my_reel a

# bed + effects + mix + master + mux, one command
python3 reel_kit_v2/tools/variants.py --reel reels/my_reel --pairs "a=Deep Urban"
# more versions: --pairs "a=Deep Urban,b=Hazy After Hours,c=Minimal Emotion"
```

Output: `reels/my_reel/reel_a.mp4` (etc.). Voice and frames are reused, so extra versions are free.

The cues come from `audio/cues.json` — 25–30 events tied to words. Edit it if a sound lands on the wrong beat.

## 9. Export + gate

```bash
bash reel_kit_v2/tools/export.sh reels/my_reel     # uses audio/out/final.wav
bash reel_kit_v2/tools/verify.sh reels/my_reel     # layout + alignment + loudness
```

`verify.sh` fails on: a card outside its bounds, an empty card, a headline line clipped,
a cue with no word, fewer than 3 cues per 10 s, cuts mostly unsounded, loudness off target,
true peak over −1 dBTP.

If you used `variants.py`, the mux already happened; run `verify.sh` on the variant you picked
and copy `reel_a.mp4` to the delivery folder.

## 10. Cover + caption

```bash
cd reels/my_reel/cover
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --force-color-profile=srgb --hide-scrollbars --window-size=1080,1920 \
  --virtual-time-budget=3000 --screenshot=cover.png "file://$PWD/cover.html"
```

Write `caption.txt` with the keyword as the first line's ask, 3–5 sentences of substance,
two honest caveats, the date on any number, and **max 5 hashtags**.

## Troubleshooting

| symptom | fix |
|---|---|
| `node: command not found` | `export PATH=$HOME/.nvm/versions/node/v24.20.0/bin:$PATH` |
| `ffmpeg not found` | `export PATH=/opt/homebrew/bin:$PATH` |
| `word not found in words.json` | the scene references a word the script no longer has; fix the key or re-run make_data |
| page error in render | open `index.html?render=1` in Chrome and read the console |
| layout audit `chrome` | card above y 520 |
| layout audit `empty` | elements revealed after the shot ends (or a missing `c +=`) |
| alignment `orphan` | a cue more than 250 ms from any word |
| ElevenLabs 429 | one generation at a time, 60–90 s apart |
