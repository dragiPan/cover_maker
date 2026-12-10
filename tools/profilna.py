# Profilne slike za Instagram (9.4 + 7): uklanja pozadinu, stavlja krem #F6F1E7, centrira po licu, 1080x1080.
# Upotreba: python tools/profilna.py <folder-ili-slike...> [--out output/profilne] [--model birefnet-portrait]
import argparse, glob, json, os, sys
import numpy as np
import cv2
from PIL import Image
from rembg import new_session, remove
from pymatting import estimate_alpha_cf, estimate_foreground_ml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOK = json.load(open(os.path.join(ROOT, 'brand', 'tokens.json'), encoding='utf8'))
def rgb_of(token): return tuple(int(TOK['colors'][token][i:i + 2], 16) for i in (1, 3, 5))
BG = rgb_of('cream')  # menja se sa --bg (token iz palete: cream, navy, ...)
BG_LIGHT = rgb_of('white')  # odsjaj iza glave (natural)
GLOW = 0.35
STYLE = 'natural'  # natural | flat
LAYER_DIR = ''

OUT_SIZE = 1080
FACE_FRAC = 0.33   # visina lica (detekcija) kao deo stranice kvadrata: "lice blizu" (9.4)
FACE_MAX = 0.40    # najveci zum; ono sto tada ispadne iz kadra se dopunjuje (edge_fill)
EYE_Y = 0.42       # oci na 42% visine kvadrata (malo iznad sredine, IG krug)

YUNET = os.path.join(ROOT, 'tools', 'models', 'face_detection_yunet_2023mar.onnx')


def detect_face(rgb, alpha):
    """Lice (YuNet): vraca sredinu izmedju ociju (cx, eye_y) i visinu lica; rezerva: glava iz maske."""
    H, W = alpha.shape
    k = 1080 / W
    small = cv2.resize(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), (int(W * k), int(H * k)))
    det = cv2.FaceDetectorYN.create(YUNET, '', (small.shape[1], small.shape[0]), 0.6, 0.3, 5000)
    _, faces = det.detect(small)
    if faces is not None and len(faces):
        f = max(faces, key=lambda r: r[2] * r[3])
        fh = f[3] / k
        ex = (f[4] + f[6]) / 2 / k   # desno oko (x4,y5), levo oko (x6,y7)
        ey = (f[5] + f[7]) / 2 / k
        return ex, ey, fh, 'lice'
    rows = np.where(alpha.max(axis=1) > 128)[0]
    top = rows[0]
    band = alpha[top:top + int(H * 0.12)] > 128
    xs = np.where(band.any(axis=0))[0]
    cx = (xs[0] + xs[-1]) / 2
    fh = (xs[-1] - xs[0]) * 1.15
    return cx, top + fh * 0.45, fh, 'maska'


def edge_fill(rgb, alpha, valid, y_min, fit=420, feather=36):
    """Rame koje je ispalo iz kadra: linija ramena se produzava po svom nagibu (prava kroz gornju ivicu tela
    uz ivicu kadra), a tekstura jakne se uzima odrazom susedne trake preko ivice kadra, pomerenom duz nagiba."""
    H, W = alpha.shape
    cols = np.where(valid.any(axis=0))[0]
    L, R = cols[0], cols[-1]
    filled = np.zeros((H, W), bool)
    for side in ('left', 'right'):
        miss = np.arange(0, L) if side == 'left' else np.arange(R + 1, W)
        if not len(miss):
            continue
        inside = np.arange(L, min(L + fit, R)) if side == 'left' else np.arange(max(R - fit, L), R + 1)
        xs, ys = [], []
        for x in inside:
            col = np.where(alpha[int(y_min):, x] > 0.5)[0]
            if len(col):
                xs.append(x); ys.append(col[0] + int(y_min))
        if len(xs) < 20:
            continue
        k, n = np.polyfit(xs, ys, 1)
        edge = L if side == 'left' else R
        T = len(inside) - 1                         # sirina trake sa teksturom
        line = lambda x: k * x + n
        yy = np.arange(H)
        for x in miss:
            d = abs(x - edge)
            m = -(-d // T)                          # ceil: koliko traka treba preskociti da izvor bude u kadru
            xs_ = x + m * T if side == 'left' else x - m * T
            xs_ = min(max(xs_, L), R)
            dy = int(round(line(x) - line(xs_)))   # pomeraj duz linije ramena (pruge ostaju paralelne)
            ysrc = np.clip(yy - dy, 0, H - 1)
            rgb[:, x] = rgb[ysrc, xs_]
            a = alpha[ysrc, xs_].copy()
            a[yy < line(x) - 2] = 0                 # iznad linije ramena je pozadina (nikad glava)
            alpha[:, x] = a; filled[:, x] = True
        # mekan prelaz preko sava
        for i in range(1, feather):
            x = edge + i if side == 'left' else edge - i
            xm = edge - i if side == 'left' else edge + i
            if 0 <= xm < W:
                w = 0.5 * (1 - i / feather)
                rgb[:, x] = rgb[:, x] * (1 - w) + rgb[:, xm] * w
                alpha[:, x] = alpha[:, x] * (1 - w) + alpha[:, xm] * w
    return rgb, alpha, float((filled & (alpha > 0.5)).mean())


def refine_alpha(rgb, alpha):
    """Fino isecanje kose (closed-form matting) + ciscenje oboda stare pozadine (foreground estimation)."""
    k = np.ones((5, 5), np.uint8)
    tri = np.full(alpha.shape, 0.5)
    tri[cv2.erode((alpha > 0.95).astype(np.uint8), k, iterations=2) > 0] = 1
    tri[cv2.dilate((alpha > 0.05).astype(np.uint8), k, iterations=4) == 0] = 0
    a = estimate_alpha_cf(rgb, tri)
    return estimate_foreground_ml(rgb, a), np.clip(a, 0, 1)


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def natural_comp(P, F, A_fine, A_soft, eye, fh):
    """Spajanje osobe sa pozadinom da ne izgleda zalepljeno:
    - kosa: fino isecanje (matting); telo i majica: ivica se uvlaci ~2 px (otpada boja koju je portret mod razmazao)
    - pozadina: blag svetliji odsjaj iza glave (navy -> navy-light) i isti fini sum kao na fotografiji
    - light wrap: malo svetla pozadine na ivicama osobe (kao u pravom prostoru)"""
    S = A_fine.shape[0]
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float64)
    # 1) maska: kosa (iznad linije ociju + malo) fino, ostalo cvrsto i uvuceno
    hair = 1 - smooth((yy - (eye + 0.15 * fh)) / (0.35 * fh))
    body = np.clip((A_soft - 0.5) * 3 + 0.5, 0, 1)
    body = cv2.erode(body, np.ones((5, 5), np.uint8), iterations=1)
    body = cv2.GaussianBlur(body, (0, 0), 1.1)
    A = hair * A_fine + (1 - hair) * np.minimum(body, np.maximum(A_fine, body * 0.98))
    # 2) pozadina: odsjaj iza glave + sum fotografije
    base, light = np.array(BG) / 255, np.array(BG_LIGHT) / 255
    r = np.hypot((xx - S / 2) / S, (yy - eye) / S)
    glow = (1 - smooth(r / 0.62)) * GLOW
    bg = base[None, None, :] * (1 - glow[..., None]) + light[None, None, :] * glow[..., None]
    gray = cv2.cvtColor((P * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float64)
    hf = gray - cv2.GaussianBlur(gray, (0, 0), 1.5)
    sigma = float(np.clip(np.median(np.abs(hf[A_soft > 0.9])) * 1.4826 / 255, 0.004, 0.02)) if (A_soft > 0.9).any() else 0.008
    rng = np.random.default_rng(7)
    noise = cv2.GaussianBlur(rng.normal(0, sigma, (S, S)), (0, 0), 0.6)
    bg = bg + noise[..., None]
    # 3) light wrap
    wrap = A * cv2.GaussianBlur(1 - A, (0, 0), S / 110) * 0.45
    comp = F * A[..., None] + bg * (1 - A[..., None])
    comp = comp * (1 - wrap[..., None]) + bg * wrap[..., None]
    return np.clip(comp + noise[..., None] * 0.35 * A[..., None], 0, 1)


def make(path, session, out_dir):
    im = Image.open(path).convert('RGB')
    alpha = np.array(remove(im, session=session, only_mask=True, post_process_mask=False)).astype(np.float64) / 255
    rgb = np.array(im)
    cx, eye_y, fh, how = detect_face(rgb, (alpha * 255).astype(np.uint8))
    H, W = alpha.shape
    # zum: koliko dalje moze (FACE_FRAC), ali da kvadrat sto manje izlazi van slike po sirini;
    # najblize do FACE_MAX, a tek tada se platno prosiruje (i rame se produzava)
    side = min(fh / FACE_FRAC, 2 * min(cx, W - cx))
    side = max(side, fh / FACE_MAX)
    x0 = cx - side / 2              # lice u sredini (i kad je kadar bio pomeren)
    y0 = eye_y - side * EYE_Y
    pad = int(max(0, -x0, -y0, x0 + side - W, y0 + side - H)) + 2
    P = np.zeros((H + 2 * pad, W + 2 * pad, 3)); A = np.zeros(P.shape[:2]); V = np.zeros(P.shape[:2], bool)
    P[pad:pad + H, pad:pad + W] = rgb / 255; A[pad:pad + H, pad:pad + W] = alpha; V[pad:pad + H, pad:pad + W] = True
    filled = 0.0
    if pad > 2:
        P, A, filled = edge_fill(P, A, V, eye_y + pad + fh * 0.2)
    X0, Y0, S = int(x0 + pad), int(y0 + pad), int(side)
    P, A = P[Y0:Y0 + S, X0:X0 + S], A[Y0:Y0 + S, X0:X0 + S]
    # dorada ivica na radnoj velicini (nesto veca od izlazne), pa umanjenje
    WK = int(OUT_SIZE * 1.35)
    P = cv2.resize(P, (WK, WK), interpolation=cv2.INTER_AREA); A = cv2.resize(A, (WK, WK), interpolation=cv2.INTER_AREA)
    A_soft = A.copy()
    F, A = refine_alpha(P, A)
    if LAYER_DIR:  # sloj osobe (RGBA) + podaci o licu, za brze varijante pozadine (tools/profilna_stil.py)
        k = WK / S
        os.makedirs(LAYER_DIR, exist_ok=True)
        base = os.path.join(LAYER_DIR, os.path.splitext(os.path.basename(path))[0])
        for nm, arr in (('F', F), ('P', P)):
            Image.fromarray((np.clip(arr, 0, 1) * 255).round().astype(np.uint8)).save(f'{base}-{nm}.png')
        Image.fromarray((np.clip(A, 0, 1) * 255).round().astype(np.uint8)).save(f'{base}-A.png')
        Image.fromarray((np.clip(A_soft, 0, 1) * 255).round().astype(np.uint8)).save(f'{base}-Asoft.png')
        json.dump({'eye': float((eye_y + pad - Y0) * k), 'fh': float(fh * k)}, open(f'{base}.json', 'w'))
    if STYLE == 'natural':
        k = WK / S
        comp = natural_comp(P, F, A, A_soft, (eye_y + pad - Y0) * k, fh * k)
    else:
        comp = F * A[..., None] + (np.array(BG) / 255) * (1 - A[..., None])
    comp = cv2.resize(comp, (OUT_SIZE, OUT_SIZE), interpolation=cv2.INTER_AREA)
    name = os.path.splitext(os.path.basename(path))[0]
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, f'profilna-{name}.jpg')
    Image.fromarray((np.clip(comp, 0, 1) * 255).round().astype(np.uint8)).save(out, quality=95)
    return out, how + (f', dopunjeno {filled:.1%}' if filled else '')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('inputs', nargs='+')
    ap.add_argument('--out', default=os.path.join(ROOT, 'output', 'profilne'))
    ap.add_argument('--model', default='birefnet-portrait')
    ap.add_argument('--bg', default='cream', help='boja pozadine iz palete (cream, navy, ...)')
    ap.add_argument('--style', default='natural', choices=['natural', 'flat'], help='natural = odsjaj, sum i light wrap; flat = ravna boja')
    ap.add_argument('--layer-dir', default='', help='sacuvaj izdvojen sloj osobe (za tools/profilna_stil.py)')
    ap.add_argument('--since', default='', help='samo fajlovi cije ime je >= ovog (npr. Videoshot_20261028)')
    a = ap.parse_args()
    files = []
    for i in a.inputs:
        files += sorted(glob.glob(os.path.join(i, '*.jpg'))) if os.path.isdir(i) else [i]
    s = new_session(a.model)
    BG = rgb_of(a.bg)
    STYLE = a.style
    LAYER_DIR = a.layer_dir
    BG_LIGHT = rgb_of('navy-light') if a.bg == 'navy' else rgb_of('white')
    GLOW = 0.55 if a.bg == 'navy' else 0.6
    if a.since:
        files = [f for f in files if os.path.basename(f) >= a.since]
    outs = []
    for f in files:
        out, how = make(f, s, a.out)
        outs.append(out)
        print(os.path.basename(out), how, flush=True)
    # pregled: sve nove profilne u krugu, kao na Instagramu
    from PIL import ImageDraw
    T, cols = 260, 5
    rows = (len(outs) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * T, rows * (T + 22)), 'white'); d = ImageDraw.Draw(sheet)
    mask = Image.new('L', (T, T), 0); ImageDraw.Draw(mask).ellipse((0, 0, T - 1, T - 1), fill=255)
    for i, o in enumerate(outs):
        x, y = (i % cols) * T, (i // cols) * (T + 22)
        sheet.paste(Image.open(o).resize((T, T), Image.LANCZOS), (x, y), mask)
        d.text((x + T // 2 - 6, y + T + 4), str(i + 1), fill='black')
    sheet.save(os.path.join(a.out, '_pregled.jpg'), quality=88)
    print('Pregled:', os.path.join(a.out, '_pregled.jpg'))
