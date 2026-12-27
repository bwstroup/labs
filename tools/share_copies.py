"""Makes the copies of an app that are shared outside the family. sync_versions.py runs this, so a copy always matches its app.

Run by itself: python3 tools/share_copies.py
Never edit a copy by hand: change the app, then run sync_versions.py. The launchers do not list copies.
Each copy gets its own saved-progress names, so opening both on one iPad never mixes them.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
TEXT = {".html", ".js", ".css", ".json", ".txt"}
NOINDEX = '<meta name="robots" content="noindex">\n'

COPIES = [
    dict(app="chess-lab", to="chess-lab-share", swap=[("Felix", "Rowan"), ("chesslab.", "chesslab.share.")],
         skip={"tests", "CHANGELOG.md", "build.js", "view.json"}, banned=["Felix", "Everett"]),
]


def make(c):
    src, out = ROOT / c["app"], ROOT / c["to"]
    want = {}
    for f in sorted(src.rglob("*")):
        rel = f.relative_to(src)
        if f.is_dir() or c["skip"] & set(rel.parts):
            continue
        data = f.read_bytes()
        if f.suffix in TEXT:
            s = data.decode()
            for a, b in c["swap"]:
                s = s.replace(a, b)
            for word in c["banned"]:
                assert word.lower() not in s.lower(), f"{rel} still says {word}"
            if rel.name == "index.html":
                assert s.count("<title>") == 1
                s = s.replace("<title>", NOINDEX + "<title>")
            data = s.encode()
        want[rel] = data
    changed = 0
    for rel, data in want.items():
        p = out / rel
        if not p.exists() or p.read_bytes() != data:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(data)
            changed += 1
    extra = [str(p.relative_to(out)) for p in out.rglob("*") if p.is_file() and p.relative_to(out) not in want]
    print(f"{c['to']}: copied from {c['app']}, {changed} of {len(want)} files changed" + (f"; not in the app any more: {extra}" if extra else ""))


for c in COPIES:
    make(c)
