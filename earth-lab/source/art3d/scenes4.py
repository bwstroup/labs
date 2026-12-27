"""Repairs the seven Soil Clock scenes and the farm scene. Run: python3 scenes4.py   (reads sheets/playground-*.png, writes ../../art/*.jpg)"""
import os, cv2, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '../../art/')
rd = lambda n: cv2.imread(f'{H}/sheets/playground-{n}.png')
def wr(n, im): cv2.imwrite(OUT + n + '.jpg', np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
Y, X = np.mgrid[0:736, 0:1312].astype(np.float32)
def rows(im, x0, x1, y0, y1, soft=5):  # rebuild a box row by row from what is on each side of it, with soft edges
    a = im[y0:y1, x0-6:x0].mean(1); b = im[y0:y1, x1:x1+6].mean(1) if x1 < 1306 else a; t = np.linspace(0, 1, x1 - x0)[None, :, None]
    new = im.copy(); new[y0:y1, x0:x1] = cv2.GaussianBlur(a[:, None] * (1 - t) + b[:, None] * t, (0, 0), 3)
    m = np.zeros(im.shape[:2], np.float32); m[y0:y1, x0:x1] = 1; m = cv2.GaussianBlur(m, (0, 0), soft / 2)[..., None]
    return new * m + im * (1 - m)
F = lambda n: rd(n).astype(np.float32)

# 1 bare rock: the ground came back as paving stones; make it one worn sheet of rock
im = F('clock-1'); yy = np.clip((Y - 530) / 206, 0, 1)
r = np.random.default_rng(4); noise = sum(cv2.resize(r.normal(0, 1, (h, w)).astype(np.float32), (1312, 206), interpolation=cv2.INTER_CUBIC) * a for h, w, a in [(3, 5, 6), (5, 11, 3)])
base = im[540:736].reshape(-1, 3).mean(0); g = np.zeros_like(im); g[530:] = base * (1.02 - .16 * yy[530:, :, None]) + noise[..., None]
m = np.clip((Y - 529) / 3, 0, 1)[..., None]; wr('clock-1', g * m + im * (1 - m))

# 2 cracking: there is no soil yet, so brown ground and hills become gray rock; the loose stick goes
im = F('clock-2'); new = im.copy(); new[650:677, 1112:] = im[623:650, 1112:][::-1]; new[677:700, 1112:] = im[700:723, 1112:][::-1]
m = np.zeros(im.shape[:2], np.float32); m[652:698, 1114:] = 1; m = cv2.GaussianBlur(m, (0, 0), 2)[..., None]; im = new * m + im * (1 - m)
im = rows(im, 60, 186, 668, 706)
gray = im.mean(2, keepdims=True) * np.array([1.03, 1.0, .98], np.float32)
warm = np.clip((im[..., 2] - im[..., 0] - 4) / 14, 0, 1); warm[:430] = 0
m = cv2.GaussianBlur(warm, (0, 0), 2)[..., None]; wr('clock-2', gray * m + im * (1 - m))

for n in (3, 4, 5): wr(f'clock-{n}', F(f'clock-{n}'))
wr('clock-6', rows(F('clock-6'), 1112, 1312, 652, 688))        # the loose stick goes
# 7 protecting soil: same three layers as scene 5, so the extra brown layer becomes scene 5's rock
im, five = F('clock-7'), F('clock-5'); rock = five[600:].copy()
tree = rock[:, 920:1130]; rock[:, 920:1130] = rock[:, 240:450][:, ::-1]    # without scene 5's tree roots
for x in (920, 1130): rock[:, x-14:x+14] = cv2.GaussianBlur(rock, (0, 0), 6)[:, x-14:x+14]
m = np.clip((Y - 601) / 3, 0, 1)[..., None]; full = im.copy(); full[600:] = rock; wr('clock-7', full * m + im * (1 - m))

# farm: white pails landed on the apple trees; one lifelike cow and a log cabin nobody asked for
im = F('farm'); im = rows(im, 22, 180, 416, 526); im = rows(im, 380, 468, 426, 490)
u8 = im.clip(0, 255).astype(np.uint8); hsv = cv2.cvtColor(u8, cv2.COLOR_BGR2HSV); mask = np.zeros(u8.shape[:2], np.uint8); at = []
for x0, x1, y0, y1 in [(58, 96, 561, 600), (143, 180, 548, 587), (320, 355, 549, 587), (38, 76, 647, 687), (335, 373, 642, 683), (98, 138, 716, 736)]:
    w = ((hsv[y0:y1, x0:x1, 1] < 95) & (hsv[y0:y1, x0:x1, 2] > 110)).astype(np.uint8); c = cv2.convexHull(np.argwhere(w)[:, ::-1].astype(np.int32) + [x0, y0]); cv2.fillConvexPoly(mask, c, 255); at.append(((x0 + x1) // 2, (y0 + y1) // 2))
red = np.zeros_like(mask); lab = (((hsv[..., 0] < 9) | (hsv[..., 0] > 172)) & (hsv[..., 1] > 120)).astype(np.uint8); lab[mask > 0] = 0
crowns = [(87, 588, 42), (172, 577, 42), (346, 577, 42), (69, 675, 42), (364, 670, 42), (130, 745, 44)]
near = np.zeros_like(mask); [cv2.circle(near, (x, y), q, 1, -1) for x, y, q in crowns]; lab &= near
k, _, stats, cen = cv2.connectedComponentsWithStats(lab); at = [(x, y) for x, y in at[:5]] + [tuple(cen[i]) for i in range(1, k) if stats[i, 4] > 45]
mask |= lab * 255                      # clear every apple on those trees too, so no red smears into the patch, then put them back
im = cv2.inpaint(u8, cv2.dilate(mask, np.ones((7, 7), np.uint8)), 9, cv2.INPAINT_TELEA).astype(np.float32)
for x, y in at:
    d = np.hypot(X - x, Y - y); lit = np.clip(1 - np.hypot(X - x + 2, Y - y + 2) / 9, 0, 1)[..., None]
    sh = np.clip(1 - np.hypot(X - x - 1.5, Y - y - 2.5) / 9, 0, 1)[..., None]; im = im * (1 - .35 * sh); a = np.clip(6.2 - d, 0, 1)[..., None]
    im = (np.array([46, 58, 190], np.float32) + lit * np.array([44, 48, 40], np.float32)) * a + im * (1 - a)
for x, y in [(412, 527), (488, 545), (593, 535), (701, 552)]:   # the cows came back without faces
    for dx, dy, r, c in [(-2, -2, 1.7, (32, 36, 42)), (-5, 3, 2.8, (166, 179, 233))]:
        a = np.clip(r - np.hypot(X - x - dx, Y - y - dy) + .5, 0, 1)[..., None]; im = np.array(c, np.float32) * a + im * (1 - a)
wr('farm', im)
