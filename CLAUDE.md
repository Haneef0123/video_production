# Video_production

Instagram reels for @haneefbuilds.ai. **Always follow `reel_playbook/`**: read `reel_playbook/README.md` first, then the
numbered guides. New reels go in `reels/<name>/` (`bash reel_playbook/tools/new_reel.sh <name>`). Use `.venv/bin/python`
for every Python tool. **Narration: house TTS only** (`voiceover` CLI, voice Kai,
`ICL_en_male_310M_CoreyK`); never edge-tts, ElevenLabs or `say`, and never post-process its mp3. When the owner sets a new rule, add it to `reel_playbook/03_rules_and_qa.md`.

**Renderer: ask the owner v1 or v2 at the start of every new reel.** Two versions render the same reels and share the
same inputs: **v1** = `reel_playbook/` (`render.js` + ffmpeg, ~5 min, keeps `build/frames/`, writes `reel_ig.mp4`) and
**v2** = `reel_playbook_v2/` (HyperFrames, ~25 s, adds a `check` QA gate, writes `reel_ig_hf.mp4`). Ask with the question
tool, recommend v2, and record the answer with `bash render.sh reels/<name> --set v1|v2`. Never ask twice for the same
reel, never choose for the owner, and never edit one version to do the other's job. Build and export with
`bash render.sh reels/<name>` (it dispatches on `reel.json`'s `renderer`); `RENDERER=v1 bash render.sh …` overrides once.

`HYPIT_reproduction_kit/` is the original Hypit build: reference only, don't edit it.
