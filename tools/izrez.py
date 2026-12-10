# Isecak osobe bez pozadine (providan PNG, obrezan na osobu) za karusele i covere.
# Upotreba: python tools/izrez.py <slika> <izlaz.png> [--max 1400]
import argparse, os, sys
import numpy as np
from PIL import Image, ImageOps

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from profilna import refine_alpha  # isto fino isecanje kose kao kod profilnih
from rembg import new_session, remove

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--max', type=int, default=1400)
ap.add_argument('--model', default='birefnet-portrait')
a = ap.parse_args()

im = ImageOps.exif_transpose(Image.open(a.src)).convert('RGB')
k = min(1, a.max * 1.3 / max(im.size))
im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
alpha = np.array(remove(im, session=new_session(a.model), only_mask=True, post_process_mask=False)).astype(np.float64) / 255
F, A = refine_alpha(np.array(im).astype(np.float64) / 255, alpha)
ys, xs = np.where(A > 0.05)
y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
rgba = np.dstack([np.clip(F, 0, 1) * 255, A * 255]).round().astype(np.uint8)[y0:y1, x0:x1]
out = Image.fromarray(rgba, 'RGBA')
out.thumbnail((a.max, a.max), Image.LANCZOS)
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
out.save(a.out, optimize=True)
print(a.out, out.size)
