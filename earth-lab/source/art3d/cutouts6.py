"""Water deck art: trims the town scene above its loose pipes (../../art/tapwater.jpg) and cuts objects out of sheets/playground-water.jpg. Run: python3 cutouts6.py"""
import numpy as np
from PIL import Image
from cutouts4 import cut, H, FILL
OUT = H + '/../../art/'
Image.open(H + '/sheets/playground-tap-water-scene.jpg').convert('RGB').crop((0, 220, 1024, 686)).resize((1312, 597), Image.LANCZOS).save(OUT + 'tapwater.jpg', quality=88)
im = Image.open(H + '/sheets/playground-water.jpg').convert('RGB'); a = np.asarray(im).copy()
a[665:835, 220:340] = a[665:835, 100:220][:, ::-1]; im = Image.fromarray(a)     # the tank overflowed on its right side; its left half is clean, so mirror it
JOBS = {'faucet': (98, 208, 312, 520), 'tank': (92, 660, 348, 830), 'brush': (372, 592, 626, 832), 'well': (680, 185, 938, 462)}
FILL['faucet'] = [('e', 151, 222, 181, 250), ('e', 214, 222, 244, 250), ('p', 165, 228, 230, 228, 230, 245, 165, 245), ('e', 265, 479, 287, 506), ('p', 276, 466, 284, 485, 267, 485)]
FILL['tank'] = [('e', 104, 686, 335, 778)]
FILL['brush'] = [('p', 386, 632, 414, 619, 420, 612, 436, 652, 428, 668, 404, 681, 396, 672), ('p', 414, 610, 436, 603, 449, 611, 462, 650, 440, 668)]
FILL['well'] = [('e', 692, 408, 927, 452)]
for n, b in JOBS.items(): cut(im, b, n).save(f'{OUT}/obj-{n}.webp', quality=88)
