"""Conservation deck art: an empty river (../../art/river.jpg) plus the eagle, heron and eggs as separate pictures, so they can come back one by one,
and objects out of sheets/playground-conservation.jpg. The scene's own fish float on top of the water, so they are painted out and the app draws obj-fish under it.
Run: python3 cutouts8.py"""
import cv2, numpy as np
from PIL import Image, ImageDraw
from cutouts4 import cut, H, FILL, ses
from rembg import remove
OUT = H + '/../../art/'
im = Image.open(H + '/sheets/playground-river-scene.jpg').convert('RGB'); a = np.asarray(im).copy(); src = a.copy()
def poly(shapes, k=1, off=(0, 0), size=(1024, 1024)):
    m = Image.new('L', (size[0] * k, size[1] * k)); d = ImageDraw.Draw(m)
    for t, *v in shapes:
        v = [(q - off[i % 2]) * k for i, q in enumerate(v)]
        d.polygon(v, fill=255) if t == 'p' else d.ellipse(v, fill=255) if t == 'e' else d.line(v[:-1] if len(v) % 2 else v, fill=255, width=3 * k)
    return np.asarray(m)
PARTS = {  # box, then pieces the cut-out model misses
 'fly': ((440, 70, 920, 398), [('p', 722, 322, 804, 324, 802, 340, 797, 356, 786, 369, 762, 374, 738, 362, 726, 345)]),
 'heron': ((362, 530, 506, 724), [('l', 447, 664, 444, 690, 443, 711), ('l', 443, 711, 427, 710), ('l', 461, 664, 462, 690, 461, 714), ('l', 461, 714, 443, 715)]),
 'eggs': ((268, 312, 350, 352), [('p', 276, 349, 275, 332, 279, 321, 286, 318, 293, 323, 296, 330, 299, 321, 306, 317, 313, 322, 316, 328, 321, 319, 328, 318, 336, 323, 341, 334, 341, 349)])}
for n, (b, extra) in PARTS.items():
    x0, y0, x1, y1 = b; k = 2 if n == 'fly' else 3; big = im.crop(b).resize(((x1 - x0) * k, (y1 - y0) * k), Image.LANCZOS)
    m = np.zeros((big.height, big.width)) if n == 'eggs' else np.clip((np.asarray(remove(big, session=ses, only_mask=True)).astype(float) / 255 - .35) / .4, 0, 1)
    m = np.maximum(m, cv2.GaussianBlur(poly(extra, k, (x0, y0), (x1 - x0, y1 - y0)), (0, 0), k * .5) / 255); p = np.asarray(big).astype(float)
    if n == 'fly':                                                             # the far wing picked up green from the hills: make it brown
        g = (p[..., 1] > p[..., 0] + 4) & (p[..., 1] > p[..., 2] + 12) & (np.arange(p.shape[1])[None] < 2 * 135); lum = p.mean(-1, keepdims=True); p = np.where(g[..., None], lum * np.array([1.25, .95, .75]), p)
    o = Image.fromarray(np.dstack([p.clip(0, 255), m * 255]).astype('uint8'), 'RGBA'); o.save(f'{OUT}/river-{n}.webp', quality=88)
    if n != 'eggs': PARTS[n] = (b, cv2.dilate((cv2.resize(m, (x1 - x0, y1 - y0)) > .1).astype('uint8') * 255, np.ones((11, 11), 'uint8')))
def fill(mask, r=9, tex=0):
    global a
    a = cv2.inpaint(a, mask, r, cv2.INPAINT_TELEA); w = cv2.GaussianBlur((mask > 0).astype('float32'), (0, 0), 4)[..., None]
    s = cv2.GaussianBlur(a, (0, 0), 7).astype(float)
    if tex: t = cv2.GaussianBlur(np.random.default_rng(4).normal(0, 1, a.shape[:2]).astype('float32'), (0, 0), sigmaX=15, sigmaY=2); s += (t / t.std() * tex)[..., None]
    a = (a * (1 - w) + s * w).clip(0, 255).astype('uint8')
for n in ('fly', 'heron'):
    m = np.zeros((1024, 1024), 'uint8'); x0, y0, x1, y1 = PARTS[n][0]; m[y0:y1, x0:x1] = PARTS[n][1]; fill(m)
fill(poly([('p', 418, 660, 474, 660, 474, 721, 418, 721)]))                    # heron's feet
fill(poly([('e', 655, 612, 790, 732), ('e', 502, 706, 660, 804), ('e', 596, 792, 872, 938), ('p', 398, 768, 506, 762, 500, 806, 470, 850, 440, 905, 396, 905, 412, 850)]), 9, 7)   # fish, ripples, heron's reflection
new = src.copy(); new[310:342, 270:347] = src[280:312, 270:347]                 # trunk and sky from just above, where the eggs stood
hollow = cv2.GaussianBlur(poly([('e', 274, 333, 343, 351)]), (0, 0), 1.2)[..., None] / 255; new = (new * (1 - hollow) + np.array([58, 36, 22]) * hollow)
w = cv2.GaussianBlur(poly([('p', 271, 312, 346, 312, 346, 337, 342, 343, 325, 349, 292, 349, 275, 343, 271, 337)]), (0, 0), 1)[..., None] / 255; a = (a * (1 - w) + new * w).astype('uint8')
Image.fromarray(a).crop((0, 70, 1024, 930)).resize((1280, 1075), Image.LANCZOS).save(OUT + 'river.jpg', quality=88)
im = Image.open(H + '/sheets/playground-conservation.jpg').convert('RGB')
FILL['eagle'] = [('p', 128, 402, 200, 393, 262, 394, 342, 387, 343, 409, 262, 413, 200, 416, 128, 432), ('p', 204, 411, 262, 411, 262, 452, 250, 464, 232, 470, 214, 460, 204, 448)]
FILL['fish'] = [('p', 296, 697, 318, 678, 342, 660, 343, 672, 331, 710, 342, 758, 338, 762, 318, 742, 296, 724)]
FILL['binoculars'] = [('p', 780, 668, 795, 662, 815, 662, 830, 668, 830, 716, 815, 730, 795, 730, 780, 716)]
JOBS = {'eagle': (128, 186, 356, 480), 'nest': (376, 264, 646, 454), 'fish': (90, 622, 356, 806), 'seedling': (380, 600, 644, 850), 'binoculars': (684, 606, 928, 824)}
for n, b in JOBS.items(): cut(im, b, n).save(f'{OUT}/obj-{n}.webp', quality=88)
e = im.crop((672, 180, 938, 446)).resize((440, 440), Image.LANCZOS).convert('RGBA'); Y, X = np.mgrid[:440, :440]; r = np.hypot(X - 219, Y - 219)   # the ozone bubble is a circle, so cut it as one
e.putalpha(Image.fromarray((np.clip(206 - r, 0, 1) * 255).astype('uint8'))); e.save(OUT + 'obj-ozone.webp', quality=88)
