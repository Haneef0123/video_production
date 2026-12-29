"""Avatar sprites from ONE portrait: mouth shapes (visemes) + blinks, made locally by warping and painting.

Run from the project root: .venv/bin/python reels/_avatar_test/avatar/make_sprites.py
Input:  avatar/source.png (1024x1024 portrait) and avatar/cutout_isnet-general-use.png (its background-removed alpha)
Output: avatar/sprites/mouth_<X|A|B|C|O|E>.png  (full-size RGBA, only the mouth differs)
        avatar/sprites/eyes_<half|closed>.png   (RGBA patches of the eye area, same canvas, transparent elsewhere)
        avatar/sprites/preview.png              (contact sheet)
Mouth shapes: X closed (original), A slightly open, B open, C wide open, O rounded, E smile with teeth.
"""
import os, numpy as np, cv2
from PIL import Image

D = 'reels/_avatar_test/avatar'
src = np.asarray(Image.open(f'{D}/source.png').convert('RGB')).astype(np.float32)
alpha = np.asarray(Image.open(f'{D}/cutout_isnet-general-use.png').convert('RGBA'))[..., 3]
H, W = alpha.shape
os.makedirs(f'{D}/sprites', exist_ok=True)

# ---- mouth geometry (source pixels)
XL, XR, CX = 425.0, 615.0, 520.0          # lip corners, centre
def lipline(x): return 622.0 - 4.0 * (1 - ((x - CX) / ((XR - XL) / 2)) ** 2).clip(0)   # slight upward arc in the middle


def mouth(h, width=1.0, teeth_top=0.0, teeth_bot=0.0, raise_upper=0.15):
    """Open the mouth by h px at the centre. width < 1 narrows the opening (O). Returns RGB float image."""
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    half = (XR - XL) / 2 * width
    u = ((xs - CX) / half).clip(-1, 1)
    wx = np.clip(np.cos(u * np.pi / 2), 0, 1) ** 1.4 * (np.abs(xs - CX) < half)          # 1 at centre -> 0 at the (narrowed) corners
    ylip = lipline(xs)
    below = ys - ylip
    fy = np.where(below >= 0, np.exp(-np.clip(below, 0, None) / 70.0), 0)  # strongest right under the lip line
    fy = np.where(below >= 0, np.clip(1 - below / 190.0, 0, 1) ** 1.2, 0)
    above = ylip - ys
    fu = np.where(above > 0, np.clip(1 - above / 45.0, 0, 1) ** 2, 0)     # upper lip lifts a little
    dy = h * wx * fy - h * raise_upper * wx * fu
    # inverse map: output pixel (x, y) samples source at (x, y - dy) below the line, y + lift above
    mapy = ys - dy
    out = cv2.remap(src, xs, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    # paint the opening between the (lifted) upper lip edge and the (lowered) lower lip edge
    top = ylip[0] - h * raise_upper * wx[0] * 0 + 0.0
    xcol = np.arange(W, dtype=np.float32)
    wcol = np.clip(np.cos((((xcol - CX) / half).clip(-1, 1)) * np.pi / 2), 0, 1) ** 1.4 * (np.abs(xcol - CX) < half)
    y_up = lipline(xcol) - h * raise_upper * wcol * 0.35 + 1.0
    y_lo = lipline(xcol) + h * wcol - 1.0
    mask = np.zeros((H, W), np.float32)
    for x in range(int(CX - half) - 2, int(CX + half) + 3):
        if y_lo[x] - y_up[x] > 0.6:
            mask[int(np.floor(y_up[x])):int(np.ceil(y_lo[x])) + 1, x] = 1
    mask = cv2.GaussianBlur(mask, (0, 0), 1.0)
    inside = np.zeros_like(src)
    depth = np.clip((ys - y_up[None, :]) / np.maximum(y_lo - y_up, 1)[None, :], 0, 1)
    dark = np.array([46, 16, 18], np.float32); deep = np.array([24, 8, 10], np.float32); tongue = np.array([150, 62, 70], np.float32)
    inside[:] = dark
    inside = inside * (1 - depth[..., None] * 0.4) + deep * depth[..., None] * 0.4
    tz = np.clip((depth - 0.62) / 0.38, 0, 1)[..., None] * (h > 14)            # tongue hint at the bottom of a big opening
    inside = inside * (1 - tz * 0.75) + tongue * tz * 0.75
    if teeth_top > 0:                                                         # upper teeth band
        tt = (ys - y_up[None, :]) < teeth_top * (y_lo - y_up)[None, :]
        tw = np.clip(1 - np.abs((xs - CX) / (half * 0.82)) ** 4, 0, 1)
        teeth = np.array([236, 228, 218], np.float32) * (0.92 + 0.08 * np.cos(xs / 9.0))[..., None]
        k = (tt * tw)[..., None]
        inside = inside * (1 - k) + teeth * k
    if teeth_bot > 0:
        tb = (y_lo[None, :] - ys) < teeth_bot * (y_lo - y_up)[None, :]
        tw = np.clip(1 - np.abs((xs - CX) / (half * 0.7)) ** 4, 0, 1)
        k = (tb * tw)[..., None] * 0.85
        inside = inside * (1 - k) + np.array([220, 210, 200], np.float32) * k
    inside = cv2.GaussianBlur(inside, (0, 0), 0.7)
    out = out * (1 - mask[..., None]) + inside * mask[..., None]
    # soft shadow line under the upper lip
    sh = np.zeros((H, W), np.float32)
    for x in range(int(CX - half), int(CX + half)):
        if mask[int(y_up[x]) + 1, x] > 0.3: sh[int(y_up[x]):int(y_up[x]) + 3, x] = 0.35
    sh = cv2.GaussianBlur(sh, (0, 0), 1.2)
    return out * (1 - sh[..., None])


def eyes(level):
    """level 0.5 = half closed, 1 = closed. Returns an RGB image where only the eye openings change."""
    img = src.copy().astype(np.uint8)
    out = img.copy()
    for (cx, cy, rx, ry) in ((392, 405, 50, 21), (626, 404, 52, 21)):
        m = np.zeros((H, W), np.uint8)
        top = int(cy - ry); cut = int(cy - ry + 2 * ry * level)
        cv2.ellipse(m, (cx, cy), (rx, ry), 0, 0, 360, 255, -1)
        m[cut:, :] = 0                                    # only the part the lid covers
        m = cv2.dilate(m, np.ones((5, 5), np.uint8))
        out = cv2.inpaint(out, m, 7, cv2.INPAINT_TELEA)
        # lid edge: dark lash line along the lid's lower edge (curved like the eye)
        lid = np.zeros((H, W), np.float32)
        xs = np.arange(cx - rx + 4, cx + rx - 4)
        ylash = cut + (ry * 0.35 if level >= 1 else 0) * (1 - ((xs - cx) / rx) ** 2) - 1
        pts = np.stack([xs, ylash], 1).astype(np.int32)
        cv2.polylines(lid, [pts], False, 1.0, 3 if level >= 1 else 2, cv2.LINE_AA)
        lid = cv2.GaussianBlur(lid, (0, 0), 0.8)
        out = (out * (1 - lid[..., None] * 0.85) + np.array([30, 22, 24]) * lid[..., None] * 0.85).astype(np.uint8)
    return out.astype(np.float32)


def save_full(rgb, name):
    rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])
    Image.fromarray(rgba).save(f'{D}/sprites/{name}.png')


def save_patch(rgb, name, box):
    """Only the changed area, on a transparent canvas (so it can be layered over any mouth sprite)."""
    x0, y0, x1, y1 = box
    rgba = np.zeros((H, W, 4), np.uint8)
    rgba[y0:y1, x0:x1, :3] = np.clip(rgb[y0:y1, x0:x1], 0, 255).astype(np.uint8)
    feather = np.zeros((H, W), np.float32); feather[y0 + 6:y1 - 6, x0 + 6:x1 - 6] = 1; feather = cv2.GaussianBlur(feather, (0, 0), 3)
    rgba[..., 3] = (feather * alpha).astype(np.uint8)
    Image.fromarray(rgba).save(f'{D}/sprites/{name}.png')


SHAPES = dict(X=None, A=dict(h=12, teeth_top=.25), B=dict(h=22, teeth_top=.3), C=dict(h=34, teeth_top=.24),
              O=dict(h=28, width=.55, teeth_top=.0), E=dict(h=14, width=1.05, teeth_top=.5, teeth_bot=.28, raise_upper=.3))
for k, p in SHAPES.items():
    save_full(src if p is None else mouth(**p), f'mouth_{k}')
for lv, nm in ((0.55, 'half'), (1.0, 'closed')):
    save_patch(eyes(lv), f'eyes_{nm}', (320, 360, 720, 450))

# preview: mouth crops + blink crops
crops = []
for k in SHAPES:
    im = Image.open(f'{D}/sprites/mouth_{k}.png').convert('RGB').crop((380, 540, 660, 760)).resize((280, 220))
    crops.append(im)
base = Image.open(f'{D}/sprites/mouth_X.png').convert('RGBA')
for nm in ('half', 'closed'):
    b = base.copy(); b.alpha_composite(Image.open(f'{D}/sprites/eyes_{nm}.png')); crops.append(b.convert('RGB').crop((300, 340, 760, 470)).resize((280, 80)))
sheet = Image.new('RGB', (280 * 6, 220 + 90), (40, 40, 40))
for i, c in enumerate(crops[:6]): sheet.paste(c, (280 * i, 0))
for i, c in enumerate(crops[6:]): sheet.paste(c, (280 * i, 225))
sheet.save(f'{D}/sprites/preview.png'); print('sprites ok')
