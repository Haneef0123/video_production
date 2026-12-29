"""Flat 2D cartoon version of the portrait, locally (no AI service). Writes avatar/cartoon/base.png (RGBA 1024).

Run from the project root: .venv/bin/python reels/_avatar_test/avatar/cartoonize.py [K colours] [smooth sigma]
Steps: heavy edge-preserving smoothing -> K-colour quantisation (Lab) -> smooth the colour REGIONS (blurred one-hot,
argmax) so every area is one clean blob -> ink lines only on borders between clearly different regions ->
bold silhouette outline. Few tones + smooth shapes = the reference's flat cartoon look.
"""
import os, sys, numpy as np, cv2
from PIL import Image

D = 'reels/_avatar_test/avatar'
K = int(sys.argv[1]) if len(sys.argv) > 1 else 9
SIG = float(sys.argv[2]) if len(sys.argv) > 2 else 5.0
os.makedirs(f'{D}/cartoon', exist_ok=True)
rgb = np.asarray(Image.open(f'{D}/source.png').convert('RGB'))
alpha = np.asarray(Image.open(f'{D}/cutout_isnet-general-use.png').convert('RGBA'))[..., 3]
fg = alpha > 128

bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
sm = cv2.pyrMeanShiftFiltering(bgr, sp=14, sr=30)
for _ in range(4): sm = cv2.bilateralFilter(sm, 11, 50, 9)

lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.3)
_, lbl, ctr = cv2.kmeans(lab[fg.ravel()], K, None, crit, 5, cv2.KMEANS_PP_CENTERS)
labels = np.full(fg.size, -1, np.int32); labels[fg.ravel()] = lbl.ravel(); labels = labels.reshape(fg.shape)

# smooth region shapes: blur each label's mask, take the strongest
score = np.stack([cv2.GaussianBlur((labels == k).astype(np.float32), (0, 0), SIG) for k in range(K)], -1)
lab_s = score.argmax(-1); lab_s[~fg] = -1
flat_lab = ctr[np.clip(lab_s, 0, K - 1)]
flat = cv2.cvtColor(flat_lab.reshape(fg.shape + (3,)).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)

# ink only between regions whose lightness differs clearly
L = ctr[:, 0]
b = np.zeros(fg.shape, np.float32)
for dy, dx in ((0, 1), (1, 0)):
    a1 = lab_s[:-dy or None, :-dx or None]; a2 = lab_s[dy:, dx:]
    diff = (a1 != a2) & (a1 >= 0) & (a2 >= 0)
    big = diff & (np.abs(L[np.clip(a1, 0, K - 1)] - L[np.clip(a2, 0, K - 1)]) > 38)
    b[:big.shape[0], :big.shape[1]] = np.maximum(b[:big.shape[0], :big.shape[1]], big)
b = cv2.dilate(b, np.ones((2, 2), np.uint8))
n, cc, stats, _ = cv2.connectedComponentsWithStats((b > 0).astype(np.uint8), 8)
keep = np.isin(cc, [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] >= 60])
ink = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 0.8) * 0.9
outline = cv2.morphologyEx(fg.astype(np.uint8) * 255, cv2.MORPH_GRADIENT, np.ones((9, 9), np.uint8)).astype(np.float32) / 255
outline = cv2.GaussianBlur(outline, (0, 0), 1.0)
INK = np.array([34, 24, 22], np.float32)
lines = np.maximum(ink * fg, outline)[..., None]
out = flat * (1 - lines) + INK * lines
a2 = cv2.GaussianBlur(np.maximum(alpha, (outline * 255).astype(np.uint8)), (0, 0), 0.6)
res = np.dstack([cv2.cvtColor(out.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB), a2])
Image.fromarray(res).save(f'{D}/cartoon/base.png')
np.save(f'{D}/cartoon/labels.npy', lab_s); np.save(f'{D}/cartoon/centers.npy', ctr)
bg = Image.new('RGBA', (1024, 1024), (233, 231, 227, 255)); bg.alpha_composite(Image.fromarray(res))
bg.convert('RGB').save(f'{D}/cartoon/base_preview_K{K}_s{SIG:g}.png')
print('cartoon base ok, K =', K, 'sigma =', SIG)
