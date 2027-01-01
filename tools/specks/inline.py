"""Puts the current shared speck tool inside a page that can't load files from this site, such as a Claude artifact.

Run: python3 tools/specks/inline.py page.html [--presets]

The page needs these two lines inside a <script> that comes before its own code; everything between them is replaced:
    /* specks: start */
    /* specks: end */
Never edit the copy in the page. Change shared/specks, then run this again.
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent / "shared" / "specks"
START, END = "/* specks: start */", "/* specks: end */"

page = pathlib.Path(sys.argv[1])
code = (ROOT / "v1" / "specks.js").read_text()
if "--presets" in sys.argv[2:]:
    code += (ROOT / "presets.js").read_text()
assert "</script" not in code, "a closing script tag in the code would end the page's script early"
text = page.read_text()
assert text.count(START) == 1 and text.count(END) == 1, f"{page} needs exactly one '{START}' and one '{END}'"
head, rest = text.split(START)
page.write_text(head + START + "\n" + code + END + rest.split(END)[1])
print(f"Specks {(ROOT / 'VERSION').read_text().strip()} placed in {page}")
