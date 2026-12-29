# 01 — Visual style guide (v12: the Hypit / "Claude Motion" light style, fast-paced captions)

All values come from the Hypit render source (`reference/hypit/hypit_index.html`), and the template uses them unchanged.
Change them only on purpose.

## 1. Canvas
- 1080×1920, 30 fps. The duration is the speech end plus a **2.0 s hold** on the end card (v12; Hypit used 2.4 s).
- Deterministic: every pixel is a pure function of `t`. There are no CSS animations, no timers and no randomness.
- Layers, bottom to top:
  - `#bg`: gradient + grid + glow, rebuilt on each cut.
  - `#cam` › `#stage`: the scene; carries the push-in and the slam shake.
  - `#cam` › `#head`: the headline captions, clipped to y 222–458.
  - `#chrome`: header, tag, pill and footer, which never move.

## 2. Layout zones (y in px)
| Zone | y | Content |
|---|---|---|
| Header | 206 (centre) | **Off in v12** (`"header": ""`). Set `"header": "HANEEFBUILDS.AI"` to show it: Inter 400 23px, letter-spacing .45em, #8A8780, opacity .78 |
| Headline | 235–450 | The kinetic caption of the sentence being spoken, inside x 90–990 |
| Tag row | 494 | Left at x=80: 12px peach square + mono caps tag (24px, spacing .12em, #6E6B64). Right edge 1000: white status pill with a coloured dot + mono text |
| Step pill | 556 | Optional `STEP n` peach pill above the card |
| Stage | ~510–1600 | The main card, ~860–940 wide, usually at x 70–110 |
| Footer | 1640 | `● recreated demo`: mono 23px, #6E6B64 |

Keep everything important inside x 60–1020 and y 190–1680. Body and mono text are never smaller than 24px.

## 3. Colour tokens
| Token | Value | Use |
|---|---|---|
| bg gradient | #E9E7E3 → #D9D6D0 (angle ~168–186°, varied per shot) | page |
| grid | 1px rgba(20,20,22,.06), 64px cells (offset alternates per shot) | page |
| INK | #1A1A1E | headings, key words |
| SUB | #6E6B64 | secondary text |
| lead-in grey | #8A8780 | non-key headline words |
| card | #FFFFFF, border 2px #E2DFDA, radius 26, shadow `0 34px 70px -24px rgba(70,58,46,.30), 0 10px 24px -8px rgba(70,58,46,.12)` | all cards (`.lc`) |
| PEACH | #F4A884 | THE accent: pills, fills, tiles |
| PEACH_LN | #E0875F | box outlines, lines, cursor, sparkline |
| PEACH_INK | #C8693F | icons, the `>` / `$` prompt |
| PEACH_D | #97533C | gradient end, dark accents |
| PGRAD | 90°: #F4A884 → #E48F69 → #97533C | progress bars, underlines |
| GREEN | #3FB950 | **only** ✓ marks and "done/ready" dots (green text #1E7A36) |
| RED | #D7263D | not used in Hypit; for warning stamps only |

## 4. Fonts
- **Plus Jakarta Sans:** headlines (600/800) and UI text (500–800).
- **Geist Mono:** code, terminals, tags, labels, chips.
- **Inter:** the header only.

The fonts are installed in `~/Library/Fonts`. The page waits for `document.fonts`, so a missing font shows up as wrong
text in the spot check.

## 5. Headline captions (the signature)
- **Blocks:** one block per sentence, written in `blocks.txt`. A block shows from its first word until the next block's
  first word. It persists across scene cuts and is never scrolled or clipped.
- **Layout:** the whole block is laid out before any word appears. The size steps down from 78px to 58px until the block
  fits in **2 lines**; 3 lines are used only if 2 can't fit. Text is centred, line-height 1.12, letter-spacing −0.025em.
- **Word in (v12, snappy):** each word appears at **word start − 0.02 s** in its final position. Blur goes 10px→0, opacity
  0→1 and translateY 8px→0 over **0.12 s easeOutCubic** (the fast reference fades words in over ~0.1 s). Frame 0 shows the
  first word already sharp. (Hypit used −0.05 s and 0.22 s.)
- **Weights:** lead-in words are 600 grey #8A8780; key words (inside marks) are 800 #1A1A1E.
- **`[box]`:**
  - A 3px PEACH_LN outline with a faint peach fill (rgba(244,168,132,.16)) and four 10px square corner handles.
  - It draws left→right over 0.14 s, starting **0.06 s after the last word** of the group lands (v12).
- **`<pill>`:**
  - A solid PEACH rounded rect behind the words that wipes in left→right.
  - Use it for the 1–2 biggest payoffs per reel: the name, "free", the "100 variants" number and the keyword.
- **How much to mark:** about 1–3 groups per block. Mark the nouns and numbers that carry meaning, never filler words.

Hypit marks, for reference:
```
This GitHub repo hit almost [25,000 stars,]
and it [clones viral videos] with [AI agents.]
It's called <Hypit.>
[Step one,] find a reel that's [already working.]
It rebuilds the <whole format.>
Then ship <100 variants> from [one workflow.]
It's <free,> with [no seat pricing] and [no watermark.]
Comment <HYPIT,> and I'll send you the [link.]
```

## 6. Motion language
| Move | Spec | Helper |
|---|---|---|
| Pop-in | scale 0.92→1 (easeOutBack) + opacity, 0.18 s; bigger pops (pills) start at 0.6 | `popS(t, t0, dur, from)` |
| Slam | scale 1.6→1 over 0.18 s + 4-frame camera shake (5px) | `slamS()` + `SLAMS` |
| Push-in | the whole stage scales 1 → 1.018 across each shot | automatic |
| Draw-on | lines, sparklines, connectors and track clips grow left→right with easeOutCubic (0.2–0.35 s) | `eoc(P(t,a,b))`, `stroke-dasharray`, `clip-path` |
| Typing | letter by letter across the spoken words; block cursor blinks at 2.2 Hz | `typed()`, `cursor()`, `blink()` |
| Counter | jumps per step (never tweens the digits) with a 0.08 s scale bump 1→1.06→1; one tick sound per step | `ctr(name,t)` |
| Card grow | a card's height eases out as rows are added | `grow += eoc(P(...))` |
| Status change | pill text/dot changes (e.g. `rebuilding` → green `synced`) with a small bump | `st: [[0,..],[t,..]]` |
| Cut | **hard cuts only**, inside voice pauses; consecutive shots alternate `v:1` (peach glow, shifted grid) and change the gradient angle | `cut('word')` |
| Dim/focus | the chosen item gets a 3px peach ring; the others fade to 60% | |

Easings: `eoc` (easeOutCubic) for grows and wipes, `eob` (easeOutBack) for pops, `eio` (easeInOutCubic) for slides and
swaps.

## 7. Components (in template/index.html)
`card(x,y,w,h,inner)` · `titlebar(title,w,{html})` (3 dots + centred title with an icon) · `chip(text,{dot,bg,bd,tx,fs})`
· `peachPill(inner,fs)` · `greenCheck(sz)` · `initDot('AK')` (generic avatar) · `iconDot(icon)` · `reel(w,h,{g,init,views,cap})`
(abstract reel thumbnail: gradient, play button, caption bars) · `bar()` (grey text placeholder) · `hr()` · `exData()`
(`example data` chip) · `stepPill(t,t0,n)` · `stamp()` · icons `I.star book doc check send x fork term mag list chat brief
shield mic bot arrow mail play film swap layers wave coin spark`.

## 8. Scene catalogue: pick a pattern for each script beat

Two pattern libraries to copy from: `example_script_v12/build/index.html` (the v12 reel: 10 scenes **with their sound
cues**: draft cross-out, viral reels → AI → your reel, feed grid + copy menu, browser + paste + transcript, lock,
batch queue + counter, analysis rows, AI chat, guessing vs proven, comment end card) and `reference/hypit/hypit_index.html`
(13 Hypit scenes, no cues).
Each scene is **one mock UI that acts out its sentence**, and its items appear on the words that name them.

| Script beat | Pattern | Source (Hypit `reference/hypit/hypit_index.html`) |
|---|---|---|
| Hook with social proof | Repo card + big ticking star counter + sparkline + "almost 25K" pill | `S1` (line 176); template `S_PROOF` |
| "It does X to Y" | Original thumbnail → 3 variants popping one at a time, with drawn connector arrows + an agent chip | `S2` (205) |
| Name reveal | Big wordmark (Jakarta 800 ~170px) + gradient underline drawing on + mono repo path | `S3` (241) |
| Step: find / choose | `STEP n` pill + a feed card whose tiles pop per word; the winner gets a ring and the rest dim | `S4` (253) |
| Step: give it to an agent | Terminal card typing the prompt + "or" chips for the tool names | `S5` (276) |
| "Not just X" | A document card being highlighted line by line, shrinking left, + a question chip | `S6` (296) |
| Capabilities list | Timeline editor: one track per spoken item (captions / B-roll / effects) + word chips with sync lines + playhead; status turns green | `S7` (317) |
| "Swap / customise" | Before/after thumbnails + rotating swap icon + `field: old → new` rows typed one per word | `S8` (382) |
| Scale number | Big counter + 10×10 tile grid filling in sync + "1 → 100" pill | `S9` (423) |
| Pricing / free | "what it costs" card, ✓ rows per word (no `$`) | `S10` (451); template `S_CHECKS` |
| "You only pay for…" | Receipt card with zigzag bottom + chips per item | `S11` (471) |
| Install | Terminal typing the exact command + green `✓ ready` line + `one command` pill | `S12` (499); template `S_INSTALL` |
| CTA | Comment panel: keyword typed into the box, big peach keyword slam, `@you KEYWORD` row, `link sent ✓` chip | `S13` (515); template `S_END` |

Hypit shot rhythm: 13 shots in 43.6 s, each 1.2–5.9 s, one per sentence or idea. A shot holds until its words are spoken
plus a short settle, and cuts land in pauses.

## 9. Content rules for mock UIs
- **No logos and no real product look:** no GitHub page styling, octocat, Instagram UI or brand marks. Names appear as
  plain text in our own cards.
- **No faces or photos.** People are initial dots (`AK`, `RJ`). Thumbnails are abstract.
- **Fictional data is labelled** with an `example data` chip. View counts and the like are static. Only the counters in
  `reel.json` count, and each step makes a tick sound.
- **One at a time:** a list item, row, chip or tile appears exactly on its spoken word. Frame 0 shows only the hook.
- **No empty cards:** a card appears with its title plus its first real content. A slot that isn't due yet is not drawn
  at all.
- **Frame 0 looks finished** (header + first headline word + full hook card). The last frame is a complete end card, so the
  loop back to frame 0 feels clean.
- A counter's `before` value should already look impressive at frame 0 (Hypit started at 20,000 and ticked to 24,891).
