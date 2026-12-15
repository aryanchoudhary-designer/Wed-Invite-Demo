"""Textures for the 3D envelope.
Envelope space = the 720x1280 photo; textures are rendered at S x that.
Every paper surface shares one cotton-paper recipe: soft mottling, fibres, fine tooth.
Channel notes (three.js): bumpMap reads R, alphaMap reads G, roughnessMap G, metalnessMap B."""
import cv2, numpy as np, os

SRC = '/home/claude/site/assets'
OUT = '/home/claude/env3d/tex'
os.makedirs(OUT, exist_ok=True)
S = 1.5
W, H = int(720 * S), int(1280 * S)


def cotton(h, w, seed):
    """returns (tone, height): tone ~ 1 +/- few %, height 0..1 surface tooth"""
    r = np.random.default_rng(seed)
    def n(sig):
        a = r.standard_normal((h, w)).astype(np.float32)
        a = cv2.GaussianBlur(a, (0, 0), sig)
        return a / (a.std() + 1e-6)
    mottle = n(70) * .010 + n(18) * .006
    tooth = n(.9) * .5 + n(2.2) * .5
    fib = np.zeros((h, w), np.float32)
    for _ in range(int(h * w / 650)):                      # short curved cotton fibres
        x, y = r.uniform(0, w), r.uniform(0, h)
        L, a, k = r.uniform(6, 34), r.uniform(0, np.pi), r.uniform(-.08, .08)
        pts = [(x + np.cos(a + k * t) * t, y + np.sin(a + k * t) * t) for t in np.linspace(0, L, 8)]
        cv2.polylines(fib, [np.int32(pts)], False, float(r.choice([-1, 1]) * r.uniform(.4, 1)), 1, cv2.LINE_AA)
    fib = cv2.GaussianBlur(fib, (0, 0), .55)
    tone = 1 + mottle + tooth * .006 + fib * .022
    for _ in range(max(1, int(h * w / 400000))):           # a few faint inclusions
        cv2.circle(tone, (int(r.uniform(0, w)), int(r.uniform(0, h))), int(r.uniform(1, 2)), .94, -1, cv2.LINE_AA)
    height = np.clip(.5 + tooth * .16 + fib * .35 + mottle * 4, 0, 1)
    return tone, height


def bgr(c):
    return np.array(c[::-1], np.float32) / 255


def save8(name, a, q=None):
    a = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    cv2.imwrite(f'{OUT}/{name}', a, [cv2.IMWRITE_JPEG_QUALITY, q] if q else [])


# ---------------- envelope flaps -------------------------------------------
photo = cv2.imread(f'{SRC}/envelope.jpg')
L = cv2.cvtColor(photo, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32)
mask = cv2.imread(f'{SRC}/pattern-mask.png', cv2.IMREAD_UNCHANGED)[..., 3]
mask = cv2.resize(mask, (720, 1280)).astype(np.float32) / 255
hp = L - cv2.GaussianBlur(L, (0, 0), 6)
reg = cv2.GaussianBlur(cv2.dilate((mask > .15).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 3)
shade = hp * reg
h = np.zeros_like(shade)
for y in range(1280):                                       # integrate relief shading towards the light
    prev = np.concatenate([[0], h[y - 1, :-1]]) if y else np.zeros(720, np.float32)
    h[y] = .9 * prev + shade[y]
h = cv2.GaussianBlur(h, (0, 0), 1.2)
h = h - cv2.GaussianBlur(h, (0, 0), 14)
h = np.clip(np.clip(h / 40, -1, 1) * reg + cv2.GaussianBlur(mask, (0, 0), 2.5) * .55, 0, 1)

up = lambda a: cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC)
shadeU, hU, maskU = up(shade), up(h), up(mask)
tone, tooth = cotton(H, W, 3)
ENV = bgr((249, 245, 238))                                 # warm ivory cotton

yy, xx = np.mgrid[0:H, 0:W] / S
regions = {
    'top': (yy < 370) & (xx > 110) & (xx < 610),
    'bottom': (yy > 900),
    'left': (xx < 300) & (yy > 230) & (yy < 1020),
    'right': (xx > 420) & (yy > 230) & (yy < 1060),
}
boxes = {'top': (0, 0, 720, 700), 'bottom': (0, 600, 720, 1280), 'left': (0, 0, 450, 1280), 'right': (226, 0, 720, 1280)}


def clean(r):
    b = cv2.dilate(((maskU > .3) & r).astype(np.uint8), np.ones((15, 15), np.uint8))
    n, l, st, _ = cv2.connectedComponentsWithStats(b)
    return np.isin(l, [i for i in range(1, n) if st[i][4] > 40000])


for k, r in regions.items():
    m = cv2.GaussianBlur(clean(r).astype(np.float32), (0, 0), 6)
    alb = ENV[None, None, :] * tone[..., None] * (1 + (shadeU * m)[..., None] * .006)
    hgt = np.clip(hU * m + (tooth - .5) * .10, 0, 1)        # relief + paper tooth
    gl = np.clip(maskU * m * 1.3, 0, 1)
    x0, y0, x1, y1 = [int(v * S) for v in boxes[k]]
    save8(f'{k}.jpg', alb[y0:y1, x0:x1], 88)
    save8(f'{k}-hg.jpg', np.dstack([np.zeros_like(hgt), gl, hgt])[y0:y1, x0:x1], 90)   # R height, G glow

# ---------------- liner: dusty blush paper, gold-foil star lattice ----------
T = 1024
lm = cv2.imread('/tmp/liner-mask.png', cv2.IMREAD_UNCHANGED)[..., 3].astype(np.float32) / 255
lt, lh = cotton(T, T, 5)
wv = np.minimum(np.arange(T), T - 1 - np.arange(T)) / (T / 2)
wgt = np.clip(np.minimum.outer(wv, wv) * 3, 0, 1)
seam = lambda a: a * wgt + np.roll(np.roll(a, T // 2, 0), T // 2, 1) * (1 - wgt)
lt, lh = seam(lt), seam(lh)
blush, gold = bgr((224, 206, 208)), bgr((206, 172, 116))
alb = blush * lt[..., None] * (1 - lm[..., None]) + gold * lm[..., None]
save8('liner.jpg', alb, 88)
lheight = np.clip(.55 + (lh - .5) * .12 - cv2.GaussianBlur(lm, (0, 0), .8) * .35, 0, 1)
save8('liner-orm.jpg', np.dstack([lm, .9 - lm * .62, lheight]), 90)           # B metal, G rough, R height

# ---------------- the invitation card ----------------------------------------
ink = cv2.imread('/tmp/card-ink.png', cv2.IMREAD_UNCHANGED)[..., 3].astype(np.float32) / 255
foil = cv2.imread('/tmp/card-foil.png', cv2.IMREAD_UNCHANGED)[..., 3].astype(np.float32) / 255
CH, CW = ink.shape
ct, ch = cotton(CH, CW, 9)
CARD, INK = bgr((250, 246, 238)), bgr((118, 90, 80))
inkv = np.clip(ink * (1 - np.clip((ch - .62) * 2.5, 0, .35)), 0, 1)      # tiny voids where the tooth is high
edge = np.clip(cv2.GaussianBlur(ink, (0, 0), 1.6) - ink, 0, 1)            # ink squeeze at the impression edge
halo = np.clip(cv2.GaussianBlur(foil, (0, 0), 2.2) - foil, 0, 1)          # foil plate presses the paper
alb = CARD * ct[..., None] * (1 - inkv[..., None]) + INK * inkv[..., None]
alb = alb * (1 - edge[..., None] * .06) * (1 - halo[..., None] * .06)
save8('card.jpg', alb, 90)
press = cv2.GaussianBlur(np.maximum(ink, foil), (0, 0), 1.3)
save8('card-h.jpg', .62 + (ch - .5) * .22 - press * .5, 90)
fc = cotton(CH, CW, 13)[1]
save8('card-foil.jpg', np.dstack([np.zeros_like(foil), foil, np.clip(foil * .55 + (fc - .5) * .25, 0, 1)]), 93)  # G alpha, R crinkle
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(f'{OUT}/{f}') // 1024, 'KB')
