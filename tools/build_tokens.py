"""Writes shared/engine/v1/tokens.css from design/tokens.json (the Lab Design Sheet). Never edit tokens.css by hand.

Run: python3 tools/build_tokens.py        (writes the file)
     python3 tools/build_tokens.py --check (exit 1 if tokens.css is out of date; used by tools/check_content.py)

Each colour becomes --t-<name>. Day values sit on :root; Dusk values apply when the device is in dark mode,
or when the reader picks Dusk on an app's About screen (html[data-theme=dusk]). Day can be forced the same way.
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "design" / "tokens.json"
OUT = ROOT / "shared" / "engine" / "v1" / "tokens.css"


def build():
    d = json.loads(SRC.read_text())
    day = [f"--t-{t['name']}:{t['value']['day']}" for t in d["color"]["tokens"]]
    dusk = [f"--t-{t['name']}:{t['value']['dusk']}" for t in d["color"]["tokens"]]
    other = [f"--t-{t['name']}:{t['value']}" for k in ("spacing", "radius") for t in d[k]["tokens"]]
    j = ";\n  ".join
    return (f"/* Generated from design/tokens.json ({d['name']} version {d['version']}) by tools/build_tokens.py. Do not edit by hand. */\n"
            f":root{{\n  {j(day + other)};\n}}\n"
            f":root[data-theme=dusk]{{\n  {j(dusk)};\n}}\n"
            f"@media (prefers-color-scheme:dark){{:root:not([data-theme=day]){{\n  {j(dusk)};\n}}}}\n")


if __name__ == "__main__":
    css = build()
    if "--check" in sys.argv:
        ok = OUT.exists() and OUT.read_text() == css
        print("tokens.css is up to date" if ok else "tokens.css is out of date: run python3 tools/build_tokens.py")
        sys.exit(0 if ok else 1)
    OUT.write_text(css)
    print("wrote", OUT.relative_to(ROOT))
