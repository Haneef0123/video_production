#!/usr/bin/env python3
"""Align an existing narration take (mp3/wav) to the reel's script -> house voice files.

Use when the voice was generated outside voice_eleven.py — e.g. the ElevenLabs MCP
(`creative_generate_speech`), which returns a signed URL instead of a key. Download the take first,
then point this at it. Same outputs as voice_eleven.py: voice/voice_final.wav, public/voiceover.mp3/.srt,
words.json, voice/voiceover.json.

Usage:
  python3 reel_kit_v2/tools/voice_align.py --reel reels/<name> --audio /path/take.mp3 [--tempo 1.0]
"""
import argparse, json, os, re, subprocess, sys
import numpy as np, soundfile as sf

ROOT = '/Users/haneefshaikh/Documents/Video_production'
FF = '/opt/homebrew/bin/ffmpeg'
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--reel', required=True)
    ap.add_argument('--audio', required=True)
    ap.add_argument('--tempo', type=float, default=1.0)
    a = ap.parse_args()
    reel = a.reel.rstrip('/')
    script = open(os.path.join(reel, 'script.txt'), encoding='utf8').read().strip()

    os.makedirs(os.path.join(reel, 'voice'), exist_ok=True)
    os.makedirs(os.path.join(reel, 'public'), exist_ok=True)
    sped = os.path.join(reel, 'voice', 'voice_final.wav')
    mp3 = os.path.join(reel, 'public/voiceover.mp3')
    af = ['-filter:a', f'atempo={a.tempo}'] if abs(a.tempo - 1.0) >= 1e-3 else []
    subprocess.run([FF, '-y', '-v', 'error', '-i', a.audio, *af, '-ac', '1', '-ar', '48000',
                    '-c:a', 'pcm_s16le', sped], check=True)
    subprocess.run([FF, '-y', '-v', 'error', '-i', a.audio, *af, '-c:a', 'libmp3lame', '-b:a', '160k', mp3],
                   check=True)

    y, sr = sf.read(sped, dtype='float32')
    dur = len(y) / sr
    import librosa
    y16, _ = librosa.load(sped, sr=16000, mono=True)
    from faster_whisper import WhisperModel
    m = WhisperModel('small.en', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(y16.astype(np.float32), language='en', word_timestamps=True, vad_filter=False)
    wh = [(float(w.start), float(w.end), w.word.strip()) for s in segs for w in (s.words or []) if w.word.strip()]

    lines = [l for l in script.splitlines() if l.strip()]
    tokens = [(pi, t) for pi, line in enumerate(lines) for t in line.split()]
    from difflib import SequenceMatcher
    sm = SequenceMatcher(None, [norm(t) for _, t in tokens], [norm(w[2]) for w in wh], autojunk=False)
    mapped = {}
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1): mapped[i1 + k] = j1 + k
    out = []
    for idx, (pi, tok) in enumerate(tokens):
        if idx in mapped:
            aa, bb, _ = wh[mapped[idx]]
        else:
            prev = next((mapped[k] for k in range(idx - 1, -1, -1) if k in mapped), None)
            nxt = next((mapped[k] for k in range(idx + 1, len(tokens)) if k in mapped), None)
            if prev is not None and nxt is not None:
                span = nxt - prev
                aa = wh[prev][1] + (wh[nxt][0] - wh[prev][1]) * ((idx - prev) / span)
            elif prev is not None:
                aa = wh[prev][1] + 0.05
            else:
                aa = wh[0][0] if wh else 0.0
            bb = aa + 0.12
        out.append({'w': tok, 'start': round(float(aa), 3), 'end': round(float(max(bb, aa + 0.08)), 3), 'phrase': pi})
    json.dump(out, open(os.path.join(reel, 'words.json'), 'w'), indent=0)

    def ts(s):
        h, r = divmod(max(s, 0), 3600); mi, r = divmod(r, 60)
        return f'{int(h):02d}:{int(mi):02d}:{r:06.3f}'.replace('.', ',')
    with open(os.path.join(reel, 'public/voiceover.srt'), 'w', encoding='utf8') as f:
        n = 0
        for pi in range(len(lines)):
            ws = [w for w in out if w['phrase'] == pi]
            if not ws: continue
            n += 1
            f.write(f'{n}\n{ts(ws[0]["start"])} --> {ts(ws[-1]["end"])}\n{lines[pi]}\n\n')
    json.dump({'engine': 'elevenlabs', 'voice': 'iP95p4xoKVk53GoZ742B', 'model': 'eleven_v4', 'atempo': a.tempo,
               'duration': round(dur, 3), 'cues': len(lines)},
              open(os.path.join(reel, 'voice/voiceover.json'), 'w'), indent=1)
    print(f'voice {dur:.2f}s, {len(out)} words, {len(lines)} cues')


if __name__ == '__main__':
    main()
