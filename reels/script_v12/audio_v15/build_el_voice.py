"""Turn the ElevenLabs narration into the house voice files (voice_final.wav, voiceover.mp3/.srt, words.json).

The owner picked the ElevenLabs voice (Chris). ElevenLabs reads at ~160 wpm; the reel was cut at ~183 wpm, so the
voice is sped 1.10x with the same atempo mechanism the house studio uses for its "punchy" preset (no other processing).

Aligns the script's tokens to Whisper's word timings so words.json keeps the exact script spelling.
"""
import json
import os
import re
import subprocess
import sys

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

REEL = '/Users/haneefshaikh/Documents/Video_production/reels/script_v12'
SRC = '/Users/haneefshaikh/Documents/Video_production/work/tts_test/el_full.mp3'
TEMPO = 1.10
FF = '/opt/homebrew/bin/ffmpeg'

norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())

# ---------------------------------------------------------------- tempo
sped = '/tmp/el_speed.wav'
subprocess.run([FF, '-y', '-v', 'error', '-i', SRC, '-filter:a', f'atempo={TEMPO}',
                '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', sped], check=True)
sped_mp3 = '/tmp/el_speed.mp3'
subprocess.run([FF, '-y', '-v', 'error', '-i', SRC, '-filter:a', f'atempo={TEMPO}',
                '-c:a', 'libmp3lame', '-b:a', '160k', sped_mp3], check=True)

y, sr = sf.read(sped, dtype='float32')
dur = len(y) / sr
import librosa
y16, _ = librosa.load(sped, sr=16000, mono=True)
print(f'sped: {dur:.2f}s')

# ---------------------------------------------------------------- words
m = WhisperModel('small.en', device='cpu', compute_type='int8')
segs, _ = m.transcribe(y16.astype(np.float32), language='en', word_timestamps=True, vad_filter=False)
wh = [(float(w.start), float(w.end), w.word.strip()) for s in segs for w in (s.words or []) if w.word.strip()]
print(f'whisper: {len(wh)} words')

lines = [l for l in open(os.path.join(REEL, 'script.txt'), encoding='utf8').read().splitlines() if l.strip()]
script_tokens = []
for pi, line in enumerate(lines):
    for tok in line.split():
        script_tokens.append((pi, tok))
print(f'script: {len(script_tokens)} tokens in {len(lines)} lines')

# align script tokens to whisper words with SequenceMatcher, then interpolate unmatched tokens
from difflib import SequenceMatcher

sn = [norm(t) for _, t in script_tokens]
wn = [norm(w[2]) for w in wh]
sm = SequenceMatcher(None, sn, wn, autojunk=False)
mapped = {}
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1):
            mapped[i1 + k] = j1 + k

out = []
n = len(script_tokens)
for idx, (pi, tok) in enumerate(script_tokens):
    if idx in mapped:
        a, b, _ = wh[mapped[idx]]
    else:
        prev = next((mapped[k] for k in range(idx - 1, -1, -1) if k in mapped), None)
        nxt = next((mapped[k] for k in range(idx + 1, n) if k in mapped), None)
        if prev is not None and nxt is not None:
            a = wh[prev][1] + (wh[nxt][0] - wh[prev][1]) * (idx - (idx - 1)) / max(1, (nxt - prev))
            b = a + 0.12
        elif prev is not None:
            a = wh[prev][1] + 0.05
            b = a + 0.12
        else:
            a = wh[0][0] if wh else 0.0
            b = a + 0.12
    out.append({'w': tok, 'start': round(float(a), 3), 'end': round(float(max(b, a + 0.08)), 3), 'phrase': pi})

json.dump(out, open(os.path.join(REEL, 'words.json'), 'w'), indent=0)

# ---------------------------------------------------------------- voice files
os.makedirs(os.path.join(REEL, 'voice'), exist_ok=True)
os.makedirs(os.path.join(REEL, 'public'), exist_ok=True)
sf.write(os.path.join(REEL, 'voice', 'voice_final.wav'), y, sr, subtype='PCM_16')
subprocess.run(['cp', sped_mp3, os.path.join(REEL, 'public', 'voiceover.mp3')], check=True)

# SRT, one cue per script line
def ts(s):
    h, r = divmod(max(s, 0), 3600)
    mi, r = divmod(r, 60)
    return f'{int(h):02d}:{int(mi):02d}:{r:06.3f}'.replace('.', ',')

cues = []
for pi, line in enumerate(lines):
    ws = [w for w in out if w['phrase'] == pi]
    if not ws:
        continue
    cues.append((ws[0]['start'], ws[-1]['end'], line))
with open(os.path.join(REEL, 'public', 'voiceover.srt'), 'w', encoding='utf8') as f:
    for i, (a, b, t) in enumerate(cues, 1):
        f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n')

json.dump({'engine': 'elevenlabs', 'voice': 'Chris (iP95p4xoKVk53GoZ742B)', 'model': 'eleven_v4',
           'atempo': TEMPO, 'duration': round(dur, 3), 'cues': len(cues)},
          open(os.path.join(REEL, 'voice', 'voiceover.json'), 'w'), indent=1)
print(f'wrote voice_final.wav {dur:.2f}s, {len(out)} words, {len(cues)} cues')
