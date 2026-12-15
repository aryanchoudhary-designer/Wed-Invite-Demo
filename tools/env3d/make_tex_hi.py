"""High-resolution flap materials for the offline render (2x the photo):
clean ivory cotton (fibres, tooth) + the roses as true embossed relief (height map), crisp cut outline.
Writes r/h-<k>.jpg (albedo), r/hb-<k>.jpg (height), r/hm-<k>.png (outline alpha), cropped to each flap's box."""
import cv2, numpy as np, sys
sys.path.insert(0, '/home/claude/env3d')
SRC = '/home/claude/site/assets'
R = '/home/claude/env3d/r'
S = 2.0
W, H = int(720 * S), int(1280 * S)

def cotton(h, w, seed):
    r = np.random.default_rng(seed)
    def n(sig):
        a = cv2.GaussianBlur(r.standard_normal((h, w)).astype(np.float32), (0, 0), sig)
        return a / (a.std() + 1e-6)
    mottle = n(90) * .008 + n(24) * .005
    tooth = n(1.1) * .5 + n(2.8) * .5
    fib = np.zeros((h, w), np.float32)
    for _ in range(int(h * w / 900)):
        x, y = r.uniform(0, w), r.uniform(0, h)
        L, a, k = r.uniform(10, 46), r.uniform(0, np.pi), r.uniform(-.06, .06)
        pts = [(x + np.cos(a + k * t) * t, y + np.sin(a + k * t) * t) for t in np.linspace(0, L, 9)]
        cv2.polylines(fib, [np.int32(pts)], False, float(r.choice([-1, 1]) * r.uniform(.4, 1)), 1, cv2.LINE_AA)
    fib = cv2.GaussianBlur(fib, (0, 0), .6)
    tone = 1 + mottle + tooth * .004 + fib * .014
    height = np.clip(.5 + tooth * .12 + fib * .25 + mottle * 3, 0, 1)
    return tone, height

# emboss relief from the photograph (integrated shading -> height), as in make_tex.py
photo = cv2.imread(f'{SRC}/envelope.jpg')
L = cv2.cvtColor(photo, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32)
mask = cv2.resize(cv2.imread(f'{SRC}/pattern-mask.png', cv2.IMREAD_UNCHANGED)[..., 3], (720, 1280)).astype(np.float32) / 255
hp = L - cv2.GaussianBlur(L, (0, 0), 6)
reg = cv2.GaussianBlur(cv2.dilate((mask > .15).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 3)
# raised plateau (the motif) with rounded shoulders + the photo's fine inner detail as small modulation
plateau = cv2.GaussianBlur(np.clip((mask - .25) / .5, 0, 1), (0, 0), 1.3)
detail = np.clip(hp / 55, -.35, .35) * cv2.GaussianBlur(reg, (0, 0), 1)
h = np.clip(plateau * .62 + detail * .55 + .0, 0, 1)
hU = cv2.resize(h, (W, H), interpolation=cv2.INTER_CUBIC)
hU = np.clip(hU + (hU - cv2.GaussianBlur(hU, (0, 0), 2)) * .35, 0, 1)        # crisper relief edges after upscaling
maskU = cv2.resize(mask, (W, H), interpolation=cv2.INTER_CUBIC)

tone, tooth = cotton(H, W, 21)
IVORY = np.array([236, 243, 248], np.float32) / 255          # BGR of warm ivory cotton

P = {'left': [(0, 0), (32, 0), (385, 642), (33, 1280), (0, 1280)],
     'right': [(688, 0), (720, 0), (720, 1280), (684, 1280), (316, 643)],
     'top': [(0, 0), (720, 0), (356, 600)],
     'bottom': [(0, 1280), (720, 1280), (356, 690)]}
yy, xx = np.mgrid[0:H, 0:W] / S
regions = {'top': (yy < 370) & (xx > 110) & (xx < 610), 'bottom': (yy > 900),
           'left': (xx < 300) & (yy > 230) & (yy < 1020), 'right': (xx > 420) & (yy > 230) & (yy < 1060)}
for k, pts in P.items():
    r = regions[k].astype(np.uint8)
    b = cv2.dilate(((maskU > .3) & (r > 0)).astype(np.uint8), np.ones((25, 25), np.uint8))
    n, l, st, _ = cv2.connectedComponentsWithStats(b)
    keep = np.isin(l, [i for i in range(1, n) if st[i][4] > 160000]).astype(np.float32)
    keep = cv2.GaussianBlur(keep, (0, 0), 8)
    height = np.clip(hU * keep + (tooth - .5) * .07, 0, 1)
    alb = IVORY[None, None, :] * tone[..., None]
    alb *= (1 - (cv2.GaussianBlur(hU * keep, (0, 0), 3) - hU * keep)[..., None] * .05)   # faint dirt-free AO in the relief recesses
    pts = np.array(pts, np.float32)
    x0, y0 = pts.min(0); x1, y1 = pts.max(0)
    X0, Y0, X1, Y1 = [int(round(v * S)) for v in (x0, y0, x1, y1)]
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.int32(np.round(pts * S * 8))], 255, cv2.LINE_AA, shift=3)
    cv2.imwrite(f'{R}/h-{k}.jpg', np.clip(alb[Y0:Y1, X0:X1] * 255, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
    cv2.imwrite(f'{R}/hb-{k}.jpg', (height[Y0:Y1, X0:X1] * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 94])
    cv2.imwrite(f'{R}/hm-{k}.png', m[Y0:Y1, X0:X1])
    print(k, (X1 - X0, Y1 - Y0))
