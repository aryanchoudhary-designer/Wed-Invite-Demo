"""Cuts the photographed envelope into its four real flaps for a CSS-3D opening.
- every visible pixel comes from the photograph
- the photo's fixed light (fold shadows, vignette) is flattened per flap so live shadows can move
- paper that the photo never shows (under the other flaps / the seal) is filled with matched grain
Outputs (envelope space 720x1280, written at S x):
  flap-<k>.jpg, seal.webp, and polygons printed for the CSS."""
import cv2, numpy as np, os, json

SRC = '/home/claude/site/assets'
OUT = '/home/claude/site/assets/env'
os.makedirs(OUT, exist_ok=True)
S = 1.25
W, H = int(720 * S), int(1280 * S)

photo = cv2.imread(f'{SRC}/envelope.jpg').astype(np.float32)

# fold lines measured on the photograph (Hough), extended to the frame
LEFT = [(0, 0), (32, 0), (385, 642), (33, 1280), (0, 1280)]
RIGHT = [(688, 0), (720, 0), (720, 1280), (684, 1280), (316, 643)]
TOP = [(0, 0), (720, 0), (356, 600)]
BOTTOM = [(0, 1280), (720, 1280), (356, 690)]
SEAL = (338, 644, 124)


def poly_mask(p, s=1.0, w=720, h=1280):
    m = np.zeros((int(h * s), int(w * s)), np.uint8)
    cv2.fillPoly(m, [np.int32(np.array(p) * s)], 255, cv2.LINE_AA)
    return m.astype(np.float32) / 255


mL, mR, mT, mB = (poly_mask(p) for p in (LEFT, RIGHT, TOP, BOTTOM))
yy, xx = np.mgrid[0:1280, 0:720]
photo8 = photo.astype(np.uint8)
# the real wax seal, cut out with GrabCut seeded by its circle
p8 = photo8
gm = np.full((1280, 720), cv2.GC_BGD, np.uint8)
cv2.circle(gm, SEAL[:2], SEAL[2] + 22, cv2.GC_PR_BGD, -1)
cv2.circle(gm, SEAL[:2], SEAL[2] + 4, cv2.GC_PR_FGD, -1)
cv2.circle(gm, SEAL[:2], SEAL[2] - 22, cv2.GC_FGD, -1)
bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(p8, gm, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
a = np.where((gm == cv2.GC_FGD) | (gm == cv2.GC_PR_FGD), 1, 0).astype(np.float32)
a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
n, l, st, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8))
a = (l == 1 + np.argmax(st[1:, 4])).astype(np.float32)
a = cv2.GaussianBlur(a, (0, 0), 1.1)
mSeal = cv2.dilate((a > .3).astype(np.uint8), np.ones((13, 13), np.uint8)).astype(np.float32)
vis = {
    'left': mL * (1 - mSeal),
    'right': mR * (1 - mL) * (1 - mSeal),
    'top': mT * (1 - mL) * (1 - mR) * (1 - mSeal),
    'bottom': mB * (1 - mL) * (1 - mR) * (1 - mSeal),
}

# matched paper grain: detail statistics measured on flattened, flower-free paper
pm = cv2.resize(cv2.imread(f'{SRC}/pattern-mask.png', cv2.IMREAD_UNCHANGED)[..., 3], (720, 1280)).astype(np.float32) / 255
flowers = cv2.dilate((pm > .1).astype(np.uint8), np.ones((21, 21), np.uint8)).astype(np.float32)


def flatten(region):
    """photo / local mean inside region only: keeps emboss + grain, drops the photo's broad light"""
    r = cv2.erode((region > .5).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
    num = cv2.GaussianBlur(photo * r[..., None], (0, 0), 22)
    den = cv2.GaussianBlur(r, (0, 0), 22)[..., None] + 1e-4
    return photo / np.maximum(num / den, 1), r


# target paper colour = the photo's own paper, lit evenly
paper_area = (vis['left'] > .5) & (flowers < .5)
TARGET = np.median(photo[paper_area], 0)            # BGR
rng = np.random.default_rng(4)


def grain(h, w, amp):
    a = rng.standard_normal((h, w)).astype(np.float32)
    f = cv2.GaussianBlur(a, (0, 0), .8) * .6 + cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), 2.5) * 1.4
    fib = cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), sigmaX=5, sigmaY=.8)
    f = f + fib * 1.2
    return f / f.std() * amp


ratio_all, _ = flatten(np.ones((1280, 720), np.float32))
clean = (paper_area & (mSeal < .5)).astype(np.uint8)
P = 96
cand = cv2.erode(clean, np.ones((P + 9, P + 9), np.uint8))
cy, cx = np.where(cand > 0)
ok = (cy - P // 2 >= 0) & (cx - P // 2 >= 0) & (cy + P // 2 < 1280) & (cx + P // 2 < 720)
cy, cx = cy[ok] - P // 2, cx[ok] - P // 2
print('paper patches available', len(cy))
def real_paper():
    acc = np.zeros((1280 + 2 * P, 720 + 2 * P, 3), np.float32); wsum = np.zeros((1280 + 2 * P, 720 + 2 * P, 1), np.float32)
    ramp = np.clip(np.minimum(np.arange(P), P - 1 - np.arange(P)) / 12, 0, 1)
    wt = np.outer(ramp, ramp)[..., None].astype(np.float32) + 1e-4
    for y in range(0, 1280 + P, P - 14):
        for x in range(0, 720 + P, P - 14):
            i = rng.integers(len(cy)); patch = ratio_all[cy[i]:cy[i] + P, cx[i]:cx[i] + P]
            patch = patch / patch.reshape(-1, 3).mean(0)
            acc[y:y + P, x:x + P] += patch * wt; wsum[y:y + P, x:x + P] += wt
    out = (acc / wsum)[P // 2:P // 2 + 1280, P // 2:P // 2 + 720]
    lo = cv2.GaussianBlur(out, (0, 0), 8)
    return 1 + (out - lo) * 1.05                 # keep only the grain, at its real strength, on an even tone
polys = {'left': LEFT, 'right': RIGHT, 'top': TOP, 'bottom': BOTTOM}
for k, region in vis.items():
    ratio, r = flatten(region)
    # pull the visible area in a few px from upper flaps so no contact shadow stays printed on it
    keep = cv2.erode((region > .5).astype(np.uint8), np.ones((9, 9) if k != 'left' else (1, 1), np.uint8)).astype(np.float32)
    keep = cv2.GaussianBlur(keep, (0, 0), 1.5)[..., None]
    fill = real_paper()
    img = (ratio * keep + fill * (1 - keep)) * TARGET[None, None, :]
    img = cv2.resize(img, (W, H), interpolation=cv2.INTER_CUBIC)
    img = cv2.addWeighted(img, 1.35, cv2.GaussianBlur(img, (0, 0), 1.2), -.35, 0)   # gentle sharpening after upscaling
    cv2.imwrite(f'{OUT}/flap-{k}.jpg', np.clip(img, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])

x0, y0, R = SEAL[0] - 150, SEAL[1] - 150, 300
crop = photo8[y0:y0 + R, x0:x0 + R]
al = (a[y0:y0 + R, x0:x0 + R] * 255).astype(np.uint8)
big = lambda im: cv2.resize(im, (int(R * S * 1.4), int(R * S * 1.4)), interpolation=cv2.INTER_CUBIC)
seal = np.dstack([big(crop), big(al)])
cv2.imwrite(f'{OUT}/seal.webp', seal, [cv2.IMWRITE_WEBP_QUALITY, 92])
ys, xs = np.where(al > 128)
print('seal bbox in crop', xs.min(), xs.max(), ys.min(), ys.max(), 'crop origin', x0, y0, 'size', R)
cv2.imwrite('/tmp/sealcut.png', np.dstack([crop, al]))
json.dump({k: v for k, v in polys.items()} | {'sealBox': [x0, y0, R]}, open(f'{OUT}/geometry.json', 'w'))
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(f'{OUT}/{f}') // 1024, 'KB')
