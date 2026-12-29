#!/usr/bin/env python3
"""Bed for the daytime rooftop: wind, distant birds, a warm pad. No drums.

usage: python3 tools/score_light.py <duration> <out.wav>
"""
import sys
import numpy as np

SR = 48000
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 20.0
OUT = sys.argv[2] if len(sys.argv) > 2 else "out/bed.wav"
N = int(DUR * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(90210)


def place(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def soften(secs=1.6, mix=0.4, decay=0.6):
    n = int(secs * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * decay))
    ir[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
    ir /= np.abs(ir).sum() ** 0.5

    def apply(x):
        return (1 - mix) * x + mix * np.convolve(x, ir)[: len(x)] * 1.5
    return apply


def bandpass(x, lo, hi):
    """cheap: subtract a slow moving average, then a fast one"""
    k1 = max(1, int(SR / lo))
    k2 = max(1, int(SR / hi))
    low = np.convolve(x, np.ones(k1) / k1, mode="same")
    hp = x - low
    fast = np.convolve(hp, np.ones(k2) / k2, mode="same")
    return hp - fast


# ------------------------------------------------------------------- wind
wind = rng.normal(0, 1, N)
wind = bandpass(wind, 140, 2600)
wind /= np.abs(wind).max() + 1e-9
gust = 0.55 + 0.45 * np.sin(2 * np.pi * 0.055 * t + 0.6) ** 2
gust *= 0.7 + 0.3 * np.sin(2 * np.pi * 0.017 * t)
wind *= gust

# --------------------------------------------------------------- warm pad
pad = np.zeros(N)
chord = [174.61, 220.00, 261.63, 329.63, 87.31]      # F3 A3 C4 E4 F2
for k, f in enumerate(chord):
    vib = 1 + 0.0018 * np.sin(2 * np.pi * (0.13 + k * 0.021) * t + k)
    det = 1 + 0.0035 * np.sin(2 * np.pi * (0.07 + k * 0.011) * t + 2 * k)
    amp = 0.55 / (k + 1.2)
    pad += np.sin(2 * np.pi * f * t * vib) * amp
    pad += np.sin(2 * np.pi * f * t * det + 1.7) * amp * 0.7

swell = np.clip(t / 4.0, 0, 1) ** 1.3
swell *= np.clip((DUR - t) / 2.2, 0, 1) ** 0.8
pad *= swell

# -------------------------------------------------------------- the birds
def chirp(f0, f1, dur, detune=1.0):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = f0 + (f1 - f0) * (tt / dur)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR)
    sig += 0.35 * np.sin(2 * np.pi * np.cumsum(f * 2.02) / SR)
    e = np.exp(-tt * (5.5 / dur)) * np.clip(tt / 0.006, 0, 1)
    return sig * e * detune


birds = np.zeros(N)
r2 = np.random.default_rng(7)
for i in range(14):
    at = 1.5 + r2.random() * (DUR - 4)
    f0 = 2300 + r2.random() * 1400
    dur = 0.05 + r2.random() * 0.07
    g = 0.055 + r2.random() * 0.05
    place(birds, chirp(f0, f0 * (1.25 + r2.random() * 0.4), dur), at, g)
    if r2.random() < 0.5:
        place(birds, chirp(f0 * 1.05, f0 * 1.5, dur * 0.85), at + dur + 0.04, g * 0.7)

rev = soften(2.4, 0.46, 0.7)
bed = rev(wind * 0.16 + pad * 0.42 + birds * 1.5)

# gentle master
bed = np.tanh(bed * 1.1)
peak = np.abs(bed).max() + 1e-9
bed = bed / peak * 0.62

fade = np.clip(t / 1.0, 0, 1) * np.clip((DUR - t) / 1.7, 0, 1) ** 0.9
bed *= fade

stereo = np.stack([bed, np.roll(bed, 53) * 0.94], axis=1)
pcm = (np.clip(stereo, -1, 1) * 32767).astype("<i2")

import wave
with wave.open(OUT, "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(pcm.tobytes())
print(f"wrote {OUT} ({DUR}s)")
