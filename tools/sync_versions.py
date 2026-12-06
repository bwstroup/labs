"""Copies each app's Version and Date from BATON.md into the app, then rebuilds the launchers.

Run from anywhere: python3 tools/sync_versions.py

Each app's index.html gets one stamp block (between the two app-version comments).
The block sets window.APP_VERSION = {app, version, date}; an app shows it on its own Grown-ups screen once it has been wired in.
The launchers' Grown-ups sheet lists every app's version from the same table.
"""
import json, pathlib, re, runpy, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from baton import read_baton  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
START, END = "<!-- app-version: start -->", "<!-- app-version: end -->"
BLOCK_RE = re.compile(re.escape(START) + r".*?" + re.escape(END), re.S)


def stamp(path, info):
    text = path.read_text()
    data = json.dumps(dict(app=info["app"], version=info["version"], date=info["date"]), ensure_ascii=False)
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


rows = read_baton()
for folder, info in rows.items():
    if folder == "launcher":
        continue  # the launchers get their stamp from build_launchers.py
    if folder in ("shared", "shared/engine"):
        continue  # the shared engine has no page; its release number is in shared/engine/VERSION
    page = ROOT / folder / "index.html"
    assert page.exists(), f"BATON.md lists {info['app']} but {page} is missing"
    print(("stamped " if stamp(page, info) else "already up to date ") + f"{info['app']} {info['version']} {info['date']}")

runpy.run_path(str(ROOT / "launcher" / "build_launchers.py"), run_name="__main__")
