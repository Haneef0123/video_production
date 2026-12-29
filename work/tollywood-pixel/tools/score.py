#!/usr/bin/env python3
"""Compose the bed for a pixel reel: rain, drone, temple drums, a bell, and a choir.
Everything synthesised from sines/noise, then mixed with the engine's SFX wav.

usage: python3 tools/score.py <duration> <steps_csv> <out.wav>
"""
import sys, numpy as np

SR = 48000
DUR = float(sys.argv[1])
STEPS = [float(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else [3.0, 5.6, 8.2]
OUT = sys.argv[3] if len(sys.argv) > 3 else "out/score.wav"
N = int(DUR * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(1207)
DIVINE = 8.2


def env(a, d, s, r, length):
    """simple ADSR over `length` seconds"""
    n = int(length * SR)
    e = np.zeros(n)
    ai, di, ri = int(a * SR), int(d * SR), int(r * SR)
    si = max(0, n - ai - di - ri)
    e[:ai] = np.linspace(0, 1, ai) if ai else []
    e[ai:ai + di] = np.linspace(1, s, di) if di else []
    e[ai + di:ai + di + si] = s
    if ri:
        e[n - ri:] = np.linspace(s, 0, ri)
    return e


def place(buf, sig, at, gain=1.0):
    i = int(at * SR)
    j = min(len(buf), i + len(sig))
    if i >= len(buf):
        return
    buf[i:j] += sig[: j - i] * gain


def reverb(x, secs=2.2, mix=0.35, decay=0.55):
    """cheap convolution with exponentially decaying noise"""
    n = int(secs * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * decay))
    ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    ir /= np.abs(ir).sum() ** 0.5
    wet = np.convolve(x, ir)[: len(x)]
    return (1 - mix) * x + mix * wet * 1.6


# ---------------------------------------------------------------- rain bed
def rain():
    n = rng.normal(0, 1, N)
    # two bands: a hiss and a lower rush
    hiss = np.diff(n, prepend=0)               # crude high emphasis
    hiss = hiss / (np.abs(hiss).max() + 1e-9)
    rush = np.convolve(n, np.ones(64) / 64, mode="same")
    rush = rush / (np.abs(rush).max() + 1e-9)
    # slow swell so it breathes
    sw = 0.55 + 0.45 * np.clip(t / 2.5, 0, 1)
    sw *= 0.85 + 0.15 * np.sin(2 * np.pi * 0.11 * t)
    return (hiss * 0.28 + rush * 0.55) * sw


# ---------------------------------------------------------------- low drone
def drone():
    f0 = 73.42                       # D2
    out = np.zeros(N)
    for k, (mult, amp) in enumerate([(1, 1.0), (1.5, 0.5), (2, 0.42), (3, 0.16), (4, 0.10)]):
        det = 1 + 0.0015 * np.sin(2 * np.pi * (0.07 + k * 0.013) * t + k)
        out += amp * np.sin(2 * np.pi * f0 * mult * t * det)
    swell = np.clip(t / 3.2, 0, 1) ** 1.4
    swell *= np.clip((DUR - t) / 2.0, 0, 1) ** 0.8
    # open up after the second strike
    bright = 1 + 0.55 * np.clip((t - DIVINE) / 2.0, 0, 1)
    return out * swell * bright


# ------------------------------------------------------------ temple drum
def drum(hi=False):
    n = int(0.9 * SR)
    tt = np.arange(n) / SR
    f = 92 * np.exp(-tt * 9) + 42
    body = np.sin(2 * np.pi * np.cumsum(f) / SR)
    beater = rng.normal(0, 1, n) * np.exp(-tt * 60)
    e = np.exp(-tt * (6.5 if not hi else 9.0))
    return (body * 0.9 + beater * 0.35) * e


# -------------------------------------------------------------- the bell
def bell(f=293.66, dur=5.0):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    out = np.zeros(n)
    for mult, amp, dec in [(1, 1.0, 1.1), (2.76, 0.45, 1.8), (5.4, 0.22, 2.6), (8.9, 0.10, 3.4)]:
        out += amp * np.sin(2 * np.pi * f * mult * tt) * np.exp(-tt / dec)
    out *= np.clip(tt / 0.004, 0, 1)
    return out


# ------------------------------------------------------------ choir / pad
def choir():
    """consonant D-major-ish cluster with slow vibrato, gated in at the turn"""
    out = np.zeros(N)
    notes = [146.83, 220.0, 293.66, 369.99, 440.0]
    for k, f in enumerate(notes):
        vib = 1 + 0.0022 * np.sin(2 * np.pi * (4.3 + k * 0.4) * t + k)
        for d in (-0.004, 0.0, 0.004):
            out += np.sin(2 * np.pi * f * (1 + d) * t * vib) * (0.5 / (k + 1))
    gate = np.clip((t - DIVINE - 0.15) / 1.6, 0, 1) ** 1.6
    gate *= np.clip((DUR - t) / 1.6, 0, 1) ** 0.7
    return out * gate * 0.5


# ---------------------------------------------------------------- the mix
bed = np.zeros(N)
bed += rain() * 0.30
bed += drone() * 0.30

for i, s in enumerate(STEPS):
    place(bed, reverb(drum(i == 1), 1.6, 0.30), s, 0.55)
    place(bed, reverb(drum(True), 0.9, 0.25), s + 0.13, 0.22)

# a soft heartbeat under the opening, before the first step
for k in range(6):
    place(bed, reverb(drum(True), 0.8, 0.2), 0.8 + k * 0.42, 0.10)

place(bed, reverb(bell(), 4.0, 0.45), DIVINE, 0.34)
bed += reverb(choir(), 2.8, 0.5) * 0.85

# master: gentle low cut, soft clip, normalise
bed = bed - np.convolve(bed, np.ones(180) / 180, mode="same") * 0.55   # tilt up
bed = np.tanh(bed * 1.25)
peak = np.abs(bed).max() + 1e-9
bed = bed / peak * 0.72

fade = np.clip(t / 0.6, 0, 1) * np.clip((DUR - t) / 1.5, 0, 1) ** 0.9
bed *= fade

stereo = np.stack([bed, np.roll(bed, 37) * 0.96], axis=1)
pcm = (np.clip(stereo, -1, 1) * 32767).astype("<i2")

import wave
with wave.open(OUT, "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(pcm.tobytes())

print(f"wrote {OUT} ({DUR}s)")
