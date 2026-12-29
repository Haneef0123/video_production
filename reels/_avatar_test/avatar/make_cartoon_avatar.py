"""Flat vector-style cartoon of the owner's portrait, fully local. Layers (1024x1024 RGBA, same canvas):
  cartoon/body.png                   hair, face, ears, beard, neck, shirt (flat fills, one shade each, ink outlines)
  cartoon/eyes_open|half|closed.png  drawn eyes + brows + glasses (glasses are on every eye layer)
  cartoon/mouth_X|A|B|C|O|E.png      drawn cartoon mouths (closed, slightly open, open, wide, round, smile)
  cartoon/sheet.png                  preview of every layer combined
Shapes come from the portrait (region clusters from cartoonize.py, smoothed into clean blobs); features are drawn.
Run: .venv/bin/python reels/_avatar_test/avatar/make_cartoon_avatar.py   (after cartoonize.py 10 4)
"""
import numpy as np, cv2
from PIL import Image

D = 'reels/_avatar_test/avatar'
S = 2                                   # draw at 2x, downsample for clean anti-aliasing
N = 1024 * S
alpha = np.asarray(Image.open(f'{D}/cutout_isnet-general-use.png').convert('RGBA'))[..., 3]
lab = np.load(f'{D}/cartoon/labels.npy')
ys, xs = np.mgrid[0:1024, 0:1024]
person = alpha > 128
INK = (38, 26, 24)
SKIN, SKIN_SH, SKIN_HI = (199, 140, 104), (158, 104, 76), (222, 170, 134)
HAIR, HAIR_HI = (24, 22, 26), (58, 54, 66)
BEARD = (30, 24, 24)
SHIRT, SHIRT_SH = (74, 114, 176), (44, 74, 132)


def comp(mask, keep='largest', min_area=400):
    n, cc, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    if n <= 1: return mask.astype(bool)
    if keep == 'largest': return cc == (1 + np.argmax(st[1:, cv2.CC_STAT_AREA]))
    return np.isin(cc, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= min_area])


def smooth(mask, sig=5.0, thr=0.5):
    """Upscale to the 2x canvas and smooth into a clean blob (float 0..1, soft edge)."""
    m = cv2.resize(mask.astype(np.float32), (N, N), interpolation=cv2.INTER_LINEAR)
    m = cv2.GaussianBlur(m, (0, 0), sig * S)
    return np.clip((m - thr) * 6 + 0.5, 0, 1)


# ---- semantic regions from the colour clusters (see cartoonize.py) ----
dark = np.isin(lab, [0, 9]) & person
darkish = np.isin(lab, [0, 9, 4, 2]) & person
shirt = np.isin(lab, [5, 6]) & person & (ys > 640)
hair = comp(darkish & (ys < 470) & ~((ys > 300) & (xs > 280) & (xs < 745)))           # crown + sides, not the face
hair |= comp(darkish & (ys < 330), 'largest')
beard_zone = (ys > 520) & (ys < 840) & (xs > 250) & (xs < 780) & ~((ys < 572) & (xs > 420) & (xs < 620))   # keep the nose out
beard = comp(dark & beard_zone & ~shirt)
beard |= darkish & (ys > 662) & (ys < 820) & (xs > 400) & (xs < 640) & ~shirt          # chin beard under the lower lip
# mustache + side strips (drawn, so they sit cleanly around the drawn mouth)
_m = np.zeros((1024, 1024), np.uint8)
cv2.fillPoly(_m, [np.array([(428, 606), (452, 590), (488, 582), (520, 580), (552, 582), (588, 590), (612, 606),
                            (612, 616), (580, 610), (548, 608), (520, 609), (492, 608), (460, 610), (428, 616)], np.int32)], 1)
cv2.fillPoly(_m, [np.array([(424, 604), (440, 612), (446, 660), (430, 668), (418, 640)], np.int32)], 1)
cv2.fillPoly(_m, [np.array([(616, 604), (600, 612), (594, 660), (610, 668), (622, 640)], np.int32)], 1)
beard |= _m.astype(bool)
beard |= (ys > 600) & (ys < 790) & (xs > 400) & (xs < 640)                                   # whole chin under the mouth
beard &= ys < 800                                                                          # stop above the collar
_b = cv2.morphologyEx(beard.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
_f = _b.copy(); _ff = np.zeros((1026, 1026), np.uint8); cv2.floodFill(_f, _ff, (0, 0), 1)       # fill holes -> one solid beard
beard = (_b | (1 - _f)).astype(bool) & person & ~shirt & (ys > 520)
beard &= ((xs - 520) / 285.0) ** 2 + ((ys - 520) / 290.0) ** 2 < 1                     # rounded chin edge
brows = comp(dark & (ys > 300) & (ys < 372) & (xs > 285) & (xs < 745), 'all', 150)
skin_sh = np.isin(lab, [1, 4]) & person & ~shirt & ~hair & ~beard
shirt_sh = (lab == 5) & shirt

canvas = np.zeros((N, N, 3), np.float32); cov = np.zeros((N, N), np.float32)
def paint(m, color, a=1.0):
    global canvas, cov
    k = (m * a)[..., None]; canvas = canvas * (1 - k) + np.array(color, np.float32) * k; cov = np.maximum(cov, m * a)
def ink_edge(m, w=2.2):
    e = cv2.morphologyEx((m > 0.5).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((int(w * S) + 1,) * 2, np.uint8)).astype(np.float32)
    return cv2.GaussianBlur(e, (0, 0), 0.7 * S)

body_m = smooth(person, 2.0)
paint(body_m, SKIN)
paint(smooth((lab == 1) & person & ~shirt & ~hair & ~beard & (ys < 640) & ((xs < 330) | (xs > 700) | (ys > 600)), 14) * 0.6, SKIN_SH)   # shade only the face sides and jaw
sh = smooth(shirt | (person & (ys > 860)), 12)                                            # shirt body (clean shoulders)
vneck = np.zeros((1024, 1024), np.uint8)
cv2.fillPoly(vneck, [np.array([(418, 700), (622, 700), (612, 800), (560, 930), (520, 960), (480, 930), (428, 800)], np.int32)], 1)
sh = sh * (1 - smooth(vneck.astype(bool), 2))
paint(sh, SHIRT); paint(smooth(shirt_sh & (ys > 820), 18) * sh * 0.7, SHIRT_SH)
neck_sh = np.zeros((1024, 1024), np.uint8); cv2.ellipse(neck_sh, (520, 790), (95, 40), 0, 0, 360, 1, -1)
paint(smooth(neck_sh.astype(bool), 9) * 0.55, SKIN_SH)                                    # soft shadow under the beard
COLLAR = (92, 134, 196)
for poly in ([(330, 742), (430, 772), (500, 960), (452, 975), (360, 860)], [(710, 742), (610, 772), (540, 960), (588, 975), (680, 860)]):
    cm = np.zeros((1024, 1024), np.uint8); cv2.fillPoly(cm, [np.array(poly, np.int32)], 1); cm = smooth(cm.astype(bool), 1.5)
    paint(cm, COLLAR)
    collar_edges = ink_edge(cm, 2.0); paint(collar_edges, INK)
bm = smooth(beard, 7); paint(bm, BEARD)
hm = smooth(hair, 3); paint(hm, HAIR)
paint(smooth(np.isin(lab, [2, 4]) & hair & (ys < 300), 5) * hm * 0.8, HAIR_HI)
lines = np.maximum.reduce([ink_edge(body_m, 4.5), ink_edge(sh, 2.5) * (np.mgrid[0:N, 0:N][0] > 690 * S), ink_edge(hm, 2.2), ink_edge(bm, 2.0)])
paint(lines, INK)
# ear inner line + nose (drawn)
img = (canvas.clip(0, 255)).astype(np.uint8)
P = lambda pts: (np.array(pts, np.float32) * S).astype(np.int32)
cv2.polylines(img, [P([(258, 455), (248, 480), (252, 515), (268, 530)])], False, SKIN_SH, 5 * S, cv2.LINE_AA)
cv2.polylines(img, [P([(782, 455), (792, 480), (788, 515), (772, 530)])], False, SKIN_SH, 5 * S, cv2.LINE_AA)
cv2.polylines(img, [P([(492, 445), (478, 500), (470, 528), (478, 545)])], False, SKIN_SH, 4 * S, cv2.LINE_AA)     # nose side
cv2.polylines(img, [P([(468, 540), (488, 552), (520, 556), (552, 552), (572, 540)])], False, INK, 3 * S, cv2.LINE_AA)  # nose base
for cx in (488, 552): cv2.ellipse(img, (cx * S, 546 * S), (9 * S, 5 * S), 0, 0, 360, (120, 74, 56), -1, cv2.LINE_AA)
a = (cov.clip(0, 1) * 255).astype(np.uint8)
def save(rgb, a, name):
    im = Image.fromarray(np.dstack([rgb, a])).resize((1024, 1024), Image.LANCZOS); im.save(f'{D}/cartoon/{name}.png'); return im
body = save(img, a, 'body')

# ---- eyes + brows + glasses ----
EYES = [(392, 405, 52, 24), (628, 404, 53, 24)]
def eyes_layer(state):
    L = np.zeros((N, N, 4), np.uint8)
    def fill(pts, color, a=255): cv2.fillPoly(L, [P(pts)], (*color, a), cv2.LINE_AA)
    for (cx, cy, rx, ry) in EYES:
        u = np.linspace(-1, 1, 40)
        top = [(cx + rx * x, cy - ry * (1 - x * x) ** 0.8 - 2) for x in u]
        bot = [(cx + rx * x, cy + ry * 0.75 * (1 - x * x) ** 0.9) for x in u[::-1]]
        if state == 'open':
            fill(top + bot, (246, 242, 236))
            cv2.circle(L, (int(cx * S), int((cy + 1) * S)), int(16 * S), (52, 36, 30, 255), -1, cv2.LINE_AA)
            cv2.circle(L, (int(cx * S), int((cy + 1) * S)), int(9 * S), (14, 12, 12, 255), -1, cv2.LINE_AA)
            cv2.circle(L, (int((cx + 5) * S), int((cy - 4) * S)), int(4 * S), (255, 255, 255, 255), -1, cv2.LINE_AA)
            # mask iris to the eye shape
            m = np.zeros((N, N), np.uint8); cv2.fillPoly(m, [P(top + bot)], 255, cv2.LINE_AA)
            L[..., 3] = np.where(np.abs(np.mgrid[0:N, 0:N][1] - cx * S) < (rx + 6) * S, np.minimum(L[..., 3], m) if False else L[..., 3], L[..., 3])
            cv2.polylines(L, [P(top)], False, (*INK, 255), int(4 * S), cv2.LINE_AA)
            cv2.polylines(L, [P(bot)], False, (*INK, 140), int(1.5 * S), cv2.LINE_AA)
        elif state == 'half':
            mid = [(cx + rx * x, cy + 2 - ry * 0.25 * (1 - x * x)) for x in u]
            fill(mid + bot, (246, 242, 236))
            cv2.circle(L, (int(cx * S), int((cy + 4) * S)), int(12 * S), (14, 12, 12, 255), -1, cv2.LINE_AA)
            fill(top + mid[::-1], SKIN_SH)
            cv2.polylines(L, [P(mid)], False, (*INK, 255), int(4 * S), cv2.LINE_AA)
        else:
            fill(top + bot, SKIN_SH)
            closed = [(cx + rx * x, cy + 4 + ry * 0.35 * (1 - x * x)) for x in u]
            cv2.polylines(L, [P(closed)], False, (*INK, 255), int(4 * S), cv2.LINE_AA)
    # brows (from the portrait's brow shapes, smoothed)
    b = smooth(brows, 2.5)
    L[..., :3] = np.where(b[..., None] > 0.01, np.array(HAIR, np.uint8), L[..., :3]); L[..., 3] = np.maximum(L[..., 3], (b * 255).astype(np.uint8))
    # glasses: rounded wire frames, faint blue tint, bridge, temples
    G = np.zeros((N, N, 4), np.uint8)
    for (cx, cy, rx, ry) in ((389, 443, 90, 74), (655, 443, 104, 74)):
        t = np.linspace(0, 2 * np.pi, 240); n = 3.0
        ex = cx + rx * np.sign(np.cos(t)) * np.abs(np.cos(t)) ** (2 / n); ey = cy + ry * np.sign(np.sin(t)) * np.abs(np.sin(t)) ** (2 / n)
        pts = P(np.stack([ex, ey], 1))
        tint = np.zeros((N, N), np.uint8); cv2.fillPoly(tint, [pts], 255, cv2.LINE_AA)
        grad = np.clip((np.mgrid[0:N, 0:N][0] / S - (cy - 10)) / (ry + 10), 0, 1)          # clear on top, tinted at the bottom
        ta = (tint / 255.0 * grad * 0.30 * 255).astype(np.uint8)
        G[..., :3] = np.where(tint[..., None] > 0, np.array([98, 112, 196], np.uint8), G[..., :3]); G[..., 3] = np.maximum(G[..., 3], ta)
        cv2.polylines(G, [pts], True, (*INK, 255), int(6 * S), cv2.LINE_AA)
        cv2.polylines(G, [pts], True, (214, 186, 128, 255), int(3 * S), cv2.LINE_AA)
    for pts, col, w in (([(476, 408), (512, 398), (548, 408)], INK, 6.5), ([(476, 408), (512, 398), (548, 408)], (214, 186, 128), 3.5),
                        ([(299, 425), (252, 420)], INK, 6), ([(759, 425), (790, 420)], INK, 6)):
        cv2.polylines(G, [P(pts)], False, (*col, 255), int(w * S), cv2.LINE_AA)
    k = G[..., 3:4].astype(np.float32) / 255
    out = L.astype(np.float32); out[..., :3] = out[..., :3] * (1 - k) + G[..., :3] * k; out[..., 3] = np.maximum(L[..., 3], G[..., 3])
    im = Image.fromarray(out.clip(0, 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS); im.save(f'{D}/cartoon/eyes_{state}.png'); return im
for st in ('open', 'half', 'closed'): eyes_layer(st)

# ---- mouths ----
CX, CY = 520, 625
LIP_U, LIP_L, INSIDE, TEETH, TONGUE = (132, 72, 62), (176, 98, 90), (70, 20, 24), (248, 244, 236), (206, 96, 104)
def mouth_layer(name, ht, hb, hw, teeth=0, bteeth=0, tongue=False, smile=0.0):
    L = np.zeros((N, N, 4), np.uint8)
    u = np.linspace(-1, 1, 60)
    bump = lambda p: np.clip(1 - u * u, 0, 1) ** p
    xsv = CX + hw * u; curve = -smile * (u * u) * 6
    top = np.stack([xsv, CY + curve - ht * bump(0.7)], 1); bot = np.stack([xsv, CY + curve + hb * bump(0.8)], 1)
    up_out = np.stack([xsv, CY + curve - ht * bump(0.7) - (9 * bump(0.5) + 2) - 4 * np.exp(-(u / 0.18) ** 2) * 0 + 3 * np.exp(-(u / 0.12) ** 2)], 1)
    lo_out = np.stack([xsv, CY + curve + hb * bump(0.8) + (13 * bump(0.6) + 2)], 1)
    fill = lambda pts, c: cv2.fillPoly(L, [P(pts)], (*c, 255), cv2.LINE_AA)
    fill(np.vstack([up_out, top[::-1]]), LIP_U)                  # upper lip
    fill(np.vstack([bot, lo_out[::-1]]), LIP_L)                  # lower lip
    if ht + hb > 3:
        inner = np.vstack([top, bot[::-1]])
        m = np.zeros((N, N), np.uint8); cv2.fillPoly(m, [P(inner)], 255, cv2.LINE_AA)
        layer = np.zeros((N, N, 3), np.uint8); layer[:] = INSIDE
        if tongue: cv2.ellipse(layer, (int(CX * S), int((CY + curve[30] + hb * 0.85) * S)), (int(hw * 0.55 * S), int(max(hb * 0.45, 4) * S)), 0, 0, 360, TONGUE, -1, cv2.LINE_AA)
        if teeth: cv2.rectangle(layer, (0, 0), (N, int((CY + curve[30] - ht + teeth) * S)), TEETH, -1)
        if bteeth: cv2.rectangle(layer, (0, int((CY + curve[30] + hb - bteeth) * S)), (N, N), TEETH, -1)
        k = (m[..., None] / 255.0); L[..., :3] = (L[..., :3] * (1 - k) + layer * k).astype(np.uint8); L[..., 3] = np.maximum(L[..., 3], m)
        cv2.polylines(L, [P(inner)], True, (*INK, 255), int(2.5 * S), cv2.LINE_AA)
    else:
        cv2.polylines(L, [P(top)], False, (*INK, 255), int(3 * S), cv2.LINE_AA)
    cv2.polylines(L, [P(np.vstack([up_out, lo_out[::-1]]))], True, (*INK, 200), int(2 * S), cv2.LINE_AA)
    im = Image.fromarray(L).resize((1024, 1024), Image.LANCZOS); im.save(f'{D}/cartoon/mouth_{name}.png'); return im
SHAPES = dict(X=(0, 0, 70, 0, 0, False, .6), A=(3, 7, 68, 0, 0, False, .3), B=(6, 15, 72, 6, 0, False, .3),
              C=(9, 25, 76, 7, 0, True, .2), O=(10, 18, 42, 0, 0, True, 0), E=(5, 10, 82, 6, 4, False, 1.0))
mouths = {k: mouth_layer(k, *v) for k, v in SHAPES.items()}

# ---- preview sheet ----
bg = (233, 231, 227, 255)
def combo(e, m):
    c = Image.new('RGBA', (1024, 1024), bg); c.alpha_composite(body); c.alpha_composite(Image.open(f'{D}/cartoon/eyes_{e}.png')); c.alpha_composite(mouths[m]); return c
row1 = [combo('open', m).crop((262, 250, 762, 820)).resize((250, 285)) for m in 'XABCOE']
row2 = [combo(e, 'X').crop((262, 250, 762, 820)).resize((250, 285)) for e in ('open', 'half', 'closed')]
sheet = Image.new('RGB', (1500, 600), (60, 60, 60))
for i, im in enumerate(row1): sheet.paste(im.convert('RGB'), (250 * i, 0))
for i, im in enumerate(row2): sheet.paste(im.convert('RGB'), (250 * i, 300))
full = combo('open', 'X').convert('RGB').resize((600, 600)); sheet.paste(full.crop((0, 0, 750, 300)) if False else full.resize((300, 300)), (800, 300))
sheet.save(f'{D}/cartoon/sheet.png'); print('cartoon avatar layers ok')
