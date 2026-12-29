#!/usr/bin/env python3
"""Character sheet straight from the extraction.

The figures and the roof are the same indigo, so the base of each figure cannot
be separated from the ledge it sits on. Rather than cut them (which reads as
amputated), they are drawn ON a sloping roof: their lower bodies merge into it
exactly as they do in the reference.
"""
import numpy as np
from PIL import Image

FRAME = "ref/full_01.png"
B = 4
a = np.asarray(Image.open(FRAME).convert("RGB")).astype(float)
LUM = np.array([0.2126, 0.7152, 0.0722])


def read(x0, y0, x1, y1):
    crop = a[y0:y1, x0:x1]
    h, w, _ = crop.shape
    gh, gw = h // B, w // B
    cells = crop[:gh * B, :gw * B].reshape(gh, B, gw, B, 3).mean(axis=(1, 3))
    lum = cells @ LUM
    R, Bl = cells[:, :, 0], cells[:, :, 2]
    body = (((Bl - R) > 12) & (lum < 140)) | (lum < 55)
    bright = (lum > 178) & ~body

    sym = np.full((gh, gw), ".", dtype="<U1")
    for gy in range(gh):
        for gx in range(gw):
            if not body[gy, gx]:
                continue
            L = lum[gy, gx]
            sym[gy, gx] = "a" if L < 24 else "b" if L < 42 else "c"

    def nb(gy, gx):
        return [(Y, X) for dy in (-1, 0, 1) for dx in (-1, 0, 1)
                for Y, X in [(gy + dy, gx + dx)]
                if 0 <= Y < gh and 0 <= X < gw and (dy or dx)]

    isb = lambda g, y, x: g[y, x] in "abc"
    for _ in range(3):
        new = sym.copy()
        for gy in range(gh):
            for gx in range(gw):
                n = sum(isb(sym, Y, X) for Y, X in nb(gy, gx))
                if sym[gy, gx] == "." and n >= 6:
                    new[gy, gx] = "a"
                elif isb(sym, gy, gx) and n <= 1:
                    new[gy, gx] = "."
        sym = new

    for gy in range(gh):
        for gx in range(gw):
            if sym[gy, gx] != "." or not bright[gy, gx]:
                continue
            if any(isb(sym, Y, X) for Y, X in nb(gy, gx)):
                sym[gy, gx] = "d"

    # a second, inner lip so the rim steps like the reference
    for gy in range(gh):
        for gx in range(gw):
            if sym[gy, gx] != "a":
                continue
            if (gy > 0 and sym[gy - 1, gx] == ".") or (gx > 0 and sym[gy, gx - 1] == "."):
                sym[gy, gx] = "c"

    # flood fill from the border: anything not reachable is interior, so fill it
    from collections import deque
    outside = np.zeros((gh, gw), bool)
    dq = deque()
    for gy in range(gh):
        for gx in (0, gw - 1):
            if sym[gy, gx] == "." and not outside[gy, gx]:
                outside[gy, gx] = True; dq.append((gy, gx))
    for gx in range(gw):
        for gy in (0, gh - 1):
            if sym[gy, gx] == "." and not outside[gy, gx]:
                outside[gy, gx] = True; dq.append((gy, gx))
    while dq:
        y, x = dq.popleft()
        for Y, X in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
            if 0 <= Y < gh and 0 <= X < gw and sym[Y, X] == "." and not outside[Y, X]:
                outside[Y, X] = True; dq.append((Y, X))
    for gy in range(gh):
        for gx in range(gw):
            if sym[gy, gx] == "." and not outside[gy, gx]:
                sym[gy, gx] = "a"          # interior hole

    ys, xs = np.where(sym != ".")
    return sym[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


boy = read(728, 1252, 952, 1500)
dog = read(476, 1400, 702, 1566)
print("boy", boy.shape, "dog", dog.shape)


def js(name, sym):
    rows = ["".join(r) for r in sym]
    out = [f"    const {name} = PX.Buf.sprite(["]
    for r in rows:
        out.append("      '" + r + "',")
    out.append("    ], { a: 0, b: 1, c: 2, d: 7 });")
    return "\n".join(out)


scene = '''/* CHARACTERS — read out of the reference at its own art grid (4 px = 1 art px).
 * boy __BS__   dog __DS__
 */
PX.scene({
  name: 'Characters', w: 200, h: 150, fps: 12, duration: 6,
  palette: [
    '#0c0d3d', '#1a1a4a', '#2f2a5c', '#5c4e78', '#8e7ca0', '#c0b0cc', '#e2d8ea', '#ffffff',
    '#7a2f4a', '#b5527a', '#e088a8', '#ffd0c0',
  ],
  setup() {
__BOY__
__DOG__
    return { BOY, DOG };
  },
  draw(b, t, S) {
    const SKY = [8, 9, 9, 10, 10, 11];
    for (let y = 0; y < 150; y++) {
      const v = PX.clamp(y / 138) * 0.92 + 0.04;
      for (let x = 0; x < 200; x++) b.px(x, y, PX.Buf.shadeAt(SKY, v, x, y));
    }
    b.ditherCircle(26, 62, 28, 11, 0.10);
    b.ditherCircle(26, 62, 17, 11, 0.26);
    b.circle(26, 62, 11, 11);
    b.circle(26, 62, 9, 7);

    // a roof plane that slopes the way theirs does: higher on the right
    const roofTop = (x) => 132 - x * 0.13;
    for (let x = 0; x < 200; x++) {
      const ty = Math.round(roofTop(x));
      for (let y = ty; y < 150; y++) b.px(x, y, y < ty + 3 ? 1 : 0);
      b.px(x, ty, 4);
      b.px(x, ty + 1, 2);
      if (x % 9 === 0) { b.px(x, ty + 4, 1); b.px(x, ty + 10, 1); }
    }

    const breathe = Math.round(Math.sin(t * 0.9) * 0.6);
    // bases sit below the roof line, so they dissolve into it instead of being cut
    b.blit(S.DOG, 4, 132 - S.DOG.h);
    b.blit(S.BOY, 112, 122 - S.BOY.h + breathe);
    return { scanlines: 0 };
  },
});
'''
scene = (scene.replace("__BS__", str(boy.shape)).replace("__DS__", str(dog.shape))
              .replace("__BOY__", js("BOY", boy)).replace("__DOG__", js("DOG", dog)))
open("scenes/characters.js", "w").write(scene)
print("wrote scenes/characters.js")
