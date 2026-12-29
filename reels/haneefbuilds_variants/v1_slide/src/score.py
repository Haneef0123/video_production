"""Original synthesized score for the haneefbuilds.ai reel (34 s, ~120 BPM).
Events are timed to the scene cuts in index.html / compositions.
Run: python3 src/score.py  -> assets/audio/score.wav
"""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 34.0
N = int(SR * DUR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(42)


def t_(sec):
    return np.arange(int(SR * sec)) / SR


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def hp(x, f):
    return sosfilt(butter(2, f, btype="high", fs=SR, output="sos"), x)


def lp(x, f):
    return sosfilt(butter(2, f, btype="low", fs=SR, output="sos"), x)


def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    gl = gain * np.sqrt(0.5 * (1 - pan))
    gr = gain * np.sqrt(0.5 * (1 + pan))
    L[i : i + len(sig)] += sig * gl
    R[i : i + len(sig)] += sig * gr


def env(n, a, d):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    return e


# ---------- instruments ----------
def kick(g=1.0):
    t = t_(0.45)
    f = 45 + 95 * np.exp(-t / 0.045)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t / 0.16)
    s += 0.25 * hp(rng.standard_normal(len(t)), 2000) * np.exp(-t / 0.006)
    return np.tanh(1.6 * s) * g


def clap():
    t = t_(0.25)
    n = bp(rng.standard_normal(len(t)), 900, 4000)
    e = np.exp(-t / 0.06)
    for k in (0.0, 0.011, 0.022):
        e += 0.6 * np.exp(-np.maximum(0, t - k) / 0.008) * (t >= k)
    return n * e * 0.5


def hat(open_=False):
    d = 0.12 if open_ else 0.03
    t = t_(d * 4)
    return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t / d) * 0.16


def click():
    t = t_(0.03)
    s = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.004)
    s += 0.4 * np.sin(2 * np.pi * 2600 * t) * np.exp(-t / 0.006)
    return s * 0.5


def pop(f0=500, f1=1100):
    t = t_(0.12)
    f = f0 + (f1 - f0) * (1 - np.exp(-t / 0.02))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035) * 0.6


def whoosh(d=0.5, lo=400, hi=5000, rise=True):
    t = t_(d)
    n = rng.standard_normal(len(t))
    e = (t / d) ** 2 if rise else (1 - t / d) ** 2
    # sweep by blending two bands
    a = bp(n, lo, lo * 3)
    b = bp(n, hi / 3, hi)
    m = t / d if rise else 1 - t / d
    return (a * (1 - m) + b * m) * e * 0.5


def impact():
    t = t_(2.2)
    s = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.7)
    s += 0.35 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.35)
    s += 0.15 * hp(rng.standard_normal(len(t)), 5000) * np.exp(-t / 0.5)
    return np.tanh(1.3 * s) * 0.9


def chime(f=880.0, d=2.5):
    t = t_(d)
    s = np.zeros(len(t))
    for ratio, amp, dec in ((1, 1, 1.2), (2.01, 0.45, 0.7), (3.02, 0.22, 0.4), (4.2, 0.12, 0.25)):
        s += amp * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t / dec)
    return s * np.minimum(1, t / 0.003) * 0.3


def note_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def pad(chord, d, g=0.12):
    t = t_(d)
    s = np.zeros(len(t))
    for m in chord:
        for det in (-0.08, 0.08):
            f = note_hz(m + det)
            s += np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
    return lp(s, 2200) * a * g * 1.7 / len(chord)


def bass(m, d=0.45):
    t = t_(d)
    f = note_hz(m)
    s = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 6))
    return lp(s, 600) * env(len(t), 0.004, 0.18) * 0.55


# ---------- arrangement ----------
B = 0.5  # beat at 120 BPM
OFF = 0.4  # grid offset so cuts at 5.4/8.4/14.9 land on beats
beats = [OFF + k * B for k in range(int((DUR - OFF) / B) + 1)]
CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55, 60], [55, 59, 62]]  # Am F C G
ROOTS = [33, 29, 36, 31]

# pad bed, chord per bar (2 s)
for k, start in enumerate(np.arange(-1.6, DUR, 2.0)):
    c = CHORDS[k % 4]
    g = 0.10 if start < 8.4 else 0.13
    if 25.4 < start < 30:
        g = 0.16
    add(pad(c, 2.3, g), max(0, start), 1.0, pan=-0.2 if k % 2 else 0.2)

for i, bt in enumerate(beats):
    bar_pos = i % 4
    chord_i = int(((bt - OFF) // 2.0)) % 4
    if 2.4 <= bt < 8.4:  # light groove
        if bar_pos in (0, 2):
            add(kick(0.55), bt)
        add(hat(), bt + B / 2, 0.7, 0.3)
        if bar_pos == 0:
            add(bass(ROOTS[chord_i]), bt, 0.8)
    elif 8.4 <= bt < 21.3:  # full groove
        add(kick(0.85), bt)
        if bar_pos in (1, 3):
            add(clap(), bt, 0.8, -0.1)
        for s16 in range(4):
            add(hat(open_=(s16 == 2)), bt + s16 * B / 4, 0.55 if s16 % 2 else 0.35, 0.35)
        add(bass(ROOTS[chord_i] + (12 if bar_pos == 3 else 0)), bt + (0 if bar_pos % 2 == 0 else B / 2), 0.9)
    elif 21.3 <= bt < 25.5:  # montage: driving
        add(kick(0.95), bt)
        add(clap(), bt + B / 2, 0.55)
        add(bass(ROOTS[chord_i]), bt, 1.0)
        add(bass(ROOTS[chord_i] + 12, 0.2), bt + B / 2, 0.7)
    elif 25.6 <= bt < 30.0:  # reveal: half-time
        if bar_pos == 0:
            add(kick(0.6), bt)
            add(bass(ROOTS[chord_i], 1.2), bt, 0.7)

# typing clicks (scene time + host start)
def typed(start, n, dt, g=0.5):
    for k in range(n):
        add(click(), start + k * dt, g, pan=rng.uniform(-0.3, 0.3))

typed(0.78, 5, 0.1, 0.7)            # Hello
typed(2.0 + 0.6, 12, 0.048)          # Haneef Shaik
typed(2.0 + 1.15, 25, 0.024, 0.3)    # subtitle
typed(2.0 + 2.64, 8, 0.05)           # I'm your
typed(8.4 + 0.25, 2, 0.06, 0.4)      # is
typed(8.4 + 0.55, 10, 0.04, 0.4)     # like a game,
typed(8.4 + 4.5, 10, 0.028, 0.4)     # and yes, I
typed(8.4 + 4.92, 7, 0.045, 0.5)     # to play
typed(25.5667 + 1.1, 25, 0.028, 0.3)  # reveal subtitle

# pops and accents
add(pop(700, 1500), 1.42, 0.8)                    # Hello dot
add(whoosh(0.35, rise=False), 2.32, 0.5)          # I'm shrinks
add(whoosh(0.6, 200, 2500), 3.85 - 0.3, 0.5)      # silhouette rises
for k in range(4):                                # role shapes
    add(pop(500 + 120 * k, 1000 + 200 * k), 5.5 + k * 0.5, 0.6, pan=0.3)
add(impact() * 0.5, 7.4, 0.6)
add(whoosh(0.4, rise=False), 7.82, 0.5)
add(whoosh(0.5, 300, 6000), 7.9, 0.6)             # into blue
for tt in (8.4 + 0.45, 8.4 + 0.7, 8.4 + 0.9, 8.4 + 1.12):  # bracket hops
    add(click(), tt, 0.8, 0.2)
for tt in (8.4 + 1.6, 8.4 + 2.0, 8.4 + 2.5):
    add(pop(400, 900), tt, 0.7)
for k in range(1, 8):                              # icon swaps
    add(click(), 8.4 + 2.5 + k * 0.25, 0.55, pan=-0.3 if k % 2 else 0.3)
add(pop(800, 1600), 8.4 + 5.25, 0.8)               # to play.
add(whoosh(0.4, rise=False), 8.4 + 5.6, 0.4)
add(whoosh(0.45, rise=False), 8.4 + 6.0, 0.4)
# wheel ticks
wt = [14.9]
wt += [14.9 + 0.5 + 0.48 * k for k in range(7)]
for tt in wt:
    add(click(), tt + 0.1, 0.9)
spin = np.cumsum(np.linspace(0.07, 0.17, 6))
for s in spin:
    add(click(), 14.9 + 3.9 + 0.1 + s, 0.7)
add(chime(1318.5, 1.2), 14.9 + 5.1, 0.6)
# riser into the montage + montage cuts
add(whoosh(1.0, 300, 8000), 20.3, 0.7)
for k in range(32):
    add(hat(), 21.3 + k * 4 / 30, 0.5, pan=0.4 if k % 2 else -0.4)
for k in range(8):                                    # snare roll into reveal
    add(clap(), 24.5 + k * 0.125, 0.25 + 0.06 * k)
add(impact(), 25.5667, 1.0)
add(whoosh(0.5, 400, 5000, rise=False), 26.1, 0.35)
add(whoosh(0.6, 2000, 9000), 27.3, 0.25)            # guides
# end card
add(chime(880, 2.8), 30.05, 0.9)
add(chime(1318.5, 2.4), 30.2, 0.5)
add(whoosh(0.8, 300, 4000, rise=False), 33.0, 0.3)

# ---------- master ----------
mix = np.stack([L, R], axis=1)
fade = np.ones(N)
fs, fe = int(32.9 * SR), int(33.9 * SR)
fade[fs:fe] = np.linspace(1, 0, fe - fs)
fade[fe:] = 0
fade[: int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR))
mix *= fade[:, None]
mix = np.tanh(mix * 1.2)
mix /= np.max(np.abs(mix)) / 0.89
wavfile.write("assets/audio/score.wav", SR, (mix * 32767).astype(np.int16))
print("wrote assets/audio/score.wav", mix.shape[0] / SR, "s")
