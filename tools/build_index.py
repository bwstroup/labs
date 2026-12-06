"""Builds the address book, shared/content/index.json, from every app on the shared engine.

Run: python3 tools/build_index.py          (writes the file)
     python3 tools/build_index.py --check  (exit 1 if it is out of date; tools/check_content.py runs this)

Every card has a stable address: app/module/card, for example life-lab/B3/diffusion-and-cell-size.
"cards" is rebuilt from the app folders each time, so moving a file changes the index, never the address.
"outside" is kept as it is: hand-entered links to cards that live outside this repository
(Math Lab's artifact until it moves in), each {"url": ..., "title": ..., "app": ...}.
"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from engine_apps import ROOT, find_apps  # noqa: E402

OUT = ROOT / "shared" / "content" / "index.json"


def build():
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    apps, cards = {}, {}
    for a in find_apps(include_specimen=False):
        apps[a["id"]] = a["title"]
        for cid, c in a["cards"].items():
            t = c["data"] or {}
            cards[f"{a['id']}/{c['module']}/{cid}"] = dict(file=str(c["file"].relative_to(ROOT)), title=t.get("title", ""), level=t.get("level", ""), app=a["title"])
    return {
        "about": "The address book of the study apps. Built by tools/build_index.py: edit only \"outside\" by hand.",
        "apps": dict(sorted(apps.items())),
        "cards": dict(sorted(cards.items())),
        "outside": old.get("outside", {}),
    }


def text():
    return json.dumps(build(), indent=1, ensure_ascii=False) + "\n"


if __name__ == "__main__":
    t = text()
    if "--check" in sys.argv:
        ok = OUT.exists() and OUT.read_text() == t
        print("index.json is up to date" if ok else "index.json is out of date: run python3 tools/build_index.py")
        sys.exit(0 if ok else 1)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(t)
    d = json.loads(t)
    print(f"wrote {OUT.relative_to(ROOT)}: {len(d['cards'])} cards from {len(d['apps'])} apps, {len(d['outside'])} outside links")
