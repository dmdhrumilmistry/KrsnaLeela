#!/usr/bin/env python3
"""Generate every character JSON into assets/art/characters/.

usage: python3 tools/artgen/build.py [id ...]
"""
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(ROOT, "assets", "art", "characters")

import characters  # noqa: E402  (registers everything)
try:
    import cast_more  # noqa: F401,E402
except ImportError:
    pass
try:
    import animals  # noqa: F401,E402
except ImportError:
    pass
import cast_divine  # noqa: F401,E402


def main(argv):
    os.makedirs(OUT, exist_ok=True)
    ids = argv or list(characters.REGISTRY)
    total = 0
    t0 = time.time()
    for cid in ids:
        fn = characters.REGISTRY[cid]
        ch = fn()
        n = ch.write(os.path.join(OUT, cid + ".json"))
        total += n
        flag = "  !! >250KB" if n > 250_000 else ""
        print(f"{cid:18s} {n / 1024:7.1f} KB{flag}")
    print(f"{len(ids)} characters, {total / 1024 / 1024:.2f} MB, {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main(sys.argv[1:])
