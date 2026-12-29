"""cut.py <track.mp3> <out.wav> [drop_s] : DUR s bed, strong downbeat at HIT s, 1.3 s squared fade, peak -3 dBFS"""
import sys, numpy as np, librosa, soundfile as sf
src, out = sys.argv[1], sys.argv[2]
drop = float(sys.argv[3]) if len(sys.argv) > 3 else None
DUR, HIT, FADE, SR = 29.42, 26.24, 1.3, 22050

y = librosa.load(src, sr=SR)[0]
hop = 256; fps = SR / hop
import scipy.signal as ss
# loud region (1 s RMS within 4 dB of the 90th percentile)
r = 20 * np.log10(librosa.feature.rms(y=y, frame_length=SR, hop_length=SR // 4)[0] + 1e-9)
lt = np.flatnonzero(r > np.percentile(r, 90) - 4) / 4
# beat grid: fold the kick-band onset envelope (hop 64) over candidate periods; sharpest fold wins
kh = 64; kf = SR / kh
kick = librosa.onset.onset_strength(y=ss.sosfilt(ss.butter(4, 100, 'low', fs=SR, output='sos'), y), sr=SR, hop_length=kh)
tk = np.arange(len(kick)) / kf; m = (tk > lt[0]) & (tk < lt[-1]); tk, kw = tk[m], kick[m]
best = (0, 0, 0)
for bpm_ in np.arange(110, 140, 0.005):
    T_ = 60 / bpm_; nb = 64
    h = np.bincount(((tk % T_) / T_ * nb).astype(int) % nb, kw, nb)
    h = h + np.roll(h, 1)
    if h.max() > best[0]: best = (h.max(), T_, np.argmax(h) / nb * T_)
_, T, t0 = best
bpm = 60 / T
grid = t0 + np.arange(int((len(y) / SR - t0) / T) + 1) * T
grid = grid[grid >= 0]
def at(env, t, w=0.03):
    i = int(t * fps); k = int(w * fps); return env[max(0, i - k): i + k + 1].max()
full = librosa.onset.onset_strength(y=y, sr=SR, hop_length=hop)
mel = librosa.power_to_db(librosa.feature.melspectrogram(y=y, sr=SR, hop_length=hop, n_mels=40))
def barnov(t):  # spectral change between the 4 bars before and after t
    i, n = int(t * fps), int(4 * T * fps)
    if i - n < 0 or i + n > mel.shape[1]: return 0.0
    return float(np.abs(mel[:, i:i + n].mean(1) - mel[:, i - n:i].mean(1)).mean())
# downbeat phase: phrase changes (4-bar novelty peaks) land on downbeats; claps on 2 & 4 would fool raw onset strength
nv = np.array([barnov(t) for t in grid])
pk = ss.find_peaks(nv, distance=6)[0]; pk = pk[np.argsort(nv[pk])[::-1][:16]]
p = int(np.argmax(np.bincount(pk % 4, nv[pk], 4)))
print('phase weights', np.round(np.bincount(pk % 4, nv[pk], 4), 1))
down = grid[p::4]
lo = drop if drop is not None else lt[0]
cands = []
for d in down:
    s = d - HIT
    if s < lo - 1e-6 or s + DUR > len(y) / SR: continue
    seg = r[int(s * 4):int((s + DUR) * 4)]
    if seg.min() < np.percentile(r, 90) - 4: continue   # energetic throughout, no breakdown
    cands.append((barnov(d), d, s))  # strongest phrase change wins
cands.sort(reverse=True)
print(f'bpm {bpm:.3f}  grid t0 {t0:.3f}  downbeat phase {p}  top candidates (score, downbeat, start):',
      [(round(a, 2), round(d, 2), round(s, 2)) for a, d, s in cands[:5]])
_, D, start = cands[0]

x, sr48 = librosa.load(src, sr=48000, mono=False)
i0 = int(round(start * 48000)); n = int(round(DUR * 48000))
x = x[:, i0:i0 + n].T.copy()
assert x.shape == (n, 2), x.shape
f = int(round(FADE * 48000)); x[-f:] *= (1 - np.arange(f) / f)[:, None] ** 2  # squared fade ending at 24.30
x *= 10 ** (-3 / 20) / np.abs(x).max()
sf.write(out, x, 48000, subtype='PCM_24')

# verify on the written file
v, _ = sf.read(out); m = v.mean(1)
mm = librosa.resample(m, orig_sr=48000, target_sr=SR)
o2 = librosa.onset.onset_strength(y=mm, sr=SR, hop_length=hop)
k2 = librosa.onset.onset_strength(y=ss.sosfilt(ss.butter(4, 100, 'low', fs=SR, output='sos'), mm), sr=SR, hop_length=kh)
on = librosa.onset.onset_detect(onset_envelope=k2, sr=SR, hop_length=kh, units='time')
near = on[np.argmin(np.abs(on - HIT))]
print(f'source start {start:.3f} s (downbeat at source {D:.3f} s)  duration {len(v) / 48000:.3f} s  sr 48000 ch {v.shape[1]}'
      f'  peak {20 * np.log10(np.abs(v).max()):.2f} dBFS  nearest kick onset to 26.24: {near:.3f} s'
      f'  onset strength there {at(o2, HIT) / o2.mean():.1f}x mean  first-second rms {20*np.log10(np.sqrt((m[:48000]**2).mean())):.1f} dB')
