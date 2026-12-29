"""Contact sheet of spot-check frames: .venv/bin/python reel_playbook/tools/sheet.py reels/<name>/build/check [out.png]
Lays every t_*.png in the folder out 8 per row at 360x640 with its time underneath. Look at it before a full render."""
import sys, glob, os
from PIL import Image, ImageDraw

d = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(d, 'contact.png')
files = sorted(glob.glob(os.path.join(d, 't_*.png')), key=lambda f: float(os.path.basename(f)[2:-4]))
cols, w, h = 8, 360, 640
rows = (len(files) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * (h + 30)), 'black'); dr = ImageDraw.Draw(S)
for i, f in enumerate(files):
    x, y = (i % cols) * w, (i // cols) * (h + 30)
    S.paste(Image.open(f).convert('RGB').resize((w, h)), (x, y)); dr.text((x + 8, y + h + 6), os.path.basename(f), fill='white')
S.save(out); print(len(files), 'frames ->', out)
