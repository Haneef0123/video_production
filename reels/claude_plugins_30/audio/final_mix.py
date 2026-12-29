"""claude_plugins_30 final mix: voice + music bed + SFX -> master at -14 LUFS.

mix.py renders the music/SFX bed; the narration is added here because the house voice is a separate file and must
stay unprocessed (house rule). The bed's level is set against the voice, then the sum is mastered by earshot's
master.py (28 Hz HP, mono bass, gentle glue, true-peak limiter to -1.5 dBTP).

Targets from the music-sfx-selection skill: music -14 dB under speech-active RMS (the bed is already -8 dB
side-chained, so it opens to -6 dB in the gaps), effects unchanged relative to the bed (qa.py verified them).

Writes audio/out/final.wav.
"""
import json
import os
import subprocess
import sys

import numpy as np
import pyloudnorm as pyln
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.dirname(HERE)
SR = 48000
VOICE_RATIO_DB = -12.5

MASTER = '/Users/haneefshaikh/Documents/Video_production/tools/earshot/skills/real-sound/scripts/master.py'

voice, sr = sf.read(os.path.join(REEL, 'voice', 'voice_final.wav'), dtype='float32')
if voice.ndim > 1:
    voice = voice.mean(1)
if sr != SR:
    from scipy import signal
    voice = signal.resample_poly(voice, SR, sr).astype('float32')

music, sr = sf.read(os.path.join(HERE, 'out', 'stems', 'music.wav'), dtype='float32')
sfx, _ = sf.read(os.path.join(HERE, 'out', 'stems', 'sfx.wav'), dtype='float32')
assert sr == SR
n = len(music)
voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]

# speech-active RMS of the narration
hop = int(0.01 * SR)
env = np.sqrt(np.convolve(voice ** 2, np.ones(hop) / hop, 'same'))
act = env > env.max() * 0.02
v_rms = float(np.sqrt(np.mean(voice[act if voice.ndim == 1 else np.stack([act, act], axis=1)] ** 2)))
m_act = act if music.ndim == 1 else np.stack([act, act], axis=1)
m_rms = float(np.sqrt(np.mean(music[m_act] ** 2)))
gain_db = 20 * np.log10(v_rms / m_rms) + VOICE_RATIO_DB
g = 10 ** (gain_db / 20)
print(f'voice active RMS {v_rms:.2f} dBFS, music active RMS {m_rms:.2f} dBFS -> music gain {gain_db:+.2f} dB')

bed = (music + sfx) * g
if music.ndim == 2:
    voice = np.stack([voice, voice], axis=1)
mix = voice + bed

# gentle peak safety before the master chain
mix = mix / max(1.0, float(np.abs(mix).max()) / 0.98)
raw = os.path.join(HERE, 'out', 'mix_before_master.wav')
sf.write(raw, mix, SR, subtype='FLOAT')

out = os.path.join(HERE, 'out', 'final.wav')
r = subprocess.run([sys.executable, MASTER, raw, out, '--lufs', '-14', '--ceiling', '0.77'],
                   capture_output=True, text=True)
print(r.stdout.strip()[-1200:])
print(r.stderr.strip()[-500:])

m = pyln.Meter(SR)
y, _ = sf.read(out, dtype='float32')
if y.ndim > 1:
    y = y.mean(1)
print(f'final {len(y)/SR:.2f}s  {m.integrated_loudness(y):.2f} LUFS  peak {20*np.log10(np.abs(y).max()):.2f} dBFS')
json.dump({'music_gain_db': round(gain_db, 2), 'voice_active_rms_dbfs': round(20 * np.log10(v_rms), 2),
           'lufs': round(float(m.integrated_loudness(y)), 2)}, open(os.path.join(HERE, 'out', 'final_mix.json'), 'w'), indent=1)
