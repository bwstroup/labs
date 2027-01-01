"""Copies each app's Version and Date from BATON.md into the app, then rebuilds the launchers.

Run from anywhere: python3 tools/sync_versions.py

Each app's index.html gets one stamp block (between the two app-version comments).
The block sets window.APP_VERSION = {app, code, version, date}; an app shows it on its own Grown-ups screen once it has been wired in.
The launchers' Grown-ups sheet lists every app's version from the same table.
Apps on the shared engine also get ?v=... on their local scripts and style sheets (engine files: shared/engine/VERSION;
the app's own files: its version and date), so phones fetch fresh files after every change.
"""
import json, pathlib, re, runpy, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from baton import read_baton  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
START, END = "<!-- app-version: start -->", "<!-- app-version: end -->"
BLOCK_RE = re.compile(re.escape(START) + r".*?" + re.escape(END), re.S)


def stamp(path, info):
    text = path.read_text()
    data = json.dumps(dict(app=info["app"], code=info["code"], version=info["version"], date=info["date"]), ensure_ascii=False)
    block = (f"{START}\n<!-- Kept in step with BATON.md. To change it, change BATON.md and run tools/sync_versions.py. -->\n"
             f"<script>window.APP_VERSION={data};</script>\n{END}")
    if START in text:
        new = BLOCK_RE.sub(lambda m: block, text, count=1)
    else:
        i = text.rfind("</body>")
        if i < 0:
            i = text.rfind("</html>")
        new = text[:i] + block + "\n" + text[i:] if i >= 0 else text.rstrip("\n") + "\n" + block + "\n"
    if new != text:
        path.write_text(new)
        return True
    return False


ASSET_RE = re.compile(r'((?:src|href)=")(?!https?:|//|#|data:)([^"?]+\.(?:js|css))(?:\?v=[^"]*)?(")')
ENGINE_RELEASE = (ROOT / "shared" / "engine" / "VERSION").read_text().strip()


def stamp_assets(path, info):
    """In an app on the shared engine, or one that saves itself for offline use (it has an sw.js), give every local script and style sheet a version in its address
    (engine files: the engine release; the app's own files: the app's version and date), so a phone
    fetches the new file after each change instead of running a saved older copy."""
    text = path.read_text()
    if "shared/engine/" not in text and not (path.parent / "sw.js").exists():
        return False
    own = f"{info['version']}-{info['date']}"
    new = ASSET_RE.sub(lambda m: f"{m.group(1)}{m.group(2)}?v={ENGINE_RELEASE if 'shared/' in m.group(2) else own}{m.group(3)}", text)
    if new != text:
        path.write_text(new)
        return True
    return False


rows = read_baton()
for folder, info in rows.items():
    if folder == "launcher":
        continue  # the launchers get their stamp from build_launchers.py
    if folder in ("shared", "shared/engine", "shared/rig", "shared/specks"):
        continue  # the shared engine has no page; its release number is in shared/engine/VERSION
    page = ROOT / folder / "index.html"
    assert page.exists(), f"BATON.md lists {info['app']} but {page} is missing"
    changed = stamp(page, info)
    changed = stamp_assets(page, info) or changed
    # An app's other pages (such as atlas-lab/globe-test) are stamped too, once they carry the marker.
    for other in sorted((ROOT / folder).rglob("*.html")) if folder else []:
        if other != page and START in other.read_text():
            changed = stamp(other, info) or changed
    print(("stamped " if changed else "already up to date ") + f"{info['app']} {info['version']} {info['date']}")

runpy.run_path(str(ROOT / "tools" / "share_copies.py"), run_name="__main__")
runpy.run_path(str(ROOT / "launcher" / "build_launchers.py"), run_name="__main__")
runpy.run_path(str(ROOT / "tools" / "build_register.py"), run_name="__main__")
