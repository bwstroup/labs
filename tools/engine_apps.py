"""Finds the apps that run on the shared study engine and reads their cards. Used by the engine's checkers.

An engine app is a top-level folder whose index.html loads the engine script, ../shared/engine/v<N>/engine.js.
Apps that only borrow the shared look (tokens.css), such as Card Room and Money Lab, are not engine apps. It may have a settings.json
(engine 1.2.0 and later) or the older inline window.MM_APP with content/app.json and content/topics/.
The engine specimen (tools/engine-specimen) is included for checking but never goes in the address book.
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SPECIMEN = ROOT / "tools" / "engine-specimen"
ENGINE_SCRIPT = re.compile(r"shared/engine/v\d+/engine\.js")


def find_apps(include_specimen=True):
    folders = [p.parent for p in sorted(ROOT.glob("*/index.html")) if ENGINE_SCRIPT.search(p.read_text())]
    if include_specimen and SPECIMEN.exists():
        folders.append(SPECIMEN)
    return [read_app(f) for f in folders]


def read_app(folder):
    page = (folder / "index.html").read_text()
    settings = {}
    if (folder / "settings.json").exists():
        settings = json.loads((folder / "settings.json").read_text())
    m = re.search(r"window\.MM_APP\s*=\s*\{([^}]*)\}", page)
    inline = dict(re.findall(r"(\w+)\s*:\s*'([^']*)'", m.group(1))) if m else {}
    config = folder / settings.get("config", inline.get("config", "content/app.json"))
    topics = folder / settings.get("topics", inline.get("topics", "content/topics/"))
    app_json = json.loads(config.read_text())
    cards = {}
    for code, mod in app_json["modules"].items():
        for cid in mod.get("cards", []):
            f = topics / (cid + ".json")
            cards[cid] = dict(module=code, file=f, data=json.loads(f.read_text()) if f.exists() else None)
    return dict(id=settings.get("app", folder.name), folder=folder, page=page, settings=settings,
                app=app_json, cards=cards, specimen=bool(settings.get("specimen")), title=app_json.get("title", folder.name))
