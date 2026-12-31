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
A1, A2 = "var(--a1,#2F5D4B)", "var(--a2,#6B3FA0)"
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


# ======================= B11 Evolutionary biology, Batch A (answer figures) =======================
def arrowhead(x, y, ang, c=INK, w=2.5, h=10):
    a1, a2 = ang + 2.6, ang - 2.6
    return path(f"M{x + h * math.cos(a1):.1f},{y + h * math.sin(a1):.1f} L{x:.1f},{y:.1f} L{x + h * math.cos(a2):.1f},{y + h * math.sin(a2):.1f}", c, w)


# ---------- 9. Hardy-Weinberg: 9 in 100 show the recessive trait ----------
def hw_draw():
    o = text(20, 34, "100 people, 9 of them aa", 20, INK, "start", 700)
    k = 0
    for n, c, fo in [(49, A1, 0.9), (42, A1, 0.35), (9, A2, 0.9)]:
        for _ in range(n):
            x, y = 24 + (k % 10) * 26, 56 + (k // 10) * 26
            o += rect(x, y, 22, 22, INK, 0, c, fo)
            k += 1
    for i, (s, c, fo) in enumerate([("AA: 49", A1, 0.9), ("Aa: 42, carriers", A1, 0.35), ("aa: 9, show it", A2, 0.9)]):
        o += rect(310, 66 + i * 36, 22, 22, INK, 0, c, fo) + text(342, 84 + i * 36, s, 20, INK, "start")
    steps = ["q² = 0.09, so q = 0.3", "p = 1 − q = 0.7", "carriers 2pq = 2 × 0.7 × 0.3", "= 0.42: 42 in 100"]
    for i, s in enumerate(steps):
        o += text(310, 216 + i * 30, s, 20, INK if i < 3 else A2, "start", 700 if i == 3 else 400)
    o += text(24, 340, "Most copies of a rare recessive allele hide in carriers:", 18, INK2, "start")
    o += text(24, 366, "42 people carry one a, only 9 show it.", 18, INK2, "start")
    return o


figure("hardy-weinberg-answer", 600, 400, "Hardy-Weinberg: 9 in 100 recessive means 42 in 100 carriers", hw_draw)


# ---------- 10. Selection: the S-shaped climb ----------
def sel_draw():
    X = lambda t: 70 + 480 * t / 1200
    Y = lambda p: 330 - 270 * p
    P = lambda t: (lambda o: o / (1 + o))((0.01 / 0.99) * 1.01 ** t)
    o = ln(70, 330, 560, 330, INK, 2) + ln(70, 50, 70, 330, INK, 2)
    for t in range(0, 1201, 300):
        o += ln(X(t), 330, X(t), 338, INK, 2) + text(X(t), 362, str(t), 18, INK2)
    for p in (0, 0.5, 1):
        o += ln(62, Y(p), 70, Y(p), INK, 2) + text(56, Y(p) + 6, f"{p:g}", 18, INK2, "end")
    o += path(" ".join(f"{'M' if i == 0 else 'L'}{X(i * 10):.1f},{Y(P(i * 10)):.1f}" for i in range(121)), A1, 3.5)
    tm = math.log(99) / math.log(1.01)
    o += circ(X(tm), Y(0.5), 8, CARD, 3, A2) + text(X(tm) + 16, Y(0.5) + 6, "fastest at 50%", 20, INK, "start", 700)
    o += ln(X(370), Y(0.06) - 6, X(150) + 4, Y(P(150)) + 2, INK2, 1.5) + text(X(380), Y(0.06), "slow start: few copies", 18, INK2, "start") + text(X(1180), Y(0.88), "slow finish:", 18, INK2, "end") + text(X(1180), Y(0.88) + 24, "few left to replace", 18, INK2, "end")
    o += text(315, 394, "generations, s = 1% (1% to 99% in about 920)", 18, INK2)
    o += text(80, 34, "share of the better allele", 18, INK2, "start")
    return o


figure("selection-answer", 600, 410, "Selection: the better allele climbs in an S-curve, fastest at 50%", sel_draw)


# ---------- 11. Drift: small against large populations ----------
def drift_draw():
    import random
    rnd = random.Random(2026)
    o = ""
    for col, (N, title) in enumerate([(10, "10 gene copies"), (500, "500 gene copies")]):
        x0 = 40 + col * 290
        X = lambda g: x0 + 240 * g / 100
        Y = lambda p: 300 - 220 * p
        o += text(x0 + 120, 40, title, 20, INK, "middle", 700) + ln(x0, 300, x0 + 240, 300, INK, 2) + ln(x0, 80, x0, 300, INK, 2)
        o += text(x0 - 8, Y(1) + 6, "1", 18, INK2, "end") + text(x0 - 8, Y(0) + 6, "0", 18, INK2, "end")
        for L in range(5):
            k, pts = N // 2, []
            for g in range(101):
                pts.append(k / N)
                if 0 < k < N:
                    k = sum(1 for _ in range(N) if rnd.random() < k / N)
            o += path(" ".join(f"{'M' if g == 0 else 'L'}{X(g):.1f},{Y(p):.1f}" for g, p in enumerate(pts)), A1 if L % 2 == 0 else A2, 2.5)
        o += text(x0 + 120, 330, "100 generations", 18, INK2)
    o += text(40, 372, "Small: lines hit 0 (lost) or 1 (fixed) within a few dozen generations.", 18, INK, "start")
    o += text(40, 398, "Large: lines wander slowly near where they started.", 18, INK, "start")
    return o


figure("drift-answer", 600, 410, "Drift: in a small population a neutral allele is soon lost or fixed; in a large one it wanders slowly", drift_draw)


# ---------- 12. Hamilton's rule: a sibling and a cousin ----------
def ham_draw():
    o = text(20, 36, "Helping costs you C = 1 offspring. When does it pay?", 20, INK, "start", 700)
    rows = [("sibling", "r = 1/2", "help if 1/2 × B > 1", "so B > 2", 0.5), ("cousin", "r = 1/8", "help if 1/8 × B > 1", "so B > 8", 0.125)]
    for i, (who, r, rule, ans, rv) in enumerate(rows):
        y = 100 + i * 140
        o += rect(20, y - 34, 560, 118, INK2, 1.5, A1 if i == 0 else A2, 0.08)
        o += text(40, y, who, 22, INK, "start", 700) + text(40, y + 30, r, 20, INK2, "start")
        o += text(200, y, rule, 20, INK, "start") + text(200, y + 34, ans, 22, A2, "start", 700)
        # a small balance: r B on the left, C on the right, level at the break-even point
        bx = 470
        o += path(f"M{bx},{y + 4} l-10,44 l20,0 z", INK2, 1.5, INK2, 0.4) + ln(bx - 70, y + 4, bx + 70, y + 4, INK, 3)
        o += text(bx - 70, y - 6, "r × B", 18, INK) + text(bx + 70, y - 6, "C", 18, INK)
        o += text(bx, y + 70, f"level at B = {int(1 / rv)}", 18, INK2)
    o += text(20, 392, "Haldane's joke: he would jump in a river for two brothers or eight cousins.", 18, INK2, "start")
    return o


figure("hamilton-answer", 600, 410, "Hamilton's rule for a sibling (B > 2C) and a cousin (B > 8C)", ham_draw)


# ---------- 13. Hawks and doves with V = 2, C = 10 ----------
def hd_draw():
    o = text(20, 34, "Payoff to the row player, V = 2, C = 10", 20, INK, "start", 700)
    cells = [("", "meets hawk", "meets dove"), ("hawk", "(V − C)/2 = −4", "V = 2"), ("dove", "0", "V/2 = 1")]
    for i, row in enumerate(cells):
        for j, s in enumerate(row):
            x, y, w = 20 + [0, 90, 260][j], 50 + i * 44, [90, 170, 130][j]
            if i and j:
                o += rect(x, y, w, 44, INK2, 1.5, CARD)
            o += text(x + w / 2, y + 29, s, 19, INK, "middle", 700 if (i == 0 or j == 0) else 400)
    X = lambda h: 70 + 460 * h
    Y = lambda w: 330 - 22 * (w + 4)
    o += ln(70, 330, 540, 330, INK, 2) + ln(70, 194, 70, 330, INK, 2) + ln(70, Y(0), 540, Y(0), RULE, 1.5)
    o += ln(X(0), Y(2), X(1), Y(-4), A2, 3.5) + ln(X(0), Y(1), X(1), Y(0), A1, 3.5)
    o += text(X(1) + 8, Y(-4) + 6, "hawk", 18, INK, "start") + text(X(1) + 8, Y(0) - 4, "dove", 18, INK, "start")
    o += ln(X(0.2), 194, X(0.2), 330, INK, 2) + circ(X(0.2), Y(0.8), 7, CARD, 3, INK)
    o += text(X(0.2) + 12, 318, "stable: 20% hawks = V/C", 20, A2, "start", 700)
    o += text(70, 356, "0", 18, INK2) + text(540, 356, "all hawks", 18, INK2, "end") + text(305, 356, "share of hawks", 18, INK2)
    o += text(20, 392, "Fewer than 20% hawks: hawks earn more. More: doves earn more.", 18, INK2, "start")
    return o


figure("hawk-dove-answer", 600, 410, "Hawks and doves: with V = 2 and C = 10 the stable share of hawks is 20%", hd_draw)


# ---------- 14. Fisher's sex ratio: the loop that holds 1 to 1 ----------
def fisher_draw():
    cx, cy, R = 300, 215, 120
    o = text(300, 34, "Why 1 to 1 holds", 22, INK, "middle", 700)
    o += circ(cx, cy, 46, INK, 2.5, A1, 0.12) + text(cx, cy - 4, "1 to 1", 22, INK, "middle", 700) + text(cx, cy + 22, "stable", 18, INK2)
    boxes = [(-90, "too few males"), (0, "each son has more mates:"), (90, "parents with more sons"), (180, "males grow commoner")]
    lines2 = {0: "sons worth more", 90: "leave more grandchildren", 180: "back toward 1 to 1"}
    for deg, s in boxes:
        a = math.radians(deg)
        x, y = cx + R * 1.55 * math.cos(a), cy + R * 1.0 * math.sin(a)
        o += text(x, y, s, 19, INK, "middle", 700 if deg == -90 else 400)
        if deg in lines2:
            o += text(x, y + 24, lines2[deg], 19, INK)
    for d0 in (-60, 30, 120, 210):
        a0, a1 = math.radians(d0 - 22), math.radians(d0 + 22)
        x0, y0, x1, y1 = cx + 150 * math.cos(a0), cy + 105 * math.sin(a0), cx + 150 * math.cos(a1), cy + 105 * math.sin(a1)
        o += path(f"M{x0:.1f},{y0:.1f} A150,105 0 0 1 {x1:.1f},{y1:.1f}", A2, 3)
        o += arrowhead(x1, y1, a1 + math.pi / 2, A2)
    o += text(300, 396, "The same loop runs the other way when females are rarer.", 18, INK2)
    return o


figure("sex-ratio-answer", 600, 410, "Fisher's sex ratio: whichever sex is rarer is worth more, which pulls the ratio back to 1 to 1", fisher_draw)


# ======================= B11 Evolutionary biology, Batch B =======================
# ---------- 15. Molecular clock: dating the human-chimp split (answer figure) ----------
def clock_draw():
    o = text(20, 34, "Dating the human-chimp split", 20, INK, "start", 700)
    # tree
    o += path("M150,110 L70,300 M150,110 L230,300", INK, 3) + ln(150, 80, 150, 110, INK2, 2)
    for i in range(6):
        f = (i + 0.7) / 6.5
        o += circ(150 - 80 * f, 110 + 190 * f, 5, INK, 0, A1) + circ(150 + 80 * f, 110 + 190 * f, 5, INK, 0, A2)
    o += text(70, 330, "human", 20, INK) + text(230, 330, "chimp", 20, INK) + text(162, 104, "split", 18, INK2, "start")
    o += text(150, 368, "dots: changes on each branch", 18, INK2)
    steps = ["d = 1.2% of sites differ", "u = 1 change per site", "     per billion years", "both branches change:", "d = 2ut", "t = d / 2u", "= 0.012 / (2 × 10⁻⁹)", "= 6 million years"]
    for i, s in enumerate(steps):
        o += text(300, 92 + i * 34, s, 20, A2 if i == 7 else INK, "start", 700 if i == 7 else 400)
    return o


figure("molecular-clock-answer", 600, 400, "Molecular clock: 1.2% difference at 1 change per site per billion years gives 6 million years", clock_draw)


# ---------- 16. The coalescent: a gene tree for four copies (answer figure) ----------
def coal_draw():
    N = 1.0
    Y = lambda g: 330 - g * 85          # one unit of N generations = 85
    xs = [290, 350, 410, 470]
    o = text(20, 34, "Four copies traced back: expected waits", 20, INK, "start", 700)
    o += ln(500, 330, 500, Y(4), RULE, 1.5)
    for k in range(5):
        o += ln(494, Y(k), 506, Y(k), INK2, 1.5) + text(512, Y(k) + 6, "now" if k == 0 else f"{k}N", 18, INK2, "start")
    waits = [(4, 1 / 3, "4 copies: wait 4N/12 = N/3"), (3, 2 / 3, "3 copies: wait 4N/6 = 2N/3"), (2, 2, "2 copies: wait 4N/2 = 2N")]
    g, ys = 0, [0, 0, 0, 0]
    for k, w, s in waits:
        g += w
        a, b = len(xs) - 2, len(xs) - 1
        xm = (xs[a] + xs[b]) / 2
        for i in (a, b):
            o += path(f"M{xs[i]},{Y(ys[i]):.1f} L{xs[i]},{Y(g):.1f} L{xm},{Y(g):.1f}", A2 if k == 2 else A1, 3)
        xs[a:b + 1], ys[a:b + 1] = [xm], [g]
        o += text(20, Y(g) + 6, s, 18, INK, "start")
    o += ln(xs[0], Y(g), xs[0], Y(g) - 14, A2, 3)
    for x in (290, 350, 410, 470):
        o += circ(x, 330, 7, INK, 0, INK)
    o += text(20, 372, "Total 3N = 4N(1 − 1/4). The last two lineages take 2N, two thirds of it.", 18, INK2, "start")
    return o


figure("coalescent-answer", 600, 390, "The coalescent for four copies: waits of N/3, 2N/3 and 2N, total 3N", coal_draw)


# ---------- 17. Counting trees: the three unrooted trees for four species (answer figure) ----------
def trees_draw():
    o = text(300, 34, "Four species, three unrooted trees", 20, INK, "middle", 700)
    pairs = [("A", "B", "C", "D"), ("A", "C", "B", "D"), ("A", "D", "B", "C")]
    for i, (p, q, r, t) in enumerate(pairs):
        cx = 105 + i * 195
        y = 170
        o += ln(cx - 30, y, cx + 30, y, A1, 4)
        for (sx, sy, lab) in [(-1, -1, p), (-1, 1, q), (1, -1, r), (1, 1, t)]:
            x2, y2 = cx + sx * 62, y + sy * 62
            o += ln(cx + sx * 30, y, x2, y2, INK, 3) + text(x2 + sx * 14, y2 + 7 + sy * 8, lab, 22, INK, "middle", 700)
        o += text(cx, 290, f"{p}{q} | {r}{t}", 20, A2, "middle", 700)
    o += text(300, 340, "Each tree says which pair is closest; the middle branch splits them.", 18, INK2)
    o += text(300, 368, "Rooted, there are 15: a root can sit on any of the 5 branches of each.", 18, INK2)
    return o


figure("counting-trees-answer", 600, 390, "The three unrooted trees for four species: AB|CD, AC|BD and AD|BC", trees_draw)


# ---------- 18. The Red Queen: hosts and parasites chase each other ----------
def rq_cycle_draw():
    cx, cy, rx, ry = 320, 205, 215, 120
    o = text(20, 34, "Hosts of two types, A and B; each parasite type can infect only one", 18, INK2, "start")
    spots = [(-90, "A hosts common"), (0, "A-parasites spread"), (90, "A hosts fall, B hosts rise"), (180, "B-parasites spread")]
    for deg, s in spots:
        a = math.radians(deg)
        x, y = cx + rx * math.cos(a), cy + ry * math.sin(a)
        w = box_w(s) + 6
        x = min(max(x, w / 2 + 6), 640 - w / 2 - 6)
        o += rect(x - w / 2, y - 20, w, 40, INK, 2, A1 if "host" in s else A2, 0.15, 8) + text(x, y + 7, s, 19, INK)
    for d0 in (-45, 45, 135, 225):
        a0, a1 = math.radians(d0 - 14), math.radians(d0 + 14)
        x0, y0, x1, y1 = cx + rx * math.cos(a0), cy + ry * math.sin(a0), cx + rx * math.cos(a1), cy + ry * math.sin(a1)
        o += path(f"M{x0:.1f},{y0:.1f} A{rx},{ry} 0 0 1 {x1:.1f},{y1:.1f}", INK2, 2.5) + arrowhead(x1, y1, a1 + math.pi / 2, INK2)
    o += text(cx, cy - 4, "then B hosts fall", 19, INK, "middle", 700) + text(cx, cy + 22, "and A comes back", 19, INK, "middle", 700)
    o += text(20, 382, "Neither side ever wins for good: each keeps changing just to keep up.", 18, INK, "start")
    return o


figure("red-queen", 640, 400, "The Red Queen: common host types are hit by the parasites that match them, so the two cycle", rq_cycle_draw)


def rq_waves_draw():
    X = lambda t: 70 + 480 * t / 2.0
    Y = lambda v: 300 - 220 * v
    o = ln(70, 300, 560, 300, INK, 2) + ln(70, 70, 70, 300, INK, 2)
    o += text(62, Y(1) + 6, "1", 18, INK2, "end") + text(62, Y(0) + 6, "0", 18, INK2, "end")
    host = " ".join(f"{'M' if i == 0 else 'L'}{X(i / 100):.1f},{Y(0.5 + 0.38 * math.cos(2 * math.pi * i / 100)):.1f}" for i in range(201))
    para = " ".join(f"{'M' if i == 0 else 'L'}{X(i / 100):.1f},{Y(0.5 + 0.38 * math.cos(2 * math.pi * (i / 100 - 0.25))):.1f}" for i in range(201))
    o += path(host, A1, 3.5) + path(para, A2, 3.5)
    o += text(80, 40, "share of hosts of type A", 18, A1, "start", 700) + text(330, 40, "parasites matching A", 18, A2, "start", 700)
    o += ln(X(0), Y(0.88) - 8, X(0.25), Y(0.88) - 8, INK, 2) + text(X(0.125), Y(0.88) - 16, "lag", 18, INK)
    o += text(315, 334, "time, many generations", 18, INK2)
    o += text(20, 372, "The parasite wave follows the host wave a quarter turn behind:", 18, INK, "start")
    o += text(20, 396, "a host type is hit hardest just after it has been commonest.", 18, INK, "start")
    return o


figure("red-queen-answer", 600, 410, "The Red Queen as two waves: parasites follow the commonest host type, a quarter cycle behind", rq_waves_draw)


# ---------- 19. The RNA world: one molecule, two jobs ----------
def rna_draw():
    bases = "GCAUGCUAGCAU"
    o = text(20, 30, "Information", 20, INK, "start", 700) + text(330, 30, "Catalysis", 20, INK, "start", 700)
    # a straight strand: the sequence carries information
    for i, b in enumerate(bases):
        x = 40 + i * 21
        o += circ(x, 80, 9, INK, 2, A1, 0.25) + text(x, 87, b, 16, INK)
        if i:
            o += ln(x - 12, 80, x - 9, 80, INK, 2)
    # an RNA copied from it, below, by base pairing
    for i, b in enumerate(bases[:8]):
        x = 40 + i * 21
        comp = {"G": "C", "C": "G", "A": "U", "U": "A"}[b]
        o += ln(x, 90, x, 112, INK2, 1.5) + circ(x, 122, 9, INK, 2, A2, 0.25) + text(x, 129, comp, 16, INK)
    # a folded strand: a hairpin that speeds a reaction
    o += path("M360,210 C360,140 380,90 420,80 C460,90 480,140 480,210", INK, 4)
    for k in range(5):
        y = 200 - k * 22
        o += ln(366 + k * 3, y, 474 - k * 3, y, INK2, 2)
    o += circ(420, 74, 22, INK, 2.5, A2, 0.35)
    o += path("M486,230 l40,0 m-10,-8 l10,8 l-10,8", INK2, 2.5) + text(548, 236, "bond cut", 16, INK2, "start")
    # the ribosome: RNA core, proteins on the outside, a new protein chain leaving
    o += ell(170, 300, 120, 64, INK, 2.5, A2, 0.25) + ell(170, 300, 62, 34, INK, 2, A2, 0.55)
    for (x, y) in [(70, 270), (95, 345), (250, 262), (272, 320), (200, 356)]:
        o += circ(x, y, 13, INK, 2, A1, 0.6)
    o += path("M232,300 q40,-10 60,-40 q20,-30 60,-30", INK, 3)
    for i in range(5):
        o += circ(292 + i * 15, 252 - i * 6, 6, INK, 1.5, A1, 0.4)
    return o


figure("rna-world", 640, 410, "RNA does two jobs: it stores information in its sequence and, folded, speeds reactions", rna_draw, [
    ("sequence: information", 160, 165, 150, 128),
    ("base pairs", 572, 120, 474, 156),
    ("folded RNA: a catalyst", 470, 290, 432, 200),
    ("ribosomal RNA core", 170, 375, 170, 312),
    ("ribosomal proteins", 118, 212, 70, 260),
    ("new protein chain", 520, 360, 355, 232),
], "RNA's two jobs with empty label boxes")


# ---------- 20. Convergent evolution: three wings, two camera eyes ----------
def conv_draw():
    o = text(20, 30, "Wings", 20, INK, "start", 700) + text(20, 250, "Camera eyes", 20, INK, "start", 700)
    # bird wing: arm bones (purple) with feathers
    o += path("M40,120 L90,100 L130,110 L150,100", A2, 5)
    for i in range(7):
        o += path(f"M{90 + i * 9},{102 + (i % 2)} l{-8 + i * 4},{58 - i * 3}", INK, 2)
    # bat wing: long finger bones with skin between
    bx = 230
    o += path(f"M{bx},120 L{bx + 40},100 L{bx + 70},104", A2, 5)
    tips = [(bx + 150, 70), (bx + 160, 120), (bx + 140, 165), (bx + 100, 185)]
    for tx, ty in tips:
        o += ln(bx + 70, 104, tx, ty, A2, 3)
    o += path(f"M{bx},124 Q{bx + 50},175 {bx + 100},185 Q{bx + 120},168 {bx + 140},165 Q{bx + 155},140 {bx + 160},120 Q{bx + 160},95 {bx + 150},70 L{bx + 70},104 Z", INK, 2, A1, 0.18)
    # insect wing: a membrane with veins, no bones
    ix = 450
    o += path(f"M{ix},120 Q{ix + 80},60 {ix + 160},90 Q{ix + 120},140 {ix},124 Z", INK, 2, A1, 0.12)
    for k in range(3):
        o += path(f"M{ix + 4},122 Q{ix + 60 + k * 20},{96 + k * 8} {ix + 120 + k * 12},{100 + k * 10}", INK2, 1.5)
    # eyes: the human retina has its nerve fibres in front, leaving a blind spot; the octopus retina has them behind
    for j, (ex, human) in enumerate([(150, True), (450, False)]):
        ey = 320
        o += circ(ex, ey, 48, INK, 2.5, CARD) + ell(ex - 50, ey, 8, 20, INK, 2, A1, 0.35)  # eyeball and lens
        o += path(f"M{ex + 14},{ey - 46} A48,48 0 0 1 {ex + 14},{ey + 46}", A2, 5)  # retina at the back
        if human:
            o += path(f"M{ex + 10},{ey - 36} Q{ex + 30},{ey} {ex + 48},{ey}", INK, 2) + path(f"M{ex + 10},{ey + 36} Q{ex + 30},{ey} {ex + 48},{ey}", INK, 2)
            o += path(f"M{ex + 48},{ey} l52,0", INK, 4)
        else:
            o += path(f"M{ex + 52},{ey - 30} Q{ex + 80},{ey} {ex + 108},{ey}", INK, 2) + path(f"M{ex + 52},{ey + 30} Q{ex + 80},{ey} {ex + 108},{ey}", INK, 2)
        o += text(ex, ey + 78, "human" if human else "octopus", 18, INK2)
    o += text(150, 205, "bird", 18, INK2) + text(320, 205, "bat", 18, INK2) + text(530, 205, "insect", 18, INK2)
    return o


figure("convergence", 680, 420, "Convergent evolution: bird, bat and insect wings, and the camera eyes of a human and an octopus", conv_draw, [
    ("feathers", 80, 182, 110, 150),
    ("skin on long fingers", 330, 52, 330, 110),
    ("no bones", 620, 150, 560, 106),
    ("arm bones", 110, 66, 90, 102),
    ("blind spot", 260, 260, 198, 320),
    ("no blind spot", 600, 255, 502, 320),
], "Three wings and two eyes with empty label boxes")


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
