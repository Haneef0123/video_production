#!/usr/bin/env python3
"""Author the two characters as explicit silhouettes, then emit the scene.

Silhouettes are built from contour functions (not overlapping primitives), so
edges stay clean: the cap peak juts left only, the dog's back is one slope,
the boy's near arm hangs clear of his knee with sky between.
"""
W_BOY, H_BOY = 58, 82
W_DOG, H_DOG = 74, 62


def blank(w, h):
    return [["." for _ in range(w)] for _ in range(h)]


def fill(g, y, x0, x1, c="a"):
    if not (0 <= y < len(g)):
        return
    for x in range(max(0, int(x0)), min(len(g[0]), int(x1) + 1)):
        g[y][x] = c


# ---------------------------------------------------------------------- BOY
def build_boy():
    g = blank(W_BOY, H_BOY)

    # cap: crown, with the peak jutting LEFT only
    cap = [(0, 25, 36), (1, 23, 38), (2, 21, 40), (3, 19, 41), (4, 17, 42),
           (5, 13, 42), (6, 8, 42), (7, 5, 41), (8, 4, 40), (9, 5, 39),
           (10, 8, 38), (11, 11, 38), (12, 13, 39)]
    for y, a, b_ in cap:
        fill(g, y, a, b_)

    # head + jaw, narrowing into the neck
    head = [(13, 14, 39), (14, 14, 39), (15, 14, 40), (16, 15, 40), (17, 15, 40),
            (18, 16, 39), (19, 16, 39), (20, 17, 38), (21, 18, 37), (22, 19, 35),
            (23, 19, 34), (24, 18, 35)]
    for y, a, b_ in head:
        fill(g, y, a, b_)

    # torso: shoulders wide, waist in, hips out
    for y in range(25, 55):
        k = (y - 25) / 30.0
        x0 = 16 - 5 * min(1, k * 3)            # shoulder flare
        x1 = 40 + 7 * min(1, k * 3)
        x0 += 6 * max(0, k - 0.45) / 0.55      # waist taper
        x1 -= 4 * max(0, k - 0.45) / 0.55
        fill(g, y, x0, x1)

    # near arm: hangs straight down, clear of the body
    for y in range(28, 64):
        fill(g, y, 6, 13)
    fill(g, 63, 6, 12)                          # hand
    fill(g, 64, 7, 12)

    # raised knee bulging left of the body, then shin and foot
    for y in range(52, 68):
        k = (y - 52) / 16.0
        fill(g, y, 20 - 3 * (1 - k), 22 + 12 * k)
    for y in range(66, 80):
        fill(g, y, 26, 34)
    fill(g, 77, 21, 36)                         # foot
    fill(g, 78, 21, 36)
    fill(g, 79, 22, 35)

    # far arm, then the folded far leg
    for y in range(30, 58):
        fill(g, y, 45, 51)
    for y in range(56, 78):
        fill(g, y, 39, 46)
    fill(g, 76, 35, 46)

    # the sky gap between the hanging arm and the knee
    for y in range(29, 66):
        for x in range(14, 20):
            g[y][x] = "."

    return g


# ---------------------------------------------------------------------- DOG
def build_dog():
    g = blank(W_DOG, H_DOG)

    # the back: one straight slope from the shoulders to the rump
    def back(x):
        return 17 + (x - 16) * 0.30

    # ears: two pointed triangles with a notch between
    for i in range(9):
        fill(g, i, 20 + i, 25 + i)
        fill(g, i, 27 + i, 30 + i)

    # head
    for y in range(7, 20):
        r = 1 - ((y - 13) / 8.0) ** 2
        if r <= 0:
            continue
        hw = int(11 * r ** 0.5)
        fill(g, y, 14 - hw, 14 + hw)

    # muzzle to the left
    for y in range(11, 17):
        fill(g, y, 1, 14)
    fill(g, 10, 4, 14)
    fill(g, 17, 3, 12)

    # neck into the body
    for y in range(16, 26):
        fill(g, y, 12, 24)

    # body: between the back slope and a flat belly, rounded at both ends
    for x in range(8, 68):
        top = back(x)
        bot = 50 - max(0, (x - 52)) * 0.5
        if bot < top:
            continue
        for y in range(int(top), int(bot) + 1):
            g[y][x] = "a"

    # chest, front legs, paw
    for y in range(20, 58):
        fill(g, y, 6, 18)
    fill(g, 56, 4, 19)

    # tail up behind the rump
    for i in range(12):
        fill(g, 33 - i, 64 + i // 4, 69 + i // 4)

    return g


def to_js(g, name):
    rows = ["".join(r) for r in g]
    out = [f"    const {name} = PX.Buf.sprite(["]
    for r in rows:
        out.append("      '" + r + "',")
    out.append("    ], { a: 0, b: 1, c: 2, d: 7 });")
    return "\n".join(out)


boy, dog = build_boy(), build_dog()

for nm, g in (("BOY", boy), ("DOG", dog)):
    print(f"===== {nm} {len(g[0])}x{len(g)} =====")
    for r in g:
        print("".join(r))

scene = '''/* CHARACTERS — authored from the study in CHARACTERS.md. */
PX.scene({
  name: 'Characters', w: 200, h: 150, fps: 12, duration: 6,
  palette: [
    '#0c0d3d', '#1a1a4a', '#2f2a5c', '#5c4e78', '#8e7ca0', '#c0b0cc', '#e2d8ea', '#ffffff',
    '#7a2f4a', '#b5527a', '#e088a8', '#ffd0c0',
  ],
  setup() {
    const T = 255;
__BOY__

__DOG__

    function light(buf) {
      const { w, h, d } = buf, out = new PX.Buf(w, h);
      out.d.set(d);
      const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[y * w + x] !== T;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!solid(x, y)) continue;
        if (!solid(x - 1, y) || !solid(x, y - 1)) out.px(x, y, 2);
      }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (solid(x, y)) continue;
        if (solid(x + 1, y) || solid(x, y + 1) || solid(x + 1, y + 1)) out.px(x, y, 7);
      }
      return out;
    }
    return { BOY, DOG, light };
  },
  draw(b, t, S) {
    const SKY = [8, 9, 9, 10, 10, 11];
    for (let y = 0; y < 150; y++) {
      const v = PX.clamp(y / 140) * 0.92 + 0.04;
      for (let x = 0; x < 200; x++) b.px(x, y, PX.Buf.shadeAt(SKY, v, x, y));
    }
    b.ditherCircle(28, 68, 26, 11, 0.10);
    b.ditherCircle(28, 68, 16, 11, 0.26);
    b.circle(28, 68, 10, 11);
    b.circle(28, 68, 8, 7);

    const gy = 124;
    b.rect(0, gy, 200, 26, 0);
    for (let x = 0; x < 200; x++) { b.px(x, gy, 4); b.px(x, gy + 1, 2); b.px(x, gy + 2, 1); }
    b.dither(0, gy + 3, 200, 8, 1, 0.35);

    const breathe = Math.round(Math.sin(t * 0.9) * 0.6);
    b.blit(S.light(S.DOG), 10, gy - S.DOG.h + 2);
    b.blit(S.light(S.BOY), 120, gy - S.BOY.h + 2 + breathe);
    return { scanlines: 0 };
  },
});
'''
scene = scene.replace("__BOY__", to_js(boy, "BOY")).replace("__DOG__", to_js(dog, "DOG"))
open("scenes/characters.js", "w").write(scene)
print("wrote scenes/characters.js")
