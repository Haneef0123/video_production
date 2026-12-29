"""Music bed for claude_plugins_30: "Cat Walk" — Arulo (Mixkit Stock Music Free License), cut on its own downbeats.

Cat Walk is 129.49 BPM, E minor, bar 1.8534 s. Its loudest transient (the drop) is at source 29.309 s and the second
drop at 88.619 s. The intro is the nine seconds *immediately before* the first drop, so opening the filter on the drop
is a sample-accurate join.

Edit for this reel (62.4 s):
  0.00 – 9.39   filtered build under the hook          -> source 19.919 - 29.309, low-pass 1.2 kHz
  9.39 – 39.04  the DROP lands on chapter 01           -> source 29.309 - 58.964 (16 bars)
  39.04 – 62.40 second drop for the endgame            -> source 88.619 - 111.974 (one 60 ms equal-power splice)

Rides: the CTA (57.72 - 60.0) is low-passed to 900 Hz and -6 dB so the voice owns the frame; fade to silence
60.6 - 62.4. Bed is side-chained -8 dB under speech (180 ms attack / 450 ms release).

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

SRC = os.path.join(HERE, 'music', 'cat_walk_src.wav')
OUT = os.path.join(HERE, 'music', 'bed.wav')
VOICE = os.path.join(REEL, 'voice', 'voice_final.wav')

SRC_INTRO_FROM = 19.919
SRC_DROP = 29.309
SRC_BREAK = 58.964
SRC_DROP2 = 88.619


def norm(s):
    return ''.join(c for c in s.lower() if c.isalnum())


def wt(token, n=1):
    c = 0
    for i, w in enumerate(words):
        if norm(w['w']) == norm(token):
            c += 1
            if c == n:
                return words[i]['start'], words[i - 1]['end'] if i else 0.0
    raise KeyError(token)


def cut(token, n=1):
    st, pe = wt(token, n)
    return min(st - 0.15, pe + (st - pe) / 2)


T_DROP = cut('it')                 # chapter 01 takes the drop
T_LIFT = T_DROP + (SRC_BREAK - SRC_DROP)
T_CTA = cut('comment')
T_END = DUR

music, sr = sf.read(SRC, dtype='float32', always_2d=True)
assert sr == SR, sr


def seg(src_from, length, at):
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


# 1) intro: the 9.39 s before the drop, low-passed
intro = seg(SRC_INTRO_FROM, T_DROP, 0.0)
sos = signal.butter(2, 1200 / (SR / 2), btype='low', output='sos')
intro = signal.sosfilt(sos, intro, axis=0).astype('float32')
place(intro, 0.0)

# 2) drop
drop = seg(SRC_DROP, T_LIFT - T_DROP, T_LIFT)  # placeholder, replaced below
drop = seg(SRC_DROP, T_LIFT - T_DROP, 0.0)
place(drop, T_DROP)

# 3) second drop, equal-power 60 ms crossfade over the splice
tail_len = T_END - T_LIFT
tail = seg(SRC_DROP2, tail_len, 0.0)
xf = int(0.06 * SR)
t = np.linspace(0, 1, xf)[:, None]
i = int(round(T_LIFT * SR))
bed[i:i + xf] *= np.cos(t * np.pi / 2)
tail[:xf] *= np.sin(t * np.pi / 2)
place(tail, T_LIFT)

# 4) CTA ride: low-pass 900 Hz + -6 dB, eased in/out
a, b = int(T_CTA * SR), int((T_CTA + 2.3) * SR)
sos9 = signal.butter(2, 900 / (SR / 2), btype='low', output='sos')
lp = signal.sosfilt(sos9, bed[a:b], axis=0).astype('float32')
w = np.ones(b - a, dtype='float32')
r = int(0.25 * SR)
w[:r] = np.linspace(0, 1, r)
w[-r:] = np.linspace(1, 0, r)
g = 10 ** (-6 / 20)
bed[a:b] = bed[a:b] * (1 - w[:, None]) + lp * g * w[:, None]

# 5) fade out
f0 = T_END - 1.8
i = int(f0 * SR)
bed[i:] *= np.exp(np.linspace(0, -6, len(bed) - i))[:, None]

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
for k in range(len(env)):          # one-pole follower
    x = env[k]
    acc = a_att * acc + (1 - a_att) * x if x > acc else a_rel * acc + (1 - a_rel) * x
    e[k] = acc
e /= max(e.max(), 1e-9)
duck = 10 ** ((-8.0 * np.clip(e / 0.35, 0, 1) ** 0.6) / 20)
bed *= duck[:, None] if bed.ndim == 2 else duck

peak = float(np.abs(bed).max())
if peak > 0.89:
    bed *= 0.89 / peak

sf.write(OUT, bed, SR, subtype='FLOAT')
json.dump({
    'track': 'Cat Walk — Arulo (Mixkit Stock Music Free License)',
    'bpm': 129.49, 'key': 'E minor',
    'drop_at': round(T_DROP, 3), 'lift_at': round(T_LIFT, 3), 'cta_at': round(T_CTA, 3),
    'segments': [
        {'src': [SRC_INTRO_FROM, SRC_DROP], 'at': 0.0, 'note': 'intro, low-pass 1.2 kHz'},
        {'src': [SRC_DROP, SRC_BREAK], 'at': round(T_DROP, 3), 'note': 'drop, 16 bars'},
        {'src': [SRC_DROP2, SRC_DROP2 + tail_len], 'at': round(T_LIFT, 3), 'note': 'second drop, 60 ms xfade'},
    ],
    'duration': round(DUR, 3),
}, open(os.path.join(HERE, 'music', 'edit_map.json'), 'w'), indent=1)
print(f'bed {len(bed)/SR:.2f}s  drop {T_DROP:.2f}  lift {T_LIFT:.2f}  cta {T_CTA:.2f}  peak {20*np.log10(peak):.2f} dBFS')
