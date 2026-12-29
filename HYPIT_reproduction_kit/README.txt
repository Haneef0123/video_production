HYPIT reel reproduction kit (@haneefbuilds.ai, https://www.instagram.com/reel/De0xibcTMkE/)

Start with HYPIT_Reel_Master_System.md, which covers the whole system.

Exact rebuild:  PY=/path/to/python-with-numpy-soundfile-pyloudnorm bash reproduce.sh
  It renders 1308 frames, encodes, mixes and muxes, then makes the phone export and the cover,
  and cmp's each one against final/.
  Verified 2026-10-25: byte-identical to the posted file (md5 137720e9dd23eccb9a1640419294f89a).
  Requires Chrome at /usr/bin/google-chrome, node 20, ffmpeg 7.1, and the Plus Jakarta Sans,
  Geist Mono and Inter fonts.

Folders
  build/      final index.html + Claude parts (src/), render.js, PROMPT.md, audio/, puppeteer shim,
              jobs_ref/ style template, ref/ style frames
  voice/      edge-tts phrase plan, rate fitting, mastering, saved phrase mp3s
  reference/  reference reel, transcript, breakdown + fact log, scripts, gate inputs and reports
  gate/       gate.py, manual template, scorer skills (copy to ~/.claude/skills), voice.md
  cover/      cover.html (v=2 posted), shot.js, cover PNGs
  sop/        Reel_Production_SOP.md
  final/      posted mp4, master mp4, cover, frame0, contact sheet, caption, script
