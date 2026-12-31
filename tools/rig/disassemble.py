"""Take a whole picture apart into rig parts, using a marker file.

Run: python3 tools/rig/disassemble.py shared/rig/kits/bike-rider-flat
Needs numpy and Pillow only.

Reads <kit>/markers.json (joints placed by eye, a colour palette, and for each part: a z order,
the colours it may claim, and shapes that bound it). Then:
  1. Claim: every non-background pixel goes to the front-most part (highest z) whose shapes
     contain it and whose colours include the pixel's colour. Outline colour is shared.
  2. Drop: parts marked "drop" (far leg, far crank, second wheel) are claimed, then thrown away.
  3. Complete: where a part was covered by a part in front of it, fill the gap.
       rotate - round parts: copy from the same radius one or more symmetry steps around.
       tubes  - frame tubes: copy the tube's cross-section from where it is visible.
       blend  - anything else: spread neighbouring colour inwards.
  4. Save each part as WebP with its joints in its own units (pixels of the picture, turned so a
     limb lies along +x), and write <kit>/kit.json for shared/rig/v1/rig.js.
Writes a report and debug pictures to <kit>/review/: who owns each pixel, unclaimed pixels, and
what was filled in.
"""
import json, math, pathlib, sys, importlib.util
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[2]
_spec = importlib.util.spec_from_file_location("cutout", pathlib.Path(__file__).with_name("cutout.py"))
cutout = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(cutout)

# Which markers each rig part carries as joints. The first is the part's origin.
JOINTS = {
    "02-frame": ["rear_axle", "bb", "front_axle", "saddle", "bar"],
    "04-crank-arm": ["bb", "pedal"],
    "05-pedal": ["pedal"],
    "06-head": ["neck"],
    "07-torso": ["hip", "shoulder", "neck"],
    "08-upper-arm": ["shoulder", "elbow"],
    "09-forearm-hand": ["elbow", "hand"],
    "10-thigh": ["hip", "knee"],
    "11-shin": ["knee", "ankle"],
    "12-shoe": ["ankle"],
}


# ---------- shapes ----------

def shape_mask(shape, h, w):
    yy, xx = np.mgrid[0:h, 0:w]
    if "circle" in shape:
        c = shape["circle"]
        return np.hypot(xx - c[0], yy - c[1]) <= shape["r"]
    if "tube" in shape:
        (ax, ay), (bx, by) = shape["tube"]
        dx, dy = bx - ax, by - ay
        L2 = dx * dx + dy * dy
        t = np.clip(((xx - ax) * dx + (yy - ay) * dy) / L2, 0, 1)
        return np.hypot(xx - (ax + t * dx), yy - (ay + t * dy)) <= shape["r"]
    if "poly" in shape:
        img = Image.new("L", (w, h), 0)
        ImageDraw.Draw(img).polygon([tuple(p) for p in shape["poly"]], fill=255)
        return np.array(img) > 0
    raise ValueError(shape)


def tube_coords(shape, h, w):
    """Signed distance across the tube, for every pixel."""
    yy, xx = np.mgrid[0:h, 0:w]
    (ax, ay), (bx, by) = shape["tube"]
    L = math.hypot(bx - ax, by - ay)
    nx, ny = -(by - ay) / L, (bx - ax) / L
    return (xx - ax) * nx + (yy - ay) * ny


# ---------- completion ----------

def complete_rotate(rgba, known, missing, c, R, report, name):
    """Round part: estimate its rotational symmetry step, then fill each covered pixel from the
    first visible pixel at the same radius, one or more steps around."""
    h, w, _ = rgba.shape
    yy, xx = np.nonzero(known & (np.hypot(np.arange(w)[None, :] - c[0], np.arange(h)[:, None] - c[1]) < R - 2))
    pm = rgba[..., :3] * rgba[..., 3:4] / 255             # colour over transparent counts as black
    scores = {}
    for n in range(2, 91):
        a = 2 * math.pi / n
        sx = np.round(c[0] + (xx - c[0]) * math.cos(a) - (yy - c[1]) * math.sin(a)).astype(int)
        sy = np.round(c[1] + (xx - c[0]) * math.sin(a) + (yy - c[1]) * math.cos(a)).astype(int)
        inb = (sx >= 0) & (sx < w) & (sy >= 0) & (sy < h)
        ok = np.zeros(len(xx), bool); ok[inb] = known[sy[inb], sx[inb]]
        if ok.sum() < 200: continue
        scores[n] = float(np.abs(pm[yy[ok], xx[ok]] - pm[sy[ok], sx[ok]]).mean())
    best = min(scores.values())
    # The fewest repeats whose error is close to the best: a turn by that step looks the same.
    n = min(k for k, v in scores.items() if v <= best * 1.15 + 1)
    step = 360 / n
    top = scores[n]
    ys, xs = np.nonzero(missing)
    out = rgba.copy()
    filled = np.zeros(len(ys), bool)
    order = [k for j in range(1, n) for k in (j, -j)]
    for k in order:
        todo = ~filled
        if not todo.any(): break
        a = math.radians(k * step)
        sx = np.round(c[0] + (xs[todo] - c[0]) * math.cos(a) - (ys[todo] - c[1]) * math.sin(a)).astype(int)
        sy = np.round(c[1] + (xs[todo] - c[0]) * math.sin(a) + (ys[todo] - c[1]) * math.cos(a)).astype(int)
        inb = (sx >= 0) & (sx < w) & (sy >= 0) & (sy < h)
        good = np.zeros(todo.sum(), bool)
        good[inb] = known[sy[inb], sx[inb]]
        idx = np.nonzero(todo)[0][good]
        out[ys[idx], xs[idx]] = rgba[sy[good], sx[good]]
        filled[idx] = True
    report.append(f"{name}: looks the same after a turn of {step:.2f} degrees ({n} repeats; mismatch {top:.1f} of 255, best of any {best:.1f}); filled {filled.sum()} covered pixels by turning")
    return out, filled.sum()


def complete_tubes(rgba, known, missing, shapes, report, name):
    h, w, _ = rgba.shape
    out = rgba.copy()
    left = missing.copy()
    n = 0
    for sh in shapes:
        if "tube" not in sh: continue
        m = shape_mask(sh, h, w)
        s = np.round(tube_coords(sh, h, w)).astype(int)
        r = int(sh["r"])
        kn = m & known
        if kn.sum() < 20: continue
        prof = {}
        for d in range(-r, r + 1):
            sel = kn & (s == d)
            if sel.sum() >= 3:
                prof[d] = np.median(rgba[sel], axis=0)
        todo = m & left
        for d, v in prof.items():
            sel = todo & (s == d)
            out[sel] = v
            left[sel] = False
            n += sel.sum()
    out, m2 = complete_blend(out, known | (missing & ~left), left, report, None)
    report.append(f"{name}: filled {n} covered pixels by continuing tubes, {m2} by blending")
    return out, n + m2


def complete_blend(rgba, known, missing, report, name):
    """Onion peel: each round, covered pixels next to known ones take their average."""
    out = rgba.astype(np.float32).copy()
    kn = known.copy()
    todo = missing & ~kn
    total = int(todo.sum())
    pm = out.copy(); pm[..., :3] *= pm[..., 3:4] / 255
    rounds = 0
    while todo.any() and rounds < 200:
        rounds += 1
        k = kn.astype(np.float32)
        acc = np.zeros_like(pm); cnt = np.zeros(k.shape, np.float32)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            acc += np.roll(np.roll(pm * k[..., None], dy, 0), dx, 1)
            cnt += np.roll(np.roll(k, dy, 0), dx, 1)
        front = todo & (cnt > 0)
        if not front.any(): break
        pm[front] = acc[front] / cnt[front][:, None]
        kn |= front; todo &= ~front
    a = pm[..., 3:4] / 255
    out[..., :3] = np.where(a > 0, pm[..., :3] / np.maximum(a, 1e-6), 0)
    out[..., 3] = pm[..., 3]
    if name: report.append(f"{name}: filled {total} covered pixels by blending")
    return out, total


def add_cap(rgba, at, r, own, report, name, joint):
    """Round joint: a disc of the part's main fill colour centred on the pivot, painted only where the
    part is still empty. A round end looks the same at every angle, so no gap opens when the joint bends."""
    h, w, _ = rgba.shape
    yy, xx = np.mgrid[0:h, 0:w]
    rr = np.hypot(xx - at[0], yy - at[1])
    solid = own & (rgba[..., 3] > 250) & (rgba[..., :3].sum(2) > 60)    # fill colour, not outline
    fill = np.median(rgba[solid][:, :3], axis=0)
    empty = rgba[..., 3] < 128
    disc = rr <= r
    edge = np.clip(r + 0.5 - rr, 0, 1)                                     # soft rim
    sel = disc & empty
    rgba[sel, :3] = fill
    rgba[sel, 3] = 255 * edge[sel]
    report.append(f"{name}: round cap of radius {r} at {joint}, {int(sel.sum())} pixels")
    return rgba


def true_round(rgba, c, report, name):
    """A wheel drawn slightly oval wobbles when it spins. Measure the dark tyre's width and height
    and stretch the narrower way about the centre so it is a true circle."""
    h, w, _ = rgba.shape
    dark = (rgba[..., :3].sum(2) < 120) & (rgba[..., 3] > 200)
    ys, xs = np.nonzero(dark)
    rx, ry = (xs.max() - xs.min()) / 2, (ys.max() - ys.min()) / 2
    sx = ry / rx if rx < ry else 1.0
    sy = rx / ry if ry < rx else 1.0
    img = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), "RGBA")
    # Inverse map for Image.transform: output (x, y) comes from input (c + (x - c) / s).
    img = img.transform((w, h), Image.AFFINE, (1 / sx, 0, c[0] - c[0] / sx, 0, 1 / sy, c[1] - c[1] / sy), resample=Image.BICUBIC)
    report.append(f"{name}: tyre was {2 * rx:.0f} wide and {2 * ry:.0f} tall; stretched by {sx:.3f} across and {sy:.3f} up to make it round")
    return np.array(img).astype(np.float32)


# ---------- main ----------

def local(p, origin, ang):
    c, s = math.cos(-ang), math.sin(-ang)
    x, y = p[0] - origin[0], p[1] - origin[1]
    return [round(c * x - s * y, 2), round(s * x + c * y, 2)]


def main():
    kit_dir = ROOT / (sys.argv[1] if len(sys.argv) > 1 else "shared/rig/kits/bike-rider-flat")
    M = json.loads((kit_dir / "markers.json").read_text())
    src = np.array(Image.open(kit_dir / M["source"]).convert("RGB")).astype(np.float32)
    h, w, _ = src.shape
    J = M["joints"]
    bg = cutout.row_background(src)
    alpha = cutout.soft_alpha(src, bg, 14, 40, shadows=False)
    # Colour class of each pixel, judged on the colour with the background taken back out.
    a3 = np.maximum(alpha, 0.25)[..., None]
    fg = np.clip((src - (1 - a3) * bg) / a3, 0, 255)
    names = [k for k in M["palette"] if k != "bg"]
    pal = np.array([M["palette"][k] for k in names], np.float32)
    cls = ((fg[:, :, None, :] - pal[None, None]) ** 2).sum(3).argmin(2)
    cls_name = np.array(names)[cls]
    fgmask = alpha > 0.02

    parts = M["parts"]
    order = sorted(parts, key=lambda n: parts[n]["z"])
    masks = {}
    owner = np.full((h, w), "", dtype=object)
    for n in order:
        P = parts[n]
        m = np.zeros((h, w), bool)
        for sh in P["shapes"]:
            m |= shape_mask(sh, h, w)
        # Grow every shape a little: outlines and soft edges sit just outside hand-placed shapes.
        # Safe, because a part still claims only its own colours.
        g = M.get("grow", 3)
        if g:
            m = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * g + 1))) > 0
        masks[n] = m
        # Soft edges (part colour mixed with background) are judged by shape alone.
        ok = m & fgmask & (np.isin(cls_name, P["classes"]) | (alpha < 0.6))
        owner[ok] = n
    report = []
    orphans = fgmask & (alpha > 0.3) & (owner == "")
    report.append(f"Unclaimed pixels (belong to no part): {int(orphans.sum())}")

    out_dir = kit_dir / "parts"
    out_dir.mkdir(exist_ok=True)
    rv = kit_dir / "review"
    rv.mkdir(exist_ok=True)
    rgba_src = np.dstack([src, alpha * 255]).astype(np.float32)
    zs = {n: parts[n]["z"] for n in parts}
    kit_parts = {}
    filled_any = np.zeros((h, w), bool)
    for n in order:
        P = parts[n]
        if P.get("drop"):
            report.append(f"{n}: dropped ({int((owner == n).sum())} pixels). {P.get('why', '')}")
            continue
        own = owner == n
        rgba = np.where(own[..., None], rgba_src, 0).astype(np.float32)
        # Covered: inside this part's shapes, owned by a part in front (or a dropped part).
        front = np.zeros((h, w), bool)
        for m in parts:
            if m != n and zs[m] > P["z"]:
                front |= owner == m
        missing = masks[n] & front & (alpha > 0.3)
        known = own | (masks[n] & ~fgmask)          # background inside the shape is known: see-through
        how = P.get("complete")
        if how == "rotate":
            sh = P["shapes"][0]
            rgba, k = complete_rotate(rgba, known, missing, sh["circle"], sh["r"], report, n)
        elif how == "tubes":
            rgba, k = complete_tubes(rgba, known, missing, P["shapes"], report, n)
        elif how == "blend":
            rgba, k = complete_blend(rgba, own, missing, report, n)
        else:
            if missing.any(): report.append(f"{n}: {int(missing.sum())} covered pixels left empty")
        filled_any |= missing & (rgba[..., 3] > 0) & ~own
        for cap in P.get("caps", []):
            rgba = add_cap(rgba, J[cap["at"]], cap["r"], own, report, n, cap["at"])
        if P.get("true_round"):
            rgba = true_round(rgba, P["shapes"][0]["circle"], report, n)
        ys, xs = np.nonzero(rgba[..., 3] > 4)
        x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
        img = Image.fromarray(np.clip(rgba[y0:y1, x0:x1], 0, 255).astype(np.uint8), "RGBA")
        img.save(out_dir / f"{n}.webp", "WEBP", quality=90, alpha_quality=95, method=6)
        origin = J[P["origin"]]
        ang = math.atan2(J[P["toward"]][1] - origin[1], J[P["toward"]][0] - origin[0]) if "toward" in P else 0.0
        entry = {
            "cut": {"file": f"parts/{n}.webp", "origin": [origin[0] - x0, origin[1] - y0], "angle": round(math.degrees(ang), 3)},
            "joints": {j: local(J[j], origin, ang) for j in JOINTS.get(n, [])},
        }
        corners = [local(p, origin, ang) for p in ((x0, y0), (x1, y0), (x0, y1), (x1, y1))]
        bx = [min(p[0] for p in corners), min(p[1] for p in corners)]
        entry["box"] = [round(bx[0]), round(bx[1]), round(max(p[0] for p in corners) - bx[0]), round(max(p[1] for p in corners) - bx[1])]
        if "circle" in P["shapes"][0]:
            entry["radius"] = P["shapes"][0]["r"]
        kit_parts[n] = entry

    def dist(a, b): return math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1])
    def angle(a, b): return math.degrees(math.atan2(J[b][1] - J[a][1], J[b][0] - J[a][0]))
    ra = J["rear_axle"]
    rig = dict(M["rig"])
    rig.update({
        "hip_from_saddle": [J["hip"][0] - J["saddle"][0], J["hip"][1] - J["saddle"][1]],
        "torso_lean": round(angle("hip", "shoulder"), 3),
        "head_from_neck": [0, 0], "head_tilt": 0,
        "hand_from_bar": [J["hand"][0] - J["bar"][0], J["hand"][1] - J["bar"][1]],
        "ankle_from_pedal": [J["ankle"][0] - J["pedal"][0], J["ankle"][1] - J["pedal"][1]],
        "theta0": round(math.atan2(J["pedal"][1] - J["bb"][1], J["pedal"][0] - J["bb"][0]), 5),
        "ground": parts["01-wheel"]["shapes"][0]["r"],
    })
    # Which way the elbow and knee bend in the picture, so IK keeps it.
    # Is the marked elbow below the straight line from shoulder to hand? (y grows downward)
    s, e, hd = J["shoulder"], J["elbow"], J["hand"]
    line_y = s[1] + (hd[1] - s[1]) * (e[0] - s[0]) / (hd[0] - s[0])
    rig["elbow"] = "down" if e[1] > line_y else "up"
    rig["knee"] = "forward"
    kit = {
        "name": "Bike and rider, taken apart from one picture",
        "about": "Made by tools/rig/disassemble.py from markers.json. Units are pixels of the source picture; the rear axle is at (0, 0).",
        "source": M["source"],
        "units_offset": ra,
        "parts": kit_parts,
        "lengths": {"thigh": round(dist("hip", "knee"), 2), "shin": round(dist("knee", "ankle"), 2),
                    "upper_arm": round(dist("shoulder", "elbow"), 2), "forearm": round(dist("elbow", "hand"), 2),
                    "crank": round(dist("bb", "pedal"), 2)},
        "rig": rig,
        "view": [-ra[0], -ra[1], w, h],
        "checks": {"joint_tolerance": 0.03, "follow_tolerance": 0.12, "pair_tolerance": 0.02,
                   "max_inner_angle": {"knee": 165, "elbow": 172}, "min_inner_angle": 25, "pairs": [],
                   "note": "Both wheels are the one wheel part."},
        "credits": M["credits"],
        "report": report,
    }
    # Frame joints are relative to the rear axle already (origin rear_axle, angle 0).
    (kit_dir / "kit.json").write_text(json.dumps(kit, indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o)) + "\n")

    # Debug pictures.
    rng = np.random.default_rng(3)
    cols = {n: rng.integers(40, 230, 3) for n in parts}
    vis = np.full((h, w, 3), 250, np.uint8)
    for n in parts:
        vis[owner == n] = cols[n] if not parts[n].get("drop") else (200, 200, 200)
    vis[orphans] = (255, 0, 255)
    im = Image.fromarray(vis); d = ImageDraw.Draw(im)
    for n in parts:
        ys, xs = np.nonzero(owner == n)
        if len(xs): d.text((xs.mean() - 20, ys.mean()), n, fill=(0, 0, 0))
    for j, p in J.items():
        d.ellipse((p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4), fill=(255, 0, 0))
    im.save(rv / "owners.png")
    fl = src.copy().astype(np.uint8)
    fl[filled_any] = (255, 0, 255)
    Image.fromarray(fl).save(rv / "filled-in.png")
    (rv / "disassembly-report.txt").write_text("\n".join(report) + "\n")
    print("\n".join(report))


if __name__ == "__main__":
    main()
