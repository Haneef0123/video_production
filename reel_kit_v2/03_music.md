# 03 — Music

## Licence
Mixkit Stock Music Free License (commercial use, no attribution required). One track per reel. Never reuse
another creator’s audio.

## Rule: the drop is on frame 0
This format is energetic from the first frame. Take the track **from its drop** and run it continuously to the
end. No filtered intro, no splice — a single section cannot drift or land on a breakdown by accident.

Only shaping:
- **duck −8 dB under speech**, 180 ms attack / 450 ms release
- **CTA filter-down**: low-pass 900 Hz + −5 dB from ~0.45 s before the keyword
- **end fade** 1.3 s (squared)

## Choosing a track
- 117–130 BPM, instrumental, a clear drop, and **≥ 40 s of steady energy from that drop**.
- Check the tail: Rising Forest and Cat Walk both lose 18–20 dB in their last 8 s, which reads as the music
  dying under the CTA. They were replaced by Minimal Emotion and Brainiac.
- `assets/tracks.json` holds the measured fingerprints (bpm, drop, steady_s). Add to it when you measure a new one.

## Build
Bed only:
```
python3 reel_kit_v2/tools/music_build.py --reel reels/<name> --track "Deep Urban"
```
Writes `audio/music/bed.wav` at exactly the reel length.

Bed + palette + mix + master + mux, one command (this is what you normally run):
```
python3 reel_kit_v2/tools/variants.py --reel reels/<name> --pairs "a=Deep Urban"
# -> reels/<name>/reel_a.mp4   (pass more pairs to get more versions)
```
`variants.py` needs `audio/cues.json` and `audio/palette/<id>/` (see 04).

## Levels
Bed −12.5 dB under speech-active RMS (the −8 dB sidechain is baked in already), master to −14 LUFS.
