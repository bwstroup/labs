"""Round-trip test: compare a kit put back together at its source pose with the source picture.

Run: python3 tools/rig/roundtrip.py <source.png> <pose0.png> <out-folder> [markers.json]
Prints how many pixels differ, overall and inside each part's area (from the marker file), and
writes side-by-side.png and difference.png (bright = different) to the out-folder.
A pixel "differs" when its colour is more than 60 of 255 away (a clear change, not edge softening).
"""
import json, sys, pathlib, importlib.util
import numpy as np
from PIL import Image

src_p, got_p, out = sys.argv[1:4]
out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
a = np.array(Image.open(src_p).convert("RGB")).astype(np.float32)
b = np.array(Image.open(got_p).convert("RGB")).astype(np.float32)
d = np.sqrt(((a - b) ** 2).sum(2))
bad = d > 60
fg = np.sqrt(((a - a[5, 5]) ** 2).sum(2)) > 30          # the subject, not the background
print(f"Differs: {bad.sum()} pixels = {100 * bad.sum() / fg.sum():.1f}% of the subject; mean colour error {d[fg].mean():.1f} of 441")
if len(sys.argv) > 4:
    spec = importlib.util.spec_from_file_location("dis", pathlib.Path(__file__).with_name("disassemble.py"))
    dis = importlib.util.module_from_spec(spec); spec.loader.exec_module(dis)
    M = json.loads(pathlib.Path(sys.argv[4]).read_text())
    h, w = bad.shape
    rows = []
    for n, P in M["parts"].items():
        m = np.zeros((h, w), bool)
        for sh in P["shapes"]: m |= dis.shape_mask(sh, h, w)
        m &= fg
        if m.sum(): rows.append((100 * (bad & m).sum() / m.sum(), n, int(m.sum())))
    for pct, n, px in sorted(rows, reverse=True):
        print(f"  {n:16s} {pct:5.1f}% of its {px} pixels differ")
heat = np.clip(d * 2, 0, 255).astype(np.uint8)
Image.fromarray(heat).save(out / "difference.png")
side = Image.new("RGB", (a.shape[1] * 2 + 20, a.shape[0]), (255, 255, 255))
side.paste(Image.open(src_p).convert("RGB"), (0, 0)); side.paste(Image.open(got_p).convert("RGB"), (a.shape[1] + 20, 0))
side.save(out / "side-by-side.png")
