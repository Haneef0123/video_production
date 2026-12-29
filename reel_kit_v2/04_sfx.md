# 04 — SFX (earshot bank)

## Palettes
Five palettes, each a coherent material family from earshot’s 252-sound bank (MIT):

| id | label | material |
|---|---|---|
| a | crisp tech | plastic pops, glass keys, celesta |
| b | wood and felt | wood knocks, felt keys, marimba |
| c | digital glitch | data blips, glitch hits, zips |
| d | glass and air | drips, glockenspiel, velvet swipes |
| e | sub and impact | deep kick/punch/sub, desk knocks |

`assets/palettes/<id>.json` holds the earshot ids and pitches per role. Render them into a reel with
`bash tools/render_palette.sh reels/<name> a`.

## Cue policy
- **25–30 cues** for a 40 s reel (~6–7 per 10 s). Ticks and typing are not “effects” for this count.
- Cue on **words**, not on cuts. A cue is tied to the thing it sounds: a chip landing, a card appearing.
- Ends of phrases get the big hits; middles get ticks.
- Never a whoosh on every cut.

## Levels
Effects at **+2…+11 dB over the voice peak** (measured), dry, centred, mono for point sources, stereo for
sweeps. Keep 1–4 kHz free where the voice lives.

## Variants
The same cues work with any palette: swapping palettes and music is free (see 07).
