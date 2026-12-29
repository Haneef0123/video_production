# Reel production for @haneefbuilds.ai

This folder makes 9:16 Instagram reels in the owner-approved **v12** style. **Always follow `reel_playbook/`**: read
`reel_playbook/README.md` first, then the numbered guides (01–04). `reel_playbook/example_script_v12/` is the finished
reference reel: its inputs, its page with every scene and sound cue, and its output mp4. New reels go in `reels/<name>/`
(`bash reel_playbook/tools/new_reel.sh <name>`). Use `.venv/bin/python` for every Python tool.

Non-negotiable rules:
- **Narration:** the house TTS `voiceover` CLI only, voice Kai `ICL_en_male_310M_CoreyK`, `--pace punchy --pauses tight`,
  the script as one paragraph (one sentence per line, no blank lines).
  - Never edge-tts, ElevenLabs or macOS `say`.
  - Never post-process the mp3 (no atempo, pitch, EQ, compression, limiter or trimming).
  - Pronunciation fixes go in `--fixes` / `fixes.txt` only.
  - If `voiceover` is missing or fails, stop and show the error. Never substitute another engine.
- **The script is the owner's words.** Never change, add or drop words. Only line breaks are yours.
- **Sound:** the v12 palette in `reel_playbook/tools/sfx.py`, declared per event in the page with `sfx()`, `typeSfx()`
  and `stepSfx()`, plus counter ticks and the lo-fi bed. No swishes on scene cuts, no pops, no deep booms on keywords,
  no end sting.
- **Visuals:** the light Hypit look, no header, no `$` anywhere, no real logos, product UI or faces. Label fictional data
  `example data` and keep the footer `recreated demo`. Show one item per spoken word, never an empty card.
- **Facts only** on screen and in the caption, each with a source in `facts.md`. Flag anything unconfirmed to the owner.
- **The owner approves everything before posting**, and posts by hand. Never post, send or upload anything yourself.
- **Keep earlier versions** (`reel_ig_v1.mp4`, `v2`…) when making changes; don't overwrite a version the owner has seen.
- When the owner sets a new rule, add it to `reel_playbook/03_rules_and_qa.md` (and here if it is non-negotiable).
