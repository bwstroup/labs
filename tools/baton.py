"""Reads the table in BATON.md. Used by tools/sync_versions.py and launcher/build_launchers.py."""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent


def read_baton():
    rows = {}
    for line in (ROOT / "BATON.md").read_text().splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) != 5 or cells[0] in ("App", "---") or not line.startswith("|"):
            continue
        app, folder, holder, version, date = cells
        folder = folder.split()[0].strip("`")
        folder = "" if folder == "/" else folder
        assert re.fullmatch(r"v\d+", version), f"bad version {version!r} for {app}"
        assert re.fullmatch(r"\d{4}-\d{2}-\d{2}", date), f"bad date {date!r} for {app}"
        assert holder in ("Code", "Chat", "free"), f"bad holder {holder!r} for {app}"
        rows[folder] = dict(app=app, version=version, date=date, holder=holder)
    return rows
