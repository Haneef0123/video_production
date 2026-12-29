# 08 — Lessons (the bug log)

Every rule above exists because of a specific failure. Keep this list growing.

| symptom | cause | fix |
|---|---|---|
| skills grid overflowed its card | 2 columns × 6 rows in a card sized for 4 rows | 3×4 grid, card sized to content |
| traffic-light dots hidden | card started at y 470, on the scene tag | cards start at y ≥ 560 |
| card empty for ~3 s | chips timed to a word that lands late | reveal from the shot start |
| third check outside the card | card height fixed at 700, content to 728 | size the card to content |
| edit rows missing | `c +=` omitted in a `forEach` | audit: empty state |
| headline line clipped | 3 lines at 78 px do not fit a 215 px band | width **and** height fit check, floor 46 px |
| pill past the frame edge | nowrap key group wider than the column | split the block (CTA into two blocks) |
| calendar stacked at the card edge | absolute children inside a flex row | explicit left offsets |
| music died under the CTA | track hit its own breakdown at 30 s | check the last 8 s; pick a steady track |
| voice said “procity rate equals…” | SSML sent to a TTS that reads tags | never use SSML; phrase instead |
| 429 from ElevenLabs | parallel generations | one at a time, 60–90 s apart |
| a whole card vanished below one line | raw `<script>` inside `innerHTML` — the unclosed tag swallows every sibling after it | write it as `&lt;script&gt;` (and `&lt;/script&gt;`) |
| every mono line rendered grey at 16 px | `"Geist Mono"` quoted inside a `style="…"` attribute ends the attribute early | single quotes in `MONO`, or `&quot;` |
| new card sat under the old headline for 0.3 s | shot cut in the middle of the pause, headline switches on the word | start the shot at `at(word) - 0.06`, not `cut(word)` |
| 22 “orphan” cues after a clean mix | card whooshes placed on the cut (up to 0.9 s from the word) | cue on the word, not the cut — move card sounds to `at(word)` |
| frame edit never reached the mp4 | `render.js --from` skips frames that already exist, silently | add `--force` when re-rendering a range |
| progress rail drew on top of the end card | rail is chrome; the comment card ran to y 1630 | keep the last card under y 1450, or set `n: null` on the CTA shot |
