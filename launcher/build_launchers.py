"""Builds felix/index.html and everett/index.html from APPS below.
To add an app to a launcher: add a row here and a row in BATON.md, run `python3 tools/sync_versions.py`, commit.
Each row: (folder, name, one-line blurb for Felix's page, who: 'felix'|'everett', icon file in that folder[, query]).
An app on both launchers gets one row per kid; the optional query (e.g. "?kid=felix") picks its level."""
import json, html, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from baton import read_baton  # versions come from BATON.md
BATON = read_baton()
APPS = [
 ("word-lab",            "Word Lab",     "Homophones, palindromes, word origins and alphabets", "felix", "icon-180.png"),
 ("build-lab",           "Build Lab",    "Blueprints, rooms, maps and a whole city",            "felix", "icon-180.png"),
 ("orbit-lab",           "Orbit Lab",    "Space-station math and the Solar System Tour",        "felix", "apple-touch-icon.png"),
 ("pattern-lab",         "Pattern Lab",  "Shapes, the digits of pi and fractals at a field station", "felix", "apple-touch-icon.png"),
 ("logic-lab",           "Logic Lab",    "Clue grids, riddles and dragon games",                "felix", "apple-touch-icon.png"),
 ("gizmo-lab",           "Gizmo Lab",    "How machines work, room by room",                     "felix", "apple-touch-icon.png"),
 ("culture-lab",         "Culture Lab",  "Letters from nine pen pals around the world",         "felix", "apple-touch-icon.png"),
 ("history-lab",         "History Lab",  "The museum after dark and its Night Cases",           "felix", "apple-touch-icon.png"),
 ("data-lab",            "Data Lab",     "Count it, chart it, catch the sneaky graphs",         "felix", "apple-touch-icon.png"),
 ("time-lab",            "Time Lab",     "Clocks, sundials, the Moon and deep time",            "felix", "apple-touch-icon.png"),
 ("wild-lab",            "Wild Lab",     "The tree of life in the Seven Domes",                 "felix", "apple-touch-icon.png"),
 ("science-exploration", "Science Lab",  "Rocks and minerals at Base Camp Ridge",               "felix", "apple-touch-icon.png"),
 ("body-lab",            "Body Lab",     "A road trip through the human body",                  "felix", "apple-touch-icon.png"),
 ("chess-lab",           "Chess Lab",    "Chess ideas to play with Dad",                        "felix", "apple-touch-icon.png"),
 ("energy-lab",          "Energy Lab",   "Power the town: sun, wind, water, atoms and more",   "felix", "apple-touch-icon.png"),
 ("earth-lab",           "Earth Lab",    "Weather, farms, energy, water and wildlife aboard Skyship Earthwatch", "felix", "apple-touch-icon.png"),
 ("behavior-lab",        "Behavior Lab", "Alien scientists study the strangest creatures: humans", "felix", "apple-touch-icon.png"),
 ("money-lab",           "Money Lab",    "Gigs, a smoothie stand and a stock in Las Veritas", "felix", "apple-touch-icon.png"),
 ("relationships-lab",   "Relationships Lab", "Feelings and friendship with the Pod", "felix", "apple-touch-icon.png", "?kid=felix"),
 ("vroom-garage",        "Vroom Garage", "", "everett", "apple-touch-icon.png"),
 ("dino-world",          "Dino World",   "", "everett", "apple-touch-icon.png"),
 ("alphabet-zoo",        "Letter Lookout", "", "everett", "apple-touch-icon.png"),
 ("wellness-lab",        "Wellness Lab", "", "everett", "apple-touch-icon.png"),
]
APPS = [r if len(r) == 6 else r + ("",) for r in APPS]
for f, n, b, w, i, q in APPS:
    assert (ROOT / f / i).exists(), f"missing icon {f}/{i}"
    assert (ROOT / f / "index.html").exists(), f"missing app {f}"
    assert f in BATON, f"{n} ({f or 'top level'}) has no row in BATON.md"
apps = [dict(id=f or "word-lab", href=f"../{f}/{q}" if f else "../", icon=f"../{f}/{i}" if f else f"../{i}", name=n, blurb=b, who=w, code=BATON[f]["code"], version=BATON[f]["version"], date=BATON[f]["date"]) for f, n, b, w, i, q in APPS]
TPL = (ROOT / "launcher" / "template.html").read_text()
for who, title, short in [("felix", "Felix's Apps", "Felix"), ("everett", "Everett's Apps", "Everett")]:
    out = TPL.replace("__WHO__", who).replace("__TITLE__", html.escape(title)).replace("__SHORT__", short)
    # One app per line: when two changes update different apps, git can merge them without a conflict.
    out = out.replace("__APPS__", "[\n" + ",\n".join(json.dumps(a, ensure_ascii=False) for a in apps) + "\n]")
    out = out.replace("__LAUNCHER_VERSION__", html.escape(f'{BATON["launcher"]["version"]} · {BATON["launcher"]["date"]}'))
    d = ROOT / who; d.mkdir(exist_ok=True)
    (d / "index.html").write_text(out)
    print("wrote", d / "index.html", sum(a["who"] == who for a in apps), "apps")
