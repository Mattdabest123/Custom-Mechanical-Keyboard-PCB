#!/usr/bin/env python3
"""Build simulator/index.html from the template and the PCB's key/LED table."""
import base64, csv, json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
with open(root / "hardware/keymap_led_map.csv", newline="") as f:
    keys = [{
        "name": r["key"], "row": int(r["row"]), "col": int(r["col"]),
        "sw": int(r["cathode_SW"]), "cs": int(r["anode_CS"]),
        "x": round(float(r["x_mm"]) / 19.05, 4), "y": round(float(r["y_mm"]) / 19.05, 4),
    } for r in csv.DictReader(f)]

for what, seen in (("name", {k["name"] for k in keys}),
                   ("matrix position", {(k["row"], k["col"]) for k in keys}),
                   ("LED", {(k["sw"], k["cs"]) for k in keys})):
    if len(keys) != 84 or len(seen) != 84:
        raise SystemExit(f"Expected 84 unique keys, but {what} has {len(seen)} of {len(keys)}")

html = (root / "simulator/template.html").read_text()
marker = "/*KEYS*/[]"
if html.count(marker) != 1:
    raise SystemExit("Key marker missing from template.html")
# Fonts go inside the page so it works offline from the ZIP. Licenses are in simulator/fonts.
fonts = ""
for family, name, kind, weight in (
        ("Dela Gothic One", "dela-gothic-one-title-only.woff2", "woff2", "400"),
        ("National Park", "national-park.woff2", "woff2", "400 700"),
        ("Routed Gothic", "routed-gothic.ttf", "truetype", "400")):
    data = base64.b64encode((root / "simulator/fonts" / name).read_bytes()).decode()
    fonts += f'@font-face{{font-family:"{family}";font-weight:{weight};src:url(data:font/{kind};base64,{data}) format("{kind}")}}\n'
if html.count("/*FONTS*/") != 1:
    raise SystemExit("Font marker missing from template.html")
html = html.replace("/*FONTS*/", fonts)
for mark, text in (("/*BOARDS*/", (root / "simulator/boards.js").read_text()),
                   ("/*VIALIST*/[]", json.dumps(json.loads((root / "simulator/via-keyboards.json").read_text()), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c"))):
    if html.count(mark) != 1:
        raise SystemExit(f"{mark} marker missing from template.html")
    html = html.replace(mark, text)
(root / "simulator/index.html").write_text(html.replace(marker, json.dumps(keys)))
print("Wrote simulator/index.html with 84 keys")
