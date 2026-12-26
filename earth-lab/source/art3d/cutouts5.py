"""Cuts the energy objects out of sheets/playground-energy.jpg with cutouts4's cutter, writes ../../art/obj-*.webp. Run: python3 cutouts5.py"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from cutouts4 import cut, H, FILL
OUT = H + '/../../art/'; im = Image.open(H + '/sheets/playground-energy.jpg').convert('RGB')
JOBS = {'turbine': (125, 155, 312, 442), 'solar': (385, 215, 640, 438), 'dam': (670, 218, 942, 440), 'plant': (90, 575, 352, 840), 'tower': (102, 596, 200, 820), 'plug': (382, 610, 640, 818)}
FILL['turbine'] = [('p', 205, 267, 170, 285, 147, 304, 137, 320, 160, 317, 195, 302, 212, 285), ('p', 231, 267, 265, 285, 288, 303, 298, 320, 275, 316, 243, 302, 225, 285), ('p', 208, 275, 229, 275, 235, 415, 202, 415)]
FILL['solar'] = [('p', 438, 231, 624, 231, 589, 360, 399, 360)]
for n, b in JOBS.items(): cut(im, b, n).save(f'{OUT}/obj-{n}.webp', quality=88)
# coal alone: the carbon trail picture without its orange oil barrel
a = np.asarray(Image.open(OUT + 'obj-fossil.webp').convert('RGBA')).copy(); q = a[..., :3].astype(int); X = np.arange(440)[None]
bar = nd.binary_fill_holes(nd.binary_closing((q.max(2) - q.min(2) > 70) & (X > 250), iterations=4)); keep = (a[..., 3] > 20) & ~nd.binary_dilation(bar, iterations=3)
lab, n = nd.label(nd.binary_opening(keep, iterations=2)); s = nd.sum(keep, lab, range(1, n + 1)); a[..., 3] = (a[..., 3] * nd.gaussian_filter((lab == 1 + int(np.argmax(s))).astype(float), 1)).astype('uint8')
o = Image.fromarray(a); o = o.crop(o.getchannel('A').point(lambda v: 255 * (v > 30)).getbbox()); r = 400 / max(o.size); o = o.resize((round(o.width * r), round(o.height * r)), Image.LANCZOS)
p = Image.new('RGBA', (440, 440)); p.paste(o, ((440 - o.width) // 2, (440 - o.height) // 2)); p.save(OUT + 'obj-coal.webp', quality=88)
