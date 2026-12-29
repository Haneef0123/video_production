# 02 — Voice (ElevenLabs)

## Voice
- Voice: **Chris — Charming, Down-to-Earth**, id `iP95p4xoKVk53GoZ742B`.
- Model: `eleven_v4`. Settings used: stability 0.45, similarity 0.8, style 0.35, speaker boost on.
- One call per full script (not per line): the model keeps its own prosody across sentences.

## Tempo
ElevenLabs reads ~160 wpm. The kit targets the reference pace (usually 175–185 wpm) with **one** `atempo` pass:
`atempo = target_wpm / 160`, clamped to 0.9–1.25. It is the same mechanism the old studio used for “punchy”.
Never use tempo to fix emotion — rephrase instead.

## Emphasis
- **Caps are ignored** and **SSML is spoken aloud** (`<prosody…>` comes out as “procity rate equals…”).
  Measured on this engine; do not rely on either.
- The only working lever is **phrasing**: put the word in its own short sentence.
  Measured on “seconds”: +3.8 dB mid-sentence → **+11.4 dB** as its own sentence, with a pitch reset.
- 3–4 punch points per reel is the ceiling; each one costs a pause.

## Pipeline
`voice_eleven.py` → `voice/voice_final.wav` (48 kHz), `public/voiceover.mp3`, `public/voiceover.srt`,
`words.json`. Words are aligned by matching the script's tokens to Whisper's timings, so spelling stays exact.

An MCP take (or any existing file) goes through the same alignment: download it, then
`python3 reel_kit_v2/tools/voice_align.py --reel reels/<name> --audio <take.mp3> --tempo 1.0`.

In OpenCode the ElevenLabs **MCP** (`creative_generate_speech`) does the same call without an API key; the
returned URL is short-lived, download it immediately.

## Rate limits
The workspace throttles (429) after bursts. One generation at a time, ~60–90 s apart; the voice is cached
afterwards, so this is a one-off cost per script edit.
