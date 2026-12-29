#!/usr/bin/env python3
"""Extract the boy and the dog from the reference, clean the silhouettes, and
write them out as Pixel Studio sprites plus a character-sheet scene.

The reference is 1080x1920 pixel-art-styled illustration, so 4 screen px = 1
art px. We downsample by 4, classify each cell (sky / body tone / rim light),
then repair the map: fill holes, drop isolated cells, keep the rim only where
it hugs the silhouette.
"""
import numpy as np
from PIL import Image

FRAME = "ref/full_01.png"
B = 4
a = np.asarray(Image.open(FRAME).convert("RGB")).astype(float)

LUM = np.array([0.2126, 0.7152, 0.0722])


def classify(x0, y0, x1, y1):
    crop = a[y0:y1, x0:x1]
    h, w, _ = crop.shape
    gh, gw = h // B, w // B
    cells = crop[: gh * B, : gw * B].reshape(gh, B, gw, B, 3).mean(axis=(1, 3))
    lum = cells @ LUM
    R, Bl = cells[:, :, 0], cells[:, :, 2]

    body = (((Bl - R) > 12) & (lum < 140)) | (lum < 55)
    bright = (lum > 186) & ~body
    return cells, body, bright, lum, gw, gh


def build(x0, y0, x1, y1, name, tones):
    cells, body, bright, lum, gw, gh = classify(x0, y0, x1, y1)

    # three body tones by luminance percentile within the body
    fl = lum[body]
    lo, hi = np.percentile(fl, 1), np.percentile(fl, 99)
    t1 = lo + (hi - lo) * 0.55
    t2 = lo + (hi - lo) * 0.78
    t3 = lo + (hi - lo) * 0.93
    sym = np.full((gh, gw), ".", dtype="<U1")
    for gy in range(gh):
        for gx in range(gw):
            if not body[gy, gx]:
                continue
            L = lum[gy, gx]
            sym[gy, gx] = "a" if L < t1 else "b" if L < t2 else "c" if L < t3 else "c"

    # ---- repair
    def nb(gy, gx):
        return [(Y, X) for dy in (-1, 0, 1) for dx in (-1, 0, 1)
                if not (dy == 0 and dx == 0)
                for Y, X in [(gy + dy, gx + dx)]
                if 0 <= Y < gh and 0 <= X < gw]

    isbody = lambda g, y, x: g[y, x] in "abc"
    for _ in range(3):
        new = sym.copy()
        for gy in range(gh):
            for gx in range(gw):
                n = sum(isbody(sym, Y, X) for Y, X in nb(gy, gx))
                if sym[gy, gx] == "." and n >= 6:
                    new[gy, gx] = "a"                       # fill a hole
                elif isbody(sym, gy, gx) and n <= 1:
                    new[gy, gx] = "."                       # drop a speck
        sym = new

    # rim: bright cells touching the silhouette
    rim = np.zeros((gh, gw), bool)
    for gy in range(gh):
        for gx in range(gw):
            if sym[gy, gx] != "." or not bright[gy, gx]:
                continue
            if any(isbody(sym, Y, X) for Y, X in nb(gy, gx)):
                rim[gy, gx] = True
    sym[rim] = "d"

    # ---- trim
    ys, xs = np.where(sym != ".")
    sy0, sy1, sx0, sx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    sym = sym[sy0:sy1, sx0:sx1]
    H, W = sym.shape

    print(f"\n===== {name}: {W}x{H} art px =====")
    for row in sym:
        print("".join(row))

    rows = ["".join(r) for r in sym]
    js = [f"  const {name} = PX.Buf.sprite(["]
    for r in rows:
        js.append("    '" + r + "',")
    js.append("  ], " + tones + ");")
    return "\n".join(js), W, H


boy_js, bw, bh = build(735, 1255, 935, 1492, "BOY", "{ a: 0, b: 1, c: 2, d: 7 }")
dog_js, dw, dh = build(462, 1404, 704, 1600, "DOG", "{ a: 0, b: 1, c: 2, d: 7 }")

open("ref/boy.sprite.txt", "w").write(boy_js)
open("ref/dog.sprite.txt", "w").write(dog_js)
print(f"\nwrote ref/boy.sprite.txt ({bw}x{bh}) and ref/dog.sprite.txt ({dw}x{dh})")
