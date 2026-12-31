"""Waste deck art: ends the landfill's gas pipe above the liner (../../art/landfill.jpg), redraws the recycling symbol with three arrows and cuts objects out of sheets/playground-waste.jpg. Run: python3 cutouts7.py"""
import math, cv2, numpy as np
from PIL import Image, ImageDraw
from cutouts4 import cut, H, FILL
OUT = H + '/../../art/'
im = Image.open(H + '/sheets/playground-landfill-scene.jpg').convert('RGB'); a = np.asarray(im).astype(float)
b = a.copy(); y0, y1, x0, x1 = 700, 1024, 486, 540; dx = 62                     # cover the pipe with the ground just right of it
b[y0:y1, x0:x1] = a[y0:y1, x0 + dx:x1 + dx]
m = np.zeros(a.shape[:2]); m[y0:y1, x0 + 4:x1 - 4] = 1; m = cv2.GaussianBlur(m, (9, 9), 0)[..., None]; m[:y0] = 0
a = a * (1 - m) + b * m
c = a.copy(); c[752:, 430:560] = a[752:, 575:705]; m = np.zeros(a.shape[:2]); m[768:, 452:538] = 1; m = np.clip(cv2.GaussianBlur(m, (0, 0), 9), 0, 1)[..., None]; m[:752] = 0
a = a * (1 - m) + c * m                                                         # and the dark shadow it left in the soil
c = a.copy(); c[708:, 460:545] = a[708:, 548:633]; m = np.zeros(a.shape[:2]); m[708:, 476:530] = 1; m = cv2.GaussianBlur(m, (0, 0), 5)[..., None]; m[:708] = 0; a = a * (1 - m) + c * m
im = Image.fromarray(a.astype('uint8')); d = ImageDraw.Draw(im); d.rounded_rectangle((501, 690, 523, 702), 4, fill=(112, 110, 112))
im.crop((0, 215, 1024, 791)).resize((1312, 738), Image.LANCZOS).save(OUT + 'landfill.jpg', quality=88)

im = Image.open(H + '/sheets/playground-waste.jpg').convert('RGB'); a = np.asarray(im).copy()
mask = np.zeros(a.shape[:2], 'uint8'); r = a[296:392, 172:266].astype(int); mask[296:392, 172:266] = ((r[..., 0] > 95) * 255).astype('uint8')
a = cv2.inpaint(a, cv2.dilate(mask, np.ones((7, 7), 'uint8')), 5, cv2.INPAINT_TELEA)
K = 4; o = Image.new('RGBA', (1024 * K, 1024 * K), (0, 0, 0, 0)); d = ImageDraw.Draw(o); C = (219, 346)
W = (247, 244, 232); at = lambda r, t: ((C[0] + r * math.cos(math.radians(t))) * K, (C[1] + r * math.sin(math.radians(t))) * K)
for i in range(3):                                                              # three arrows chasing each other round a ring
    t = i * 120 - 100; d.arc([(C[0] - 29) * K, (C[1] - 29) * K, (C[0] + 29) * K, (C[1] + 29) * K], t, t + 72, fill=W, width=10 * K)
    d.polygon([at(14, t + 68), at(34.5, t + 68), at(24, t + 106)], fill=W)
im = Image.fromarray(a); o = o.resize((1024, 1024), Image.LANCZOS); im.paste(o, (0, 0), o)
JOBS = {'recycle': (118, 180, 322, 434), 'compost': (396, 210, 628, 436), 'trash': (700, 210, 912, 434), 'bottle': (152, 580, 286, 836), 'peel': (388, 586, 632, 832), 'box': (664, 600, 946, 832)}
for n, bx in JOBS.items(): cut(im, bx, n).save(f'{OUT}/obj-{n}.webp', quality=88)
