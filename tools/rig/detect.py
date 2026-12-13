"""Find rig markers automatically in a flat, outlined bike-and-rider picture (first version).

Run: python3 tools/rig/detect.py <picture.png> <out-folder> [markers.json to score against]
Needs numpy and Pillow only. Writes <out-folder>/detected.json (joints) and detected.png (the
joints drawn on the picture, for review). With a hand-made markers file, prints how far each
detected joint is from the hand-placed one.

Why not a pose model: MediaPipe Pose, trained on photographs, found no person in the flat cartoon
and put the nose by the pedals when forced (tested 2026-12-13). This detector instead knows what a
side-view bike and rider look like:
  wheels      the two biggest dark rings (circle votes on dark pixels)
  bb          a small dark ring between the wheels, near axle height
  pedal       the end of the crank: the dark bar leaving the chainring toward the front shoe
  saddle      the brown patch at the top, behind the bottom bracket
  hand / bar  the skin patch at the front, between the saddle height and the head
  neck        where skin meets the shirt colour, under the head
Body joints (hip, shoulder, elbow, knee, ankle) are not found yet; see shared/rig/DESIGN.md.
"""
import json, math, sys, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def hsv(rgb):
    img = Image.fromarray(rgb.astype(np.uint8)).convert("HSV")
    return np.array(img).astype(np.float32) / 255


def classes(rgb):
    """Named colour masks from hue, saturation and brightness, with no palette needed."""
    H, S, V = np.moveaxis(hsv(rgb), 2, 0)
    hue = H * 360
    bg = np.median(rgb[:40, :40].reshape(-1, 3), axis=0)
    notbg = np.sqrt(((rgb - bg) ** 2).sum(2)) > 40
    dark = (V < 0.30) & notbg
    navy = (hue > 200) & (hue < 250) & (S > 0.45) & (V >= 0.20) & (V < 0.45) & notbg
    green = (hue > 70) & (hue < 160) & (S > 0.35) & (V > 0.35) & notbg
    skin = (hue > 10) & (hue < 40) & (S > 0.25) & (S < 0.65) & (V > 0.80) & notbg
    brown = (hue < 35) & (S > 0.55) & (V > 0.30) & (V < 0.70) & notbg
    grey = (S < 0.15) & (V > 0.18) & (V < 0.80) & notbg  # metal parts: cranks, pedals, spokes
    return dict(dark=dark, navy=navy, green=green, skin=skin, brown=brown, grey=grey, notbg=notbg)


def circle_votes(mask, rmin, rmax, step=2, scale=4):
    """Hough circle votes on a mask shrunk by `scale`. Returns votes[r_index, y, x] and the radii."""
    small = np.array(Image.fromarray((mask * 255).astype(np.uint8)).resize(
        (mask.shape[1] // scale, mask.shape[0] // scale), Image.BOX)) > 60
    ys, xs = np.nonzero(small)
    h, w = small.shape
    radii = np.arange(rmin // scale, rmax // scale + 1, max(1, step // scale) or 1)
    votes = np.zeros((len(radii), h, w), np.int32)
    angs = np.linspace(0, 2 * np.pi, 72, endpoint=False)
    for i, r in enumerate(radii):
        for a in angs:
            cx = np.round(xs - r * np.cos(a)).astype(int)
            cy = np.round(ys - r * np.sin(a)).astype(int)
            ok = (cx >= 0) & (cx < w) & (cy >= 0) & (cy < h)
            np.add.at(votes[i], (cy[ok], cx[ok]), 1)
    return votes, radii * scale, scale


def refine_ring(dark, c, r):
    """Tighten a circle to the dark ring around it: centre and radius from the ring's extent."""
    h, w = dark.shape
    yy, xx = np.mgrid[0:h, 0:w]
    rr = np.hypot(xx - c[0], yy - c[1])
    ring = dark & (rr > r * 0.85) & (rr < r * 1.12)
    ys, xs = np.nonzero(ring)
    return [(xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2], ((xs.max() - xs.min()) + (ys.max() - ys.min())) / 4


def ring_search(dark, zone, rmin, rmax):
    """Best ring in a busy area: dark on the circle, lighter just outside and just inside it. Plain vote counts
    favour small circles wherever outlines crowd together; this contrast score does not."""
    angs = np.linspace(0, 2 * np.pi, 96, endpoint=False)
    ca, sa = np.cos(angs), np.sin(angs)
    h, w = dark.shape
    ys, xs = np.nonzero(zone)
    best = (-9, None, None)
    for cy in range(ys.min(), ys.max() + 1, 2):
        for cx in range(xs.min(), xs.max() + 1, 2):
            for r in range(rmin, rmax + 1, 2):
                def frac(rad):
                    px = np.clip(np.round(cx + rad * ca).astype(int), 0, w - 1)
                    py = np.clip(np.round(cy + rad * sa).astype(int), 0, h - 1)
                    return dark[py, px].mean()
                s = frac(r) - 0.5 * (frac(r + 6) + frac(r - 8))
                if s > best[0]: best = (s, [cx, cy], r)
    return best[1], best[2]


def centroid(m):
    ys, xs = np.nonzero(m)
    return [float(xs.mean()), float(ys.mean())] if len(xs) else None


def biggest_blob(mask):
    """Largest 4-connected region (flood fill on a shrunk copy, then grown back)."""
    small = np.array(Image.fromarray((mask * 255).astype(np.uint8)).resize((mask.shape[1] // 2, mask.shape[0] // 2), Image.BOX)) > 100
    h, w = small.shape
    seen = np.zeros_like(small)
    best = []
    for y0, x0 in zip(*np.nonzero(small)):
        if seen[y0, x0]: continue
        st, comp = [(y0, x0)], []
        seen[y0, x0] = True
        while st:
            y, x = st.pop(); comp.append((y, x))
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < h and 0 <= xx < w and small[yy, xx] and not seen[yy, xx]:
                    seen[yy, xx] = True; st.append((yy, xx))
        if len(comp) > len(best): best = comp
    out = np.zeros_like(mask)
    for y, x in best: out[2 * y:2 * y + 2, 2 * x:2 * x + 2] = True
    return out & mask


def detect(rgb):
    h, w, _ = rgb.shape
    C = classes(rgb)
    found, notes = {}, []
    # Wheels: two strongest big rings, one in each half.
    votes, radii, sc = circle_votes(C["dark"], int(0.10 * w), int(0.20 * w), step=8)
    wheels = []
    for half in (slice(0, votes.shape[2] // 2), slice(votes.shape[2] // 2, votes.shape[2])):
        v = votes[:, :, half]
        i, y, x = np.unravel_index(v.argmax(), v.shape)
        x += half.start
        c, r = refine_ring(C["dark"], [x * sc + sc / 2, y * sc + sc / 2], radii[i])
        wheels.append((c, r))
    (rc, rr), (fc, fr) = sorted(wheels, key=lambda t: t[0][0])
    found["rear_axle"], found["front_axle"] = rc, fc
    R = (rr + fr) / 2
    notes.append(f"wheels: radius {rr:.0f} and {fr:.0f} px")
    # Bottom bracket: small ring between the wheels, near axle height.
    zone = np.zeros_like(C["dark"])
    ax_y = (rc[1] + fc[1]) / 2
    x0, x1 = int(rc[0] + 0.6 * R), int(fc[0] - 0.6 * R)
    # The bottom bracket sits on or just below the line between the axles (shoes and pedals are higher or lower).
    zone[int(ax_y - 0.12 * R):int(ax_y + 0.35 * R), x0:x1] = True
    bb, br = ring_search(C["dark"], zone, int(0.18 * R), int(0.40 * R))
    found["bb"] = bb
    notes.append(f"chainring: radius {br:.0f} px")
    # Pedal: the crank and pedal are grey metal (not black outline; a dark trouser leg sits right above).
    # Take grey pixels outside the chainring in the up-and-forward sector (the near crank); the far crank
    # points down behind. The pedal body sticks out past its axle, so the axle is the centre of the
    # pixels between the 60th and 90th distance percentiles (tuned on one picture: recheck on more).
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.hypot(xx - bb[0], yy - bb[1])
    ang = np.degrees(np.arctan2(yy - bb[1], xx - bb[0]))
    band = C["grey"] & (dist > br * 1.1) & (dist < br * 2.2) & (ang > -100) & (ang < 10)
    if band.sum() < 20:
        found["pedal"] = [bb[0] + 1.75 * br, bb[1] - 0.0]
        notes.append("crank not found; pedal guessed straight forward")
    else:
        d = dist[band]
        far = (d >= np.percentile(d, 60)) & (d <= np.percentile(d, 90))
        px, py = xx[band][far].mean(), yy[band][far].mean()
        found["pedal"] = [float(px), float(py)]
        notes.append(f"crank pointing {math.degrees(math.atan2(py - bb[1], px - bb[0])):.0f} degrees, "
                     f"length {math.hypot(px - bb[0], py - bb[1]) / br:.2f} x chainring radius")
    # Saddle: biggest brown patch high up, behind the bottom bracket.
    top = np.zeros_like(zone)
    top[int(ax_y - 2.0 * R):int(ax_y - 1.2 * R), int(rc[0]):int(bb[0])] = True
    # The saddle is the highest brown patch there; frame joints below it are brown too.
    b = C["brown"] & top
    ys = np.nonzero(b)[0]
    b &= yy < ys.min() + 0.25 * R
    found["saddle"] = centroid(biggest_blob(b))
    # Hand on the bar: skin at the front, between head and saddle height.
    front = np.zeros_like(zone)
    front[int(ax_y - 2.5 * R):int(ax_y - 1.5 * R), int(bb[0] + 0.8 * R):] = True
    found["hand"] = centroid(biggest_blob(C["skin"] & front))
    found["bar"] = found["hand"]
    # Neck: skin pixels touching shirt green, above the hand.
    g = np.array(Image.fromarray((C["green"] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
    neck = C["skin"] & g & (yy < (found["hand"][1] if found["hand"] else h) - 0.3 * R)
    found["neck"] = centroid(neck)
    return {k: [round(v[0], 1), round(v[1], 1)] for k, v in found.items() if v}, notes


def main():
    src, out = sys.argv[1], pathlib.Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    rgb = np.array(Image.open(src).convert("RGB")).astype(np.float32)
    J, notes = detect(rgb)
    (out / "detected.json").write_text(json.dumps({"source": src, "joints": J, "notes": notes}, indent=1) + "\n")
    im = Image.open(src).convert("RGB"); d = ImageDraw.Draw(im)
    hand = json.loads(pathlib.Path(sys.argv[3]).read_text())["joints"] if len(sys.argv) > 3 else {}
    for k, p in hand.items():
        d.ellipse((p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6), outline=(0, 140, 255), width=3)
    for k, p in J.items():
        d.ellipse((p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5), fill=(255, 0, 200))
        d.text((p[0] + 8, p[1] - 6), k, fill=(120, 0, 90))
    im.save(out / "detected.png")
    print("\n".join(notes))
    if hand:
        print("Distance from the hand-placed marker (px):")
        for k, p in J.items():
            if k in hand:
                e = math.hypot(p[0] - hand[k][0], p[1] - hand[k][1])
                print(f"  {k:11s} {e:6.1f}  {'ok' if e <= 10 else 'review'}")


if __name__ == "__main__":
    main()
