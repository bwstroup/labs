#!/usr/bin/env python3
"""Inline shared/kit.js into a single-file app at publish time (stdlib only).

The app marks where the kit goes with a block (keep the markers; they are reused on the next run):

    <!-- KIT:BEGIN -->
    <script src="../shared/kit.js"></script>
    <!-- KIT:END -->

Usage:
    python3 shared/inline.py APP.html [APP2.html ...]    replace each block with the current kit, in place
    python3 shared/inline.py --check APP.html [...]      exit 0 if every inlined copy is current, 1 if not
    options: --kit PATH (default: kit.js next to this script), --out PATH (one app only; write there instead)

The inlined block is  <script>/* kit v1.0.0 sha256:<12 hex> */ ...kit.js... </script>,
and --check compares that hash with the hash of the kit file now.
"""
import argparse
import hashlib
import pathlib
import re
import sys

BLOCK = re.compile(r"(<!-- KIT:BEGIN -->)(.*?)(<!-- KIT:END -->)", re.S)
STAMP = re.compile(r"/\* kit v([\w.\-]+) sha256:([0-9a-f]{12}) \*/")


def kit_info(kit_path):
    """Return (source, version, short sha256) for the kit file."""
    src = pathlib.Path(kit_path).read_text(encoding="utf-8")
    if re.search(r"</script", src, re.I):
        sys.exit("kit.js contains '</script' and cannot be inlined safely")
    m = re.search(r"VERSION:\s*'([^']+)'", src)
    ver = m.group(1) if m else "0"
    return src, ver, hashlib.sha256(src.encode("utf-8")).hexdigest()[:12]


def inline(html, src, ver, digest):
    """Return html with the marker block's content replaced by the inlined kit."""
    blocks = BLOCK.findall(html)
    if len(blocks) != 1:
        raise ValueError("expected exactly one <!-- KIT:BEGIN -->...<!-- KIT:END --> block, found %d" % len(blocks))
    body = "\n<script>/* kit v%s sha256:%s */\n%s</script>\n" % (ver, digest, src if src.endswith("\n") else src + "\n")
    return BLOCK.sub(lambda m: m.group(1) + body + m.group(3), html, count=1)


def check(html, ver, digest):
    """Return (ok, message) for one app's inlined copy."""
    m = BLOCK.search(html)
    if not m:
        return False, "no KIT block"
    s = STAMP.search(m.group(2))
    if not s:
        return False, "KIT block not inlined yet"
    if s.group(2) != digest:
        return False, "stale: has v%s %s, kit is v%s %s" % (s.group(1), s.group(2), ver, digest)
    return True, "current (v%s %s)" % (ver, digest)


def main(argv=None):
    """Command-line entry point."""
    here = pathlib.Path(__file__).resolve().parent
    ap = argparse.ArgumentParser(description="Inline shared/kit.js into single-file apps.")
    ap.add_argument("apps", nargs="+", help="app HTML files")
    ap.add_argument("--check", action="store_true", help="only report whether each inlined copy is current")
    ap.add_argument("--kit", default=str(here / "kit.js"), help="path to kit.js")
    ap.add_argument("--out", help="write the result here instead of in place (one app only)")
    a = ap.parse_args(argv)
    if a.out and len(a.apps) != 1:
        ap.error("--out takes exactly one app")
    src, ver, digest = kit_info(a.kit)
    bad = 0
    for app in a.apps:
        p = pathlib.Path(app)
        html = p.read_text(encoding="utf-8")
        if a.check:
            ok, msg = check(html, ver, digest)
            bad += not ok
            print("%s: %s" % (app, msg))
            continue
        try:
            new = inline(html, src, ver, digest)
        except ValueError as e:
            bad += 1
            print("%s: %s" % (app, e))
            continue
        target = pathlib.Path(a.out) if a.out else p
        if target == p and new == html:
            print("%s: already current (v%s %s)" % (app, ver, digest))
            continue
        target.write_text(new, encoding="utf-8")
        print("%s: inlined kit v%s %s -> %s" % (app, ver, digest, target))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
