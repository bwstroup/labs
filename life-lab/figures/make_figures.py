"""Draws Life Lab's hand-built SVG figures. Run: python3 life-lab/figures/make_figures.py

Each labelled figure comes in two versions: the answer (with labels) and a blank one for the Pencil
label mission. Both share one drawing, so the label positions in the cards match. Colours use the theme's
variables with a plain fallback, so the figures follow Day and Dusk. Writes figures/labels.json with every
label's position (fractions of the figure), which tests/check.js compares with the cards."""
import json, math, pathlib

HERE = pathlib.Path(__file__).resolve().parent
INK, INK2, RULE, CARD = "var(--ink,#1D2924)", "var(--ink-2,#55645D)", "var(--rule,#CBD3CC)", "var(--card,#F6F7F3)"
A1, A2 = "var(--a1,#2F5D4B)", "var(--a2,#6B3FA0)"
W, H = 480, 320
LABELS = {}


def svg(title, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">\n'
            f' <title>{title}</title>\n{body}\n</svg>\n')


def S(c, w=2, f="none", extra=""):
    return f'style="fill:{f};stroke:{c};stroke-width:{w};stroke-linecap:round;stroke-linejoin:round{extra}"'


def F(c, op=1):
    return f'style="fill:{c};fill-opacity:{op};stroke:none"'


def text(x, y, s, anchor="start", size=14, bold=True, col=INK):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" style="fill:{col};font:{700 if bold else 400} {size}px \'Atkinson Hyperlegible\', sans-serif">{s}</text>'


def leader(tx, ty, lx, ly, s, side):
    """A label at (lx, ly) with a thin line to the target (tx, ty)."""
    ex = lx + (4 if side == "left" else -4)
    return (f'<line x1="{tx}" y1="{ty}" x2="{ex}" y2="{ly - 4}" {S(INK2, 1)}/><circle cx="{tx}" cy="{ty}" r="2.5" {F(INK)}/>'
            + text(lx, ly, s, "end" if side == "left" else "start", 13))


def write(name, title_answer, title_blank, body, labels):
    """labels: [(text, target x, target y, label x, label y, side)]"""
    (HERE / f"{name}-blank.svg").write_text(svg(title_blank, body))
    ans = body + "\n" + "\n".join(text(lx, ly, s, size=13) if side == "above" else leader(tx, ty, lx, ly, s, side) for s, tx, ty, lx, ly, side in labels)
    (HERE / f"{name}.svg").write_text(svg(title_answer, ans))
    LABELS[name] = [{"text": s, "x": round(tx / W, 4), "y": round(ty / H, 4)} for s, tx, ty, *_ in labels]


# ---------------------------------------------------------------- the animal cell
def cell():
    cx, cy, rx, ry = 240, 160, 150, 120
    b = [f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" style="fill:{A1};fill-opacity:.07;stroke:{INK};stroke-width:3"/>']
    # rough ER: sheets curving round the left of the nucleus, studded with ribosomes
    nx, ny = 205, 165
    for r in (62, 72, 82):
        pts = [(nx + r * math.cos(math.radians(a)), ny - r * math.sin(math.radians(a))) for a in range(110, 236, 4)]
        b.append(f'<path d="M{" L".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" {S(INK2, 3)}/>')
        for i, (x, y) in enumerate(pts):
            if i % 2 == 0:
                b.append(f'<circle cx="{x - 4 * math.cos(math.radians(110 + 4 * i)):.1f}" cy="{y + 4 * math.sin(math.radians(110 + 4 * i)):.1f}" r="1.8" {F(INK)}/>')
    # nucleus with a double envelope and pores, and the nucleolus
    b.append(f'<circle cx="{nx}" cy="{ny}" r="48" style="fill:{A2};fill-opacity:.12;stroke:{A2};stroke-width:2.5"/>')
    b.append(f'<circle cx="{nx}" cy="{ny}" r="43" {S(A2, 1.2)}/>')
    for a in range(0, 360, 45):
        x, y = nx + 45.5 * math.cos(math.radians(a)), ny - 45.5 * math.sin(math.radians(a))
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.2" {F(CARD)}/>')
    b.append(f'<circle cx="195" cy="158" r="14" {F(A2, .55)}/>')
    # Golgi: a stack of curved sacs, with vesicles budding off
    for i, w in enumerate((44, 38, 32, 26)):
        x = 300 + i * 8
        b.append(f'<path d="M{x},{120 - w / 2} Q{x + 14},120 {x},{120 + w / 2}" {S(A1, 4)}/>')
    for x, y in ((342, 100), (348, 140), (338, 152)):
        b.append(f'<circle cx="{x}" cy="{y}" r="3.5" {S(A1, 1.5)}/>')
    # mitochondria: double membrane with folded cristae
    for mx, my, rot in ((300, 195, 20), (160, 80, -15), (120, 210, 60)):
        g = [f'<ellipse cx="0" cy="0" rx="24" ry="11" style="fill:{A2};fill-opacity:.18;stroke:{INK};stroke-width:2"/>',
             f'<path d="M-18,0 L-14,-7 L-10,6 L-6,-7 L-2,6 L2,-7 L6,6 L10,-7 L14,6 L18,0" {S(INK2, 1.3)}/>']
        b.append(f'<g transform="translate({mx},{my}) rotate({rot})">{"".join(g)}</g>')
    # lysosomes
    for lx, ly in ((275, 80), (355, 200)):
        b.append(f'<circle cx="{lx}" cy="{ly}" r="9" style="fill:{A1};fill-opacity:.3;stroke:{INK};stroke-width:1.8"/>')
        for dx, dy in ((-3, -2), (3, 1), (-1, 4)):
            b.append(f'<circle cx="{lx + dx}" cy="{ly + dy}" r="1.2" {F(INK)}/>')
    # smooth ER: branching tubes with no ribosomes
    b.append(f'<path d="M248,232 q10,-12 20,0 t20,0 t20,0 M258,246 q10,-12 20,0 t20,0 M268,232 q4,8 -2,14" {S(INK2, 3)}/>')
    # free ribosomes
    for x, y in ((170, 245), (178, 252), (186, 244), (165, 256), (190, 256), (252, 110), (258, 116), (230, 270), (330, 240)):
        b.append(f'<circle cx="{x}" cy="{y}" r="1.8" {F(INK)}/>')
    labels = [
        ("cell membrane", 110, 100, 118, 70, "left"),
        ("nucleolus", 195, 158, 118, 120, "left"),
        ("rough ER", 132, 165, 118, 165, "left"),
        ("mitochondrion", 120, 210, 118, 212, "left"),
        ("ribosomes", 178, 250, 118, 262, "left"),
        ("nucleus", 228, 192, 150, 306, "left"),
        ("lysosome", 275, 80, 398, 34, "right"),
        ("Golgi", 316, 120, 398, 104, "right"),
        ("smooth ER", 288, 232, 398, 272, "right"),
    ]
    # shrink the cell a little and move it right, so the labels on both sides fit
    T = lambda x, y: (round(260 + 0.85 * (x - 240), 1), round(160 + 0.85 * (y - 160), 1))
    labels = [(n, *T(tx, ty), lx, ly, side) for n, tx, ty, lx, ly, side in labels]
    body = '<g transform="translate(260 160) scale(0.85) translate(-240 -160)">' + "\n".join(b) + "</g>"
    write("cell", "An animal cell with its parts labelled", "An animal cell, parts unlabelled", body, labels)


# ---------------------------------------------------------------- the three filaments, to scale (1 nm = 5 px)
NM = 5
FIL = {"microtubule": 25, "intermediate filament": 10, "actin filament": 7}


def filaments():
    x0, x1, b = 20, 360, []
    # microtubule: 13 protofilaments of alternating alpha and beta tubulin; about 6 show on the near side
    y, h = 34, FIL["microtubule"] * NM
    b.append(f'<g data-nm="25"><rect x="{x0}" y="{y}" width="{x1 - x0}" height="{h}" rx="10" style="fill:{A1};fill-opacity:.08;stroke:{INK};stroke-width:2"/>')
    rows = 6
    for r in range(rows):
        for k, x in enumerate(range(x0 + 4, x1 - 20, 20)):
            op = .55 if (k + r) % 2 == 0 else .22
            b.append(f'<rect x="{x}" y="{y + 3 + r * (h - 6) / rows:.1f}" width="18" height="{(h - 6) / rows - 2:.1f}" rx="5" {F(A1, op)}/>')
    b.append('</g>')
    # intermediate filament: a rope of twisted strands
    y, h = 190, FIL["intermediate filament"] * NM
    b.append(f'<g data-nm="10">')
    for ph in range(4):
        pts = [(x, y + h / 2 + (h / 2 - 3) * math.sin((x - x0) / 14 + ph * math.pi / 2)) for x in range(x0, x1 + 1, 3)]
        b.append(f'<path d="M{" L".join(f"{px},{py:.1f}" for px, py in pts)}" {S(INK2, 3)}/>')
    b.append('</g>')
    # actin filament: two strands of globular actin wound round each other
    y, h = 268, FIL["actin filament"] * NM
    b.append(f'<g data-nm="7">')
    for strand in (0, 1):
        for i, x in enumerate(range(x0 + 6, x1 - 4, 11)):
            yy = y + h / 2 + (h / 2 - 7) * math.sin(i * 0.42 + strand * math.pi)
            b.append(f'<circle cx="{x}" cy="{yy:.1f}" r="7" style="fill:{A2};fill-opacity:{.55 if strand else .3};stroke:{A2};stroke-width:1"/>')
    b.append('</g>')
    # scale bar: 10 nm
    b.append(f'<line x1="390" y1="285" x2="{390 + 10 * NM}" y2="285" {S(INK, 3)}/>' + text(415, 305, "10 nm", "middle", 12, False, INK2))
    labels = [
        ("microtubule · 25 nm", 190, 96, 20, 26, "above"),
        ("intermediate filament · 10 nm", 190, 215, 20, 182, "above"),
        ("actin filament · 7 nm", 190, 285, 20, 260, "above"),
    ]
    write("filaments", "Microtubule, intermediate filament and actin filament, drawn to scale and labelled",
          "Three cytoskeleton filaments drawn to scale, unlabelled", "\n".join(b), labels)
    # the mission labels are the names alone
    for l, n in zip(LABELS["filaments"], ("microtubule", "intermediate filament", "actin filament")):
        l["text"] = n


# ---------------------------------------------------------------- apoptosis beside necrosis
def blob(cx, cy, r, fill_op=.12, stroke=INK, w=2):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" style="fill:{A1};fill-opacity:{fill_op};stroke:{stroke};stroke-width:{w}"/>'


def death():
    b = [text(16, 26, "One way to die: tidy", size=13, col=INK2), text(16, 176, "The other way: messy", size=13, col=INK2)]
    y1, y2 = 95, 245
    xs = (50, 142, 234, 326, 418)
    arrows = lambda y, n: "".join(f'<path d="M{xs[i] + 33},{y} L{xs[i + 1] - 33},{y} M{xs[i + 1] - 39},{y - 5} L{xs[i + 1] - 33},{y} L{xs[i + 1] - 39},{y + 5}" {S(INK2, 1.6)}/>' for i in range(n))
    # tidy row (apoptosis)
    b.append(blob(xs[0], y1, 28) + f'<circle cx="{xs[0]}" cy="{y1}" r="10" {F(A2, .35)}/>')
    b.append(blob(xs[1], y1, 21) + "".join(f'<circle cx="{xs[1] + dx}" cy="{y1 + dy}" r="3.5" {F(A2, .9)}/>' for dx, dy in ((-3, -2), (3, 3), (2, -4))))
    b.append(blob(xs[2], y1, 20) + "".join(blob(xs[2] + 21 * math.cos(a), y1 + 21 * math.sin(a), 6) for a in (0.3, 1.5, 2.6, 3.8, 5.1)) + f'<circle cx="{xs[2]}" cy="{y1}" r="3.5" {F(A2, .9)}/>')
    b.append("".join(blob(xs[3] + dx, y1 + dy, r) + f'<circle cx="{xs[3] + dx}" cy="{y1 + dy}" r="2.5" {F(A2, .9)}/>' for dx, dy, r in ((-12, -8, 10), (10, -10, 8), (-4, 12, 9), (14, 9, 7))))
    b.append(f'<path d="M{xs[4] - 34},{y1} q4,-32 34,-32 q32,0 34,26 q-6,10 4,18 q-14,24 -38,22 q-30,-2 -34,-34z" style="fill:{A2};fill-opacity:.1;stroke:{INK};stroke-width:2"/>'
             + "".join(blob(xs[4] + dx, y1 + dy, r) for dx, dy, r in ((-8, -4, 8), (10, 2, 7))))
    b.append(arrows(y1, 4))
    # messy row (necrosis)
    b.append(blob(xs[0], y2, 28) + f'<circle cx="{xs[0]}" cy="{y2}" r="10" {F(A2, .35)}/>')
    b.append(blob(xs[1], y2, 36, .05) + f'<circle cx="{xs[1]}" cy="{y2}" r="12" {F(A2, .18)}/>')
    arc = lambda cx, a0, a1: f'<path d="M{cx + 34 * math.cos(a0):.1f},{y2 + 34 * math.sin(a0):.1f} A34,34 0 0 1 {cx + 34 * math.cos(a1):.1f},{y2 + 34 * math.sin(a1):.1f}" {S(INK, 2)}/>'
    b.append(arc(xs[2], 0.5, 2.4) + arc(xs[2], 2.9, 4.6) + arc(xs[2], 5.0, 5.9)
             + "".join(f'<circle cx="{xs[2] + d * math.cos(a):.1f}" cy="{y2 + d * math.sin(a):.1f}" r="2.2" {F(INK)}/>' for a, d in ((0.15, 40), (2.65, 44), (4.8, 41), (0.2, 50), (4.75, 52), (2.7, 54))))
    b.append("".join(f'<circle cx="{xs[3] + 18 * math.cos(a):.1f}" cy="{y2 + 18 * math.sin(a):.1f}" r="2" {F(INK)}/>' for a in (0.4, 1.9, 3.2, 4.4, 5.6))
             + "".join(blob(xs[3] + dx, y2 + dy, 9, .3, A2, 1.8) for dx, dy in ((-30, -22), (28, -18), (0, 32))))
    b.append(arrows(y2, 3))
    labels = [
        ("shrinks", xs[1], y1, xs[1], y1 + 52, "mid"),
        ("blebs", xs[2], y1 - 21, xs[2], y1 - 38, "mid"),
        ("apoptotic bodies", xs[3], y1, xs[3], y1 + 52, "mid"),
        ("eaten whole", xs[4], y1 - 30, xs[4], y1 - 42, "mid"),
        ("swells", xs[1], y2, xs[1], y2 + 58, "mid"),
        ("bursts", xs[2], y2, xs[2], y2 + 58, "mid"),
        ("inflammation", xs[3], y2, xs[3], y2 + 58, "mid"),
    ]
    body = "\n".join(b)
    (HERE / "death-blank.svg").write_text(svg("Two rows of cells dying, stages unlabelled", body))
    ans = body + "\n" + "\n".join(text(lx, ly, s, "middle", 13) for s, tx, ty, lx, ly, _ in labels)
    (HERE / "death.svg").write_text(svg("Apoptosis, tidy, beside necrosis, messy, with each stage labelled", ans))
    LABELS["death"] = [{"text": s, "x": round(tx / W, 4), "y": round(ty / H, 4)} for s, tx, ty, *_ in labels]


# ---------------------------------------------------------------- a membrane with its transporters
def membrane():
    top, bot = 130, 190
    b = [f'<rect x="0" y="0" width="{W}" height="{top}" {F(A1, .05)}/>', text(14, 24, "outside the cell", size=13, col=INK2), text(14, 310, "inside the cell", size=13, col=INK2)]
    for x in range(8, W, 12):
        if any(abs(x - c) < 30 for c in (110, 230, 360)):
            continue
        for yh, d in ((top + 6, 1), (bot - 6, -1)):
            b.append(f'<line x1="{x - 2}" y1="{yh + d * 5}" x2="{x - 2}" y2="{yh + d * 24}" {S(INK2, 1.3)}/><line x1="{x + 2}" y1="{yh + d * 5}" x2="{x + 2}" y2="{yh + d * 24}" {S(INK2, 1.3)}/>')
            b.append(f'<circle cx="{x}" cy="{yh}" r="5" style="fill:{A1};fill-opacity:.55;stroke:none"/>')
    # channel: two halves with a gap
    b.append(f'<rect x="88" y="{top - 8}" width="16" height="{bot - top + 16}" rx="7" {F(A2, .45)}/><rect x="116" y="{top - 8}" width="16" height="{bot - top + 16}" rx="7" {F(A2, .45)}/>')
    # carrier: a blob with a pocket
    b.append(f'<path d="M206,{top - 12} q24,-10 48,0 q8,40 0,84 q-24,10 -48,0 q-8,-40 0,-84z M222,{top + 20} q8,10 16,0" style="fill:{A2};fill-opacity:.3;stroke:{A2};stroke-width:2"/>')
    # pump: a larger blob, with ATP split into ADP inside
    b.append(f'<path d="M332,{top - 14} q28,-12 56,0 q10,44 0,92 q-28,12 -56,0 q-10,-44 0,-92z" style="fill:{A2};fill-opacity:.55;stroke:{A2};stroke-width:2"/>')
    b.append(f'<circle cx="330" cy="246" r="16" style="fill:{CARD};stroke:{INK};stroke-width:2"/>' +
             f'<path d="M346,240 q14,-8 16,-26" {S(INK2, 1.6)}/>' + f'<circle cx="400" cy="250" r="13" style="fill:{CARD};stroke:{INK2};stroke-width:1.5"/>')
    labels = [
        ("lipid bilayer", 46, 160, 46, 96, "mid"),
        ("channel", 110, 160, 110, 70, "mid"),
        ("carrier", 230, 160, 230, 70, "mid"),
        ("pump", 360, 160, 360, 70, "mid"),
        ("ATP", 330, 246, 260, 286, "left"),
    ]
    body = "\n".join(b)
    (HERE / "membrane-blank.svg").write_text(svg("A cell membrane with three proteins in it, unlabelled", body))
    ans = body + "\n" + "\n".join(
        (f'<line x1="{tx}" y1="{ty}" x2="{lx}" y2="{ly + 4}" {S(INK2, 1)}/><circle cx="{tx}" cy="{ty}" r="2.5" {F(INK)}/>' if (tx, ty) != (lx, ly) else "")
        + text(lx, ly, s, "middle" if side == "mid" else "end", 13) for s, tx, ty, lx, ly, side in labels)
    ans += text(400, 280, "ADP", "middle", 12, False, INK2)
    (HERE / "membrane.svg").write_text(svg("A cell membrane: lipid bilayer, channel, carrier and pump, with ATP", ans))
    LABELS["membrane"] = [{"text": s, "x": round(tx / W, 4), "y": round(ty / H, 4)} for s, tx, ty, *_ in labels]


# ---------------------------------------------------------------- answer figures for the drawing missions
def cycle_answer():
    cx, cy, r = 170, 165, 110
    phases = (("G1", 11, A1, .35), ("S", 8, A2, .45), ("G2", 4, A1, .2), ("M", 1, A2, .8))
    b, a0 = [], -90
    for name, hrs, col, op in phases:
        a1 = a0 + 360 * hrs / 24
        p0 = (cx + r * math.cos(math.radians(a0)), cy + r * math.sin(math.radians(a0)))
        p1 = (cx + r * math.cos(math.radians(a1)), cy + r * math.sin(math.radians(a1)))
        b.append(f'<path d="M{cx},{cy} L{p0[0]:.1f},{p0[1]:.1f} A{r},{r} 0 {1 if hrs > 12 else 0} 1 {p1[0]:.1f},{p1[1]:.1f} Z" style="fill:{col};fill-opacity:{op};stroke:{CARD};stroke-width:2"/>')
        am = math.radians((a0 + a1) / 2)
        b.append(text(cx + 0.68 * r * math.cos(am), cy + 0.68 * r * math.sin(am) + 5, name, "middle", 15))
        a0 = a1
    b.append(f'<circle cx="{cx}" cy="{cy}" r="34" {F(CARD)}/>' + text(cx, cy + 5, "24 h", "middle", 14, False, INK2))
    # checkpoints: G1/S (restriction point), G2/M, and the spindle checkpoint inside M
    for ang, s, ly in ((-90 + 360 * 10.8 / 24, "G1/S checkpoint: is the cell big enough, the DNA undamaged?", 250),
                       (-90 + 360 * 23 / 24, "G2/M checkpoint: is all the DNA copied, and correctly?", 40),
                       (-90 + 360 * 23.7 / 24, "Spindle checkpoint, in M: are all chromosomes attached?", 140)):
        x, y = cx + (r + 4) * math.cos(math.radians(ang)), cy + (r + 4) * math.sin(math.radians(ang))
        b.append(f'<rect x="{x - 6:.1f}" y="{y - 6:.1f}" width="12" height="12" transform="rotate({ang + 45:.1f} {x:.1f} {y:.1f})" style="fill:{INK}"/>')
        b.append(f'<line x1="{x:.1f}" y1="{y:.1f}" x2="296" y2="{ly - 4}" {S(INK2, 1)}/>')
        words, line, out = s.split(), "", []
        for w in words:
            if len(line + " " + w) > 22:
                out.append(line); line = w
            else:
                line = (line + " " + w).strip()
        out.append(line)
        b.append("".join(text(300, ly + 16 * i, t, size=12, bold=(i == 0)) for i, t in enumerate(out)))
    (HERE / "cycle-answer.svg").write_text(svg("The cell cycle as a circle, G1, S, G2 and M, with its three checkpoints", "\n".join(b)))


def box(x, y, w, s, col=A1, op=.15):
    return f'<rect x="{x}" y="{y}" width="{w}" height="30" rx="4" style="fill:{col};fill-opacity:{op};stroke:{INK};stroke-width:1.5"/>' + text(x + w / 2, y + 20, s, "middle", 13)


def down(x, y1, y2):
    return f'<path d="M{x},{y1} L{x},{y2} M{x - 5},{y2 - 6} L{x},{y2} L{x + 5},{y2 - 6}" {S(INK2, 1.8)}/>'


def signaling_answer():
    b = [f'<rect x="0" y="0" width="{W}" height="44" {F(A1, .05)}/>', f'<line x1="0" y1="44" x2="{W}" y2="44" {S(INK2, 3)}/>',
         text(470, 24, "outside", "end", 12, False, INK2), text(470, 62, "inside", "end", 12, False, INK2)]
    b.append(f'<circle cx="160" cy="18" r="9" {F(A2, .8)}/>' + text(176, 23, "signal (hormone)", size=13))
    b.append(f'<rect x="150" y="28" width="20" height="40" rx="6" {F(A2, .45)}/>' + text(180, 64, "receptor", size=13))
    b.append(down(160, 70, 88) + box(100, 90, 120, "kinase 1") + down(160, 122, 140) + box(100, 142, 120, "kinase 2") + down(160, 174, 192)
             + box(80, 194, 160, "transcription factor"))
    b.append(f'<path d="M260,200 q60,-4 80,40" {S(INK2, 1.8)}/><path d="M334,232 L340,240 L346,231" {S(INK2, 1.8)}/>')
    b.append(f'<ellipse cx="370" cy="270" rx="100" ry="44" style="fill:{A2};fill-opacity:.1;stroke:{A2};stroke-width:2"/>' + text(370, 250, "nucleus", "middle", 12, False, INK2))
    b.append(f'<path d="M300,280 L440,280" {S(INK, 4)}/><rect x="340" y="272" width="50" height="16" {F(A1, .55)}/>' + text(365, 304, "gene switched on", "middle", 13))
    b.append(text(236, 112, "each step switches on", size=12, bold=False, col=INK2) + text(236, 128, "many of the next", size=12, bold=False, col=INK2))
    (HERE / "signaling-answer.svg").write_text(svg("A signal binds a receptor; kinases relay it to a transcription factor that switches on a gene in the nucleus", "\n".join(b)))


def kinesin_answer():
    b = []
    for row, (y, lead, back, caption) in enumerate(((95, 120, 104, "Before: rear head (light) behind the front head (dark)"),
                                                    (235, 120, 136, "After: the rear head swings 16 nm past the front one"))):
        b.append(f'<rect x="20" y="{y}" width="440" height="22" rx="8" style="fill:{A1};fill-opacity:.12;stroke:{INK};stroke-width:1.5"/>')
        for k, x in enumerate(range(24, 456, 16)):
            b.append(f'<rect x="{x}" y="{y + 3}" width="7" height="16" rx="3" {F(A1, .45 if k % 2 else .25)}/><rect x="{x + 8}" y="{y + 3}" width="7" height="16" rx="3" {F(A1, .25 if k % 2 else .45)}/>')
        heads = (200, 232) if row == 0 else (232, 264)
        back_x, front_x = (heads[0], heads[1]) if row == 0 else (heads[1], heads[0])
        mid = sum(heads) / 2
        for hx, op in ((heads[0], .3 if row == 0 else .85), (heads[1], .85 if row == 0 else .3)):
            b.append(f'<ellipse cx="{hx}" cy="{y - 9}" rx="12" ry="9" style="fill:{A2};fill-opacity:{op};stroke:{A2};stroke-width:1.5"/>')
            b.append(f'<line x1="{hx}" y1="{y - 18}" x2="{mid}" y2="{y - 50}" {S(INK2, 2)}/>')
        b.append(f'<line x1="{mid}" y1="{y - 50}" x2="{mid + 6}" y2="{y - 78}" {S(INK2, 2)}/><circle cx="{mid + 8}" cy="{y - 84}" r="7" {F(INK2, .6)}/>' + text(mid + 20, y - 80, "cargo", size=12, bold=False, col=INK2))
        b.append(text(20, y + 46, caption, size=13))
    b.append(text(300, 30, "Each step: one ATP,", size=13) + text(300, 46, "the middle moves 8 nm", size=13))
    (HERE / "kinesin-answer.svg").write_text(svg("Kinesin walking hand over hand along a microtubule: before and after one step", "\n".join(b)))


if __name__ == "__main__":
    cell(); filaments(); death(); membrane(); cycle_answer(); signaling_answer(); kinesin_answer()
    (HERE / "labels.json").write_text(json.dumps(LABELS, indent=1) + "\n")
    print("wrote", ", ".join(sorted(p.name for p in HERE.glob("*.svg"))))
