"""Build Motionix SFX palettes for the McDonald's reel.

Each cue name used in src/mcd/script.tsx maps to one Motionix file per palette. Files are trimmed to their onset,
cut to a sensible length, faded out and peak-normalised to -3 dBFS. Whooshes, swipes and risers are aligned by their
loudest point: the shift (Motionix peak time - earshot peak time) is written to src/mcd/palettes.json so the cue
lands its peak where the earshot sound did. Cues with no Motionix match fall back to the earshot file.

Run: .venv/bin/python remotion_reels/public/mcd/make_motionix.py
"""
import json, os, subprocess
import numpy as np

ROOT = '/Users/haneefshaikh/Documents/Video_production/remotion_reels'
SRC = '/Users/haneefshaikh/Downloads/Sound Effects By Motionix '
SR = 48000

PALETTES = {
    'm1': {  # clean and smooth
        'whoosh_fast': 'Whooshes/epic-fast-whoosh-345469.mp3',
        'whoosh_soft': 'Whooshes/Smooth And Fast Whoosh.wav',
        'swipe': 'Whooshes/Cinematic Fast Normal Whoosh.wav',
        'pop': 'Pop/Smooth Pop.wav',
        'pop_small': 'Pop/Slow And Smooth Pop.wav',
        'click': 'Clicks/High Click.wav',
        'type_tick': 'Ui Sound Effects/v4) type & delete (2).wav',
        'riser': 'Risers/Riser.wav',
        'ding': 'Pop/Sweet UI Open.wav',
    },
    'm2': {  # digital and cinematic
        'whoosh_fast': 'Whooshes/High And Fast Whoosh.wav',
        'whoosh_soft': 'Whooshes/Simple Whoosh 2.wav',
        'swipe': 'Ui Sound Effects/Ui Glitch, Flicker, Text  (2).wav',
        'pop': 'Pop/Meadia Pop.wav',
        'pop_small': 'Ui Sound Effects/Ui Click Digital 03.wav',
        'click': 'Ui Sound Effects/Ui Granular, Button, Select.wav',
        'type_tick': 'Ui Sound Effects/Ui Click Digital 04.wav',
        'riser': 'Risers/RJD Riser.wav',
        'ding': 'Money/Cinematic Money 2.wav',
    },
}
MAXLEN = {'whoosh_fast': 1.4, 'whoosh_soft': 1.8, 'swipe': 0.9, 'pop': 0.9, 'pop_small': 0.6, 'click': 0.4,
          'type_tick': 0.25, 'riser': 3.0, 'ding': 1.6}
PEAK_ALIGN = {'whoosh_fast', 'whoosh_soft', 'swipe', 'riser'}


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def onset(x, thr_db=-30):
    m = np.abs(x).max(1)
    idx = np.where(m > 10 ** (thr_db / 20) * m.max())[0]
    return int(idx[0]) if len(idx) else 0


def peak_time(x):
    e = np.convolve(np.abs(x).max(1), np.ones(480) / 480, 'same')  # 10 ms envelope
    return float(np.argmax(e)) / SR


def save(path, x):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-',
                    '-c:a', 'pcm_s24le', path], input=x.astype(np.float32).tobytes(), check=True)


# the pack's folder names carry stray trailing spaces ("Whooshes "), so index files by "folder/name" stripped
INDEX = {f'{os.path.basename(d).strip()}/{f}': os.path.join(d, f) for d, _, fs in os.walk(SRC) for f in fs}

shifts = {}
for pal, mapping in PALETTES.items():
    out = f'{ROOT}/public/mcd/sfx_{pal}'
    os.makedirs(out, exist_ok=True)
    shifts[pal] = {}
    for cue, rel in mapping.items():
        x = load(INDEX[rel])
        x = x[max(0, onset(x) - int(0.003 * SR)):]
        x = x[: int(MAXLEN[cue] * SR)]
        n = min(len(x), int(0.03 * SR))
        x[-n:] *= np.linspace(1, 0, n)[:, None]
        x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
        save(f'{out}/{cue}.wav', x)
        sh = 0.0
        if cue in PEAK_ALIGN:
            sh = round(peak_time(x) - peak_time(load(f'{ROOT}/public/mcd/sfx/{cue}.wav')), 3)
        shifts[pal][cue] = sh
        print(f'{pal} {cue:12s} {len(x) / SR:5.2f}s shift {sh:+.3f}s  <- {rel}')
    assert all(os.path.exists(f'{out}/{c}.wav') for c in mapping), 'missing output'

json.dump(shifts, open(f'{ROOT}/src/mcd/palettes.json', 'w'), indent=1)
print('wrote src/mcd/palettes.json')
