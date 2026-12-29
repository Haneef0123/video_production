"""Builds the McDonald's India promo SFX pack + music bed into ./sfx (48 kHz WAV, peak -3 dBFS, onset at t=0).
Run: .venv/bin/python remotion_reels/public/mcd/make_sfx.py   (needs earshot installed in that venv)
Bank sounds come from earshot's code-made bank (earshot.forge.bank); sizzle / crunch / fizz / clap / hat / bass are
numpy+scipy synthesis below. Everything is seeded, so a rerun gives the same files."""
import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt
from earshot.forge import bank, sfx

SR = 48000
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sfx')
rng = np.random.default_rng(7)
HOW = {}


def st(y):
    y = np.asarray(y, np.float64)
    return np.stack([y, y], 1) if y.ndim == 1 else y


def b(i, **kw):
    return st(bank.render(i, checks=False, **kw)[0])


def filt(x, kind, f, order=4):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)


def noise(n, ch=2):
    return rng.standard_normal((n, ch))


def place(dst, src, t, g=1.0):
    i = int(t * SR)
    n = min(len(src), len(dst) - i)
    dst[i:i + n] += g * src[:n]


def norm(y, db=-3.0):
    return y * (10 ** (db / 20) / np.max(np.abs(y)))


def finish(y, max_dur=None):
    """peak -3 dBFS, cut to 1 ms before the first sample over -30 dBFS, drop the silent tail, short fades"""
    y = norm(st(y))
    a = np.max(np.abs(y), 1)
    i0 = max(0, int(np.argmax(a > 10 ** (-30 / 20))) - SR // 1000)
    y = y[i0:]
    a = np.max(np.abs(y), 1)
    end = int(np.nonzero(a > 10 ** (-70 / 20))[0][-1]) + 1
    if max_dur:
        end = min(end, int(max_dur * SR))
    y = y[:end].copy()
    fi = SR // 2000  # 0.5 ms
    y[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = min(int((0.15 if max_dur and end == int(max_dur * SR) else 0.01) * SR), len(y) // 2)  # long fade when cut short
    y[-fo:] *= (np.cos(np.linspace(0, np.pi, fo)) * .5 + .5)[:, None]
    return norm(y)


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))[:, None]


# ---------- procedural foley ----------
def sizzle(dur=1.5, body=1.0, top=0.25, crk=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR

    def am(fc, depth):  # random bubbling level, rectified lowpassed noise
        w = filt(rng.standard_normal((n, 2)), 'lowpass', fc, 2)
        return (1 + depth * w / np.std(w)).clip(0.15, None)
    oil = filt(noise(n), 'bandpass', [250, 2200], 2) * am(40, 0.9)  # low-mid body of bubbling oil
    hiss = filt(noise(n), 'bandpass', [2000, 6000], 2) * am(25, 0.6)
    air = filt(noise(n), 'bandpass', [6000, 10000], 2)
    crack = np.zeros((n, 2))
    for tt in np.sort(rng.uniform(0, dur, int(dur * 70))):  # fat popping on the griddle, kept soft and mid
        k = int(rng.integers(150, 500))
        grain = filt(noise(k), 'bandpass', [600, 4000], 2) * env_exp(k, k / SR / 4)
        place(crack, grain * [rng.uniform(.3, 1), rng.uniform(.3, 1)], tt, min(rng.pareto(2.5), 3) * np.exp(-tt / 0.9))
    sd = lambda x: x / np.std(x)
    y = body * sd(oil) + 0.5 * sd(hiss) + top * sd(air) + crk * sd(crack)
    burst = 1 + 0.8 * np.exp(-t / 0.12)  # the 'tssss' of food hitting the plate
    fade = np.where(t > dur - 0.5, np.cos((t - (dur - 0.5)) / 0.5 * np.pi / 2) ** 2, 1)
    return filt(y, 'lowpass', 9000, 2) * (burst * np.exp(-t / 1.1) * fade)[:, None]


def clicks(n, rate_fn, band, decay_ms):
    """Poisson impulses (heavy-tailed amps, random pan) through a short decay and a band: crackle / bubble texture"""
    from scipy.signal import fftconvolve
    imp = np.zeros((n, 2))
    t = 0.0
    while True:
        t += rng.exponential(1 / rate_fn(t))
        i = int(t * SR)
        if i >= n:
            break
        pan = rng.uniform(0.2, 0.8)
        imp[i] += min(rng.pareto(2.0) + 0.2, 3.0) * np.array([1 - pan, pan]) * rng.choice([-1, 1])
    kern = np.exp(-np.arange(int(decay_ms * SR / 1000 * 6)) / (decay_ms * SR / 1000))
    return filt(np.stack([fftconvolve(imp[:, c], kern)[:n] for c in range(2)], 1), 'bandpass', band, 2)


def crunch(dur=0.4, seed=None):
    global rng
    if seed is not None:
        rng = np.random.default_rng(seed)
    n = int(dur * SR)
    y = np.zeros((n, 2))
    for c0, g, w in [(0, 1, 0.05), (0.07, 0.8, 0.05), (0.15, 0.55, 0.06), (0.23, 0.3, 0.06)]:  # four chews of fractures
        for tt in c0 + np.sort(rng.exponential(w / 3, int(rng.integers(15, 30)))):
            if tt < dur:
                k = int(rng.integers(150, 500))
                place(y, noise(k) * env_exp(k, k / SR / 4), tt, g * (rng.pareto(1.8) + 0.3) * np.exp(-(tt - c0) / w))
    y = filt(y, 'bandpass', [500, 5000], 2)
    place(y, filt(noise(n), 'bandpass', [1200, 7000], 2) * env_exp(n, 0.07), 0, 0.03)  # crumbs between the fractures
    k = int(0.06 * SR)  # low body of the bite
    place(y, filt(noise(k, 1), 'lowpass', 250, 2) * env_exp(k, 0.02) * [1, 1], 0, 3)
    return y


def fizz(dur=1.0, seed=None):
    global rng
    if seed is not None:
        rng = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    bub = clicks(n, lambda tt: 6000 * np.exp(-tt / 0.7) + 500, [4000, 16000], 0.05)  # carbonation
    psst = filt(noise(n), 'bandpass', [3000, 12000]) * np.exp(-t / 0.05)[:, None]  # cap opening
    pour = filt(noise(n), 'bandpass', [400, 2500], 2)
    gl = filt(rng.standard_normal((n, 2)), 'lowpass', 20, 2)
    pour *= np.abs(gl) / np.std(gl)  # glugs
    y = bub / np.std(bub) + 1.5 * psst / np.std(psst) + 0.3 * pour / np.std(pour) * np.exp(-t / 0.4)[:, None]
    fade = np.where(t > dur - 0.35, np.cos((t - (dur - 0.35)) / 0.35 * np.pi / 2) ** 2, 1)
    return y * (np.exp(-t / 0.9) * fade)[:, None]


def clap():
    n = int(0.18 * SR)
    y = np.zeros((n, 2))
    for tt, g in [(0, .7), (0.011, .8), (0.021, 1)]:
        k = int(0.012 * SR)
        place(y, noise(k) * env_exp(k, 0.003), tt, g)
    place(y, noise(n) * env_exp(n, 0.045), 0.021, 0.6)
    return filt(y, 'bandpass', [900, 4000], 2)


def hat():
    n = int(0.05 * SR)
    return filt(noise(n), 'highpass', 7000) * env_exp(n, 0.012)


def bass(f, dur=0.24):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.tanh(1.8 * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)))
    y *= np.minimum(t / 0.004, 1) * np.exp(-t / 0.12)
    return st(y)


def hz(note):
    names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    return 440 * 2 ** ((names.index(note[:-1]) + 12 * (int(note[-1]) + 1) - 69) / 12)


# ---------- composed pieces ----------
def ding():
    y = np.zeros((int(0.9 * SR), 2))
    place(y, b('notify/m2', dur=0.8), 0, 0.8)          # G5
    place(y, b('notify/m5', dur=0.75), 0.085, 1.0)     # then up to E6: a rising 'success' pair
    return y


def sting():
    y = np.zeros((int(1.6 * SR), 2))
    place(y, b('cut_hit/punch', pitch='C2'), 0, 0.9)
    for nt in ['C5', 'E5', 'G5', 'C6']:                # bright C-major stab on the hit
        place(y, b('pluck/kalimba', pitch=nt)[:int(1.5 * SR)], 0, 0.45)
    place(y, b('logo_sting/spark'), 0, 0.5)
    place(y, b('mallet/glock', pitch='G6'), 0.13, 0.5)  # two-note sparkle tail (original, not a known jingle)
    place(y, b('mallet/glock', pitch='C7'), 0.24, 0.6)
    t = np.arange(len(y)) / SR
    return y * np.where(t > 1.15, np.cos((t - 1.15) / 0.4 * np.pi / 2).clip(0) ** 2, 1)[:, None]


def bed_long(bpm=120, bars=15, total=31.0, fade=1.5):
    """the 31 s cut (backup): loops IV-V-iii-vi, last bar on the tonic D (after A: V-I), a final D stab on the next downbeat rings to `total`"""
    beat = 60 / bpm
    y = np.zeros((int(total * SR) + 3 * SR, 2))
    prog = [('G', ['G4', 'B4', 'D5'], 'G2'), ('A', ['A4', 'C#5', 'E5'], 'A2'),
            ('F#m', ['F#4', 'A4', 'C#5'], 'F#2'), ('Bm', ['B4', 'D5', 'F#5'], 'B1')]  # IV V iii vi in D
    cache = {}

    def pl(nt):
        if nt not in cache:
            x = b('pluck/kalimba_soft', pitch=nt)[:int(0.45 * SR)]
            cache[nt] = x * (np.linspace(1, 0, len(x)) ** 2)[:, None]
        return cache[nt]
    kick = b('cut_hit/kick', pitch='D1')
    cl, ht = clap(), hat()
    for bar in range(bars):
        _, tri, root = ('D', ['D5', 'F#5', 'A5'], 'D2') if bar == bars - 1 else prog[bar % 4]
        t0 = bar * 4 * beat
        arp = [tri[0], tri[2], tri[1], tri[2], tri[0], tri[2], tri[1], tri[2]]
        arp[4] = arp[4][:-1] + str(int(arp[4][-1]) + 1)  # octave lift mid-bar for bounce
        for e in range(8):
            place(y, pl(arp[e]), t0 + e * beat / 2, 0.35 if e % 2 else 0.45)
            if bar > 0:
                if e % 2 == 0:
                    place(y, kick, t0 + e * beat / 2, 0.9)
                else:
                    place(y, bass(hz(root)), t0 + e * beat / 2, 0.30)
                place(y, ht, t0 + e * beat / 2, 0.10 if e % 2 else 0.05)
        if bar > 0:
            for bt in (1, 3):
                place(y, cl, t0 + bt * beat, 0.35)
    tend = bars * 4 * beat  # final tonic stab
    for nt in ['D5', 'F#5', 'A5', 'D6']:
        place(y, b('pluck/kalimba_soft', pitch=nt), tend, 0.4)
    place(y, kick, tend, 0.9)
    place(y, bass(hz('D2'), dur=0.9), tend, 0.3)
    place(y, cl, tend, 0.25)
    y = y[:int(total * SR)]
    t = np.arange(len(y)) / SR
    y *= np.where(t > total - fade, np.cos((t - (total - fade)) / fade * np.pi / 2).clip(0, 1) ** 2, 1)[:, None]
    return np.tanh(1.2 * y / np.max(np.abs(y)))


def bed(bpm=128, hit=21.80, total=24.40, fade=1.5):
    """the current cut (bed_21s: hit=19.45, total=21.80): bars laid back from `hit` so the tonic D lands exactly on it (V-I from the A bar), 16th hats,
    a clap roll + riser in the last second, then the D chord, kick and bass ring and fade to silence at `total`"""
    beat = 60 / bpm
    s16, bar = beat / 4, 4 * beat
    y = np.zeros((int(total * SR) + 3 * SR, 2))
    prog = [('G', ['G4', 'B4', 'D5'], 'G2'), ('A', ['A4', 'C#5', 'E5'], 'A2'),
            ('F#m', ['F#4', 'A4', 'C#5'], 'F#2'), ('Bm', ['B4', 'D5', 'F#5'], 'B1')]
    cache = {}

    def pl(nt):
        if nt not in cache:
            x = b('pluck/kalimba_soft', pitch=nt)[:int(0.4 * SR)]
            cache[nt] = x * (np.linspace(1, 0, len(x)) ** 2)[:, None]
        return cache[nt]

    def at(t, x, g):  # grid points a few ms before 0 snap to 0 so the file starts on a note
        if t > -0.01:
            place(y, x, max(t, 0.0), g)
    kick = b('cut_hit/kick', pitch='D1')
    cl, ht = clap(), hat()
    nb = int(np.ceil(hit / bar))  # bar j=1 ends on the hit; the earliest one is a partial pickup bar
    for j in range(1, nb + 1):
        t0 = hit - j * bar
        _, tri, root = prog[(2 - j) % 4]  # ... F#m Bm G A | D
        arp = [tri[0], tri[2], tri[1], tri[2], tri[0][:-1] + str(int(tri[0][-1]) + 1), tri[2], tri[1], tri[2]]
        drums = t0 > 0  # the pickup bar is plucks + hats only
        for e in range(16):
            t = t0 + e * s16
            if e % 2 == 0:
                at(t, pl(arp[e // 2]), 0.45 if e % 4 == 0 else 0.35)
            at(t, ht, 0.10 if e % 4 == 2 else 0.06 if e % 4 == 0 else 0.035)
            if drums:
                if e % 4 == 0 and not (j == 1 and e >= 12):  # kick drops out on the last beat before the hit
                    at(t, kick, 0.9)
                if e % 4 == 2:
                    at(t, bass(hz(root), dur=0.2), 0.30)
                if e in (4, 12) and j > 1:
                    at(t, cl, 0.35)
                if e == 15 and j % 2 == 0:
                    at(t, cl, 0.12)  # ghost clap pickup
    roll = np.concatenate([np.arange(hit - 1.0, hit - beat, s16), np.arange(hit - beat, hit - 0.01, s16 / 2)])
    for t in roll:  # fill: 16ths then 32nds, crescendo into the hit
        at(t, cl, 0.08 + 0.27 * (t - roll[0]) / (hit - roll[0]))
    rs = b('pro_riser/air_gate', dur=1.0)
    at(hit - np.argmax(np.abs(rs).max(1)) / SR, rs, 0.3)  # riser peaks on the hit
    for nt in ['D5', 'F#5', 'A5', 'D6']:
        at(hit, b('pluck/kalimba_soft', pitch=nt), 0.45)
    at(hit, kick, 1.0)
    at(hit, bass(hz('D2'), dur=1.4), 0.4)
    at(hit, cl, 0.3)
    k = int(1.5 * SR)
    at(hit, filt(noise(k), 'highpass', 5000) * env_exp(k, 0.5), 0.12)  # small crash
    y = y[:int(total * SR)]
    t = np.arange(len(y)) / SR
    y *= np.where(t > total - fade, np.cos((t - (total - fade)) / fade * np.pi / 2).clip(0, 1) ** 2, 1)[:, None]
    return np.tanh(1.2 * y / np.max(np.abs(y)))


# ---------- the pack ----------
PACK = [
    ('whoosh_fast', lambda: b('whoosh_fast/tight', dur=0.38, apex=0.07), 0.35, 'earshot bank whoosh_fast/tight (dur 0.38, apex 0.07)'),
    ('whoosh_soft', lambda: b('swish/soft', dur=0.65, apex=0.15), 0.6, 'earshot bank swish/soft (dur 0.65, apex 0.15)'),
    ('swipe', lambda: b('swish/flick', dur=0.22, apex=0.05), 0.2, 'earshot bank swish/flick (dur 0.22, apex 0.05)'),
    ('pop', lambda: b('pop/0'), None, 'earshot bank pop/0'),
    ('pop_small', lambda: b('pop/3'), None, 'earshot bank pop/3'),
    ('click', lambda: b('toggle/micro'), None, 'earshot bank toggle/micro'),
    ('type_tick', lambda: b('typing_key/crisp'), None, 'earshot bank typing_key/crisp'),
    ('ding', ding, 0.8, 'earshot bank notify/m2 (G5) + notify/m5 (E6) 85 ms later'),
    ('riser', lambda: b('pro_riser/air_gate', dur=1.3), None, 'earshot bank pro_riser/air_gate (dur 1.3, ends on its peak)'),
    ('impact', lambda: b('sub_drop/punch'), 1.0, 'earshot bank sub_drop/punch'),
    ('sizzle', sizzle, None, 'numpy/scipy synthesis (bubbling low-mid oil noise + soft mid crackle + low hiss)'),
    ('crunch', lambda: crunch(seed=7), None, 'numpy/scipy synthesis (4 clusters of fracture grains + crumbs + low body)'),
    ('fizz', lambda: fizz(seed=3), None, 'numpy/scipy synthesis (cap psst + glugging pour noise + dense bubble crackle)'),
    ('sting', sting, 1.5, 'earshot bank layers (cut_hit/punch C2, kalimba C-major stab, logo_sting/spark, glock G6-C7) arranged in numpy'),
]

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    made = []
    for name, fn, mx, how in PACK:
        y = finish(fn(), mx)
        sf.write(f'{OUT}/{name}.wav', y.astype(np.float32), SR, subtype='PCM_24')
        made.append((name, y, how))
    y = norm(st(bed_long()))  # backup of the 31 s cut; rendered first so the shared rng gives the same file
    sf.write(f'{OUT}/bed_long.wav', y.astype(np.float32), SR, subtype='PCM_24')
    y = norm(st(bed(hit=19.45, total=21.80)))  # backup of the 21.8 s cut, rendered before bed for the same rng
    sf.write(f'{OUT}/bed_21s.wav', y.astype(np.float32), SR, subtype='PCM_24')
    y = norm(st(bed()))
    sf.write(f'{OUT}/bed.wav', y.astype(np.float32), SR, subtype='PCM_24')
    made.append(('bed', y, 'numpy sequencer: earshot pluck/kalimba_soft + cut_hit/kick + pro_riser/air_gate, synth bass/clap/hat/crash; 128 bpm, D major, tonic hit at 21.80 s, fade to 24.40 s'))
    gap = np.zeros((int(0.4 * SR), 2))
    sf.write(f'{OUT}/auditions.wav', np.concatenate(sum([[y, gap] for _, y, _ in made], [])).astype(np.float32), SR, subtype='PCM_24')

    print(f'{"name":12} {"dur s":>6} {"peak dBFS":>9} {"first>-30dB s":>13}  audit / how')
    for name, y, how in made:
        a = np.max(np.abs(y), 1)
        first = np.argmax(a > 10 ** (-30 / 20)) / SR
        assert first < 0.01, name
        chk = sfx.check(y.astype(np.float32))['summary'] if name != 'bed' else '-'
        print(f'{name:12} {len(y) / SR:6.3f} {20 * np.log10(a.max()):9.2f} {first:13.4f}  {chk} | {how}')
