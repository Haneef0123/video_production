#!/usr/bin/env python3
"""Music bed from a licensed track: starts at the drop, ducked under the voice, filtered down for the CTA.

Usage:
  python3 music_build.py --reel reels/<name> --track "Deep Urban" [--drop 15.482] [--cta word|number]
                         [--fade 1.3] [--out audio/music/bed.wav]

Landmarks come from assets/tracks.json when the track is known (drop, bpm, steady window).
The bed is one continuous section — no splice, so it cannot drift or land on a breakdown by accident.
"""
import argparse, json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy import signal

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
FF = '/opt/homebrew/bin/ffmpeg'

def load(p):
    x, sr = sf.read(p, dtype='float32', always_2d=True)
    assert sr == SR, (p, sr)
    return x

def lp(x, fc, order=4):
    return signal.sosfilt(signal.butter(order, fc / (SR / 2), 'lowpass', output='sos'), x, axis=0).astype('float32')

def hp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, fc / (SR / 2), 'highpass', output='sos'), x, axis=0).astype('float32')

def env(t, pts):
    return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])

def word_time(reel, key):
    W = json.load(open(os.path.join(reel, 'words.json')))
    if isinstance(key, (int, float)): return float(key)
    c = 0; w, _, n = key.partition('#')
    for x in W:
        if x['w'].lower().strip('.,!?"') == w.lower():
            c += 1
            if c == int(n or 1): return float(x['start'])
    raise KeyError(key)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--reel', required=True)
    ap.add_argument('--track', required=True)
    ap.add_argument('--drop', type=float, default=None)
    ap.add_argument('--cta', default='comment')
    ap.add_argument('--duck', type=float, default=-8.0)
    ap.add_argument('--fade', type=float, default=1.3)
    ap.add_argument('--out', default=None)
    a = ap.parse_args()

    reel = a.reel.rstrip('/')
    meta = json.load(open(os.path.join(reel, 'build/meta.json')))
    durs = meta['frames'] / 30.0
    tracks = json.load(open(os.path.join(KIT, 'assets/tracks.json')))
    trk = next((t for t in tracks if t['name'].lower() == a.track.lower()), None)
    if not trk: sys.exit(f"track not in assets/tracks.json: {a.track}")
    drop = a.drop if a.drop is not None else trk['drop']

    src = os.path.join(reel, 'audio/music', f"{trk['file']}_src.wav")
    if not os.path.exists(src):
        os.makedirs(os.path.dirname(src), exist_ok=True)
        subprocess.run([FF, '-y', '-v', 'error', '-i', trk['path'], '-ac', '2', '-ar', '48000',
                        '-c:a', 'pcm_f32le', src], check=True)
    x = load(src)
    n = int(round(durs * SR)); t = np.arange(n) / SR
    seg = np.array(x[int(drop * SR):int(drop * SR) + n], dtype='float32')
    if len(seg) < n: sys.exit(f"track too short: need {durs:.1f}s from {drop}s")
    seg = seg[:n]

    try:
        t_cta = word_time(reel, a.cta) - 0.45
    except KeyError:
        t_cta = durs - 4.8
    w_cta = env(t, [(t_cta - 0.25, 0.0), (t_cta, 1.0), (durs - 1.2, 1.0), (durs - 0.6, 0.4)])
    mix = seg + (lp(seg, 900) - seg) * w_cta[:, None]
    gain = -5.0 * w_cta

    v, vsr = sf.read(os.path.join(reel, 'voice/voice_final.wav'), dtype='float32')
    if v.ndim > 1: v = v.mean(1)
    if vsr != SR: v = signal.resample_poly(v, SR, vsr).astype('float32')
    v = np.pad(v, (0, max(0, n - len(v))))[:n]
    hop = int(0.01 * SR)
    e = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, 'same'))
    hot = (e > e.max() * 0.02).astype(np.float32)
    w8 = 10 ** (a.duck / 20); duck = np.empty(n, dtype=np.float32); g = 1.0
    dn = (1 - w8) / int(0.18 * SR); up = (1 - w8) / int(0.45 * SR)
    for i in range(n):
        tgt = w8 if hot[i] else 1.0
        g = max(tgt, g - dn) if tgt < g else min(tgt, g + up)
        duck[i] = g
    gain += 20 * np.log10(duck)

    fade = np.ones(n); aa, bb = int((durs - a.fade) * SR), int(durs * SR)
    fade[aa:bb] = np.linspace(1, 0, bb - aa) ** 2; fade[bb:] = 0
    gain += 20 * np.log10(np.maximum(fade, 1e-6))
    fi = int(0.12 * SR); gain[:fi] += 20 * np.log10(np.maximum(np.linspace(0, 1, fi) ** 0.5, 1e-6))

    mix = mix * (10 ** (gain / 20))[:, None]
    mix = hp(mix, 32)
    mid = mix.mean(1, keepdims=True); mix = mid + (mix - mid) * 1.5
    mix *= 10 ** (-3.0 / 20) / max(float(np.abs(mix).max()), 1e-9)
    out = a.out or os.path.join(reel, 'audio/music/bed.wav')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    sf.write(out, mix, SR, subtype='FLOAT')
    print(f'bed {len(mix)/SR:.2f}s from {trk["name"]} @ {drop}s  (cta {t_cta:.2f}s, duck {a.duck} dB) -> {out}')

if __name__ == '__main__':
    main()
