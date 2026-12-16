"""Draws Life Lab's hand-built SVG figures, and the blank copies the Pencil missions label.

Run: python3 life-lab/figures/make_figures.py          (writes the .svg files beside this script)
     python3 life-lab/figures/make_figures.py --labels (also prints each mission's label targets for the card files)

Each labelled figure and its blank share one drawing, so a label's place in the answer is exactly the box it is
dragged to in the blank. Colours are theme variables with the Day value as fallback, so an inlined figure follows
Day and Dusk and a figure shown as a plain image keeps the Day colours. No ids or <style> blocks: figures are
placed inline in the page, where those would leak. Text is 20 units or more in a 600-wide drawing.
"""
import json, math, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
INK, INK2 = "var(--ink,#1D2924)", "var(--ink-2,#55645D)"
A1, A2 = "var(--a1,#2F5D4B)", "var(--a2,#A8704F)"
RULE, CARD = "var(--rule,#CBD3CC)", "var(--card,#F6F7F3)"
FONT = 'font-family="Atkinson Hyperlegible, system-ui, sans-serif"'


def ln(x1, y1, x2, y2, c=INK, w=2.5, dash=None):
    d = f";stroke-dasharray:{dash}" if dash else ""
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" style="stroke:{c};stroke-width:{w};stroke-linecap:round{d}"/>'


def path(d, c=INK, w=2.5, f="none", fo=1):
    return f'<path d="{d}" style="fill:{f};fill-opacity:{fo};stroke:{c};stroke-width:{w};stroke-linecap:round;stroke-linejoin:round"/>'


def circ(x, y, r, c=INK, w=2.5, f="none", fo=1):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" style="fill:{f};fill-opacity:{fo};stroke:{c};stroke-width:{w}"/>'


def ell(x, y, rx, ry, c=INK, w=2.5, f="none", fo=1, rot=0):
    return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx}" ry="{ry}" transform="rotate({rot} {x:.1f} {y:.1f})" style="fill:{f};fill-opacity:{fo};stroke:{c};stroke-width:{w}"/>'


def rect(x, y, w, h, c=INK, sw=2, f="none", fo=1, rx=0):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" style="fill:{f};fill-opacity:{fo};stroke:{c};stroke-width:{sw}"/>'


def text(x, y, s, size=20, c=INK, anchor="middle", weight=400):
    return f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" style="fill:{c};font-size:{size}px;font-weight:{weight}">{s}</text>'


def box_w(s):
    return max(len(s) * 10.5 + 22, 70)


def label(s, tx, ty, px, py, blank):
    """A label at (tx, ty) with a leader line to the point (px, py). Blank: a dashed empty box instead of the words."""
    w, h = box_w(s), 34
    if abs(px - tx) > w / 2:
        sx, sy = tx + math.copysign(w / 2, px - tx), ty
    else:
        sx, sy = tx, ty + math.copysign(h / 2, py - ty)
    out = ln(sx, sy, px, py, INK2, 1.5) + circ(px, py, 3.5, INK2, 1, INK2)
    if blank:
        out += rect(tx - w / 2, ty - h / 2, w, h, INK2, 1.5, CARD, 1, 6).replace("stroke-width:1.5", "stroke-width:1.5;stroke-dasharray:6 5")
    else:
        out += text(tx, ty + 7, s, 20, INK)
    return out


def svg(W, H, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {FONT}>\n<title>{title}</title>\n'
            f'{body}\n</svg>\n')


FIGS = {}


def figure(name, W, H, title, draw, labels=None, blank_title=None, dx=0):
    """draw() returns the drawing; labels are (text, tx, ty, px, py). Writes name.svg and, with labels, name-blank.svg."""
    FIGS[name] = dict(W=W, H=H, title=title, draw=draw, labels=[(t, tx, ty, px + dx, py) for t, tx, ty, px, py in labels or []], blank_title=blank_title, dx=dx)


# ---------- 1. An animal cell and its organelles ----------
def cell_draw():
    o = ell(300, 200, 165, 150, INK, 3, A1, 0.07)  # plasma membrane
    # rough ER: curved sheets beside the nucleus, studded with ribosomes
    for k in range(3):
        r = 78 + k * 14
        o += path(f"M{270 + r * math.cos(-0.9):.1f},{185 + r * math.sin(-0.9):.1f} A{r},{r} 0 0 1 {270 + r * math.cos(0.9):.1f},{185 + r * math.sin(0.9):.1f}", A1, 3)
        for a in [i / 10 for i in range(-8, 9, 3)]:
            o += circ(270 + (r + 4) * math.cos(a), 185 + (r + 4) * math.sin(a), 2.2, INK, 0, INK)
    o += circ(270, 185, 58, INK, 3, A1, 0.18) + circ(260, 175, 17, INK, 0, INK, 0.75)  # nucleus, nucleolus
    for (x, y, rot) in [(185, 285, -20), (395, 300, 25)]:  # mitochondria
        o += ell(x, y, 34, 17, INK, 2.5, A2, 0.25, rot)
        o += path(f"M{x - 22},{y} q5,-10 10,0 t10,0 t10,0 t10,0", INK, 1.5).replace("<path", f'<path transform="rotate({rot} {x} {y})"')
    for i in range(4):  # Golgi stack
        o += path(f"M{405 - i * 3},{175 + i * 14} q30,-14 60,0", A2, 4)
    o += circ(472, 170, 5, A2, 2, A2, 0.5) + circ(430, 252, 5, A2, 2, A2, 0.5)  # vesicles
    o += circ(330, 320, 13, INK, 2.5, A2, 0.55) + circ(205, 200, 11, INK, 2.5, A2, 0.55)  # lysosomes
    return o


figure("cell", 680, 400, "An animal cell and its main organelles", cell_draw, [
    ("nucleus", 85, 165, 236, 175),
    ("nucleolus", 340, 26, 262, 162),
    ("mitochondrion", 95, 345, 170, 292),
    ("rough ER", 590, 60, 340, 130),
    ("Golgi apparatus", 585, 255, 460, 203),
    ("lysosome", 565, 365, 340, 325),
    ("plasma membrane", 115, 45, 205, 77),
], "An animal cell with empty label boxes", dx=40)


# ---------- 2. The membrane: a bilayer with a channel and a pump ----------
def membrane_draw():
    o = rect(0, 0, 600, 120, RULE, 0, A1, 0.05) + rect(0, 250, 600, 120, RULE, 0, A2, 0.06)
    xs = [x for x in range(20, 600, 26) if not (210 <= x <= 280 or 380 <= x <= 470)]
    for x in xs:
        for (hy, d) in [(135, 1), (235, -1)]:
            o += ln(x - 4, hy + d * 9, x - 4, hy + d * 50, INK2, 2) + ln(x + 4, hy + d * 9, x + 4, hy + d * 50, INK2, 2)
            o += circ(x, hy, 9, INK, 2, A1, 0.85)
    # channel: two protein halves with a water-filled pore between
    o += path("M214,112 q-8,73 0,146 l26,0 q-8,-73 0,-146 z", INK, 2.5, A2, 0.55)
    o += path("M276,112 q8,73 0,146 l-26,0 q8,-73 0,-146 z", INK, 2.5, A2, 0.55)
    o += circ(245, 80, 7, INK, 1.5, A1, 0.9) + path("M245,92 l0,30", INK2, 1.5) + circ(245, 290, 7, INK, 1.5, A1, 0.9)
    # pump: one block with ATP being split on the inside face
    o += rect(386, 108, 80, 154, INK, 2.5, A2, 0.8, 18)
    o += text(426, 288, "ATP → ADP", 18, INK2)
    o += path("M408,92 l0,-34", INK, 2.5) + path("M401,66 l7,-10 l7,10", INK, 2.5)
    return o


figure("membrane", 600, 370, "A cell membrane: lipid bilayer, a channel and a pump", membrane_draw, [
    ("outside the cell", 100, 40, 60, 95),
    ("phospholipid head", 302, 40, 332, 127),
    ("fatty acid tails", 508, 40, 492, 170),
    ("cytoplasm", 90, 335, 60, 290),
    ("channel protein", 245, 345, 222, 230),
    ("pump", 540, 335, 450, 240),
], "A cell membrane with empty label boxes")


# ---------- 3. The cytoskeleton ----------
def cyto_draw():
    cx, cy = 300, 200
    o = ell(cx, cy, 230, 160, INK, 3, A1, 0.05)
    # actin: a dense mesh just under the membrane
    for i in range(72):
        a = 2 * math.pi * i / 72
        x, y = cx + 218 * math.cos(a), cy + 149 * math.sin(a)
        x2, y2 = cx + 205 * math.cos(a + 0.05), cy + 137 * math.sin(a + 0.05)
        o += ln(x, y, x2, y2, A2, 2)
    o += path(" ".join(f"{'M' if i == 0 else 'L'}{cx + 212 * math.cos(2 * math.pi * i / 90):.1f},{cy + 143 * math.sin(2 * math.pi * i / 90):.1f}" for i in range(91)), A2, 2)
    # nucleus and intermediate filaments around it
    o += circ(250, 210, 52, INK, 3, A1, 0.15)
    for k in range(6):
        a = 2 * math.pi * k / 6 + 0.3
        x1, y1, x2, y2 = 250 + 52 * math.cos(a), 210 + 52 * math.sin(a), 250 + 150 * math.cos(a), 210 + 110 * math.sin(a)
        o += path(f"M{x1:.1f},{y1:.1f} Q{(x1 + x2) / 2 + 18:.1f},{(y1 + y2) / 2 - 18:.1f} {x2:.1f},{y2:.1f}", INK2, 2.5).replace("stroke-linecap:round", "stroke-linecap:round;stroke-dasharray:2 5")
    # centrosome and microtubules radiating from it
    mx, my = 330, 150
    for i in range(14):
        a = 2 * math.pi * i / 14 + 0.12
        rx, ry = 215 * math.cos(a), 148 * math.sin(a)
        tx, ty = cx + rx * 0.97, cy + ry * 0.97
        o += ln(mx, my, tx, ty, A1, 3)
    o += rect(mx - 10, my - 3, 20, 6, INK, 0, INK) + rect(mx - 3, my - 10, 6, 20, INK, 0, INK)
    return o


figure("cytoskeleton", 680, 400, "The cytoskeleton of an animal cell", cyto_draw, [
    ("actin filaments", 115, 28, 190, 66),
    ("centrosome", 370, 22, 334, 150),
    ("microtubule", 600, 40, 452, 84),
    ("nucleus", 55, 210, 210, 210),
    ("intermediate filament", 200, 380, 222, 300),
], "The cytoskeleton with empty label boxes", dx=40)


# ---------- 4. The cell cycle (answer figure) ----------
def cycle_draw():
    cx, cy, R = 175, 205, 115
    pt = lambda h, r: (cx + r * math.sin(2 * math.pi * h / 24), cy - r * math.cos(2 * math.pi * h / 24))
    o, t = "", 0
    for i, (p, d, note) in enumerate([("G1", 11, "11 h: grow, work"), ("S", 8, "8 h: copy DNA"), ("G2", 4, "4 h: grow, check"), ("M", 1, "1 h: mitosis")]):
        (x1, y1), (x2, y2) = pt(t + 0.08, R), pt(t + d - 0.08, R)
        o += path(f"M{x1:.1f},{y1:.1f} A{R},{R} 0 {1 if d > 12 else 0} 1 {x2:.1f},{y2:.1f}", A1 if i % 2 == 0 else A2, 22).replace("stroke-linecap:round", "stroke-linecap:butt")
        lx, ly = pt(t + d / 2, R - 44 if p != "M" else R - 36)
        o += text(lx, ly + 8, p, 24, INK, weight=700)
        o += rect(330, 92 + i * 46, 18, 18, INK, 0, A1 if i % 2 == 0 else A2) + text(356, 108 + i * 46, f"{p} · {note}", 18, INK, "start")
        t += d
    for h, s in [(11, "checkpoint: ready to copy?"), (23, "checkpoint: copy complete?")]:
        x, y = pt(h, R + 14)
        o += path(f"M{x:.1f},{y:.1f} l-8,-14 l16,0 z", INK, 2, INK)
    o += text(300, 30, "One turn of a 24-hour human cell in culture", 20, INK)
    o += text(330, 290, "DNA: 2C, doubled to 4C in S,", 17, INK2, "start") + text(330, 314, "back to 2C in each daughter.", 17, INK2, "start")
    o += text(330, 350, "Triangles: checkpoints at", 17, INK2, "start") + text(330, 374, "G1 to S and G2 to M.", 17, INK2, "start")
    return o


figure("cell-cycle-answer", 600, 410, "The cell cycle: G1 11 h, S 8 h, G2 4 h, M 1 h, with its checkpoints", cycle_draw)


# ---------- 5. A signalling pathway: adrenaline to glucose in a liver cell (answer figure) ----------
def signal_draw():
    o = rect(0, 70, 600, 34, RULE, 0, A1, 0.2) + text(590, 94, "membrane", 16, INK2, "end")
    steps = [(45, "adrenaline (outside)", 1), (87, "receptor", 1), (140, "G protein switches on", 1), (195, "adenylyl cyclase makes cAMP", 2),
             (250, "protein kinase A switches on", 2), (305, "enzymes break down glycogen", 3), (360, "glucose leaves the cell", 3)]
    for i, (y, s, k) in enumerate(steps):
        o += rect(150, y - 20, 300, 38, INK, 2, A2 if i in (0, 6) else CARD, 0.35 if i in (0, 6) else 1, 6) + text(300, y + 6, s, 19, INK)
        if i:
            o += ln(300, steps[i - 1][0] + 18, 300, y - 22, INK, 2.5) + path(f"M293,{y - 30} l7,8 l7,-8", INK, 2.5)
    o += text(470, 200, "× many", 18, A2, "start", 700) + text(470, 255, "× many", 18, A2, "start", 700) + text(470, 310, "× many", 18, A2, "start", 700)
    o += text(20, 395, "Each × many step multiplies the signal.", 16, INK2, "start")
    return o


figure("signaling-answer", 600, 410, "Signalling: adrenaline to glucose release in a liver cell", signal_draw)


# ---------- 6. Apoptosis and necrosis ----------
def death_draw():
    o = text(20, 34, "Apoptosis: tidy, on purpose", 20, INK, "start", 700) + text(20, 234, "Necrosis: damage, a mess", 20, INK, "start", 700)
    # apoptosis row
    o += ell(80, 110, 50, 42, INK, 2.5, A1, 0.12) + circ(80, 110, 16, INK, 2, A1, 0.4)
    o += ell(230, 110, 36, 32, INK, 2.5, A1, 0.12) + circ(230, 110, 10, INK, 0, INK, 0.8)
    o += "".join(circ(370 + dx, 110 + dy, r, INK, 2.5, A1, 0.12) + circ(370 + dx, 110 + dy, 4, INK, 0, INK, 0.8) for dx, dy, r in [(-18, -12, 16), (16, -14, 14), (-6, 16, 15), (22, 14, 11)])
    o += path("M480,82 q55,-25 90,20 q10,40 -30,55 q-40,12 -70,-10 z", INK, 2.5, A2, 0.25) + circ(512, 110, 13, INK, 2, A1, 0.15) + circ(536, 120, 10, INK, 2, A1, 0.15)
    # necrosis row
    o += ell(80, 310, 50, 42, INK, 2.5, A1, 0.12) + circ(80, 310, 16, INK, 2, A1, 0.4)
    o += ell(230, 310, 64, 56, INK, 2.5, A1, 0.06) + circ(230, 310, 20, INK, 2, A1, 0.25)
    o += path("M330,280 q20,-30 40,-6 m14,-4 q24,-8 30,20 m4,18 q16,24 -10,36 m-20,6 q-28,10 -40,-12 m-6,-16 q-16,-20 6,-36", INK, 2.5)
    o += "".join(circ(x, y, 3.5, A2, 0, A2) for x, y in [(310, 262), (430, 290), (452, 330), (320, 352), (290, 315), (470, 262), (380, 360)])
    o += "".join(path(f"M{x},{y} l-8,10 l16,0 z", A2, 2, A2, 0.6) for x, y in [(520, 285), (545, 320), (505, 340)])
    for x in (150, 300, 440):
        o += path(f"M{x - 12},110 l24,0 m-8,-7 l8,7 l-8,7", INK2, 2) + path(f"M{x - 12},310 l24,0 m-8,-7 l8,7 l-8,7", INK2, 2)
    return o


figure("apoptosis", 640, 420, "Apoptosis and necrosis compared, step by step", death_draw, [
    ("shrinks", 230, 178, 230, 142),
    ("breaks into wrapped pieces", 370, 60, 384, 96),
    ("eaten by a neighbour", 520, 180, 520, 150),
    ("swells", 215, 395, 230, 366),
    ("bursts and spills", 370, 395, 390, 360),
    ("inflammation", 560, 395, 530, 340),
], "Apoptosis and necrosis with empty label boxes")


# ---------- 7. Diffusion time against radius (answer figure) ----------
def diff_draw():
    X = lambda r: 110 + 420 * math.log10(r) / 2
    Y = lambda t: 330 - 270 * (math.log10(t) + 4) / 5   # 0.1 ms to 10 s
    o = ln(110, 330, 540, 330, INK, 2) + ln(110, 50, 110, 330, INK, 2)
    for r in (1, 10, 100):
        o += ln(X(r), 330, X(r), 338, INK, 2) + text(X(r), 362, f"{r} µm", 18, INK2)
    for t, s in [(1e-4, "0.1 ms"), (1e-3, "1 ms"), (1e-2, "10 ms"), (1e-1, "0.1 s"), (1, "1 s"), (10, "10 s")]:
        o += ln(102, Y(t), 110, Y(t), INK, 2) + text(96, Y(t) + 6, s, 16, INK2, "end")
    o += path(" ".join(f"{'M' if i == 0 else 'L'}{X(10 ** (i / 20)):.1f},{Y((10 ** (i / 20)) ** 2 / 2000):.1f}" for i in range(41)), A1, 3.5)
    for r, s in [(1, "0.5 ms"), (10, "50 ms"), (100, "5 s")]:
        x, y = X(r), Y(r * r / 2000)
        o += circ(x, y, 7, CARD, 3, A2) + (text(x + 14, y + 26, s, 18, INK, "start", 700) if r < 100 else text(x - 14, y - 8, s, 18, INK, "end", 700))
    o += text(320, 392, "radius (log scale)", 18, INK2) + text(130, 40, "time to spread r, one dimension, D = 1000 µm²/s (log scale)", 16, INK2, "start")
    o += text(380, 270, "10 × the radius,", 18, A1, "start") + text(380, 294, "100 × the time", 18, A1, "start")
    return o


figure("diffusion-answer", 600, 410, "Diffusion time grows with the square of the radius: 0.5 ms, 50 ms, 5 s", diff_draw)


# ---------- 8. Kinesin walking a microtubule (answer figure) ----------
def kin_draw():
    o = ""
    for i in range(22):
        x = 30 + i * 25
        o += rect(x, 280, 12, 18, INK, 0, A1, 0.85) + rect(x + 12, 280, 12, 18, INK, 0, A1, 0.45)
    o += text(26, 330, "minus end", 18, INK2, "start") + text(574, 330, "plus end", 18, INK2, "end") + text(300, 330, "microtubule", 18, INK2)
    o += path("M30,365 l540,0 m-12,-8 l12,8 l-12,8", INK2, 2) + text(300, 395, "kinesin walks toward the plus end, out from the cell centre", 16, INK2)
    # two heads, a stalk and the cargo
    o += ell(265, 268, 16, 11, INK, 2.5, A2, 0.8) + ell(315, 250, 16, 11, INK, 2.5, A2, 0.4, 20)
    o += path("M265,258 L290,205 L315,242", INK, 3) + ln(290, 205, 290, 160, INK, 2.5) + circ(290, 122, 38, INK, 2.5, A2, 0.18) + text(290, 129, "cargo", 20, INK)
    o += path("M315,236 q25,-40 50,0", INK2, 2) + path("M357,229 l8,7 l2,-11", INK2, 2)
    o += text(385, 196, "one step: 8 nm,", 18, INK, "start", 700) + text(385, 220, "one ATP", 18, INK, "start", 700)
    o += text(40, 36, "Back head swings past the front head: hand over hand.", 18, INK, "start") + text(40, 62, "About 100 steps a second: 0.8 µm/s.", 18, INK2, "start")
    return o


figure("kinesin-answer", 600, 410, "Kinesin walks hand over hand toward a microtubule's plus end, 8 nm and one ATP per step", kin_draw)


def main():
    out = {}
    for name, F in FIGS.items():
        body = F["draw"]()
        if F["dx"]:
            body = f'<g transform="translate({F["dx"]},0)">{body}</g>'
        full = body + "".join(label(s, tx, ty, px, py, False) for s, tx, ty, px, py in F["labels"])
        (HERE / f"{name}.svg").write_text(svg(F["W"], F["H"], full, F["title"]))
        if F["labels"]:
            blank = body + "".join(label(s, tx, ty, px, py, True) for s, tx, ty, px, py in F["labels"])
            (HERE / f"{name}-blank.svg").write_text(svg(F["W"], F["H"], blank, F["blank_title"]))
            out[name] = dict(aspect=round(F["W"] / F["H"], 4), labels=[dict(text=s, x=round(tx / F["W"], 3), y=round(ty / F["H"], 3)) for s, tx, ty, *_ in F["labels"]])
    if "--labels" in sys.argv:
        print(json.dumps(out, indent=1, ensure_ascii=False))
    return out


if __name__ == "__main__":
    main()
