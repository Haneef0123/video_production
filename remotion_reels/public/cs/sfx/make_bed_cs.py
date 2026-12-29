"""Content Skills reel bed: original, 128 bpm, C major IV-V-iii-vi with 7ths (Fmaj7 G Em7 Am7), soft additive synth
plucks, earshot kick + riser, synth bass / clap / 16th hats / crash. Bars are laid back from HIT so the tonic Cadd9
hit lands exactly on it (G -> C), a clap roll + riser fill the second before, then it rings and fades to TOTAL.
Run: .venv/bin/python remotion_reels/public/cs/sfx/make_bed_cs.py   (writes bed.wav beside this file, seeded)"""
import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt
from earshot.forge import bank

SR, BPM, HIT, TOTAL, FADE = 48000, 128, 26.24, 29.42, 1.5
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bed.wav')
rng = np.random.default_rng(42)
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def hz(note):
    return 440 * 2 ** ((NAMES.index(note[:-1]) + 12 * (int(note[-1]) + 1) - 69) / 12)


def up8(note):
    return note[:-1] + str(int(note[-1]) + 1)


def filt(x, kind, f, order=4):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)


def noise(n):
    return rng.standard_normal((n, 2))


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))[:, None]


def pluck(note, dur=0.4, tau=0.18):
    """two detuned band-limited saws (L/R), a bright layer that dies fast over a darker one: a soft synth pluck"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f0 = hz(note)
    ch = []
    for cents in (-7, 7):
        f = f0 * 2 ** (cents / 1200)
        ks = np.arange(1, int(9000 / f) + 1)
        saw = (np.sin(2 * np.pi * f * np.outer(t, ks)) / ks).sum(1)
        bright = filt(saw, 'lowpass', 4500, 2) * np.exp(-t / 0.045)
        dark = filt(saw, 'lowpass', 1100, 2) * np.exp(-t / tau)
        ch.append(0.5 * bright + dark)
    y = np.stack(ch, 1) * np.minimum(t / 0.002, 1)[:, None]
    return y * np.linspace(1, 0, n)[:, None] ** 0.5


def bass(note, dur=0.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(note)
    y = np.tanh(1.8 * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)))
    y = y * np.minimum(t / 0.004, 1) * np.exp(-t / (0.12 if dur < 0.5 else 0.5))
    return np.stack([y, y], 1)


def clap():
    n = int(0.18 * SR)
    y = np.zeros((n, 2))
    for tt, g in [(0, .7), (0.011, .8), (0.021, 1)]:
        k = int(0.012 * SR)
        y[int(tt * SR):int(tt * SR) + k] += g * noise(k) * env_exp(k, 0.003)
    i = int(0.021 * SR)
    y[i:] += 0.6 * noise(n - i) * env_exp(n - i, 0.045)
    return filt(y, 'bandpass', [900, 4500], 2)


def hat(tau=0.010):
    n = int(6 * tau * SR)
    return filt(noise(n), 'highpass', 8000) * env_exp(n, tau)


def st(y):
    return np.stack([y, y], 1) if y.ndim == 1 else y


def bed():
    beat = 60 / BPM
    s16, bar = beat / 4, 4 * beat
    y = np.zeros((int(TOTAL * SR) + 4 * SR, 2))

    def at(t, x, g):  # grid points a few ms before 0 snap to 0 so the file starts on a note
        if t > -0.015:
            i = int(round(max(t, 0.0) * SR))
            y[i:i + len(x)] += g * x[:len(y) - i]
    prog = [(['F4', 'A4', 'C5', 'E5'], 'F2'), (['G4', 'B4', 'D5', 'E5'], 'G2'),  # Fmaj7, G6
            (['E4', 'G4', 'B4', 'D5'], 'E2'), (['A4', 'C5', 'E5', 'G5'], 'A1')]  # Em7, Am7
    cache = {}

    def pl(nt):
        if nt not in cache:
            cache[nt] = pluck(nt)
        return cache[nt]
    kick = st(bank.render('cut_hit/kick', pitch='E1', checks=False)[0].astype(np.float64))
    cl, ht, oh = clap(), hat(), hat(0.035)
    nb = int(np.ceil(HIT / bar - 1e-6))
    for j in range(1, nb + 1):  # bar j ends j-1 bars before the hit; j=1 is the G bar into the C hit
        t0 = HIT - j * bar
        ch, root = prog[(2 - j) % 4]  # ... Em7 Am7 Fmaj7 G6 | C
        arp = [ch[0], ch[2], ch[1], ch[3], up8(ch[0]), ch[2], ch[1], ch[3]]
        drums = t0 > 0.5  # first bar: plucks + hats only
        for e in range(16):
            t = t0 + e * s16
            if e % 2 == 0:
                at(t, pl(arp[e // 2]), 0.42 if e % 4 == 0 else 0.32)
            at(t, ht, 0.10 if e % 4 == 2 else 0.06 if e % 4 == 0 else 0.035)
            if drums:
                if e % 4 == 0 and not (j == 1 and e >= 12):  # kick drops out on the last beat before the hit
                    at(t, kick, 0.9)
                if e % 4 == 2:
                    at(t, bass(root), 0.30)
                    if j % 2 == 0:
                        at(t, oh, 0.05)  # open hat lift every other bar
                if e in (4, 12) and j > 1:
                    at(t, cl, 0.35)
                if e == 15 and j % 2 == 0:
                    at(t, cl, 0.12)  # ghost clap pickup
    roll = np.concatenate([np.arange(HIT - 1.0, HIT - beat, s16), np.arange(HIT - beat, HIT - 0.01, s16 / 2)])
    for t in roll:  # fill: 16ths then 32nds, crescendo into the hit
        at(t, cl, 0.08 + 0.27 * (t - roll[0]) / (HIT - roll[0]))
    rs = st(bank.render('pro_riser/air_gate', dur=1.0, checks=False)[0].astype(np.float64))
    at(HIT - np.argmax(np.abs(rs).max(1)) / SR, rs, 0.3)  # riser peaks on the hit
    for nt in ['C4', 'G4', 'C5', 'E5', 'G5', 'D6']:  # Cadd9, long ring
        at(HIT, pluck(nt, dur=3.0, tau=0.9), 0.32)
    at(HIT, kick, 1.0)
    at(HIT, bass('C2', dur=1.6), 0.42)
    at(HIT, cl, 0.3)
    k = int(2.0 * SR)
    at(HIT, filt(noise(k), 'highpass', 5000) * env_exp(k, 0.6), 0.14)  # crash
    y = y[:int(round(TOTAL * SR))]
    t = np.arange(len(y)) / SR
    y *= np.where(t > TOTAL - FADE, np.cos((t - (TOTAL - FADE)) / FADE * np.pi / 2).clip(0, 1) ** 2, 1)[:, None]
    y = np.tanh(1.2 * y / np.max(np.abs(y)))
    return y * (10 ** (-3 / 20) / np.max(np.abs(y)))


def onset_near(y, lo, hi):
    """onset (s) of the biggest 10 ms rise of the 5 ms envelope between lo and hi"""
    env = np.sqrt(np.convolve(np.abs(y).max(1) ** 2, np.ones(240) / 240, 'same'))[::48]  # 1 ms frames
    rise = np.maximum(env[10:] - env[:-10], 0)
    j0, j1 = int(lo * 1000), int(hi * 1000)
    j = j0 + int(np.argmax(rise[j0:j1]))
    seg = env[j:j + 11]
    return (j + int(np.argmax(seg > seg[0] + 0.1 * (seg.max() - seg[0])))) / 1000


if __name__ == '__main__':
    y = bed()
    sf.write(OUT, y.astype(np.float32), SR, subtype='PCM_24')
    on = onset_near(y, HIT - 1.04, HIT + 0.96)
    first = np.argmax(np.abs(y).max(1) > 10 ** (-30 / 20)) / SR
    print(f'{OUT}: {len(y)} samples = {len(y) / SR:.3f} s, peak {20 * np.log10(np.abs(y).max()):.2f} dBFS, '
          f'first > -30 dBFS {first:.4f} s, last sample {np.abs(y[-1]).max():.1g}; '
          f'biggest transient {HIT - 1.04:.2f}-{HIT + 0.96:.2f} s at {on:.3f} s (hit placed at sample {round(HIT * SR)})')
    assert len(y) == round(TOTAL * SR) and abs(on - HIT) <= 0.003 and first < 0.01
