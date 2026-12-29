"""v14 music bed: Cat Walk (Mixkit Stock Music Free License) cut on its own downbeats to the SCRIPT reel.

Why this edit (measured, not guessed):
  Cat Walk is 129.2 BPM, key E minor, bar 1.8534 s. Its sections (RMS per bar):
    bars  0-7   filtered intro      -25 dB
    bars  8-15  build               -18 dB
    bars 16-31  DROP                -11.5 dB
    bars 32-47  breakdown           -20 dB
    bars 48-55  2nd DROP            -11 dB
  The drop at source 29.309 s is the loudest transient of the track; the second drop is at 88.619 s.

The reel wants (from the reference's arc):
  0.00-9.27   filtered build under the hook        -> source 20.04-29.31, low-passed 1.1 kHz
  9.27-38.93  the music's DROP lands on "First,"   -> source 29.309-58.964 (16 bars)
  38.93-54.43 lift into the analysis / CTA         -> source 88.619-104.15 (drop 2)

  The intro is the nine seconds *immediately before* the drop, so opening the filter at 9.27 is a
  sample-accurate join (no splice). Only one real splice exists, at 38.93, between the two drops.

Rides (real-sound skill: shape with rides, not new music):
  "secret." 20.35-22.30  low-pass 600 Hz + -3 dB (the room narrows for the reveal)
  "Comment" 48.80-52.60  low-pass 900 Hz + -6 dB (the CTA owns the frame)
  end       53.00-54.43  exponential fade to silence
  under speech           -8 dB sidechain, 180 ms attack / 450 ms release

Writes audio_v14/music/bed.wav (48 kHz stereo float) and music/edit_map.json.
"""
import json
import os

import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
FPS = 30
_meta = json.load(open(os.path.join(os.path.dirname(HERE), 'build', 'meta.json')))
_words = json.load(open(os.path.join(os.path.dirname(HERE), 'words.json')))
NFRAMES = int(_meta['frames'])
DUR = NFRAMES / FPS
def _wt(token):
    for w in _words:
        if w['w'].lower().strip('.,!?') == token:
            return float(w['start'])
    raise KeyError(token)

SRC = os.path.join(HERE, 'music', 'cat_walk_src.wav')
OUT = os.path.join(HERE, 'music', 'bed.wav')
VOICE = os.path.join(os.path.dirname(HERE), 'voice', 'voice_final.wav')

# measured source landmarks (seconds)
SRC_INTRO_FROM = 20.042
SRC_DROP = 29.309
SRC_BREAK = 58.964
SRC_DROP2 = 88.619

# film landmarks (seconds)
T_DROP = _wt('first')                       # "First,"
T_LIFT = T_DROP + 16 * 1.8534               # 16 bars of Cat Walk -> second drop
SECRET = (_wt('secret') - 0.55, _wt('secret') + 1.35)
CTA = (_wt('comment') - 0.45, DUR - 1.35)
END_FADE = (DUR - 1.42, DUR)


def load(path):
    x, sr = sf.read(path, dtype='float32', always_2d=True)
    assert sr == SR, (path, sr)
    return x


def lp(x, fc, order=4):
    sos = signal.butter(order, fc / (SR / 2), 'lowpass', output='sos')
    return signal.sosfilt(sos, x, axis=0).astype('float32')


def hp(x, fc, order=2):
    sos = signal.butter(order, fc / (SR / 2), 'highpass', output='sos')
    return signal.sosfilt(sos, x, axis=0).astype('float32')


def seg(x, a, b):
    return np.array(x[int(round(a * SR)):int(round(b * SR))], dtype='float32')


def xfade(a, b, n):
    """Equal-power crossfade of the last n samples of a into the first n of b."""
    n = min(n, len(a), len(b))
    w = np.linspace(0, np.pi / 2, n)[:, None]
    a = a.copy()
    b = b.copy()
    a[-n:] *= np.cos(w)
    b[:n] *= np.sin(w)
    return a, b


def smooth_env(t, points, default=0.0):
    """Piecewise-linear envelope from [(t, v)] with linear interpolation."""
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]
    return np.interp(t, xs, ys, left=points[0][1], right=points[-1][1])


src = load(SRC)
n = int(round(DUR * SR))
t = np.arange(n) / SR

# ------------------------------------------------------------------ edit
intro = seg(src, SRC_INTRO_FROM, SRC_DROP)
groove = seg(src, SRC_DROP, SRC_BREAK)
lift = seg(src, SRC_DROP2, SRC_DROP2 + (DUR - T_LIFT))

body_len = T_LIFT - T_DROP
groove = groove[:int(round(body_len * SR))]
if len(groove) < int(round(body_len * SR)):            # pad if the source ran short
    groove = np.pad(groove, ((0, int(round(body_len * SR)) - len(groove)), (0, 0)))

# one splice, 60 ms equal-power, both sides are the same track at full energy
xf = int(0.06 * SR)
groove, lift = xfade(groove, lift, xf)
bed = np.concatenate([intro, groove, lift])[:n]
if len(bed) < n:
    bed = np.pad(bed, ((0, n - len(bed)), (0, 0)))

# ------------------------------------------------------------------ filters
dry = bed.copy()
lp1100 = lp(bed, 1100)
lp600 = lp(bed, 600)
lp900 = lp(bed, 900)

# intro is the filtered build; the filter opens 25 ms before the drop so the transient is intact
w_intro = smooth_env(t, [(-1, 1.0), (T_DROP - 0.025, 1.0), (T_DROP + 0.02, 0.0)])
# "secret" dip: narrow the room
w_secret = smooth_env(t, [(SECRET[0] - 0.20, 0.0), (SECRET[0], 1.0), (SECRET[1], 1.0),
                          (SECRET[1] + 0.25, 0.0)])
# CTA dip: let the voice own the frame
w_cta = smooth_env(t, [(CTA[0] - 0.25, 0.0), (CTA[0], 1.0), (CTA[1], 1.0), (CTA[1] + 0.4, 0.35)])

mix = dry + (lp1100 - dry) * w_intro[:, None] + (lp600 - dry) * w_secret[:, None] + (lp900 - dry) * w_cta[:, None]

# ------------------------------------------------------------------ rides
gain_db = np.zeros(n)
gain_db -= 3.0 * w_secret
# the filtered build sits 1.5 dB lower so the drop at 9.27 lands
gain_db -= 1.5 * w_intro
gain_db -= 6.0 * w_cta

# voice sidechain: -8 dB under speech, 180 ms attack, 450 ms release
v, vsr = sf.read(VOICE, dtype='float32')
if v.ndim > 1:
    v = v.mean(1)
if vsr != SR:
    v = signal.resample_poly(v, SR, vsr).astype('float32')
v = np.pad(v, (0, max(0, n - len(v))))[:n]
hop = int(0.01 * SR)
env = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, 'same'))
thr = env.max() * 0.02
hot = (env > thr).astype(np.float32)
att = int(0.18 * SR)
rel = int(0.45 * SR)
duck = np.empty(n, dtype=np.float32)
g = 1.0
step_dn = 1.0 / max(att, 1)
step_up = 1.0 / max(rel, 1)
w8 = 10 ** (-8 / 20)
for i in range(n):
    target = w8 if hot[i] else 1.0
    if target < g:
        g = max(target, g - (1 - w8) * step_dn)
    else:
        g = min(target, g + (1 - w8) * step_up)
    duck[i] = g
gain_db += 20 * np.log10(duck)

# end fade (exponential, per the fade table)
fade = np.ones(n)
a, b = int(END_FADE[0] * SR), int(END_FADE[1] * SR)
fade[a:b] = np.linspace(1, 0, b - a) ** 2
fade[b:] = 0
gain_db += 20 * np.log10(np.maximum(fade, 1e-6))

# opening: 0.35 s log fade-in, no click on sample 0
fi = int(0.35 * SR)
gain_db[:fi] += 20 * np.log10(np.maximum(np.linspace(0, 1, fi) ** 0.5, 1e-6))

mix = mix * (10 ** (gain_db / 20))[:, None]
mix = hp(mix, 32)

# widen the music a little (the source is narrow; launch refs sit at side/mid -8 dB)
mid = mix.mean(1, keepdims=True)
side = (mix - mid) * 1.5
mix = mid + side

peak = float(np.abs(mix).max())
mix *= 10 ** (-3.0 / 20) / max(peak, 1e-9)
sf.write(OUT, mix, SR, subtype='FLOAT')

json.dump({
    'source': 'Mixkit "Cat Walk" by Arulo, Mixkit Stock Music Free License (https://mixkit.co/license/#musicFree)',
    'license_url': 'https://mixkit.co/license/#musicFree',
    'bpm': 129.49, 'key': 'E minor', 'bar_s': 1.8534,
    'segments': [
        {'label': 'filtered build (9.3 s before the drop), LP 1.1 kHz', 'src_from': SRC_INTRO_FROM, 'src_to': SRC_DROP, 'at': 0.0},
        {'label': 'DROP on "First," — 16 bars to the track breakdown', 'src_from': SRC_DROP, 'src_to': SRC_BREAK, 'at': T_DROP},
        {'label': 'second DROP for the analysis/CTA lift', 'src_from': SRC_DROP2, 'src_to': round(SRC_DROP2 + (DUR - T_LIFT), 3), 'at': T_LIFT},
    ],
    'rides': {'secret': SECRET, 'cta': CTA, 'end_fade': END_FADE, 'duck_db': -8},
}, open(os.path.join(HERE, 'music', 'edit_map.json'), 'w'), indent=1)

print(f'wrote {OUT}  {len(mix)/SR:.2f}s  peak -3.0 dBFS')
