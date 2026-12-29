#!/usr/bin/env python3
"""Extract the characters from the reference frame as an art-grid map.

The reference is a 1080x1920 video of pixel-art-styled illustration, so the
"pixels" are ~4 screen px but not perfectly clean. We downsample by 4 with a
majority vote, then classify each cell as sky / body / rim, and print an ASCII
map plus the dominant colours of the body.

usage: python3 tools/extract.py <frame.png> <x0> <y0> <x1> <y1> [block]
"""
import sys
import numpy as np
from PIL import Image

frame = sys.argv[1]
x0, y0, x1, y1 = map(int, sys.argv[2:6])
B = int(sys.argv[6]) if len(sys.argv) > 6 else 4

a = np.asarray(Image.open(frame).convert("RGB")).astype(float)
crop = a[y0:y1, x0:x1]
h, w, _ = crop.shape

lum = crop @ np.array([0.2126, 0.7152, 0.0722])
# the characters are indigo (blue dominant); the sky is pink (red dominant)
R, G, BL = crop[:, :, 0], crop[:, :, 1], crop[:, :, 2]
body = ((BL - R) > 6) | (lum < 55)
rim = (lum > 140) & ~body

gh, gw = h // B, w // B
grid = np.zeros((gh, gw), dtype=np.uint8)      # 0 sky, 1 body, 2 rim
for gy in range(gh):
    for gx in range(gw):
        blk_b = body[gy * B:(gy + 1) * B, gx * B:(gx + 1) * B]
        blk_r = rim[gy * B:(gy + 1) * B, gx * B:(gx + 1) * B]
        if blk_b.mean() > 0.45:
            grid[gy, gx] = 1
        elif blk_r.mean() > 0.35 and blk_b.mean() > 0.12:
            grid[gy, gx] = 2

# keep only rim cells that touch a body cell
body_mask = grid == 1
rimcells = []
for gy in range(gh):
    for gx in range(gw):
        if grid[gy, gx] != 2:
            continue
        near = False
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                Y, X = gy + dy, gx + dx
                if 0 <= Y < gh and 0 <= X < gw and body_mask[Y, X]:
                    near = True
        if near:
            rimcells.append((gy, gx))
        else:
            grid[gy, gx] = 0

print(f"# {frame}  crop x{x0}-{x1} y{y0}-{y1}  block={B}  grid={gw}x{gh}")
print("# legend: '.' sky   '#' body   '+' rim light\n")
for gy in range(gh):
    print("".join(".#+"[grid[gy, gx]] if grid[gy, gx] else "." for gx in range(gw)))

# dominant colours of the body
pix = crop[body.reshape(-1)[: crop.shape[0] * crop.shape[1]].reshape(crop.shape[:2])]
if len(pix):
    q = (pix // 12 * 12).astype(int)
    flat = q.reshape(-1, 3)
    keys, counts = np.unique(flat, axis=0, return_counts=True)
    order = np.argsort(-counts)[:8]
    print("\n# body palette (rgb, share)")
    tot = counts.sum()
    for i in order:
        r, g, b = keys[i]
        print(f"#  #{r:02x}{g:02x}{b:02x}  {counts[i] / tot * 100:5.1f}%")

# bbox of the character in grid cells
ys, xs = np.where(grid > 0)
if len(ys):
    print(f"\n# bbox in grid cells: x {xs.min()}..{xs.max()} ({xs.max()-xs.min()+1} wide)  "
          f"y {ys.min()}..{ys.max()} ({ys.max()-ys.min()+1} tall)")
