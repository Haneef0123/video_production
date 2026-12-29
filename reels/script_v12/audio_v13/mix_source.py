"""v13: rebuild the SCRIPT reel audio with the attached reference reel's music bed and hits.

Bed arrangement (source time -> our time):
  A  src 16.00-24.94  ->  0.00-8.94   low-passed build, ends on the source break
  B  src 24.94-38.20  ->  8.94-22.20  the source drop lands on "First,"
  C  src  0.00-32.24  -> 22.20-54.43  second drop lands on the CTA at ~47.2
The source's own hits are also sampled for the event cues, so every sfx is from that reel.

Usage: .venv/bin/python reels/script_v12/audio_v13/mix_source.py --variant=full|bed
"""
import os, sys, json, numpy as np, soundfile as sf, librosa, pyloudnorm as pyln
from scipy import signal
from scipy.ndimage import uniform_filter1d

REEL = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SR = 48000
N = int(round(1633 / 30 * SR))
SRC = os.path.join(REEL, 'audio_v13', 'source48.wav')
HARM = os.path.join(REEL, 'audio_v13', 'source_harmonic.wav')
OUTDIR = os.path.join(REEL, 'build', 'audio')
os.makedirs(OUTDIR, exist_ok=True)

variant = 'full'
BED_DB = -15.0
for a in sys.argv[1:]:
    if a.startswith('--variant='):
        variant = a.split('=', 1)[1]
    if a.startswith('--bed='):
        BED_DB = float(a.split('=', 1)[1])

# ---------------------------------------------------------------- load
src, sr = sf.read(SRC, dtype='float32')
assert sr == SR, sr
if src.ndim > 1:
    src = src.mean(1)
src = np.pad(src, (0, max(0, int(40 * SR) - len(src))))

v, vsr = sf.read(os.path.join(REEL, 'voice', 'voice_final.wav'), dtype='float32')
if v.ndim > 1:
    v = v.mean(1)
if vsr != SR:
    v = signal.resample_poly(v, SR, vsr).astype('float32')
v = np.pad(v, (0, max(0, N - len(v))))[:N]

# ---------------------------------------------------------------- helpers
def db(x):
    return 20 * np.log10(max(float(x), 1e-12))

def cut(sig, a, b, hp=None, lp=None, hp_order=2, lp_order=2, fade=0.006):
    x = np.array(sig[int(a * SR):int(b * SR)], dtype='float32')
    if hp:
        x = signal.sosfilt(signal.butter(hp_order, hp / (SR / 2), 'highpass', output='sos'), x).astype('float32')
    if lp:
        x = signal.sosfilt(signal.butter(lp_order, lp / (SR / 2), 'lowpass', output='sos'), x).astype('float32')
    nf = max(1, int(fade * SR))
    if len(x) > 2 * nf:
        x[:nf] *= np.linspace(0, 1, nf)
        x[-nf:] *= np.linspace(1, 0, nf)
    m = np.abs(x).max()
    return x / m if m > 0 else x

def fit(x, n):
    if len(x) >= n:
        return x[:n]
    return np.pad(x, (0, n - len(x)))

def place(dst, x, t, gain_db, vpeak):
    if len(x) == 0:
        return
    i = int(round(t * SR))
    if i < 0:
        x = x[-i:]
        i = 0
    x = x[:max(0, len(dst) - i)] * vpeak * 10 ** (gain_db / 20)
    dst[i:i + len(x)] += x

# ---------------------------------------------------------------- bed
A = cut(src, 16.00, 24.94, lp=1200, fade=0.02)
B = cut(src, 24.94, 38.20, fade=0.004)
C = cut(src, 0.00, 32.24, fade=0.004)
# B ends around -38 dBFS; 150 ms crossfade into the full start of C
xf = int(0.15 * SR)
B[-xf:] *= np.linspace(1, 0, xf)
C[:xf] *= np.linspace(0, 1, xf)
bed = np.concatenate([A, B, C])
bed = fit(bed, N)
# gentle 30 Hz high-pass, then the end-card fade
bed = signal.sosfilt(signal.butter(2, 30 / (SR / 2), 'highpass', output='sos'), bed).astype('float32')
t = np.arange(N) / SR
bed *= np.clip((N / SR - t) / 2.2, 0, 1) ** 1.5
# duck the secret (the lock reveal) by 8 dB
duck = np.ones(N)
d0, d1 = 19.95, 21.45
r = int(0.18 * SR)
duck[int(d0 * SR):int(d1 * SR)] = 10 ** (-8 / 20)
duck[int(d0 * SR) - r:int(d0 * SR)] = np.linspace(1, 10 ** (-8 / 20), r)
duck[int(d1 * SR):int(d1 * SR) + r] = np.linspace(10 ** (-8 / 20), 1, r)
bed *= duck

# level: speech RMS -15 dB (the v12 bed used -21; this track is the point of v13)
meter = pyln.Meter(SR)
vn = v * 10 ** ((-17.2 - meter.integrated_loudness(v)) / 20)
vpeak = float(np.abs(vn).max())
speech = vn[np.abs(vn) > vpeak * 0.02]
srms = float(np.sqrt(np.mean(speech ** 2)))
bed *= srms * 10 ** (BED_DB / 20) / (np.sqrt(np.mean(bed ** 2)) + 1e-12)

# sidechain: 3 dB duck under speech (50 ms RMS, 180 ms release) so the voice stays on top
env = np.sqrt(uniform_filter1d(vn ** 2, max(1, int(0.05 * SR))))
active = (env > vpeak * 0.025).astype('float32')
active = uniform_filter1d(active, max(1, int(0.18 * SR)))
bed *= 10 ** ((-3.0 * np.clip(active, 0, 1)) / 20)

# ---------------------------------------------------------------- sampled hits
if not os.path.exists(HARM):
    print('computing harmonic stem (first run)...')
    h, _ = librosa.effects.hpss(src)
    sf.write(HARM, h.astype('float32'), SR)
harm, _ = sf.read(HARM, dtype='float32')
if harm.ndim > 1:
    harm = harm.mean(1)

S = {
    'hit':   cut(src, 24.92, 25.42),
    'low':   cut(src, 24.92, 25.30, lp=160),
    'riser': cut(src, 24.38, 24.94, fade=0.01),
    'hat':   cut(src, 0.245, 0.305, hp=2600),
    'hat2':  cut(src, 0.655, 0.710, hp=2600),
    'stab':  cut(harm, 4.20, 4.62, hp=180),
    'stab2': cut(harm, 13.16, 13.58, hp=180),
    'tail':  cut(harm, 19.95, 20.55, hp=120),
}

def two(x, gap=0.18):
    n = int(gap * SR)
    out = np.zeros(len(x) + n)
    out[:len(x)] += x
    out[n:n + len(x)] += x * 0.8
    return out

def three(x):
    n = int(0.06 * SR)
    out = np.zeros(len(x) + 2 * n)
    for k in range(3):
        out[k * n:k * n + len(x)] += x * (1 - 0.3 * k)
    return out

def pitched(x, ratio):
    n = max(1, int(len(x) / ratio))
    return np.interp(np.arange(n) / ratio, np.arange(len(x)), x).astype('float32')

# name -> (sample, level dB relative to voice peak, pre-roll so it ENDS on the cue)
# levels are deliberately low: the bed is the lead layer.
CUE = {
    'ding':   (S['stab'],  -25, False),
    'ding2':  (two(S['stab']), -25, False),
    'chime':  (cut(harm, 13.16, 13.46, hp=900), -27, False),
    'step':   (S['stab2'], -29, False),
    'whoosh': (S['riser'], -21, True),
    'swell':  (S['riser'], -20, True),
    'thump':  (S['low'], -14, False),
    'key':    (S['hat'], -33, False),
    'click':  (two(S['hat'], 0.03), -28, False),
    'latch':  (three(S['hat2']), -26, False),
    'strike': (S['hat2'], -27, False),
    'riser':  (S['riser'], -24, False),
    'chart':  (cut(src, 24.38, 24.94, hp=1200), -27, False),
    'nope':   (S['tail'][::-1], -24, False),
    'send':   (pitched(S['hat'], 1.5), -27, False),
}

fx = np.zeros(N)
cues = json.load(open(os.path.join(REEL, 'build', 'sfx_cues.json')))
if variant == 'full':
    for c in cues:
        if c['name'] not in CUE:
            continue
        x, lvl, pre = CUE[c['name']]
        x = x.copy()
        if c['name'] == 'step':
            k = int(c.get('k', 0))
            x = pitched(x, 2 ** (k / 12))
        t0 = c['t'] - (len(x) / SR if pre else 0)
        place(fx, x, t0, lvl + c.get('db', 0), vpeak)

# counter ticks from the source hats, rising pitch
counters = json.load(open(os.path.join(REEL, 'counters.json'))) if os.path.exists(os.path.join(REEL, 'counters.json')) else {}
ticks = np.zeros(N)
for cn in counters.values():
    for k, s in enumerate(cn['steps']):
        x = pitched(S['hat'], 1.0 + 0.12 * k)
        place(ticks, x, s['t'], -30, vpeak)

mix = vn + bed + fx + ticks
pre_lufs = meter.integrated_loudness(mix)
mix *= 10 ** ((-14.0 - pre_lufs) / 20)

# house rule: one plain gain toward -14 LUFS, stopped at -1 dBFS true peak (no limiter)
import subprocess, re
tmp = os.path.join(OUTDIR, '_peak.wav')
sf.write(tmp, mix, SR, subtype='FLOAT')
tp = subprocess.run(['ffmpeg', '-nostats', '-i', tmp, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                    capture_output=True, text=True).stderr
peak = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', tp)[-1])
os.remove(tmp)
held = 0.0
if peak > -1.0:
    held = peak + 1.0
    mix *= 10 ** (-held / 20)

name = 'mix_v13_full.wav' if variant == 'full' else 'mix_v13_bed.wav'
out = os.path.join(OUTDIR, name)
sf.write(out, mix, SR, subtype='PCM_24')
print(name, 'pre', round(pre_lufs, 2), 'LUFS | final', round(meter.integrated_loudness(mix), 2), 'LUFS | peak held',
      round(held, 2), 'dB | bed', round(meter.integrated_loudness(bed), 2), 'LUFS | cues',
      len(cues) if variant == 'full' else 0)
