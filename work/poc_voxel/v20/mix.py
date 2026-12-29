"""20 s voxel reel: voice + Cat Walk bed + earshot SFX -> master at -14 LUFS."""
import json
import os
import subprocess

import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
SR = 48000
DUR = 21.4
SRC = '/Users/haneefshaikh/Documents/Video_production/reels/claude_plugins_30/audio/music/cat_walk_src.wav'
SFX = '/Users/haneefshaikh/Documents/Video_production/reels/claude_plugins_30/audio/sfx'

# shot boundaries, from the SRT cue gaps
CUTS = [2.22, 6.54, 9.85, 13.99, 17.73]

music, sr = sf.read(SRC, dtype='float32', always_2d=True)
assert sr == SR
N = int(DUR * SR)
bed = np.zeros((N, 2), dtype='float32')


def seg(src_from, length):
    a = int(round(src_from * SR))
    return music[a:a + int(round(length * SR))]


def place(x, at):
    i = int(round(at * SR))
    n = min(len(x), N - i)
    if n > 0:
        bed[i:i + n] += x[:n]


DROP = 6.54
place(seg(29.309 - DROP, DROP), 0.0)          # the 6.54 s before the drop
place(seg(29.309, DUR - DROP), DROP)          # drop

# fade out the tail
f0 = int((DUR - 1.4) * SR)
bed[f0:] *= np.exp(np.linspace(0, -5, N - f0))[:, None]

# sidechain -8 dB under speech
v, vsr = sf.read(os.path.join(HERE, 'vo.wav'), dtype='float32')
if v.ndim > 1:
    v = v.mean(1)
if vsr != SR:
    v = signal.resample_poly(v, SR, vsr).astype('float32')
v = np.pad(v, (0, max(0, N - len(v))))[:N]
env = np.abs(v)
att, rel = np.exp(-1 / (0.18 * SR)), np.exp(-1 / (0.45 * SR))
e = np.empty_like(env)
a = 0.0
for k in range(len(env)):
    x = env[k]
    a = att * a + (1 - att) * x if x > a else rel * a + (1 - rel) * x
    e[k] = a
e /= max(e.max(), 1e-9)
bed *= (10 ** ((-8.0 * np.clip(e / 0.35, 0, 1) ** 0.6) / 20))[:, None]

# sound effects
def sfx(name, at, gain_db):
    x, srr = sf.read(os.path.join(SFX, name + '.wav'), dtype='float32')
    if x.ndim > 1:
        x = x.mean(1)
    if srr != SR:
        x = signal.resample_poly(x, SR, srr).astype('float32')
    x = np.stack([x, x], axis=1) * (10 ** (gain_db / 20))
    place(x, at)


for t in CUTS:
    sfx('whoosh', t - 0.06, -20)
sfx('paper', 0.28, -20)
# counter ticks: A (0.55-1.75) and D (10.4-11.6)
for k in range(6):
    sfx('tick_hi' if k % 2 == 0 else 'tick', 0.55 + k * 0.24, -26)
for k in range(6):
    sfx('tick_hi' if k % 2 == 0 else 'tick', 10.40 + k * 0.24, -26)
sfx('pop_round', 18.68, -16)
for k in range(3):
    sfx('pop_knock', 19.28 + k * 0.10, -20)

mix = bed + np.stack([v, v], axis=1)
peak = np.abs(mix).max()
if peak > 0.95:
    mix *= 0.95 / peak
out = os.path.join(HERE, 'mix_raw.wav')
sf.write(out, mix, SR, subtype='FLOAT')

# master to -14 LUFS
final = os.path.join(HERE, 'mix.wav')
r = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', out, '-af',
                    'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), final], capture_output=True, text=True)
print(r.stderr.strip()[:300])
q = subprocess.run(['ffmpeg', '-nostats', '-i', final, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                   capture_output=True, text=True).stderr
print([l.strip() for l in q.splitlines() if ' I:' in l or ' Peak:' in l][-2:])
print('wrote', final)
