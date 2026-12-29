"""ig_reels_connector final mix: voice + music bed + SFX -> master, and the mono file the exporter muxes.

The house voice is unprocessed. mix.py renders the music/SFX bed; the narration is added here so it is never touched.
The bed is set -12.5 dB under speech-active RMS, mastered to -14 LUFS / -2.3 dBTP by earshot's master.py.
build/audio/mix_final.wav is the mono 48 kHz copy that export_hf.sh muxes (pan law -3 dB per channel).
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

MASTER = os.path.abspath(os.path.join(HERE, '..', '..', '..',
                                      'tools/earshot/skills/real-sound/scripts/master.py'))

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

hop = int(0.01 * SR)
env = np.sqrt(np.convolve(voice ** 2, np.ones(hop) / hop, 'same'))
act = env > env.max() * 0.02
v_rms = float(np.sqrt(np.mean(voice[act] ** 2)))
m_act = act if music.ndim == 1 else np.stack([act, act], axis=1)
m_rms = float(np.sqrt(np.mean(music[m_act] ** 2)))
gain_db = 20 * np.log10(v_rms / m_rms) + VOICE_RATIO_DB
g = 10 ** (gain_db / 20)
print(f'voice active RMS {v_rms:.2f} dBFS, music active RMS {m_rms:.2f} dBFS -> bed gain {gain_db:+.2f} dB')

bed = (music + sfx) * g
voice_st = np.stack([voice, voice], axis=1) if bed.ndim == 2 else voice
mix = voice_st + bed

# stereo delivery: the music keeps its width; the voice is dual-mono inside the pair
mix = mix / max(1.0, float(np.abs(mix).max()) / 0.98)
raw = os.path.join(HERE, 'out', 'mix_before_master.wav')
sf.write(raw, mix, SR, subtype='FLOAT')

# master in-process so the delivered file and the measured master are the same array
import importlib.util
spec = importlib.util.spec_from_file_location('hf_master', MASTER)
hf_master = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hf_master)

y, info = hf_master.finish(mix, lufs=-14.0, ceiling=0.70, mono_hz=120, comp=True,
                           drive=1.15, air=0.25, fade=0.0, end_fade=0.06)
out = os.path.join(HERE, 'out', 'final.wav')
sf.write(out, y.astype('float32'), SR, subtype='PCM_24')
stereo = y if getattr(y, 'ndim', 1) > 1 else np.stack([y, y], axis=1)
m = pyln.Meter(SR)
print('master limiter max GR', round(float(info['limiter_gr_db'].max()), 2), 'dB')

# the exporter's pan law expects mono; keep it at the master's loudness
dst = os.path.join(REEL, 'build', 'audio', 'mix_final.wav')
os.makedirs(os.path.dirname(dst), exist_ok=True)
sf.write(dst, stereo.astype('float32'), SR, subtype='PCM_24')

print(f'final stereo {len(stereo)/SR:.2f}s  {m.integrated_loudness(stereo):.2f} LUFS  peak {20*np.log10(np.abs(stereo).max()):.2f} dBFS')
json.dump({'bed_gain_db': round(gain_db, 2), 'voice_active_rms_dbfs': round(20 * np.log10(v_rms), 2),
           'lufs': round(float(m.integrated_loudness(stereo)), 2),
           'peak_dbfs': round(float(20 * np.log10(np.abs(stereo).max())), 2)},
          open(os.path.join(HERE, 'out', 'final_mix.json'), 'w'), indent=1)
