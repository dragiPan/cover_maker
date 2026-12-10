# Varijante pozadine za vec izdvojenu profilnu (sloj iz: python tools/profilna.py ... --layer-dir assets/profilna-slojevi).
# Upotreba: python tools/profilna_stil.py <ime-sloja> [--out output/_proba/stilovi] [--stilovi reflektor,zlato,krune,kruna-iza]
# Svaki stil: pozadina u navy paleti + "pop" osobe (svetlo, lokalni kontrast, boja). Pravi i pregled kao IG profilna.
import argparse, json, os
import numpy as np
import cv2
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOK = json.load(open(os.path.join(ROOT, 'brand', 'tokens.json'), encoding='utf8'))
col = lambda t: np.array([int(TOK['colors'][t][i:i + 2], 16) for i in (1, 3, 5)], float) / 255
NAVY, NAVY_L, GOLD = col('navy'), col('navy-light'), col('gold')
OUT = 1080


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def load(name):
    d = os.path.join(ROOT, 'assets', 'profilna-slojevi', name)
    rd = lambda s: np.array(Image.open(f'{d}-{s}.png')).astype(float) / 255
    meta = json.load(open(f'{d}.json'))
    return rd('F'), rd('P'), rd('A'), rd('Asoft'), meta['eye'], meta['fh']


def matte(A, Asoft, eye, fh):
    """Ista maska kao 'natural' u profilna.py: kosa fino, telo cvrsto i uvuceno."""
    S = A.shape[0]
    yy = np.mgrid[0:S, 0:S][0].astype(float)
    hair = 1 - smooth((yy - (eye + 0.15 * fh)) / (0.35 * fh))
    body = np.clip((Asoft - 0.5) * 3 + 0.5, 0, 1)
    body = cv2.GaussianBlur(cv2.erode(body, np.ones((5, 5), np.uint8)), (0, 0), 1.1)
    return hair * A + (1 - hair) * np.minimum(body, np.maximum(A, body * 0.98))


def pop(F, A, amount=1.0):
    """Osoba malo vise 'iskace': svetlije, lokalni kontrast (clarity), malo vise boje. Bez filtera i zagladjivanja."""
    f = F.copy()
    lum = f.mean(axis=2, keepdims=True)
    f = f * (1 + 0.07 * amount)                                       # malo vise svetla
    blur = cv2.GaussianBlur(f, (0, 0), 18)
    f = f + (f - blur) * 0.35 * amount                                # lokalni kontrast
    f = lum + (f - lum) * (1 + 0.10 * amount)                         # malo vise boje
    return np.clip(f, 0, 1)


def background(S, eye, glow=0.8, vignette=0.35):
    yy, xx = np.mgrid[0:S, 0:S].astype(float)
    r = np.hypot((xx - S / 2) / S, (yy - eye * 0.95) / S)
    g = (1 - smooth(r / 0.55)) * glow
    bg = NAVY * (1 - g[..., None]) + NAVY_L * g[..., None]
    v = smooth((r - 0.35) / 0.45) * vignette                          # tamnije ivice = dubina, pogled ide na lice
    return bg * (1 - v[..., None])


def crown_mask(w):
    m = Image.open(os.path.join(ROOT, 'output', 'logo', 'routine-king-kruna-navy-providna.png')).split()[-1]
    h = int(w * m.height / m.width)
    return np.array(m.resize((w, h), Image.LANCZOS)).astype(float) / 255


def paste_mask(canvas, m, cx, cy, op):
    h, w = m.shape; x0, y0 = int(cx - w / 2), int(cy - h / 2)
    xs, ys = max(0, x0), max(0, y0); xe, ye = min(canvas.shape[1], x0 + w), min(canvas.shape[0], y0 + h)
    if xe > xs and ye > ys:
        canvas[ys:ye, xs:xe] = np.maximum(canvas[ys:ye, xs:xe], m[ys - y0:ye - y0, xs - x0:xe - x0] * op)


def compose(F, P, A, Asoft, eye, fh, stil):
    S = A.shape[0]
    M = matte(A, Asoft, eye, fh)
    bg = background(S, eye)
    k = S / 1080
    if stil == 'krune':  # diskretne krune kao u karuselu, slabe ka sredini (ne iza lica)
        pat = np.zeros((S, S))
        cm = crown_mask(int(64 * k))
        for r, y in enumerate(np.arange(101 * k, S + 190 * k, 190 * k)):
            for x in np.arange((115 * k if r % 2 else 0) - 148 * k, S + 230 * k, 230 * k):
                paste_mask(pat, cm, x, y, 1)
        yy, xx = np.mgrid[0:S, 0:S].astype(float)
        fade = smooth((np.hypot((xx - S / 2) / S, (yy - eye) / S) - 0.18) / 0.3)
        a = pat * fade * 0.45
        bg = bg * (1 - a[..., None]) + NAVY_L * a[..., None]
    if stil == 'kruna-iza':  # velika kruna iza glave i ramena, ton-u-ton
        big = np.zeros((S, S))
        paste_mask(big, crown_mask(int(S * 0.92)), S / 2, eye - 0.05 * fh, 1)
        a = big * 0.55
        bg = bg * (1 - a[..., None]) + NAVY_L * a[..., None]
    f = pop(F, M)
    if stil == 'reflektor-meko':  # lice i kosa bez pop-a (prirodno), majica i telo sa pop-om; postepen prelaz preko vrata
        yy = np.mgrid[0:S, 0:S][0].astype(float)
        w = smooth((yy - (eye + 1.05 * fh)) / (0.45 * fh))[..., None]
        f = F * (1 - w) + f * w
    # light wrap (svetlo pozadine na ivicama) + zrno fotografije
    wrap = M * cv2.GaussianBlur(1 - M, (0, 0), S / 110) * 0.4
    comp = f * M[..., None] + bg * (1 - M[..., None])
    comp = comp * (1 - wrap[..., None]) + bg * wrap[..., None]
    if stil == 'zlato':  # tanka zlatna svetlosna ivica (rim light) - odvaja te od pozadine na malom ekranu
        edge = np.clip(M - cv2.erode(M, np.ones((9, 9), np.uint8)), 0, 1)
        edge = cv2.GaussianBlur(edge, (0, 0), 2.2) * smooth((eye + 2.2 * fh - np.mgrid[0:S, 0:S][0]) / (0.8 * fh))
        comp = comp + GOLD * edge[..., None] * 0.55
    rng = np.random.default_rng(7)
    comp = comp + cv2.GaussianBlur(rng.normal(0, 0.008, (S, S)), (0, 0), 0.6)[..., None]
    return cv2.resize(np.clip(comp, 0, 1), (OUT, OUT), interpolation=cv2.INTER_AREA)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('ime'); ap.add_argument('--out', default=os.path.join(ROOT, 'output', '_proba', 'stilovi'))
    ap.add_argument('--stilovi', default='reflektor,zlato,krune,kruna-iza')
    ap.add_argument('--pre', default='', help='postojeca slika za poredjenje (pre)')
    a = ap.parse_args()
    F, P, A, Asoft, eye, fh = load(a.ime)
    os.makedirs(a.out, exist_ok=True)
    items = [('Pre', Image.open(a.pre).convert('RGB'))] if a.pre else []
    for s in a.stilovi.split(','):
        im = Image.fromarray((compose(F, P, A, Asoft, eye, fh, s) * 255).round().astype(np.uint8))
        im.save(os.path.join(a.out, f'profilna-{s}.jpg'), quality=95)
        items.append((s, im))
    # pregled: veliki krug + velicina na profilu (~110 px) + mala (~56 px, story/komentar)
    B, M1, M2 = 330, 110, 56
    W = len(items) * (B + 30) + 30
    sheet = Image.new('RGB', (W, B + M1 + 110), (250, 250, 250)); d = ImageDraw.Draw(sheet)
    for i, (lab, im) in enumerate(items):
        x = 30 + i * (B + 30)
        for (sz, y, xo) in ((B, 40, 0), (M1, B + 60, (B - M1) // 2 - 40), (M2, B + 60 + (M1 - M2) // 2, (B - M1) // 2 + M1)):
            m = Image.new('L', (sz, sz), 0); ImageDraw.Draw(m).ellipse((0, 0, sz - 1, sz - 1), fill=255)
            sheet.paste(im.resize((sz, sz), Image.LANCZOS), (x + xo, y), m)
        d.text((x + 4, 14), lab, fill=(30, 30, 30))
    sheet.save(os.path.join(a.out, '_pregled-stilovi.jpg'), quality=92)
    print('Pregled:', os.path.join(a.out, '_pregled-stilovi.jpg'))
