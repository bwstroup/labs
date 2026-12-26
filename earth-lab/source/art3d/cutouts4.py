"""Cuts single objects out of the Playground sheets for the farm deck and the carbon trail, writes ../../art/*.webp.
Needs rembg with the isnet-general-use model (pip install rembg onnxruntime). Run: python3 cutouts4.py"""
import os, sys, numpy as np
from PIL import Image, ImageDraw
import cv2
from scipy import ndimage as nd
from rembg import new_session, remove
H = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else H + '/../../art/'
ses = new_session('isnet-general-use')
T, F, C = 'apple-trees-and-bee', 'finishing-touches', 'carbon-stops'
JOBS = {  # name: sheet, box around one object
 'tree-open': (T, 80, 135, 350, 470), 'tree-buds': (T, 385, 150, 640, 470), 'tree-fallen': (T, 670, 150, 935, 480),
 'tree-apples': (T, 90, 555, 350, 870), 'bee': (T, 365, 580, 655, 855), 'sprout': (T, 670, 555, 945, 870),
 'leaf': (F, 95, 195, 345, 440), 'air': (F, 335, 170, 665, 450), 'barn': (F, 670, 210, 940, 445),
 'land': (F, 90, 630, 352, 815), 'clipboard': (F, 410, 575, 625, 835), 'bulb': (F, 700, 585, 910, 840),
 'ocean': (C, 110, 170, 352, 385), 'you': (C, 415, 115, 620, 425), 'rabbit': (C, 160, 535, 350, 775), 'fossil': (C, 50, 975, 342, 1165), 'engine': (C, 385, 980, 620, 1150)}
# parts the model missed, in sheet pixels: e = ellipse box, p = polygon
FILL = {'bee': [('e', 443, 658, 637, 790)],
 'clipboard': [('r', 425, 610, 580, 818)],
 'land': [('p', 107, 768, 122, 742, 160, 744, 158, 803, 107, 803), ('p', 161, 747, 176, 712, 230, 714, 231, 803, 161, 803)],
 'tree-apples': [('p', 206, 725, 236, 725, 239, 832, 203, 832), ('e', 111, 817, 328, 852)],
 'tree-buds': [('e', 404, 415, 622, 453)],
 'tree-fallen': [('p', 793, 325, 822, 325, 825, 432, 791, 432), ('e', 697, 415, 915, 453)]}
def tidy(im, name):
    if name == 'tree-buds':        # petals on the grass, but these flowers have not opened yet
        a = np.asarray(im).copy(); y, x = 412, 400; q = a[y:455, x:625].astype(int); m = (q[..., 0] > q[..., 1] - 6) & (q[..., 2] > 95)
        m &= ~((np.arange(x, 625)[None] > 494) & (np.arange(x, 625)[None] < 534) & (np.arange(y, 455)[:, None] < 432))
        a[y:455, x:625] = cv2.inpaint(a[y:455, x:625], nd.binary_dilation(m, iterations=3).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA); im = Image.fromarray(a)
    if name == 'bee':              # the pollen on its back leg went missing
        a = np.asarray(im).astype(float); Y, X = np.mgrid[:a.shape[0], :a.shape[1]]; cx, cy, R = 556, 798, 17
        d = np.hypot(X - cx, Y - cy); li = np.clip(1.15 - np.hypot(X - cx + 6, Y - cy + 7) / 44, .6, 1.15)[..., None]; w = np.clip(R - d, 0, 1)[..., None]
        im = Image.fromarray((np.array([250, 196, 60]) * li * w + a * (1 - w)).clip(0, 255).astype('uint8'))
    return im

def cut(im, box, name):
    x0, y0, x1, y1 = box; c = im.crop(box); k = 3
    a = np.asarray(remove(c.resize((c.width * k, c.height * k), Image.LANCZOS), session=ses, only_mask=True)).astype(float) / 255
    a = np.clip((a - .35) / .4, 0, 1); m = Image.new('L', (c.width * k, c.height * k)); dr = ImageDraw.Draw(m)
    for kind, *v in FILL.get(name, []) + ([('e', 539, 781, 573, 815)] if name == 'bee' else []):
        v = [(q - (x0, y0)[i % 2]) * k for i, q in enumerate(v)]
        dr.ellipse(v, fill=255) if kind == 'e' else dr.rounded_rectangle(v, 30, fill=255) if kind == 'r' else dr.polygon(v, fill=255)
    if name == 'you': q = np.asarray(c.resize(m.size, Image.LANCZOS)).astype(int); a = np.maximum(a, nd.binary_opening(q.max(2) - q.min(2) > 45, iterations=2))   # the waving hand
    a = np.maximum(a, nd.gaussian_filter(np.asarray(m).astype(float) / 255, 1.2)); lab, n = nd.label(a > .1); s = nd.sum(a, lab, range(1, n + 1))
    a *= np.isin(lab, [i + 1 for i, v in enumerate(s) if v > max(s) * .004])
    big = np.asarray(c.resize((c.width * k, c.height * k), Image.LANCZOS)).astype(float)
    solid = a > .95; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    rgb = np.where(solid[..., None], big, big[idx[0], idx[1]])          # edge colour from inside, so no halo
    o = Image.fromarray(np.dstack([rgb, a * 255]).clip(0, 255).astype('uint8')); o = o.crop(o.getchannel('A').getbbox())
    r = 420 / max(o.size); o = o.resize((round(o.width * r), round(o.height * r)), Image.LANCZOS)
    q = Image.new('RGBA', (440, 440)); q.paste(o, ((440 - o.width) // 2, 430 - o.height if name.startswith('tree') else (440 - o.height) // 2)); return q
if __name__ == '__main__':
    only = sys.argv[2].split(',') if len(sys.argv) > 2 else JOBS
    for name in only:
        if name in JOBS:
            sh, *b = JOBS[name]; cut(tidy(Image.open(f'{H}/sheets/playground-{sh}.jpg').convert('RGB'), name), b, name).save(f'{OUT}/obj-{name}.webp', quality=88)
    t = Image.open(f'{H}/sheets/playground-{T}.jpg').convert('RGB')      # close-ups for the round lens on each tree
    for n, x, y in (('open', 265, 231), ('closed', 502, 203), ('gone', 815, 246)): t.crop((x - 27, y - 27, x + 27, y + 27)).resize((160, 160), Image.LANCZOS).save(f'{OUT}/zoom-{n}.webp', quality=88)
    Image.open(f'{H}/../../art/spoon-1000.jpg').crop((640, 110, 960, 430)).resize((200, 200), Image.LANCZOS).save(f'{OUT}/zoom-microbes.webp', quality=88)
