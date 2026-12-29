"""Music bed for ig_reels_connector — "Cat Walk" by Arulo (Mixkit Stock Music Free License).

Same licensed track as the plugins reel, re-cut for this 50.67 s edit. 129.49 BPM, E minor, bar 1.8534 s.
The source drop is at 29.309 s, the breakdown at 58.964 s, the second drop at 88.619 s.

Edit:
  0.000 – 5.856   filtered build under the hook      -> source 23.453 - 29.309, low-pass 900 Hz
  5.856 – 30.373  the drop lands on "And here's why" -> source 29.309 - 53.826 (13 bars + 1 beat)
 30.373 – 44.137  lift for the multi-reel beat       -> source 58.964 - 72.728 (60 ms equal-power splice)
 44.137 – 50.667  second drop for the CTA            -> source 88.619 - 95.149, low-passed CTA ride, fade out

Bed is side-chained -8 dB under speech (180 ms attack / 450 ms release) and peaks at -1.0 dBFS.
Writes audio/music/bed.wav and audio/music/edit_map.json.
"""
import json
import os

import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.dirname(HERE)
SR = 48000
FPS = 30

meta = json.load(open(os.path.join(REEL, 'build', 'meta.json')))
words = json.load(open(os.path.join(REEL, 'words.json')))
DUR = meta['frames'] / FPS

SRC = os.path.join(os.path.dirname(HERE), '..', 'claude_plugins_30', 'audio', 'music', 'cat_walk_src.wav')
SRC = os.path.abspath(SRC)
OUT = os.path.join(HERE, 'music', 'bed.wav')
VOICE = os.path.join(REEL, 'voice', 'voice_final.wav')

SRC_DROP = 29.309
SRC_BREAK = 58.964
SRC_DROP2 = 88.619


def norm(s):
    return ''.join(c for c in s.lower() if c.isalnum())


def wt(token, n=1):
    key, _, nth = token.partition('#')
    n = int(nth) if nth else n
    c = 0
    for i, w in enumerate(words):
        if norm(w['w']) == norm(key):
            c += 1
            if c == n:
                return words[i]['start'], words[i - 1]['end'] if i else 0.0
    raise KeyError(token)


def cut(token, n=1):
    st, pe = wt(token, n)
    return min(st - 0.15, pe + (st - pe) / 2)


T_DROP = cut('and#1')      # "And here's why."
T_LIFT = cut('you#2')      # "You can even analyze multiple Reels"
T_CTA = cut('want')        # "Want to try it?"
T_END = DUR

music, sr = sf.read(SRC, dtype='float32', always_2d=True)
assert sr == SR, sr


def seg(src_from, length):
    a = int(round(src_from * SR))
    n = int(round(length * SR))
    out = np.zeros((n, 2), dtype='float32')
    piece = music[a:a + n]
    out[:len(piece)] = piece
    return out


bed = np.zeros((int(round(DUR * SR)), 2), dtype='float32')


def place(x, at):
    i = int(round(at * SR))
    n = min(len(x), len(bed) - i)
    bed[i:i + n] += x[:n]


# 1) intro: the run-up to the drop, low-passed
intro = seg(SRC_DROP - T_DROP, T_DROP)
sos = signal.butter(2, 900 / (SR / 2), btype='low', output='sos')
intro = signal.sosfilt(sos, intro, axis=0).astype('float32')
place(intro, 0.0)

# 2) drop
place(seg(SRC_DROP, T_LIFT - T_DROP), T_DROP)

# 3) breakdown (lifted 4 dB so the multi-reel beat keeps momentum), 60 ms equal-power crossfade
tail_len = T_END - T_LIFT
tail = seg(SRC_BREAK, tail_len) * 10 ** (4 / 20)
xf = int(0.06 * SR)
t = np.linspace(0, 1, xf)[:, None]
i = int(round(T_LIFT * SR))
bed[i:i + xf] *= np.cos(t * np.pi / 2)
tail[:xf] *= np.sin(t * np.pi / 2)
place(tail, T_LIFT)

# 4) CTA ride: let the second drop land for 1.3 s, then low-pass 900 Hz and -5 dB to the end
a, b = int((T_CTA + 1.3) * SR), int(T_END * SR)
sos9 = signal.butter(2, 900 / (SR / 2), btype='low', output='sos')
lp = signal.sosfilt(sos9, bed[a:b], axis=0).astype('float32')
w = np.ones(b - a, dtype='float32')
r = int(0.30 * SR)
w[:r] = np.linspace(0, 1, r)
g = 10 ** (-5 / 20)
bed[a:b] = bed[a:b] * (1 - w[:, None]) + lp * g * w[:, None]

# 5) outro: down to -10 dB under the end card, hold, then a short fade in the last third of a second
f0, f1, f2, f3 = T_END - 2.0, T_END - 0.75, T_END - 0.35, T_END
g = np.ones(len(bed), dtype='float32')
i0, i1, i2, i3 = int(f0 * SR), int(f1 * SR), int(f2 * SR), int(f3 * SR)
n = i1 - i0
g[i0:i1] = 1.0 + (0.3 - 1.0) * (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n)))
n = i2 - i1
g[i1:i2] = 0.3
n = i3 - i2
g[i2:i3] = 0.3 * (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, n)))
bed *= g[:, None]

# 6) sidechain: -8 dB under speech, 180 ms attack / 450 ms release
v, vsr = sf.read(VOICE, dtype='float32')
if v.ndim > 1:
    v = v.mean(1)
if vsr != SR:
    v = signal.resample_poly(v, SR, vsr).astype('float32')
v = np.pad(v, (0, max(0, len(bed) - len(v))))[:len(bed)]
env = np.abs(v)
a_att = np.exp(-1 / (0.18 * SR))
a_rel = np.exp(-1 / (0.45 * SR))
e = np.empty_like(env)
acc = 0.0
for k in range(len(env)):
    x = env[k]
    acc = a_att * acc + (1 - a_att) * x if x > acc else a_rel * acc + (1 - a_rel) * x
    e[k] = acc
e /= max(e.max(), 1e-9)
duck = 10 ** ((-8.0 * np.clip(e / 0.35, 0, 1) ** 0.6) / 20)
bed *= duck[:, None]

peak = float(np.abs(bed).max())
if peak > 0.891:
    bed *= 0.891 / peak

sf.write(OUT, bed, SR, subtype='FLOAT')
json.dump({
    'track': 'Cat Walk — Arulo (Mixkit Stock Music Free License)',
    'bpm': 129.49, 'key': 'E minor',
    'drop_at': round(T_DROP, 3), 'lift_at': round(T_LIFT, 3), 'cta_at': round(T_CTA, 3),
    'segments': [
        {'src': [round(SRC_DROP - T_DROP, 3), SRC_DROP], 'at': 0.0, 'note': 'intro, low-pass 900 Hz'},
        {'src': [SRC_DROP, round(SRC_DROP + T_LIFT - T_DROP, 3)], 'at': round(T_DROP, 3), 'note': 'drop'},
        {'src': [SRC_BREAK, round(SRC_BREAK + tail_len, 3)], 'at': round(T_LIFT, 3), 'note': 'breakdown, 60 ms xfade'},
        {'src': [SRC_DROP2, round(SRC_DROP2 + tail_len, 3)], 'at': round(T_CTA, 3), 'note': 'second drop, 60 ms xfade, CTA low-pass'},
    ],
    'duration': round(DUR, 3),
}, open(os.path.join(HERE, 'music', 'edit_map.json'), 'w'), indent=1)
print(f'bed {len(bed)/SR:.2f}s  drop {T_DROP:.2f}  lift {T_LIFT:.2f}  cta {T_CTA:.2f}  peak {20*np.log10(peak):.2f} dBFS')
