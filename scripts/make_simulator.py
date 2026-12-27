#!/usr/bin/env python3
"""Build simulator/index.html from the template and the PCB's key/LED table."""
import csv, json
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
(root / "simulator/index.html").write_text(html.replace(marker, json.dumps(keys)))
print("Wrote simulator/index.html with 84 keys")
