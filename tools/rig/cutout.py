"""Turn Image Playground pictures into transparent WebP parts and measure their joints.

Run: python3 tools/rig/cutout.py [kit-folder] [part ...]
Default kit: shared/rig/kits/bike-rider. Needs numpy and Pillow only.

Reads the "cutout" recipes in <kit>/kit.json. Each recipe names a source picture in
playground-src/ and a kind:
  round  - a wheel or chainring. Crop to a fitted circle, fill the rim, measure centre and radius.
  frame  - the bike frame. Measure the three axle nubs, the saddle and the bar.
  limb   - an arm or leg part lying along +x. Measure the parent joint (left end) and the child joint.
Writes <kit>/playground/<part>.webp, and <kit>/playground/measured.json with, for each part,
the picture size and the measured points in its pixels. Prints a short report per part.
"""
import json, math, pathlib, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[2]
BORDER = 40          # px of the picture's edge used to learn the background
MAX_SIDE = 640       # longest side of the saved WebP, in px
WEBP_QUALITY = 86


# ---------- background ----------

def row_background(im):
    """Background per row: left and right border medians, blended across the row.
    Playground backgrounds are a smooth wall meeting a floor at a soft horizon, so the colour
    changes mostly by row. A row-by-row model follows the horizon; the old whole-picture
    quadratic fit could not, which left floor colour inside the wheel (lower left)."""
    h, w, _ = im.shape
    left = np.median(im[:, :BORDER], axis=1)            # (h,3)
    right = np.median(im[:, -BORDER:], axis=1)
    k = 9                                                 # light vertical smoothing
    ker = np.ones(k) / k
    left = np.stack([np.convolve(np.pad(left[:, c], k // 2, mode='edge'), ker, 'valid') for c in range(3)], 1)
    right = np.stack([np.convolve(np.pad(right[:, c], k // 2, mode='edge'), ker, 'valid') for c in range(3)], 1)
    t = np.linspace(0, 1, w)[None, :, None]
    return left[:, None, :] * (1 - t) + right[:, None, :] * t


def soft_alpha(im, bg, lo, hi, shadows=True):
    """0 where the pixel matches the background, 1 where it clearly differs, a ramp between.
    The ramp gives smooth edges (the old hard threshold made the saddle edge ragged)."""
    d = np.sqrt(((im - bg) ** 2).sum(2))
    a = np.clip((d - lo) / (hi - lo), 0, 1)
    # Floor shadow: same hue as the background, only darker. Drop it.
    s_im = im.sum(2) + 1
    s_bg = bg.sum(2) + 1
    ratio = s_im / s_bg
    chroma = np.abs(im / s_im[..., None] - bg / s_bg[..., None]).sum(2) * 255
    if shadows:
        shadow = (ratio > 0.55) & (ratio < 1.0) & (chroma < 9)
        a[shadow] = 0
    return a


# ---------- mask clean-up without OpenCV ----------

def close(mask, size=3):
    img = Image.fromarray((mask * 255).astype(np.uint8))
    img = img.filter(ImageFilter.MaxFilter(size)).filter(ImageFilter.MinFilter(size))
    return np.array(img) > 127


def components(mask):
    """Label 4-connected regions. Returns (labels, sizes)."""
    h, w = mask.shape
    lab = np.zeros((h, w), np.int32)
    sizes = [0]
    ys, xs = np.nonzero(mask)
    m = mask.copy()
    n = 0
    for y0, x0 in zip(ys, xs):
        if not m[y0, x0]:
            continue
        n += 1
        stack = [(y0, x0)]
        m[y0, x0] = False
        cnt = 0
        while stack:
            y, x = stack.pop()
            lab[y, x] = n
            cnt += 1
            if y > 0 and m[y - 1, x]: m[y - 1, x] = False; stack.append((y - 1, x))
            if y < h - 1 and m[y + 1, x]: m[y + 1, x] = False; stack.append((y + 1, x))
            if x > 0 and m[y, x - 1]: m[y, x - 1] = False; stack.append((y, x - 1))
            if x < w - 1 and m[y, x + 1]: m[y, x + 1] = False; stack.append((y, x + 1))
        sizes.append(cnt)
    return lab, np.array(sizes)


def keep_big(alpha, min_px=150):
    """Keep only pieces of the object bigger than min_px; specks of noise go."""
    lab, sizes = components(close(alpha > 0.35))
    ids = np.nonzero(sizes >= min_px)[0]
    good = np.isin(lab, ids[ids > 0])
    grown = np.array(Image.fromarray((good * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    return np.where(grown, alpha, 0)


# ---------- part kinds ----------

def fit_circle(alpha):
    """Centre and radius from the left, right and top edges only. The bottom edge is left out:
    floor shadow under a round part would pull the circle down."""
    ys, xs = np.nonzero(alpha > 0.5)
    r = (xs.max() - xs.min()) / 2
    return (xs.min() + xs.max()) / 2, ys.min() + r, r


def do_round(im, r, report):
    bg = row_background(im)
    a = keep_big(soft_alpha(im, bg, r.get("lo", 18), r.get("hi", 42), shadows=False))
    if r.get("edge") == "dark":
        # A tyre: fit the circle to the dark rubber, not to the glow of light around it.
        cx, cy, R = fit_circle(((im.sum(2) < 250) & (a > 0.5)).astype(float))
    else:
        cx, cy, R = fit_circle(a)
    h, w, _ = im.shape
    yy, xx = np.mgrid[0:h, 0:w]
    rr = np.hypot(xx - cx, yy - cy)
    inner = r["solid_inside"] * R
    if r.get("open_inside"):
        # Spokes: see-through between them. Learn the background from inside the rim itself:
        # per row, the median of the inner disc is background, because spokes are thin.
        # A row along a horizontal spoke is mostly spoke, so each row's median is then smoothed
        # with a running median over 61 rows, which ignores those few rows.
        inside = rr < inner * 0.97
        ibg = bg.copy()
        rows = [y for y in range(h) if inside[y].sum() > 40]
        med = np.array([np.median(im[y, inside[y]], axis=0) for y in rows])
        k = 30
        for i, y in enumerate(rows):
            ibg[y, :] = np.median(med[max(0, i - k):i + k + 1], axis=0)
        ai = soft_alpha(im, ibg, r.get("lo_in", 22), r.get("hi_in", 50))   # drops floor shadow seen through the spokes
        a = np.where(inside, ai, a)
        a = np.where(inside, keep_big(a * inside, 60), a)
        a[(rr >= inner) & (rr <= R * 0.97)] = 1       # the solid rim and tyre band
        a[rr < r.get("hub", 0.11) * R] = 1             # the solid hub
    else:
        a[rr < inner] = 1                              # a solid disc (chainring plate)
    a[rr > R + 2] = 0
    edge = (rr > R - 1) & (rr <= R + 2)                # soft outer edge
    a[edge] = np.minimum(a[edge], np.clip((R + 2 - rr[edge]) / 3, 0, 1))
    report.append(f"circle centre ({cx:.1f}, {cy:.1f}), radius {R:.1f} px")
    return a, {"center": [round(cx, 1), round(cy, 1)], "radius": round(R, 1)}


def do_frame(im, r, report):
    bg = row_background(im)
    a = keep_big(soft_alpha(im, bg, r.get("lo", 16), r.get("hi", 40)))
    rgb = im
    neutral = (np.abs(rgb[..., 0] - rgb[..., 2]) < 25) & (rgb.sum(2) > 250) & (a > 0.5)
    ys, xs = np.nonzero(neutral)
    ys_all = np.nonzero(a > 0.5)[0]
    bottom = ys_all.max()
    low = ys > bottom - 70                              # axle nubs sit on the bottom row
    xs_l, ys_l = xs[low], ys[low]
    # Three clusters along x: rear, bottom bracket, front.
    order = np.sort(xs_l)
    gaps = np.argsort(np.diff(order))[-2:]
    cuts = sorted(order[g] + 0.5 for g in gaps)
    pts = {}
    for name, sel in zip(["rear_axle", "bb", "front_axle"],
                         [xs_l < cuts[0], (xs_l > cuts[0]) & (xs_l < cuts[1]), xs_l > cuts[1]]):
        pts[name] = [round(float(xs_l[sel].mean()), 1), round(float(ys_l[sel].mean()), 1)]
    # Saddle: the brown leather near the top left. Bar: the dark grip near the top right.
    top = np.nonzero(a > 0.5)[0].min()
    s_im = rgb.sum(2) + 1
    brown = (a > 0.5) & (rgb[..., 0] > rgb[..., 2] + 30) & (s_im < 330) & (np.mgrid[0:im.shape[0], 0:im.shape[1]][0] < top + 90)
    ys_b, xs_b = np.nonzero(brown)
    mid = (pts["rear_axle"][0] + pts["front_axle"][0]) / 2
    sel = xs_b < mid
    pts["saddle"] = [round(float(xs_b[sel].mean()), 1), round(float(ys_b[sel].mean()), 1)]
    dark = (a > 0.5) & (s_im < 200)
    ys_d, xs_d = np.nonzero(dark)
    sel = (xs_d > mid) & (ys_d < top + 60)
    pts["bar"] = [round(float(xs_d[sel].mean()), 1), round(float(ys_d[sel].mean()), 1)]
    for k, v in pts.items():
        report.append(f"{k} at ({v[0]}, {v[1]})")
    return a, {"points": pts}


def do_limb(im, r, report):
    bg = row_background(im)
    a = keep_big(soft_alpha(im, bg, r.get("lo", 18), r.get("hi", 42)))
    rgb = im
    if r.get("drop_neutral"):
        # Playground gave the hand a handlebar it invented. Its metal is neutral grey;
        # the sleeve is green and the hand is skin, so dropping neutral grey removes it.
        sat = rgb.max(2) - rgb.min(2)
        neutral = (sat < 45) & (rgb.sum(2) > 230)
        neutral[:r.get("drop_neutral_below_y", 0)] = False   # keep the grip; the bar hangs below it
        grown = np.array(Image.fromarray((neutral * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
        a[grown] = 0
        a = keep_big(a, 400)
        report.append("removed the invented handlebar (grey metal pixels)")
    ys, xs = np.nonzero(a > 0.5)
    x0 = xs.min()
    col = ys[xs < x0 + 6]
    thick = col.max() - col.min()
    parent = [round(float(x0 + thick / 2), 1), round(float(col.mean()), 1)]
    if r.get("child_color") == "skin":
        skin = (a > 0.5) & (rgb[..., 0] > 200) & (rgb[..., 0] > rgb[..., 2] + 40) & (rgb[..., 1] > 140)
        ys_s, xs_s = np.nonzero(skin)
        child = [round(float(xs_s.mean()), 1), round(float(ys_s.mean()), 1)]
    else:
        x1 = xs.max()
        col = ys[xs > x1 - 6]
        child = [round(float(x1 - (col.max() - col.min()) / 2), 1), round(float(col.mean()), 1)]
    pts = {r["parent"]: parent, r["child"]: child}
    for k, v in pts.items():
        report.append(f"{k} at ({v[0]}, {v[1]})")
    return a, {"points": pts}


def recolor_silver(im, a):
    """Turn blue-tinted metal to silver: keep each pixel's lightness, drop its blue cast."""
    lum = im @ np.array([0.299, 0.587, 0.114])
    blue = (im[..., 2] > im[..., 0] + 8) & (a > 0)
    out = im.copy()
    silver = np.stack([lum * 0.98, lum * 1.0, lum * 1.03], -1)
    out[blue] = silver[blue]
    return out


def do_points(im, r, report):
    """Any part whose joints were placed by eye (the recipe's "points", in picture pixels)."""
    bg = row_background(im)
    a = keep_big(soft_alpha(im, bg, r.get("lo", 16), r.get("hi", 40)), 2000)
    report.append("joints placed by eye: " + ", ".join(r["points"]))
    return a, {"points": r["points"]}


KINDS = {"round": do_round, "frame": do_frame, "limb": do_limb, "points": do_points}


def crop_and_save(im, a, meas, path):
    h, w, _ = im.shape
    ys, xs = np.nonzero(a > 0.02)
    m = 6
    x0, x1 = max(0, xs.min() - m), min(w, xs.max() + m + 1)
    y0, y1 = max(0, ys.min() - m), min(h, ys.max() + m + 1)
    rgba = np.dstack([im.clip(0, 255), a * 255]).astype(np.uint8)[y0:y1, x0:x1]
    s = min(1.0, MAX_SIDE / max(x1 - x0, y1 - y0))
    img = Image.fromarray(rgba, "RGBA")
    if s < 1:
        img = img.resize((round((x1 - x0) * s), round((y1 - y0) * s)), Image.LANCZOS)
    img.save(path, "WEBP", quality=WEBP_QUALITY, alpha_quality=90, method=6)

    def tr(p):
        return [round((p[0] - x0) * s, 1), round((p[1] - y0) * s, 1)]
    out = {"size": list(img.size)}
    if "center" in meas:
        out["center"] = tr(meas["center"])
        out["radius"] = round(meas["radius"] * s, 1)
    if "points" in meas:
        out["points"] = {k: tr(v) for k, v in meas["points"].items()}
    return out


def main():
    args = sys.argv[1:]
    kit_dir = ROOT / "shared" / "rig" / "kits" / "bike-rider"
    if args and (ROOT / args[0]).is_dir():
        kit_dir = ROOT / args.pop(0)
    kit = json.loads((kit_dir / "kit.json").read_text())
    recipes = kit.get("cutout") or json.loads((kit_dir / "cutout.json").read_text())
    names = args or list(recipes)
    mpath = kit_dir / "playground" / "measured.json"
    measured = json.loads(mpath.read_text()) if mpath.exists() else {}
    (kit_dir / "playground").mkdir(exist_ok=True)
    for name in names:
        r = recipes[name]
        im = np.array(Image.open(kit_dir / r["src"]).convert("RGB")).astype(np.float32)
        report = []
        a, meas = KINDS[r["kind"]](im, r, report)
        if r.get("round_end"):
            # A round end centred on a joint (a hip or shoulder): looks the same at every angle, so the
            # part pivots without its square end showing. Pixels past the joint, outside the disc, are
            # dropped; the disc is filled with the part's main colour and outlined like the art.
            re_ = r["round_end"]
            jx, jy = meas["points"][re_["at"]]
            other = [v for k, v in meas["points"].items() if k != re_["at"]][0]
            ux, uy = other[0] - jx, other[1] - jy
            n = math.hypot(ux, uy); ux, uy = ux / n, uy / n
            h, w, _ = im.shape
            yy, xx = np.mgrid[0:h, 0:w]
            rr = np.hypot(xx - jx, yy - jy)
            behind = (xx - jx) * ux + (yy - jy) * uy < 0
            R, line = re_["radius"], re_.get("outline", 9)
            solid = (a > 0.9) & (im.max(2) > 70)
            fill = np.median(im[solid], axis=0)
            ink = np.median(im[(a > 0.9) & (im.max(2) <= 50)], axis=0)
            a = np.where(behind & (rr > R), 0, a)
            disc = rr <= R
            ring = disc & (rr > R - line)
            body = disc & ~ring
            inside_part = (a > 0.9) & ~behind
            im = np.where((body & ~inside_part)[..., None], fill, im)
            im = np.where((ring & ~inside_part)[..., None], ink, im)
            a = np.where(disc, 1.0, a)
            edge = (rr > R) & (rr <= R + 1.5)
            a = np.where(edge & behind, np.maximum(a, np.clip(R + 1.5 - rr, 0, 1)), a)
            report.append(f"round end at {re_['at']}, radius {R} px")
        if r.get("match"):
            # Shift one colour to the rest of the kit's: pixels near "from" are scaled channel by channel
            # toward "to", fading out with distance so outlines and edges stay as they were.
            f, t = np.array(r["match"]["from"], float), np.array(r["match"]["to"], float)
            d = np.sqrt(((im - f) ** 2).sum(2))
            w = np.clip(1 - d / r["match"].get("within", 70), 0, 1)[..., None]
            im = im * (1 - w) + np.clip(im * (t / f), 0, 255) * w
            report.append(f"matched colour {r['match']['from']} to {r['match']['to']}")
        if r.get("recolor") == "silver":
            im = recolor_silver(im, a)
            report.append("recoloured blue metal to silver")
        out = crop_and_save(im, a, meas, kit_dir / "playground" / f"{name}.webp")
        out["file"] = f"playground/{name}.webp"
        out["src"] = r["src"]
        measured[name] = out
        kb = (kit_dir / out["file"]).stat().st_size / 1024
        print(f"{name}: {out['size'][0]}x{out['size'][1]} px, {kb:.0f} KB; " + "; ".join(report))
    mpath.write_text(json.dumps(measured, indent=1) + "\n")


if __name__ == "__main__":
    main()
