"""Draw the bike-and-rider parts as SVG files and write the joint map.

Run: python3 tools/rig/parts_kit.py
Writes shared/rig/kits/bike-rider/drawn/<part>.svg and the "parts" section of
shared/rig/kits/bike-rider/kit.json (the other sections of kit.json are kept).

Every part is drawn in its own local units with its parent joint at (0,0).
A limb lies along +x with its child joint at (length, 0). No text, no outline on the head.
Ported from the Dec 2026 chat prototype (parts_kit.py). Same shapes and joints; limb lengths
live in LENGTHS so a proportion fix is one number.
"""
import json, math, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
KIT = ROOT / "shared" / "rig" / "kits" / "bike-rider"

INK = '#2E2A26'; COP = '#B4622D'; COPL = '#D98A52'; STEEL = '#8C949B'; STEELL = '#C9CED3'
GRN = '#6DBE45'; GRND = '#4E9A30'; GRNL = '#9ED67A'; NAVY = '#2E3A46'; NAVYL = '#4A5A6A'
SKIN = '#F2C9A0'; SKIND = '#D9A77C'; HAIR = '#5A3A22'

# Limb lengths, joint to joint, in kit units (rear axle to front axle = 680).
# Chat prototype: thigh 210, shin 200. With those the near leg locked straight at the bottom of the
# stroke (the prototype hid it by clamping). 230 and 215 keep the knee bent (at most about 152 degrees).
LENGTHS = {"thigh": 230, "shin": 215, "upper_arm": 150, "forearm": 160, "crank": 90}


def cap(x1, y1, x2, y2, w, c):
    return f'<path d="M{x1},{y1}L{x2},{y2}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'


P = {}


def wheel():
    s = f'<circle r="160" fill="none" stroke="{INK}" stroke-width="30"/><circle r="160" fill="none" stroke="#4A4440" stroke-width="6" stroke-dasharray="10 14"/>'
    s += f'<circle r="138" fill="none" stroke="{STEELL}" stroke-width="10"/>'
    for k in range(16):
        a = k * math.pi / 8
        s += cap(round(14 * math.cos(a + .2), 1), round(14 * math.sin(a + .2), 1), round(134 * math.cos(a), 1), round(134 * math.sin(a), 1), 3, STEEL)
    s += f'<circle r="20" fill="{STEEL}"/><circle r="9" fill="{STEELL}"/>'
    return s, (-180, -180, 360, 360), {}, {"radius": 175}


def frame():
    s = ''
    for (a, b, w) in [((0, 0), (320, 0), 20), ((0, 0), (220, -260), 16), ((320, 0), (215, -275), 24), ((215, -262), (575, -262), 22), ((320, 0), (580, -262), 26)]:
        s += cap(*a, *b, w, COP) + cap(a[0], a[1] - 4, b[0], b[1] - 4, 5, COPL)
    s += cap(575, -300, 590, -220, 30, COP) + cap(588, -230, 680, 0, 16, COP) + cap(588, -234, 676, -6, 4, COPL)
    s += cap(212, -275, 200, -330, 12, STEEL) + '<path d="M140,-342 Q200,-362 252,-338 L246,-322 Q190,-334 150,-326Z" fill="#4A3426"/>'
    s += cap(580, -300, 596, -350, 12, STEEL) + cap(596, -350, 660, -352, 14, INK) + f'<circle cx="660" cy="-352" r="9" fill="{INK}"/>'
    s += f'<circle r="11" fill="{STEEL}"/><circle cx="680" r="11" fill="{STEEL}"/><circle cx="320" r="18" fill="{STEEL}"/>'
    return s, (-30, -380, 740, 410), {'rear_axle': [0, 0], 'bb': [320, 0], 'front_axle': [680, 0], 'saddle': [200, -345], 'bar': [655, -352]}, {}


def chainring():
    s = f'<circle r="62" fill="none" stroke="{STEEL}" stroke-width="10" stroke-dasharray="7 5"/><circle r="56" fill="{STEELL}"/>'
    for k in range(5):
        a = k * 2 * math.pi / 5
        s += cap(0, 0, round(48 * math.cos(a), 1), round(48 * math.sin(a), 1), 12, STEEL)
    s += f'<circle r="14" fill="{STEEL}"/>'
    return s, (-75, -75, 150, 150), {}, {"radius": 67}


def crank():
    L = LENGTHS["crank"]
    return (cap(0, 0, L, 0, 16, '#3C4248') + f'<circle r="12" fill="{STEEL}"/><circle cx="{L}" r="8" fill="{STEEL}"/>',
            (-20, -20, L + 40, 40), {'pedal': [L, 0]}, {})


def pedal():
    return (f'<rect x="-26" y="-8" width="52" height="16" rx="5" fill="#3C4248"/><rect x="-22" y="-5" width="44" height="3" fill="{STEEL}"/>',
            (-34, -14, 68, 28), {}, {})


def head():
    s = f'<circle r="62" fill="{SKIN}"/>'
    s += f'<path d="M-62,-6 A62,62 0 0 1 48,-40 Q20,-52 -8,-46 Q-30,-40 -44,-20 Q-50,-6 -62,-6Z" fill="{HAIR}"/>'
    s += f'<ellipse cx="-14" cy="4" rx="11" ry="14" fill="{SKIND}"/>'
    s += f'<circle cx="30" cy="-6" r="6" fill="{INK}"/><path d="M26,22 q14,10 26,0" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="34" cy="14" r="8" fill="#F0A79A" opacity=".6"/>'
    return f'<g transform="translate(0,-62)">{s}</g>', (-75, -135, 150, 150), {'neck': [0, 0]}, {}


def torso():
    s = (f'<path d="M-10,-52 L230,-58 Q262,-40 258,0 Q262,42 228,56 L-10,58 Q-46,40 -44,0 Q-46,-40 -10,-52Z" fill="{GRN}"/>'
         f'<path d="M0,-40 L220,-44" stroke="{GRNL}" stroke-width="8" stroke-linecap="round"/><path d="M230,-20 q12,20 0,40" stroke="{GRND}" stroke-width="6" fill="none"/>')
    return s, (-55, -70, 330, 140), {'hip': [0, 0], 'shoulder': [225, 0], 'neck': [255, 0]}, {}


def limb(length, width, color, light, light_dy, light_w, pad, end):
    s = cap(0, 0, length, 0, width, color) + cap(0, light_dy, length, light_dy, light_w, light)
    return s, (-pad, -pad, length + 2 * pad, 2 * pad), {end: [length, 0]}, {}


def forearm():
    L = LENGTHS["forearm"]
    s = (cap(0, 0, L - 20, 0, 32, GRN) + cap(0, -7, L - 32, -7, 5, GRNL) + cap(L - 32, 0, L - 20, 0, 30, GRND)
         + f'<ellipse cx="{L}" cy="0" rx="22" ry="18" fill="{SKIN}"/>')
    return s, (-30, -30, L + 60, 60), {'hand': [L, 0]}, {}


def shoe():
    return (f'<path d="M-24,-22 Q10,-34 40,-18 Q70,-12 74,6 L74,16 L-30,16 Q-36,-4 -24,-22Z" fill="#3A3030"/><rect x="-32" y="12" width="108" height="10" rx="5" fill="#F4F1EA"/>',
            (-40, -40, 125, 70), {'ball': [30, 22]}, {})


P['01-wheel'] = wheel()
P['02-frame'] = frame()
P['03-chainring'] = chainring()
P['04-crank-arm'] = crank()
P['05-pedal'] = pedal()
P['06-head'] = head()
P['07-torso'] = torso()
P['08-upper-arm'] = limb(LENGTHS["upper_arm"], 36, GRN, GRNL, -8, 6, 30, 'elbow')
P['09-forearm-hand'] = forearm()
P['10-thigh'] = limb(LENGTHS["thigh"], 50, NAVY, NAVYL, -12, 7, 35, 'knee')
P['11-shin'] = limb(LENGTHS["shin"], 42, NAVY, NAVYL, -10, 6, 30, 'ankle')
P['12-shoe'] = shoe()


def svg(body, box):
    x, y, w, h = box
    # Pixel size is twice the unit size so the art stays sharp on a Retina iPad.
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w * 2}" height="{h * 2}">'
            f'{body}</svg>\n')


def main():
    (KIT / "drawn").mkdir(parents=True, exist_ok=True)
    kit_path = KIT / "kit.json"
    kit = json.loads(kit_path.read_text()) if kit_path.exists() else {}
    parts = {}
    for name, (body, box, joints, extra) in P.items():
        (KIT / "drawn" / f"{name}.svg").write_text(svg(body, box))
        old = kit.get("parts", {}).get(name, {})
        entry = {"box": list(box), "joints": joints}
        entry.update(extra)
        entry["drawn"] = f"drawn/{name}.svg"
        if "playground" in old:
            entry["playground"] = old["playground"]
        parts[name] = entry
    kit["parts"] = parts
    kit["lengths"] = LENGTHS
    kit_path.write_text(json.dumps(kit, indent=1) + "\n")
    print(f"wrote {len(P)} drawn parts and the joint map to {kit_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
