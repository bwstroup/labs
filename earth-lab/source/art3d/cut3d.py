"""Cuts the soft 3D Earth Lab crew out of the Playground sheets (2 across, 3 down: rest, happy, think).
Run: python3 cut3d.py <sheet.png> <left id> <right id> <out folder>. Thought bubbles are redrawn, because the sheets cut some off."""
import sys
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage as nd
sheet, left, right, out = sys.argv[1:5]
im = Image.open(sheet).convert('RGB'); W, H = im.size
a = np.asarray(im).astype(int); mn = a.min(2); sat = a.max(2) - mn
g = nd.gaussian_gradient_magnitude(np.asarray(im.convert('L')).astype(float), 1)
lab, _ = nd.label((mn > 196) & (sat < 20) & (g < 4.5))
edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
outside = np.isin(lab, list(edge))
fg = ~nd.binary_dilation(outside, iterations=2)
pocket_lab, pn = nd.label((mn > 205) & (sat < 16) & ~nd.binary_dilation(outside))   # white trapped inside the figure
def orb(im, x, y, r):
    k = 4; n = int(r * 2 * k) + 8; yy, xx = np.mgrid[:n, :n]; c = n / 2; R = r * k
    d = np.hypot(xx - c, yy - c); li = np.clip(1.12 - np.hypot(xx - c + R * .35, yy - c + R * .4) / (R * 2.1), .5, 1.1)[..., None]
    rgb = np.clip(np.array([250, 205, 90]) * li, 0, 255); al = np.clip(R - d, 0, 1) * 255
    o = Image.fromarray(np.dstack([rgb, al]).astype('uint8')).resize((n // k, n // k), Image.LANCZOS)
    im.alpha_composite(o, (int(x - n / k / 2), int(y - n / k / 2)))
for r, mood in enumerate(('rest', 'happy', 'think')):
    for c, who in enumerate((left, right)):
        y0, y1 = [0, int(H * .335), int(H * .668)][r], [int(H * .335), int(H * .668), H][r]
        x0, x1 = (0, W // 2) if c == 0 else (W // 2, W)
        M = np.zeros_like(fg); M[y0:y1, x0:x1] = fg[y0:y1, x0:x1]
        l, n = nd.label(nd.binary_opening(M)); s = nd.sum(M, l, range(1, n + 1)); body = l == 1 + int(np.argmax(s))
        ys, xs = np.where(body); t0, b0 = ys.min(), ys.max(); h = b0 - t0
        fx = xs[ys > b0 - h * .06]; cx = (fx.min() + fx.max()) / 2      # centre on the feet, not on a raised arm
        keep = body.copy() if mood == 'think' else np.isin(l, [i + 1 for i, v in enumerate(s) if v > 60])
        for i, sl in enumerate(nd.find_objects(pocket_lab), 1):
            if sl[0].stop < t0 or sl[0].start > b0 or sl[1].stop < x0 or sl[1].start > x1: continue
            p = pocket_lab[sl] == i
            if p.sum() < 12: continue
            cy, px = nd.center_of_mass(p); ry = (cy + sl[0].start - t0) / h; rx = abs(px + sl[1].start - cx) / h
            if ry > .78 or (.17 < ry < .47 and rx > .1):
                q = np.zeros_like(keep); q[sl] = p; keep &= ~nd.binary_dilation(q, iterations=2)
        al = nd.gaussian_filter(nd.binary_erosion(keep).astype(float), .7)
        rgba = Image.fromarray(np.dstack([a, np.clip(al * 1.15, 0, 1) * 255]).astype('uint8'))
        hh = int(h * 1.2); ww = int(hh * 200 / 240); top = b0 + int(h * .02) - hh; mid = (xs.min() + xs.max()) // 2
        o = rgba.crop((mid - ww // 2, top, mid - ww // 2 + ww, top + hh)).resize((500, 600), Image.LANCZOS)
        if mood == 'think':
            f = (cx - (mid - ww // 2)) * 500 / ww; d = -1 if who == 'tomas' else 1
            for dx, y, q in ((112, 98, 9), (136, 66, 14), (170, 28, 21)): orb(o, f + d * dx, y, q)
        o.save(f'{out}/{who}-{mood}.png', optimize=True)
