# 07 — Costs

| action | cost |
|---|---|
| voice generation (ElevenLabs) | ~84 credits ≈ $0.008 per 40 s take, one call per script |
| music / SFX variants | **zero** — voice, words, frames are reused |
| re-render of the picture | zero — local |
| re-mix / re-master | zero — local |
| earshot analysis | zero — local models |

Rule: **credits are spent only when the words change.** Everything else — music, palette, levels, layout,
timing — is free to iterate.

`variants.py` exists for that reason: five music/SFX cuts of a finished reel cost nothing.
