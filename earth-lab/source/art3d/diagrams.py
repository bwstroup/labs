"""Repairs the six Playground diagram scenes. Run: python3 diagrams.py   (reads sheets/playground-*.png, writes ../../art/*.jpg)
Labels, arrows, gas dots and tap rings are drawn by the app on top, so they stay exact."""
import os, cv2, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '../../art/')
rd = lambda n: cv2.imread(f'{H}/sheets/playground-{n}.png')
def wr(n, im): cv2.imwrite(OUT + n + '.jpg', np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
Y, X = np.mgrid[0:736, 0:1312].astype(np.float32)
def disc(cx, cy, r, soft=2.): return np.clip((r - np.hypot(X - cx, Y - cy)) / soft + .5, 0, 1)[..., None]
def rows(im, x0, x1, y0, y1):          # rebuild a box row by row from what is on each side of it
    a = im[y0:y1, x0-4:x0].mean(1); b = im[y0:y1, x1:x1+4].mean(1); t = np.linspace(0, 1, x1 - x0)[None, :, None]
    im[y0:y1, x0:x1] = a[:, None] * (1 - t) + b[:, None] * t

# bean roots
im = rd('roots').astype(np.float32)
rows(im, 138, 290, 336, 408)           # the fallen leaf came back as a bean seed
rows(im, 666, 703, 322, 397)           # loose bit of tendril, not joined to the stem
ball = im[616:662, 587:633].copy(); m = (disc(609, 638, 21, 1) > 0).astype(np.uint8)[..., 0] * 255
im = cv2.inpaint(im.astype(np.uint8), m, 5, cv2.INPAINT_TELEA).astype(np.float32)
bx, by = 588, 632; w = disc(bx, by, 16.5)[by-22:by+24, bx-22:bx+24]; im[by-22:by+24, bx-22:bx+24] = ball * w + im[by-22:by+24, bx-22:bx+24] * (1 - w)  # floating bump moved onto its root
hsv = cv2.cvtColor(im.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)   # fallen leaves are dead leaves: green to autumn brown
g = ((hsv[..., 0] > 28) & (hsv[..., 0] < 85) & (hsv[..., 1] > 60))
box = ((X > 328) & (X < 538) & (Y > 326) & (Y < 389)) | ((X > 742) & (X < 1092) & (Y > 288) & (Y < 389)) | ((X > 878) & (X < 978) & (Y > 360) & (Y < 404))
m = cv2.GaussianBlur((g & box).astype(np.float32), (0, 0), .8)[..., None]
n = hsv.copy(); n[..., 0] = 13 + 6 * np.sin(X / 23. + Y / 11.); n[..., 1] = np.clip(hsv[..., 1] * 1.15, 0, 215); n[..., 2] = hsv[..., 2] * .98
im = cv2.cvtColor(n.clip(0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32) * m + im * (1 - m)
# a working bump is pink inside: a clean pink window, with the bacteria put back as soft rods
d = disc(1017, 571, 88, 3); r = np.hypot(X - 1017, Y - 571); lit = np.clip((X - 1017 + Y - 571) / 250. + .5, 0, 1)[..., None]
win = np.array([186, 184, 244], np.float32) * (.86 + .14 * lit) * (1 - .18 * np.clip((r - 66) / 22., 0, 1)[..., None])
for x, y, a in [(966, 526, 20), (1018, 502, -30), (1074, 534, 60), (980, 600, -10), (1044, 612, 40), (1010, 556, 80), (1070, 594, -50), (952, 566, 70), (1040, 566, 15), (1006, 634, 5)]:
    t = np.radians(a); u = (X - x) * np.cos(t) + (Y - y) * np.sin(t); v = -(X - x) * np.sin(t) + (Y - y) * np.cos(t)
    dist = np.hypot(np.maximum(np.abs(u) - 10, 0), v); sh = np.hypot(np.maximum(np.abs(u - 3) - 10, 0), v - 4)
    win = win * (1 - .3 * np.clip((11 - sh) / 6., 0, 1)[..., None])
    glow = np.clip(1 - np.hypot(np.maximum(np.abs(u) - 10, 0), Y - y + 3) / 9., 0, 1)[..., None]
    c = np.clip((7.5 - dist) / 1.5 + .5, 0, 1)[..., None]; win = (np.array([40, 84, 172], np.float32) + glow * np.array([46, 56, 50], np.float32)) * c + win * (1 - c)
wr('roots', win * d + im * (1 - d))

wr('greenhouse', rd('greenhouse'))

# soil core, and a copy without the broken-rock layer for the first level
im = rd('soil-core'); wr('soil-core', im)
k = (736 - 84) / (736 - 84 - 126); parts = [im[:84]]; y = 84.
for a, b in ((84, 147), (147, 296), (296, 462), (588, 736)):
    y2 = y + (b - a) * k; parts.append(cv2.resize(im[a:b], (1312, round(y2) - round(y)), interpolation=cv2.INTER_CUBIC)); y = y2
wr('soil-core-4', np.vstack(parts))

# hand lens: the worm tunnel came back as a shiny button; make it a hole
im = rd('spoon-10').astype(np.float32); r = np.hypot(X - 460, Y - 394); d = disc(460, 394, 107, 3)
shade = np.clip((X - 460 + Y - 394) / 210. * .5 + .5, 0, 1)[..., None] * np.clip(r / 107., 0, 1)[..., None] ** 2
for cx, cy, rx, ry in ((680, 306, 39, 27), (775, 290, 21, 17), (616, 345, 15, 13), (920, 441, 18, 14), (748, 507, 26, 17)):   # air spaces came back as white pebbles; make them hollows
    q = np.hypot((X - cx) / rx, (Y - cy) / ry); c = np.clip((1 - q) * min(rx, ry) / 1.5 + .5, 0, 1)[..., None]
    k = np.clip(((X - cx) / rx + (Y - cy) / ry) * .42 + .5 - .25 * np.clip(q - .6, 0, 1), 0, 1)[..., None]
    halo = np.clip((1.5 - q) / .5, 0, 1)[..., None] * (1 - c); im = im * (1 - halo) + np.array([64, 96, 136], np.float32) * halo   # no shadow outside a hole
    im = (np.array([52, 74, 98], np.float32) * (1 - k) + np.array([222, 232, 236], np.float32) * k) * c + im * (1 - c)
wr('spoon-10', (np.array([14, 18, 26], np.float32) + shade * np.array([34, 48, 72], np.float32)) * d + im * (1 - d))
wr('spoon-100', rd('spoon-100')); wr('spoon-1000', rd('spoon-1000'))
