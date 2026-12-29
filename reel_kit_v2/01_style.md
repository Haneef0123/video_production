# 01 — Style

## Canvas
- 1080 × 1920, 30 fps, warm paper `#E9E7E3` with a faint grid, one peach accent `#F4A884`.
- Chrome: `HANEEFBUILDS.AI` header at y 228, scene tag at y 470 left, status pill at y 470 right,
  footer `● recreated demo` at y 1560.
- **Safe zones**
  - headline band: y 210–450 (3 lines max)
  - chrome row: y 470
  - **cards start at y ≥ 520** — anything above sits on the scene tag and hides the traffic-light dots
  - footer at 1560

## Headline engine
- Blocks come from `blocks.txt`; `[word]` = outline box, `<word>` = peach pill.
- Blocks are laid out in a 900 px column at x 90. A block must fit **860 px wide** and its lines must fit the
  215 px band; the engine shrinks the font from 78 down to 46 px until both are true.
- If a block still does not fit, **split it** — do not shrink below 46 px and do not let a line fall past y 450.
  (The CTA line was split into `Comment "AGENT"` / `and I'll DM you the full guide.` for exactly this.)
- Pills and boxes use padding = 0.18 × font and must stay inside x 990.

## Cards
- White, 26 px radius, 2 px `#E2DFDA` border, soft shadow, titlebar with three dots.
- **Size the card to its content.** A fixed height is how the `/yt-script` third check fell out of the card.
- Content starts at 90–100 px below the card top; the last element needs ≥ 40 px before the card edge.
- One item per spoken word. No empty cards: the first row appears with the card.

## Scene patterns in the template
repo card · skills grid · score card · title+thumbnail pair · timeline/edit list · comments+calendar ·
dark statement card · ranked list · setup/install · comment CTA. Copy one, change the copy, keep the geometry.

## Motion
- `popS(t, t0)` for arrivals (0.18 s, scale 0.92 → 1), `slamS` for one big statement.
- Reveal elements on the word that causes them, not on a timer.
- Alternate `v: 1` between shots so cuts read.
