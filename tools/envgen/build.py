#!/usr/bin/env python3
"""Generate the environment illustrations into assets/art/env/ (+ manifest.json).

usage: python3 tools/envgen/build.py [name ...]      (no names = everything)

Every asset is deterministic (seeded).  See README in the report / manifest:
cards are camera-facing cut-outs; textures are seamless tiles.
"""
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(ROOT, "assets", "art", "env")

import registry  # noqa: E402


def main(argv):
    os.makedirs(OUT, exist_ok=True)
    cards, textures = registry.collect()
    want = set(argv)
    man_path = os.path.join(OUT, "manifest.json")
    manifest = {"cards": {}, "textures": {}}
    if want and os.path.exists(man_path):
        with open(man_path) as f:
            manifest = json.load(f)
    t_all = time.time()
    total = 0
    for name, meta in cards.items():
        if want and name not in want:
            continue
        t0 = time.time()
        doc = meta["fn"]()
        svg = doc.svg()
        with open(os.path.join(OUT, name + ".svg"), "w") as f:
            f.write(svg)
        anchor = getattr(doc, "anchor", None) or (doc.w / 2, doc.h)
        manifest["cards"][name] = {
            "w": meta["w"], "anchor": [round(anchor[0], 1), round(anchor[1], 1)], "sway": meta.get("sway", 0.0),
            "solid": meta.get("solid", 0.0), "kind": meta["kind"], "size": [doc.w, doc.h],
        }
        for k in ("h", "note"):
            if k in meta:
                manifest["cards"][name][k] = meta[k]
        total += len(svg)
        flag = "  !! >400KB" if len(svg) > 400_000 else ""
        print(f"{name:16s} {doc.w:5d}x{doc.h:<5d} {len(svg) / 1024:7.1f} KB {time.time() - t0:5.2f}s{flag}")
    for name, meta in textures.items():
        if want and name not in want:
            continue
        t0 = time.time()
        doc = meta["fn"]()
        svg = doc.svg()
        with open(os.path.join(OUT, name + ".svg"), "w") as f:
            f.write(svg)
        entry = {"metres": meta["metres"], "size": [doc.w, doc.h]}
        if "note" in meta:
            entry["note"] = meta["note"]
        manifest["textures"][name] = entry
        total += len(svg)
        print(f"{name:16s} {doc.w:5d}x{doc.h:<5d} {len(svg) / 1024:7.1f} KB {time.time() - t0:5.2f}s")
    manifest["cards"] = dict(sorted(manifest["cards"].items()))
    manifest["textures"] = dict(sorted(manifest["textures"].items()))
    with open(man_path, "w") as f:
        json.dump(manifest, f, indent=1)
    print(f"written {total / 1024 / 1024:.2f} MB in {time.time() - t_all:.1f}s")


if __name__ == "__main__":
    main(sys.argv[1:])
