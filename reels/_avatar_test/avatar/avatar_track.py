"""Lip-sync track: voice audio -> one mouth shape + eye state per video frame (30 fps) -> build/avatar.js.

Run from the project root: .venv/bin/python reels/_avatar_test/avatar/avatar_track.py <voice.wav> <out avatar.js> <frames>
Mouth (from the voice, frame by frame):
  pause -> X (closed); between syllables -> A; mid opening -> B; syllable peak -> C   (openness = loudness relative
  to the loudest point in the surrounding 0.3 s, so the mouth closes between syllables like real speech)
  dark sound at a peak (low spectral centroid: o/u) -> O;  bright sound (high centroid: ee/s/i) -> E
  each shape holds >= 2 frames so the mouth doesn't flicker; it closes ~1 frame before a pause
Eyes: a blink every 2.4-4.6 s (seeded, so the same every render): half, closed, closed, half.
Also writes a loudness value per frame (0-1) the page uses for a small head nod.
"""
import sys, json, numpy as np, librosa

wav, out, NF = sys.argv[1], sys.argv[2], int(sys.argv[3])
y, sr = librosa.load(wav, sr=24000)
hop = sr // 30
rms = librosa.feature.rms(y=y, frame_length=hop * 2, hop_length=hop, center=True)[0][:NF]
cen = librosa.feature.spectral_centroid(y=y, sr=sr, n_fft=hop * 2, hop_length=hop, center=True)[0][:NF]
rms = np.pad(rms, (0, max(0, NF - len(rms)))); cen = np.pad(cen, (0, max(0, NF - len(cen))))
db = 20 * np.log10(rms + 1e-6); top = np.percentile(db[db > -60], 95) if (db > -60).any() else -20
lv = np.clip((db - (top - 30)) / 30, 0, 1)                      # 0 = silence, 1 = loudest speech
from scipy.ndimage import maximum_filter1d
local = rms / (maximum_filter1d(rms, 9) + 1e-9)                 # 1 at a syllable peak, dips between syllables
mouth = []
for i in range(NF):
    l, o, c = lv[i], local[i], cen[i]
    if l < 0.22: m = 'X'                                         # pause
    elif o < 0.45: m = 'A'                                       # between syllables: nearly closed
    elif o < 0.78 or l < 0.6: m = 'E' if c > 3000 else 'B'       # mid opening
    else: m = 'O' if c < 1150 else ('E' if c > 3400 else 'C')    # syllable peak
    mouth.append(m)
for i in range(1, NF - 1):                                       # minimum hold of 2 frames
    if mouth[i] != mouth[i - 1] and mouth[i] != mouth[i + 1]: mouth[i] = mouth[i - 1]
rng = np.random.default_rng(3); eyes = [0] * NF; t = rng.uniform(1.0, 2.0)
while t * 30 < NF - 5:
    f = int(t * 30)
    for k, s in enumerate((1, 2, 2, 1)): eyes[f + k] = s
    t += rng.uniform(2.4, 4.6)
open(out, 'w').write('window.AVATAR = ' + json.dumps(dict(mouth=''.join(mouth), eyes=''.join(map(str, eyes)),
                     level=[round(float(x), 2) for x in lv])) + ';\n')
from collections import Counter
print(NF, 'frames', dict(Counter(mouth)), 'blinks', sum(1 for i in range(1, NF) if eyes[i] == 1 and eyes[i - 1] == 0))
