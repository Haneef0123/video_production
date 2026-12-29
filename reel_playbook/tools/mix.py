"""Audio mix: voice + one tick per counter step (no music, no other SFX) -> build/audio/mix_final.wav at -14 LUFS.

Usage: .venv/bin/python reel_playbook/tools/mix.py reels/<name>
Ticks as in the Hypit reel: 40 ms sine+noise, rising 1800 + 110*k Hz, last step 2400 Hz and louder, placed relative
to the voice at -17.2 LUFS. The house voiceover mp3 is never processed (no EQ, compression, limiter or tempo): the
whole mix only gets ONE plain gain to -14 LUFS. If that would push the true peak above -1 dBFS, the gain stops there
and the script says so.
"""
import sys, os, re, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln

reel = sys.argv[1]
NF = json.load(open(os.path.join(reel, 'build', 'meta.json')))['frames']
v, SR = sf.read(os.path.join(reel, 'voice', 'voice_final.wav'))
if v.ndim > 1: v = v.mean(1)
N = int(round(NF / 30 * SR)); v = np.pad(v, (0, max(0, N - len(v))))[:N]
rng = np.random.default_rng(7)
C = json.load(open(os.path.join(reel, 'counters.json')))


def env(n, a, d):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)


def tick(f, g):
    n = int(0.04 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * 0.5 + rng.standard_normal(n) * 0.35) * env(n, 0.0005, 0.008) * g


sfx = np.zeros(N); cues = []
for name, c in C.items():
    for k, s in enumerate(c['steps']):
        last = k == len(c['steps']) - 1
        x = tick(2400 if last else 1800 + 110 * k, 0.4 if last else 0.30)
        i = int(round(s['t'] * SR)); sfx[i:i + len(x)] += x[:N - i]; cues.append((s['t'], name, s['v']))
ad = os.path.join(reel, 'build', 'audio'); os.makedirs(ad, exist_ok=True)
m = pyln.Meter(SR)
mix = v * 10 ** ((-17.2 - m.integrated_loudness(v)) / 20) + sfx * 0.5 * 10 ** (-3.2 / 20)
sf.write(os.path.join(ad, 'premix.wav'), mix, SR, subtype='FLOAT')
json.dump(cues, open(os.path.join(ad, 'tick_cues.json'), 'w'))
mix = mix * 10 ** ((-14.0 - m.integrated_loudness(mix)) / 20)
sf.write(os.path.join(ad, 'mix_test.wav'), mix, SR, subtype='FLOAT')
tp = subprocess.run(['ffmpeg', '-nostats', '-i', os.path.join(ad, 'mix_test.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                    capture_output=True, text=True).stderr
peak = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', tp)[-1])
if peak > -1.0:
    mix *= 10 ** ((-1.0 - peak) / 20)
    print('NOTE: gain held back %.2f dB to keep the true peak at -1 dBFS' % (peak + 1.0))
os.remove(os.path.join(ad, 'mix_test.wav'))
sf.write(os.path.join(ad, 'mix_final.wav'), mix, SR, subtype='PCM_24')
y = mix; L = m.integrated_loudness(y)
print('ticks', len(cues), 'LUFS %.2f sample peak %.2f dBFS dur %.3f s' % (L, 20 * np.log10(np.abs(y).max()), len(y) / SR))
