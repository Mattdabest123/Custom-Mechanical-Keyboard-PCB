#!/usr/bin/env python3
"""Refresh simulator/via-keyboards.json: the name and ID of every keyboard VIA supports.

Only names and IDs are kept here. The layouts stay with VIA, and the page loads one when it's picked.
Usage: python3 scripts/update_via_list.py [an existing copy of github.com/the-via/keyboards]
"""
import json, subprocess, sys, tempfile, urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent
request = urllib.request.Request("https://usevia.app/definitions/supported_kbs.json", headers={"User-Agent": "keyboard-simulator-list"})
with urllib.request.urlopen(request, timeout=60) as r:
    wanted = json.load(r)["vendorProductIds"]
if len(sys.argv) > 1:
    repo = Path(sys.argv[1])
else:
    repo = Path(tempfile.mkdtemp()) / "keyboards"
    subprocess.run(["git", "clone", "-q", "--depth", "1", "https://github.com/the-via/keyboards.git", str(repo)], check=True)

names = {"v2": {}, "v3": {}}
for version, folder in (("v2", "src"), ("v3", "v3")):
    for path in (repo / folder).rglob("*.json"):
        d = json.loads(path.read_text(encoding="utf-8-sig"))
        if "vendorId" in d:
            name = d["name"] if isinstance(d["name"], str) else " / ".join(d["name"]["options"])
            names[version][int(d["vendorId"], 16) * 65536 + int(d["productId"], 16)] = " ".join(name.split())

# [name, ID, 2 or 3]: the number says which of VIA's two folders the layout is in.
rows, missing = [], []
for version, ids in wanted.items():
    for i in ids:
        (rows.append([names[version][i], i, int(version[1])]) if i in names[version] else missing.append(i))
if missing:
    raise SystemExit(f"No name found for {len(missing)} keyboards, for example {missing[:5]}")
rows.sort(key=lambda r: (r[0].lower(), r[1]))
(root / "simulator/via-keyboards.json").write_text("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n]\n")
print(f"Wrote {len(rows)} keyboards")
