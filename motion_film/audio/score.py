#!/usr/bin/env python3
"""
Score + sound design for "Opus — Motion".  120 BPM, A minor, 15.000 s.
Everything is synthesised here: no samples, no external track.
Output: audio/score.wav (48 kHz, 24-bit PCM, stereo)
"""
import numpy as np
from scipy import signal
import wave, os

SR = 48000
DUR = 15.0
N = int(round(SR * DUR))
rng = np.random.default_rng(11)

music = np.zeros((N, 2))
sfx = np.zeros((N, 2))
wet = np.zeros((N, 2))
bus = 0

def place(sig, t, gain=1.0, pan=0.0, send=0.0, b=None):
    i = int(round(t * SR))
    if i >= N: return
    if i < 0:
        sig = sig[-i:]; i = 0
    n = min(len(sig), N - i)
    if n <= 0: return
    th = (pan + 1) * np.pi / 4
    l, r = np.cos(th), np.sin(th)
    s = sig[:n] * gain
    tgt = sfx if (b if b is not None else bus) else music
    tgt[i:i+n, 0] += s * l
    tgt[i:i+n, 1] += s * r
    if send:
        wet[i:i+n, 0] += s * l * send
        wet[i:i+n, 1] += s * r * send

def tv(d): return np.arange(int(round(d * SR))) / SR
def env(n, att, tau):
    t = np.arange(n) / SR
    a = 1 - np.exp(-t / max(att, 1e-4))
    return a * np.exp(-t / max(tau, 1e-4))

def lp(x, fc, order=2):
    sos = signal.butter(order, min(fc / (SR / 2), 0.99), 'low', output='sos')
    return signal.sosfilt(sos, x)
def hp(x, fc, order=2):
    sos = signal.butter(order, max(fc / (SR / 2), 0.001), 'high', output='sos')
    return signal.sosfilt(sos, x)
def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [max(lo/(SR/2),0.001), min(hi/(SR/2),0.99)], 'band', output='sos')
    return signal.sosfilt(sos, x)

def noise(d): return rng.standard_normal(int(round(d * SR)))

# ---------------- instruments ----------------
def kick(dur=0.42, f0=150, f1=46, tau=0.15):
    t = tv(dur)
    f = f1 + (f0 - f1) * np.exp(-t / 0.022)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / tau)
    click = noise(dur) * np.exp(-t / 0.003) * 0.35
    return np.tanh((body + lp(click, 6000)) * 1.6)

def snare(dur=0.20):
    t = tv(dur)
    n = bp(noise(dur), 900, 7000) * np.exp(-t / 0.06)
    tone = np.sin(2*np.pi*186*t) * np.exp(-t / 0.04) * 0.5
    return np.tanh((n * 0.7 + tone) * 2.0) * 0.6

def hat(dur=0.055, tau=0.016, tone=11000):
    t = tv(dur)
    x = hp(noise(dur), 5500)
    return lp(x * np.exp(-t / tau), 9000) * 0.45

def bass(f, dur=0.24, tau=0.13):
    t = tv(dur)
    x = np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t) + 0.12*np.sin(6*np.pi*f*t)
    return np.tanh(x * env(len(t), 0.004, tau) * 1.4)

def pluck(f, dur=0.22, tau=0.09):
    t = tv(dur)
    x = np.sin(2*np.pi*f*t) + 0.3*np.sin(4*np.pi*f*t)
    return x * env(len(t), 0.002, tau) * 0.5

def pad_note(f, dur, detune=0.0):
    t = tv(dur)
    x = np.zeros(len(t))
    for k, mult in ((1, 1.0), (1, 0.5), (1, 0.25)):
        for cents in (-7, 0, 7):
            ff = f * (2 ** ((cents + detune) / 1200))
            x += signal.sawtooth(2*np.pi*ff*t + rng.uniform(0, 6.28)) * mult
    return x

def click(f=1800):
    d = 0.09
    t = tv(d)
    n = bp(noise(d), 1200, 9000) * np.exp(-t / 0.006)
    tone = np.sin(2*np.pi*f*t) * np.exp(-t / 0.012)
    return (n * 0.6 + tone * 0.7) * 0.9

def whoosh(dur=0.45, f0=300, f1=4000, shape=1.0):
    """noise through a band that sweeps, overlap-add so it stays stable"""
    n = int(dur * SR)
    win, hop = 1024, 256
    x = rng.standard_normal(n + win)
    w = np.hanning(win)
    out = np.zeros(n + win)
    for s in range(0, n, hop):
        fc = f0 * (f1 / f0) ** (s / n) ** shape
        lo, hi = max(fc / 1.6, 60), min(fc * 1.6, 17000)
        sos = signal.butter(2, [lo / (SR/2), hi / (SR/2)], 'band', output='sos')
        out[s:s+win] += signal.sosfilt(sos, x[s:s+win] * w)
    out /= 1.6
    t = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.6
    return lp(out[:n] * e, 9000) * 0.6

def impact(dur=0.6):
    t = tv(dur)
    sub = np.sin(2*np.pi*(70*np.exp(-t/0.06)+38)*t) * np.exp(-t/0.22)
    n = lp(noise(dur), 2500) * np.exp(-t/0.05) * 0.4
    return np.tanh((sub + n) * 1.5)

def ping(f=1320, dur=0.5, tau=0.18):
    t = tv(dur)
    return (np.sin(2*np.pi*f*t) + 0.4*np.sin(2*np.pi*f*2.01*t)) * np.exp(-t/tau) * 0.35

def chime(f=880, dur=1.6, tau=0.5):
    t = tv(dur)
    mod = np.sin(2*np.pi*f*2.0*t) * 2.2 * np.exp(-t/0.5)
    return np.sin(2*np.pi*f*t + mod) * np.exp(-t/tau) * 0.32

def riser(dur=1.2):
    t = tv(dur)
    n = whoosh(dur, 500, 9000, shape=1.8)
    amp = (t/dur) ** 2
    tone = np.sin(2*np.pi*(220*2**(t/dur*2.2))*t) * amp * 0.08
    return n * amp * 0.8 + tone

def reverse_ch(dur=0.8):
    x = whoosh(dur, 6000, 500, shape=1.4)
    return x[::-1].copy()

def tick(f=2400):
    d = 0.05
    t = tv(d)
    return np.sin(2*np.pi*f*t) * np.exp(-t/0.008) * 0.3

# ---------------- harmony ----------------
A1, F1, C2, G1 = 55.0, 43.65, 65.41, 49.0
CH = {
    'Am9':  [110.0, 261.63, 329.63, 493.88],
    'Fmaj7':[87.31, 220.0, 329.63, 392.0],
    'Cmaj7':[130.81, 261.63, 329.63, 493.88],
    'G6':   [98.0, 246.94, 293.66, 329.63],
}
BAR = [
    (0.0, 'Am9', A1), (2.0, 'Fmaj7', F1), (4.0, 'Cmaj7', C2), (6.0, 'G6', G1),
    (8.0, 'Am9', A1), (10.0, 'Fmaj7', F1), (12.0, 'Am9', A1), (14.0, 'Am9', A1),
]

# pad: one chord per bar, overlaps 0.25 s
for bi, (t0, name, root) in enumerate(BAR):
    dur = 2.25 if bi < len(BAR)-1 else 1.0
    level = {0: 0.07, 1: 0.10, 2: 0.11, 3: 0.11, 4: 0.09, 5: 0.22, 6: 0.11, 7: 0.07}[bi]
    for ch in CH[name]:
        x = pad_note(ch, dur)
        # stereo: two detunes
        place(lp(x, 1200) * 0.30, t0, level, pan=-0.25, send=0.5)
        place(lp(pad_note(ch, dur, detune=4), 1200) * 0.30, t0, level, pan=0.25, send=0.5)
    # slow filter movement on the pad via a swell tone
    place(lp(pad_note(root*2, dur), 700) * 0.10, t0, level, pan=0, send=0.6)

# ---------------- drums ----------------
kick_times = []
for k in range(0, 15):                       # 2.0 .. 9.0 on every beat
    kick_times.append(2.0 + k*0.5)
kick_times += [10.0, 11.0, 12.0, 12.5, 13.0]
for t in kick_times:
    place(kick(0.42), t, 0.58 if t < 9.1 else 0.30, pan=0)
    # sub reinforcement
    tt = tv(0.35)
    sub = np.sin(2*np.pi*46*tt) * np.exp(-tt/0.12)
    place(sub, t, 0.10)

snare_times = [2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5]
for t in snare_times:
    place(snare(), t, 0.20, pan=0.08, send=0.35)

hat_times = []
t = 2.0
while t < 9.05:
    hat_times.append(t)
    t += 0.25
for i, t in enumerate(hat_times):
    acc = 0.30 if (i % 2 == 1) else 0.15
    place(hat(), t, acc, pan=0.22 if i % 2 else -0.05, send=0.12)
# 16ths through the busier bars
t = 4.0
i = 0
while t < 8.95:
    if abs((t % 0.5)) > 1e-6:
        place(hat(0.04, 0.010, 13000), t, 0.07, pan=-0.25, send=0.08)
    t += 0.125; i += 1
# open hat into the flip
place(hat(0.35, 0.16, 9000), 8.75, 0.18, pan=0.15, send=0.4)

# ---------------- bass ----------------
bass_pat = [(0.0, 0), (0.25, 0), (0.5, 1), (0.75, 0), (1.0, 0), (1.25, 0), (1.5, 1), (1.75, 0)]
for bi, (t0, name, root) in enumerate(BAR):
    if bi < 2 or bi == 7: continue
    if bi > 5: continue
    for off, octv in bass_pat:
        f = root * (2 if octv else 1)
        place(bass(f, 0.24), t0 + off, 0.19, pan=0)
    # a fifth on the last 8th
    place(bass(root * 1.5, 0.2), t0 + 1.75, 0.12)
# card section: one long root
place(bass(F1*2, 1.4, 0.5), 10.0, 0.12)

# ---------------- arp / pluck ----------------
scale = [440.0, 523.25, 659.25, 880.0, 987.77, 659.25, 523.25, 440.0]
t = 4.0
i = 0
while t < 9.0:
    f = scale[i % len(scale)] * (2 if (i // 8) % 2 else 1)
    g = 0.07 if t < 6.2 else 0.09
    place(pluck(f, 0.22), t, g, pan=0.35 if i % 2 else -0.35, send=0.55)
    # ping-pong echo
    place(pluck(f, 0.22), t + 0.375, g * 0.35, pan=-0.35 if i % 2 else 0.35, send=0.4)
    t += 0.125; i += 1

# ---------------- sound design ----------------
bus = 1
# open: cursor + click
place(whoosh(0.22, 900, 2500), 0.16, 0.18, pan=0.2)
place(click(1500), 0.50, 0.85, pan=0.35, send=0.15)
place(kick(0.18, 240, 120, 0.06), 0.50, 0.18, pan=0)

# morph
place(whoosh(0.55, 300, 3000, shape=0.8), 0.98, 0.32, pan=-0.1, send=0.25)
place(tick(2600), 1.36, 0.55, pan=0.3, send=0.25)
place(tick(3900), 1.55, 0.35, pan=0.3)

# dot jump + graph
place(whoosh(0.45, 500, 3500, shape=0.9), 2.0, 0.30, pan=-0.2, send=0.3)
place(kick(0.16, 200, 100, 0.05), 2.5, 0.22, pan=-0.35)
place(click(2100), 2.5, 0.30, pan=-0.35)
place(ping(1320), 2.95, 0.55, pan=0.1, send=0.5)
place(ping(1980, 0.5, 0.2), 3.0, 0.25, pan=0.15, send=0.5)
place(click(900), 3.22, 0.35, pan=0.2, send=0.2)

# shoot + shape
place(whoosh(0.30, 2500, 400), 4.0, 0.35, pan=0.1, send=0.2)
place(impact(), 4.24, 0.42, pan=0, send=0.25)
place(impact(0.9), 4.62, 0.38, pan=0, send=0.3)
place(click(700), 4.70, 0.40, pan=0.05, send=0.2)
place(whoosh(0.45, 1800, 300, 0.9), 5.30, 0.22, pan=0, send=0.2)
place(reverse_ch(0.36), 5.78, 0.35, pan=0, send=0.25)
place(tick(1800), 6.12, 0.5, pan=0, send=0.3)

# type ring
for i, tt in enumerate([6.25, 6.42, 6.60, 6.78, 6.95]):
    place(tick(1800 + i*260), tt, 0.42, pan=-0.5 + i*0.25, send=0.25)
place(whoosh(0.4, 400, 5000, 0.8), 7.36, 0.28, pan=0.1, send=0.3)

# halftone + riser
place(whoosh(0.9, 600, 6000, 1.1), 7.55, 0.22, pan=-0.2, send=0.4)
place(riser(1.35), 7.85, 0.30, pan=0.05, send=0.25)

# flip + card
place(whoosh(0.55, 3000, 200, 0.7), 9.20, 0.40, pan=0, send=0.3)
place(impact(0.8), 9.48, 0.30, pan=0, send=0.5)
place(chime(880), 10.0, 0.55, pan=0.15, send=0.6)
place(chime(1318.5, 1.4, 0.45), 10.02, 0.22, pan=-0.15, send=0.6)

# return
place(reverse_ch(0.55), 11.55, 0.34, pan=0, send=0.35)
place(whoosh(0.5, 1500, 300, 0.9), 12.20, 0.32, pan=0, send=0.2)
place(whoosh(0.4, 500, 3500, 0.8), 12.78, 0.26, pan=0.2, send=0.25)
place(click(1300), 13.18, 0.80, pan=0.35, send=0.15)
place(kick(0.2, 220, 110, 0.07), 13.18, 0.22, pan=0)

bus = 0

# section shape on the music bus only; the foley keeps its level
pts = [(0.0,0.62),(1.2,0.72),(2.0,0.95),(8.9,1.0),(9.16,0.42),(9.7,0.52),
       (11.3,0.58),(11.62,0.42),(12.7,0.80),(13.2,0.52),(14.2,0.55),(15.0,0.62)]
tt = np.arange(N) / SR
envm = np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])
mix = music * envm[:, None] + sfx

# ---------------- reverb ----------------
ir_len = int(1.4 * SR)
ir_t = np.arange(ir_len) / SR
ir = rng.standard_normal((ir_len, 2)) * np.exp(-ir_t / 0.35)[:, None]
ir = lp(ir[:, 0], 5000), lp(ir[:, 1], 5000)
ir = np.stack([ir[0], ir[1]], axis=1)
ir *= 1.0 / np.sqrt((ir ** 2).sum(axis=0, keepdims=True))
wet_rev = np.stack([
    signal.fftconvolve(wet[:, 0], ir[:, 0])[:N],
    signal.fftconvolve(wet[:, 1], ir[:, 1])[:N],
], axis=1)
mix += wet_rev * 0.55

# ---------------- master ----------------
# gentle bus soft clip, then normalise
mix = np.tanh(mix * 1.05) / 1.05
mix -= mix.mean(axis=0, keepdims=True)
peak = np.abs(mix).max()
target = 10 ** (-1.5 / 20)
mix *= target / peak

# 6 ms de-click at both ends so the loop does not pop
fade = int(0.006 * SR)
mix[:fade] *= np.linspace(0, 1, fade)[:, None]
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]

rms = np.sqrt((mix ** 2).mean())
print(f'peak {20*np.log10(np.abs(mix).max()):.2f} dBFS   rms {20*np.log10(rms):.2f} dBFS')

os.makedirs(os.path.dirname(os.path.abspath(__file__)), exist_ok=True)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'score.wav')
pcm = np.clip(mix, -1, 1)
pcm16 = (pcm * 32767).astype('<i2')
with wave.open(out, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm16.tobytes())
print('wrote', out, os.path.getsize(out) // 1024, 'KB')
