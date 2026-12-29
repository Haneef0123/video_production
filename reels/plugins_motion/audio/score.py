#!/usr/bin/env python3
"""Bed + foley for the 24-plugins reel. The house voice is the lead; everything else ducks under it.
Output: public/mix.wav (48 kHz stereo)."""
import numpy as np, json, wave, os
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d

SR = 48000
ROOT = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.dirname(ROOT)
D = json.loads(open(os.path.join(REEL, 'build/data.js')).read().replace('window.DATA = ', '').rstrip(';\n'))
DUR = D['duration']
N = int(round(SR * DUR))
rng = np.random.default_rng(5)

bed = np.zeros((N, 2)); sfx = np.zeros((N, 2)); wet = np.zeros((N, 2))

def place(sig, t, gain=1.0, pan=0.0, send=0.0, bus=0):
    i = int(round(t * SR))
    if i >= N: return
    n = min(len(sig), N - i)
    th = (pan + 1) * np.pi / 4
    s = sig[:n] * gain
    tgt = sfx if bus else bed
    tgt[i:i+n, 0] += s * np.cos(th)
    tgt[i:i+n, 1] += s * np.sin(th)
    if send:
        wet[i:i+n, 0] += s * np.cos(th) * send
        wet[i:i+n, 1] += s * np.sin(th) * send

def tv(d): return np.arange(int(round(d * SR))) / SR
def env(n, att, tau):
    t = np.arange(n) / SR
    return (1 - np.exp(-t / max(att, 1e-4))) * np.exp(-t / max(tau, 1e-4))
def lp(x, fc, o=2): return signal.sosfilt(signal.butter(o, min(fc/(SR/2), .99), 'low', output='sos'), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, max(fc/(SR/2), .001), 'high', output='sos'), x)
def noise(d): return rng.standard_normal(int(round(d * SR)))

def kick(dur=.4, f0=150, f1=46, tau=.14):
    t = tv(dur); f = f1 + (f0-f1)*np.exp(-t/.022)
    ph = 2*np.pi*np.cumsum(f)/SR
    return np.tanh((np.sin(ph)*np.exp(-t/tau) + lp(noise(dur), 6000)*np.exp(-t/.003)*.3)*1.5)

def hat(dur=.05, tau=.014):
    t = tv(dur)
    return lp(hp(noise(dur), 6000)*np.exp(-t/tau), 9000)*.45

def bass(f, dur=.5, tau=.3):
    t = tv(dur)
    x = np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t)
    return np.tanh(x*env(len(t), .01, tau)*1.2)

def pad_note(f, dur):
    t = tv(dur); x = np.zeros(len(t))
    for cents in (-7, 0, 7):
        ff = f*2**(cents/1200)
        x += signal.sawtooth(2*np.pi*ff*t + rng.uniform(0, 6.28))
    return x/3

def tick(f=2800):
    d = .04; t = tv(d)
    return np.sin(2*np.pi*f*t)*np.exp(-t/.006)*.5

def impact(dur=.7):
    t = tv(dur)
    sub = np.sin(2*np.pi*(65*np.exp(-t/.05)+36)*t)*np.exp(-t/.28)
    n = lp(noise(dur), 2200)*np.exp(-t/.06)*.35
    return np.tanh((sub+n)*1.4)

def whoosh(dur=.5, f0=400, f1=3500, shape=1.0):
    n = int(dur*SR); win, hop = 1024, 256
    x = rng.standard_normal(n+win); w = np.hanning(win); out = np.zeros(n+win)
    for s in range(0, n, hop):
        fc = f0*(f1/f0)**(s/n)**shape
        lo, hi = max(fc/1.6, 60), min(fc*1.6, 17000)
        sos = signal.butter(2, [lo/(SR/2), hi/(SR/2)], 'band', output='sos')
        out[s:s+win] += signal.sosfilt(sos, x[s:s+win]*w)
    t = np.arange(n)/SR
    return lp(out[:n]/1.6, 9000)*np.sin(np.pi*np.clip(t/dur,0,1))**1.6*.55

def chime(f=1046.5, dur=1.4, tau=.45):
    t = tv(dur)
    mod = np.sin(2*np.pi*f*2*t)*2.0*np.exp(-t/.4)
    return np.sin(2*np.pi*f*t+mod)*np.exp(-t/tau)*.3

# ---------------- bed ----------------
CH = [[110.0, 261.63, 329.63, 493.88],   # Am9
      [87.31, 220.0, 329.63, 392.0],     # Fmaj7
      [130.81, 261.63, 329.63, 493.88],  # Cmaj7
      [98.0, 246.94, 293.66, 329.63]]    # G6
ROOTS = [55.0, 43.65, 65.41, 49.0]
for b in range(23):
    t0 = b*2.0
    if t0 >= DUR: break
    ch = CH[b % 4]
    dur = min(2.3, DUR - t0)
    for f in ch:
        place(lp(pad_note(f, dur), 1100)*.22, t0, .09, pan=-.25, send=.5)
        place(lp(pad_note(f*1.003, dur), 1100)*.22, t0, .09, pan=.25, send=.5)
    place(bass(ROOTS[b % 4]*2, 1.2, .5), t0, .10, pan=0, send=.2)

# pulse: kick on 1 and 3, hats on the offbeats, from the sort to the caution
t = D['chapters'][0]['start']
k = 0
while t < D['cta']['start'] - 0.6:
    place(kick(.35), t, .20, pan=0, send=.1)
    if t + .25 < D['cta']['start']:
        place(hat(), t + .25, .05, pan=.2, send=.1)
        place(hat(.04, .01), t + .375, .03, pan=-.2)
    t += 1.0; k += 1

# ---------------- foley ----------------
place(whoosh(.35, 700, 2600), .10, .14, send=.2, bus=1)          # cursor
place(tick(2600), .52, .16, send=.2, bus=1)                      # 24 lands, after the word

for i, ch in enumerate(D['chapters']):
    place(whoosh(.45, 500, 3200), ch['start'] - .3, .20, send=.25, bus=1)
    place(impact(.45), ch['start'] - .12, .15, send=.3, bus=1)
    place(tick(1300 + i*160), ch['start'] + .06, .12, send=.2, bus=1)
    # only the first name of each chapter gets a tick, never on the word's attack
    place(tick(2400), ch['names'][0][1] + .10, .07, send=.1, bus=1)

K = D['caution']
place(whoosh(.6, 2400, 300), K['start'] - .25, .22, send=.3, bus=1)
place(impact(.8), K['start'] - .12, .18, send=.4, bus=1)
place(tick(1700), K['oneRowAt'] + .05, .12, send=.2, bus=1)
place(tick(1700), K['onePluginAt'] + .05, .12, send=.2, bus=1)
place(tick(1700), K['readAt'] + .05, .12, send=.2, bus=1)

C = D['cta']
place(whoosh(.5, 600, 4000), C['start'] - .2, .18, send=.25, bus=1)
place(chime(1046.5), C['start'], .28, send=.55, bus=1)
place(chime(1568, 1.2, .4), C['pluginsAt'], .16, send=.6, bus=1)
place(tick(3400), C['pluginsAt'] + .04, .10, send=.2, bus=1)

# ---------------- voice ----------------
def read_wav(p):
    with wave.open(p) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        x = np.frombuffer(w.readframes(n), dtype='<i2').astype(np.float32)/32768
    return (x.reshape(-1, ch).mean(1) if ch > 1 else x), sr

vo, vsr = read_wav(os.path.join(REEL, 'voice/voice_final.wav'))
if vsr != SR:
    vo = signal.resample_poly(vo, SR, vsr)
vo = vo[:N]
V = np.zeros(N); V[:len(vo)] = vo
rms_v = np.sqrt((V**2).mean())
V *= 10**(-16/20) / max(rms_v, 1e-6)

# duck the bed while the voice is talking
win = int(.045*SR)
e = np.convolve(np.abs(V), np.ones(win)/win, mode='same')
e = np.convolve(e, np.ones(win*6)/(win*6), mode='same')
e = np.clip(e / (e.max() + 1e-9) * 1.5, 0, 1)
duck = 1 - 0.72 * e
bed *= duck[:, None]

mix = np.tanh((bed + sfx)*1.15)/1.15
mix = mix + V[:, None]*1.0

# ---------------- reverb ----------------
ir_len = int(1.2*SR); ir_t = np.arange(ir_len)/SR
ir = rng.standard_normal((ir_len, 2))*np.exp(-ir_t/.32)[:, None]
ir = np.stack([lp(ir[:, 0], 5200), lp(ir[:, 1], 5200)], axis=1)
ir /= np.sqrt((ir**2).sum(axis=0, keepdims=True))
rev = np.stack([signal.fftconvolve(wet[:, 0], ir[:, 0])[:N],
                signal.fftconvolve(wet[:, 1], ir[:, 1])[:N]], axis=1)
mix += rev*.5

mix -= mix.mean(axis=0, keepdims=True)

# loudness first, then a lookahead peak limiter
mix *= 10**(-17.7/20) / np.sqrt((mix**2).mean())
ceiling = 10**(-1.8/20)
env = np.abs(mix).max(axis=1)
peaks = maximum_filter1d(env, size=int(0.006*SR))
tg = np.minimum(1.0, ceiling/np.maximum(peaks, 1e-9))
tg = uniform_filter1d(tg, size=int(0.05*SR))
mix *= tg[:, None]
mix = np.clip(mix, -ceiling, ceiling)

fade = int(.006*SR)
mix[:fade] *= np.linspace(0, 1, fade)[:, None]
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]

print(f"peak {20*np.log10(np.abs(mix).max()):.2f} dBFS  rms {20*np.log10(np.sqrt((mix**2).mean())):.2f}")
out = os.path.join(REEL, 'public/mix.wav')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1)*32767).astype('<i2').tobytes())
print('wrote', out, os.path.getsize(out)//1024, 'KB')
