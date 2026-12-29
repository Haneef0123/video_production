#!/usr/bin/env python3
"""Five original scores for the five motion variants (34 s each, 120/96/140/88/128 BPM).
Reuses the instrument recipes from the playbook's src/score.py and keeps every
typing/UI accent on the same absolute time as the picture cuts.
"""
import os
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 34.0
N = int(SR * DUR)

PRESETS = {
    "v1_slide": dict(bpm=120, seed=11, chords=[[60, 63, 67], [56, 60, 63], [51, 55, 58, 63], [58, 62, 65]],
                     roots=[36, 32, 39, 34], pad_gain=0.10, style="house"),
    "v2_bloom": dict(bpm=96, seed=22, chords=[[62, 65, 69], [58, 62, 65], [53, 57, 60], [60, 64, 67]],
                     roots=[38, 34, 29, 36], pad_gain=0.12, style="lofi"),
    "v3_glitch": dict(bpm=140, seed=33, chords=[[64, 67, 71], [60, 64, 67], [55, 59, 62], [62, 66, 69]],
                      roots=[40, 36, 31, 38], pad_gain=0.06, style="break"),
    "v4_depth": dict(bpm=88, seed=44, chords=[[60, 63, 67], [56, 60, 63], [51, 55, 58, 63], [58, 62, 65]],
                     roots=[36, 32, 39, 34], pad_gain=0.16, style="cinema"),
    "v5_grid": dict(bpm=128, seed=55, chords=[[65, 68, 72], [61, 65, 68], [56, 60, 63], [63, 67, 70]],
                    roots=[41, 37, 44, 39], pad_gain=0.08, style="techno"),
}


def make(preset):
    rng = np.random.default_rng(preset["seed"])
    L = np.zeros(N); R = np.zeros(N)

    def t_(sec): return np.arange(int(SR * sec)) / SR
    def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)
    def hp(x, f): return sosfilt(butter(2, f, btype="high", fs=SR, output="sos"), x)
    def lp(x, f): return sosfilt(butter(2, f, btype="low", fs=SR, output="sos"), x)

    def add(sig, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= N: return
        sig = sig[: N - i]
        L[i:i + len(sig)] += sig * gain * np.sqrt(0.5 * (1 - pan))
        R[i:i + len(sig)] += sig * gain * np.sqrt(0.5 * (1 + pan))

    def env(n, a, d):
        t = np.arange(n) / SR
        return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

    # ---------------- instruments ----------------
    def kick(g=1.0, f0=45, drive=1.6):
        t = t_(0.45)
        f = f0 + 95 * np.exp(-t / 0.045)
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = np.sin(ph) * np.exp(-t / 0.16)
        s += 0.25 * hp(rng.standard_normal(len(t)), 2000) * np.exp(-t / 0.006)
        return np.tanh(drive * s) * g

    def clap(g=1.0):
        t = t_(0.25)
        n = bp(rng.standard_normal(len(t)), 900, 4000)
        e = np.exp(-t / 0.06)
        for k in (0.0, 0.011, 0.022):
            e += 0.6 * np.exp(-np.maximum(0, t - k) / 0.008) * (t >= k)
        return n * e * 0.5 * g

    def rim(g=1.0):
        t = t_(0.12)
        s = np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.012)
        s += 0.5 * bp(rng.standard_normal(len(t)), 2000, 6000) * np.exp(-t / 0.006)
        return s * 0.5 * g

    def hat(open_=False, bright=7000, g=0.16):
        d = 0.12 if open_ else 0.03
        t = t_(d * 4)
        return hp(rng.standard_normal(len(t)), bright) * np.exp(-t / d) * g

    def click(g=0.5):
        t = t_(0.03)
        s = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.004)
        s += 0.4 * np.sin(2 * np.pi * 2600 * t) * np.exp(-t / 0.006)
        return s * 0.5 * g

    def pop(f0=500, f1=1100, g=0.6):
        t = t_(0.12)
        f = f0 + (f1 - f0) * (1 - np.exp(-t / 0.02))
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035) * g

    def whoosh(d=0.5, lo=400, hi=5000, rise=True, g=0.5):
        t = t_(d)
        n = rng.standard_normal(len(t))
        e = (t / d) ** 2 if rise else (1 - t / d) ** 2
        a = bp(n, lo, lo * 3); b = bp(n, hi / 3, hi)
        m = t / d if rise else 1 - t / d
        return (a * (1 - m) + b * m) * e * g

    def impact(g=1.0):
        t = t_(2.2)
        s = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.7)
        s += 0.35 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.35)
        s += 0.15 * hp(rng.standard_normal(len(t)), 5000) * np.exp(-t / 0.5)
        return np.tanh(1.3 * s) * 0.9 * g

    def chime(f=880.0, d=2.5, g=0.3):
        t = t_(d)
        s = np.zeros(len(t))
        for ratio, amp, dec in ((1, 1, 1.2), (2.01, .45, .7), (3.02, .22, .4), (4.2, .12, .25)):
            s += amp * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t / dec)
        return s * np.minimum(1, t / 0.003) * g

    def note_hz(m): return 440.0 * 2 ** ((m - 69) / 12)

    def pad(chord, d, g=0.12, cut=2200, a=0.6):
        t = t_(d)
        s = np.zeros(len(t))
        for m in chord:
            for det in (-0.08, 0.08):
                f = note_hz(m + det)
                s += np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
        e = np.minimum(1, t / a) * np.minimum(1, (d - t) / 0.6)
        return lp(s, cut) * e * g * 1.7 / len(chord)

    def bass(m, d=0.45, cut=600, g=0.55, saw=False):
        t = t_(d)
        f = note_hz(m)
        if saw:
            s = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 9))
        else:
            s = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 6))
        return lp(s, cut) * env(len(t), 0.004, 0.18) * g

    def sub(m, d=1.2, g=0.5):
        t = t_(d)
        f = note_hz(m)
        return np.sin(2 * np.pi * f * t) * env(len(t), 0.02, 0.5) * g

    def pluck(m, d=0.3, cut=1800, g=0.25):
        t = t_(d)
        f = note_hz(m)
        s = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) + 0.2 * np.sin(6 * np.pi * f * t)
        return lp(s, cut) * env(len(t), 0.002, 0.12) * g

    def vinyl(d=0.5, g=0.14):
        t = t_(d)
        n = bp(rng.standard_normal(len(t)), 800, 7000)
        e = np.exp(-t / 0.004) * (rng.random(len(t)) > 0.985)
        return n * e * g

    # ---------------- arrangement ----------------
    B = 60.0 / preset["bpm"]
    OFF = 0.4
    beats = [OFF + k * B for k in range(int((DUR - OFF) / B) + 2)]
    CH = preset["chords"]; RT = preset["roots"]

    # pad bed, one chord per 2 s
    for k, start in enumerate(np.arange(-1.6, DUR, 2.0)):
        c = CH[k % 4]
        g = preset["pad_gain"]
        if 25.4 < start < 30: g *= 1.3
        cut = 1200 if preset["style"] == "lofi" else 2200
        add(pad(c, 2.3, g, cut), max(0, start), 1.0, pan=-0.2 if k % 2 else 0.2)

    style = preset["style"]

    for i, bt in enumerate(beats):
        bar = i % 4
        ci = int(((bt - OFF) // 2.0)) % 4
        root = RT[ci]

        if style == "house":
            if 2.4 <= bt < 8.4:
                if bar in (0, 2): add(kick(0.55), bt)
                add(hat(), bt + B / 2, 0.55, 0.3)
                if bar == 0: add(bass(root), bt, 0.8)
            elif 8.4 <= bt < 21.3:
                add(kick(0.85), bt)
                if bar in (1, 3): add(clap(0.8), bt, 0.8, -0.1)
                for s16 in range(4):
                    add(hat(open_=(s16 == 2)), bt + s16 * B / 4, 0.35 if s16 % 2 else 0.2, 0.35)
                add(bass(root + (12 if bar == 3 else 0), saw=True, cut=750), bt + (0 if bar % 2 == 0 else B / 2), 0.9)
                if bar == 1: add(pluck(root + 24, 0.22, 2400, 0.18), bt + B / 2, 1.0, 0.2)
            elif 21.3 <= bt < 25.5:
                add(kick(0.95), bt); add(clap(0.55), bt + B / 2, 0.55)
                add(bass(root, 0.4, 700, 0.9, True), bt, 1.0)
            elif 25.6 <= bt < 30.0:
                if bar == 0:
                    add(kick(0.6), bt); add(sub(root, 1.2, 0.5), bt, 0.7)

        elif style == "lofi":
            if bt < 8.4:
                if bar in (0, 2): add(kick(0.45, 50, 1.2), bt)
                add(hat(False, 5000, 0.10), bt + B * 0.66, 0.8, 0.3)
                if bar == 0: add(bass(root, 0.6, 380, 0.7), bt, 0.8)
            else:
                if bar in (0, 2): add(kick(0.55, 50, 1.2), bt)
                if bar == 2: add(rim(0.6), bt, 0.7, -0.1)
                add(hat(False, 5000, 0.08), bt + B * 0.66, 0.7, 0.3)
                add(bass(root, 0.7, 380, 0.7), bt + (0 if bar % 2 == 0 else B / 2), 0.9)
                if bar == 1: add(pluck(root + 24, 0.35, 1100, 0.12), bt + B / 4, 0.7, -0.2)
            if rng.random() < 0.10:
                add(vinyl(0.5, 0.12), bt + rng.random() * B, 1.0, rng.uniform(-.4, .4))

        elif style == "break":
            if bt < 8.4:
                if bar in (0, 2): add(kick(0.5, 48, 1.8), bt)
                add(hat(False, 8000, 0.08), bt + B / 2, 0.7)
            else:
                # broken pattern
                add(kick(0.85, 48, 1.9), bt)
                add(kick(0.55, 55, 1.7), bt + B * 0.75)
                if bar in (1, 3): add(clap(0.85), bt, 0.9, -0.1)
                for s16 in range(4):
                    if s16 == 2: add(hat(True, 8000, 0.09), bt + s16 * B / 4, 0.6, -0.2)
                    else: add(hat(False, 8000, 0.07), bt + s16 * B / 4, 0.45, 0.3)
                add(bass(root, 0.25, 500, 0.75, True), bt, 0.95)
                add(bass(root + 12, 0.2, 600, 0.5, True), bt + B * 0.5, 0.75)
                if bar == 3: add(pluck(root + 19, 0.18, 2600, 0.2), bt + B * 0.25, 0.7, 0.2)
            if 21.3 <= bt < 25.6 and rng.random() < 0.5:
                add(whoosh(0.06, 800, 7000, True, 0.25), bt, 1.0, rng.uniform(-.5, .5))

        elif style == "cinema":
            if bt >= 8.4:
                if bar == 0: add(kick(0.45, 42, 1.2), bt)
                if bt >= 21.3 and bar in (0, 2): add(clap(0.35), bt, 0.5, -0.1)
                add(hat(False, 4000, 0.04), bt, 0.4, 0.2)
                if bar == 0: add(sub(root, 1.6, 0.45), bt, 0.8)
            if 8.4 <= bt < 30:
                # clock tick on every beat
                add(click(0.18), bt, 1.0, 0.0)

        elif style == "techno":
            if 2.4 <= bt < 8.4:
                if bar in (0, 2): add(kick(0.5), bt)
                add(hat(False, 8000, 0.06), bt + B / 2, 0.6)
            elif 8.4 <= bt < 30:
                add(kick(0.9, 44, 1.9), bt)
                if bar in (1, 3): add(clap(0.75), bt, 0.8, -0.1)
                for s16 in range(4):
                    add(hat(False, 8500, 0.05), bt + s16 * B / 4, 0.35 if s16 % 2 else 0.2, 0.3)
                add(bass(root, 0.3, 420, 0.8, True), bt + (0 if bar % 2 == 0 else B / 2), 0.95)
                add(bass(root + 12, 0.12, 900, 0.45, True), bt + B * (0.5 if bar % 2 else 0.25), 0.8)
                if bar == 2: add(pluck(root + 24, 0.14, 3000, 0.18), bt + B * 0.75, 0.7, 0.2)

    # ---------------- synced accents (same absolute times in every version) ----------------
    def typed(start, n, dt, g=0.5):
        for k in range(n):
            add(click(g), start + k * dt, 1.0, rng.uniform(-0.3, 0.3))

    typed(0.78, 5, 0.1, 0.7)
    typed(2.6, 12, 0.048, 0.5)
    typed(3.15, 25, 0.024, 0.3)
    typed(4.64, 8, 0.05, 0.5)
    typed(8.65, 2, 0.06, 0.4)
    typed(8.95, 10, 0.04, 0.4)
    typed(12.9, 10, 0.028, 0.4)
    typed(13.32, 7, 0.045, 0.5)
    typed(26.6667, 25, 0.028, 0.3)

    add(pop(700, 1500), 1.42, 0.8)
    add(whoosh(0.35, rise=False), 2.32, 0.5)
    add(whoosh(0.6, 200, 2500), 3.55, 0.5)
    for k in range(4):
        add(pop(500 + 120 * k, 1000 + 200 * k), 5.5 + k * 0.5, 0.6, pan=0.3)
    add(impact(0.5), 7.4, 0.6)
    add(whoosh(0.4, rise=False), 7.82, 0.5)
    add(whoosh(0.5, 300, 6000), 7.9, 0.6)
    for tt in (8.85, 9.1, 9.3, 9.52):
        add(click(0.8), tt, 1.0, 0.2)
    for tt in (10.0, 10.4, 10.9):
        add(pop(400, 900), tt, 0.7)
    for k in range(1, 8):
        add(click(0.55), 10.9 + k * 0.25, 1.0, pan=-0.3 if k % 2 else 0.3)
    add(pop(800, 1600), 13.65, 0.8)
    add(whoosh(0.4, rise=False), 14.0, 0.4)
    add(whoosh(0.45, rise=False), 14.4, 0.4)
    # wheel
    wt = [14.9] + [15.4 + 0.48 * k for k in range(7)]
    for tt in wt: add(click(0.9), tt + 0.1, 1.0)
    for s in np.cumsum(np.linspace(0.07, 0.17, 6)):
        add(click(0.7), 14.9 + 3.9 + 0.1 + s, 1.0)
    add(chime(1318.5, 1.2, 0.6), 20.0, 1.0)
    add(whoosh(1.0, 300, 8000, True, 0.7), 20.3, 1.0)
    for k in range(32):
        add(hat(False, 8000, 0.14), 21.3 + k * 4 / 30, 0.5, pan=0.4 if k % 2 else -0.4)
    for k in range(8):
        add(clap(1.0), 24.5 + k * 0.125, 0.25 + 0.06 * k)
    add(impact(1.0), 25.5667, 1.0)
    add(whoosh(0.5, 400, 5000, rise=False), 26.1, 0.35)
    add(whoosh(0.6, 2000, 9000), 27.3, 0.25)
    add(chime(880, 2.8, 0.9), 30.05, 1.0)
    add(chime(1318.5, 2.4, 0.45), 30.2, 1.0)
    add(whoosh(0.8, 300, 4000, rise=False), 33.0, 0.3)

    # ---------------- master ----------------
    mix = np.stack([L, R], axis=1)
    fade = np.ones(N)
    fs, fe = int(32.9 * SR), int(33.9 * SR)
    fade[fs:fe] = np.linspace(1, 0, fe - fs)
    fade[fe:] = 0
    fade[: int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR))
    mix *= fade[:, None]
    mix = np.tanh(mix * 1.2)
    mix /= np.max(np.abs(mix)) / 0.89
    return (mix * 32767).astype(np.int16)


def main():
    root = os.path.dirname(os.path.abspath(__file__))
    for name, preset in PRESETS.items():
        mix = make(preset)
        out = os.path.join(root, name, "assets", "audio", "score.wav")
        os.makedirs(os.path.dirname(out), exist_ok=True)
        wavfile.write(out, SR, mix)
        print("wrote", out, mix.shape[0] / SR, "s", preset["bpm"], "bpm")


if __name__ == "__main__":
    main()
