"""Content checker for the apps on the shared study engine. Run: python3 tools/check_content.py

Checks every engine app (and the engine specimen):
  - the module map: every module is on a rung, has a title and a starting level; link-out modules name their app
  - every card: its file exists, its id and module match, it has a title and one level tag (L1, L2 or L3)
  - every equation box has a caption; every picture file exists and has alt text;
    every figure and answer figure has a caption and a credit line; label missions have labels inside the figure
  - every chip (needs, threads, extend links, link-out topics) goes to a card, or is shown as "coming" (counted, not an error)
  - the block order in settings.json uses known blocks; the engine version it names exists
  - no "taster" anywhere in the content
And for the engine itself:
  - shared/content/index.json and shared/engine/v1/tokens.css are up to date
  - no app content inside shared/engine/ (no data files, no app names)
Exit code 1 if anything fails.
"""
import json, pathlib, re, subprocess, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from engine_apps import ROOT, find_apps  # noqa: E402
from baton import read_baton  # noqa: E402

BLOCKS = {"predict", "interactive", "figure", "idea", "mechanism", "try", "practice", "mission", "extend", "threads", "reading"}
LEVELS = {"L1", "L2", "L3"}
fails, notes = [], []
fail = fails.append

index = json.loads((ROOT / "shared/content/index.json").read_text())


def walk(o, path=""):
    yield path, o
    if isinstance(o, dict):
        for k, v in o.items():
            yield from walk(v, f"{path}.{k}" if path else k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from walk(v, f"{path}[{i}]")


def link_state(app, ref):
    """'live' or 'coming', the way the engine will show it."""
    rid = ref.get("id", "")
    if ref.get("status") == "coming":
        return "coming"
    if "/" not in rid:
        if rid in app["cards"]:
            return "live"
        if app["settings"]:
            return "coming"
        return "live" if rid.split("-")[0].upper() in app["app"]["modules"] else "coming"
    parts = rid.split("/")
    if len(parts) not in (2, 3) or not all(parts):
        fail(f"{app['id']}: address {rid!r} is not app/module/card")
        return "coming"
    if parts[0] == app["id"]:
        return "live" if (len(parts) == 3 and parts[2] in app["cards"]) or (len(parts) == 2 and parts[1] in app["app"]["modules"]) else "coming"
    return "live" if rid in index["cards"] or rid in index["outside"] else "coming"


for app in find_apps():
    A, aid, folder = app["app"], app["id"], app["folder"]
    s = app["settings"]
    counts = dict(cards=0, live=0, coming=0, equations=0, pictures=0)
    # settings
    if s:
        if not (ROOT / "shared/engine" / s.get("engine", "?")).is_dir():
            fail(f"{aid}: settings.json names engine {s.get('engine')!r}, which is not in shared/engine/")
        for b in s.get("blocks", []):
            if b not in BLOCKS:
                fail(f"{aid}: unknown block {b!r} in settings.json")
        for src in s.get("scripts", []) + ([s["credits"]] if s.get("credits") else []):
            if not (folder / src).exists():
                fail(f"{aid}: settings.json lists {src}, which is missing")
    # module map
    on_rungs = [m for r in A.get("rungs", []) for m in r["modules"]] + (A.get("side", {}) or {}).get("modules", [])
    for code in on_rungs:
        if code not in A["modules"]:
            fail(f"{aid}: rung lists module {code}, which is not defined")
    for code, m in A["modules"].items():
        if code not in on_rungs:
            fail(f"{aid}: module {code} is on no rung, so it cannot be reached")
        if not m.get("title"):
            fail(f"{aid}: module {code} has no title")
        if m.get("start") not in LEVELS:
            fail(f"{aid}: module {code} starting level {m.get('start')!r}")
        if m.get("elsewhere"):
            e = m["elsewhere"]
            if not e.get("app"):
                fail(f"{aid}: link-out module {code} does not say which app it lives in")
            for ref in e.get("topics", []):
                counts[link_state(app, ref)] += 1
    # cards
    for cid, c in app["cards"].items():
        t = c["data"]
        where = f"{aid}/{c['module']}/{cid}"
        if t is None:
            fail(f"{where}: card file {c['file'].relative_to(ROOT)} is missing")
            continue
        counts["cards"] += 1
        if t.get("id") != cid or t.get("module") != c["module"]:
            fail(f"{where}: the file says id {t.get('id')!r}, module {t.get('module')!r}")
        if not t.get("title"):
            fail(f"{where}: no title")
        if t.get("level") not in LEVELS:
            fail(f"{where}: level {t.get('level')!r}; it needs one of L1, L2, L3")
        for path, o in walk(t):
            last = re.sub(r"\[\d+\]$", "", path).split(".")[-1]
            if last in ("equation", "eq") and isinstance(o, dict) or re.search(r"equations\[\d+\]$", path):
                counts["equations"] += 1
                if not o.get("caption"):
                    fail(f"{where}: equation at {path} has no caption")
            if isinstance(o, dict) and "src" in o:
                counts["pictures"] += 1
                if not (folder / o["src"]).exists():
                    fail(f"{where}: picture {o['src']} is missing")
                if not o.get("alt"):
                    fail(f"{where}: picture at {path} has no alt text")
                if last in ("figure", "answer") and path != "mission.figure":
                    if not o.get("caption"):
                        fail(f"{where}: picture at {path} has no caption")
                    if not o.get("credit"):
                        fail(f"{where}: picture at {path} has no credit line")
            if isinstance(o, str) and re.search(r"taster", o, re.I):
                fail(f"{where}: the word 'taster' at {path}")
        mi = t.get("mission") or {}
        if mi.get("mode") == "label" or mi.get("labels"):
            if not mi.get("figure") or not mi.get("labels"):
                fail(f"{where}: a label mission needs a figure and labels")
            for l in mi.get("labels", []):
                if not l.get("text") or not (0 <= l.get("x", -1) <= 1 and 0 <= l.get("y", -1) <= 1):
                    fail(f"{where}: label {l} needs text and x, y between 0 and 1")
        refs = (t.get("prereqs") or []) + (t.get("threads") or []) + ((t.get("extend") or {}).get("links") or [])
        for ref in refs:
            if not ref.get("label"):
                fail(f"{where}: chip {ref.get('id')} has no label")
            counts[link_state(app, ref)] += 1
    print(f"{aid}: {counts['cards']} cards, {counts['equations']} equation boxes, {counts['pictures']} pictures, "
          f"chips {counts['live']} live and {counts['coming']} coming")

# the engine itself
for tool in ("build_index.py", "build_tokens.py"):
    r = subprocess.run([sys.executable, str(ROOT / "tools" / tool), "--check"], capture_output=True, text=True)
    print(r.stdout.strip())
    if r.returncode:
        fail(r.stdout.strip())
engine = ROOT / "shared/engine"
names = {f for f in read_baton() if f and f not in ("shared", "shared/engine")} | {a["id"] for a in find_apps()}
for f in engine.rglob("*"):
    if not f.is_file():
        continue
    rel = f.relative_to(ROOT)
    if f.suffix == ".json":
        fail(f"{rel}: data file inside the engine; app content belongs in the app's folder")
    if f.suffix in (".js", ".css", ".html", ".md", ".txt", ""):
        txt = f.read_text(errors="ignore")
        for n in sorted(names):
            if re.search(r"(?<![\w-])" + re.escape(n) + r"(?![\w-])", txt) and not (f.name == "CHANGELOG.md" or f.name == "README.md"):
                fail(f"{rel}: mentions the app folder {n!r}; the engine must not know about any one app")
print("no app content inside shared/engine/" if not any("inside the engine" in x or "the engine must not" in x for x in fails) else "")

if fails:
    print(f"\n{len(fails)} problems:")
    for x in fails:
        print("  FAIL", x)
    sys.exit(1)
print("\nAll content checks passed.")
