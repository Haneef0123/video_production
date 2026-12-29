#!/usr/bin/env python3
"""Read a character out of the reference and turn it into a Pixel Studio sprite.

Downsamples the crop to the reference's art grid (4 screen px per art pixel),
classifies each cell into sky / 3 body tones up to a rim tone, prints an ASCII
map, and emits a ready-to-paste JS sprite block.

usage: python3 tools/readchar.py <frame.png> <x0> <y0> <x1> <y1> <name> [block]
"""
import sys
import numpy as np
from PIL import Image

frame, x0, y0, x1, y1, name = sys.argv[1:7]
x0, y0, x1, y1 = map(int, (x0, y0, x1, y1))
B = int(sys.argv[7]) if len(sys.argv) > 7 else 4

a = np.asarray(Image.open(frame).convert("RGB")).astype(float)
crop = a[y0:y1, x0:x1]
h, w, _ = crop.shape
gh, gw = h // B, w // B

# ---- per-cell average colour
cells = crop[: gh * B, : gw * B].reshape(gh, B, gw, B, 3).mean(axis=(1, 3))
lum = cells @ np.array([0.2126, 0.7152, 0.0722])
R, G, Bl = cells[:, :, 0], cells[:, :, 1], cells[:, :, 2]

# ---- characters are indigo (blue dominant); the rim light is warm white
figure = ((Bl - R) > 3) | (lum < 50)
bright = (lum > 186) & ~figure

# ---- split the figure into tones. Rim = brightest band, body = the rest.
fig_lum = lum[figure]
if len(fig_lum):
    lo, hi = np.percentile(fig_lum, 2), np.percentile(fig_lum, 99.5)
else:
    lo, hi = 0, 1

sym = np.full((gh, gw), ".", dtype="<U1")
if len(fig_lum):
    # thresholds on the figure's own luminance range
    t1 = lo + (hi - lo) * 0.30
    t2 = lo + (hi - lo) * 0.58
    t3 = lo + (hi - lo) * 0.82
    for gy in range(gh):
        for gx in range(gw):
            if not figure[gy, gx]:
                continue
            L = lum[gy, gx]
            sym[gy, gx] = "a" if L < t1 else "b" if L < t2 else "c" if L < t3 else "d"

# ---- rim: bright cells that hug the body
body = np.isin(sym, list("abc"))
for gy in range(gh):
    for gx in range(gw):
        if sym[gy, gx] != ".":
            continue
        if not bright[gy, gx]:
            continue
        n = 0
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                Y, X = gy + dy, gx + dx
                if 0 <= Y < gh and 0 <= X < gw and body[Y, X]:
                    n += 1
        if n >= 1:
            sym[gy, gx] = "d"

# ---- trim to the character's bbox
ys, xs = np.where(sym != ".")
if not len(ys):
    sys.exit("nothing found")
sy0, sy1, sx0, sx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
sym = sym[sy0:sy1, sx0:sx1]
cells = cells[sy0:sy1, sx0:sx1]
H, W = sym.shape

print(f"# {name}: {W}x{H} art px   (source x{x0 + sx0 * B}..{x0 + sx1 * B}, y{y0 + sy0 * B}..{y0 + sy1 * B})")
print("# legend: '.' none   a darkest   b dark   c mid   d rim light\n")
for row in sym:
    print("".join(row))

# ---- tone colours actually present in the reference
print("\n# tones sampled from the reference")
for s in "abcd":
    m = sym == s
    if not m.any():
        continue
    px = cells[m]
    med = np.median(px, axis=0).astype(int)
    print(f"#   {s}: #{med[0]:02x}{med[1]:02x}{med[2]:02x}   ({m.sum()} cells)")

# ---- emit a JS sprite
rows = ["".join(r) for r in sym]
js = ["  const " + name + " = PX.Buf.sprite(["]
for r in rows:
    js.append("    '" + r.replace(".", ".") + "',")
js.append("  ], {")
js.append("    a: 0, b: 1, c: 2, d: 6,")
js.append("  });")
print("\n// ---- paste into a scene ----")
print("\n".join(js))
