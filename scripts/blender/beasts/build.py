"""Build one beast as a skinned, animated GLB (before web optimisation).

    python build.py <rig> <out.glb> [work dir]

Prints a JSON line `BEAST {...}` with height and clips for the manifest.
"""

import importlib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import forge  # noqa: E402

MODULES = {
    'kaliya': 'serpents', 'aghasura_head': 'serpents',
    'bakasura': 'birds', 'hamsa': 'birds', 'garuda': 'birds',
    'dhenuka': 'quads', 'arista': 'quads', 'kesi': 'quads', 'vatsasura': 'quads', 'surabhi': 'quads',
    'kuvalayapida': 'elephants', 'airavata': 'elephants',
    'trinavarta': 'wind',
}


def main(rig, out, work):
    forge.clear()
    mod = importlib.import_module(MODULES[rig])
    b = getattr(mod, rig)()
    b.make(out, work)
    info = dict(rig=rig, height=round(b.height, 2), clips={c['name']: dict(dur=round(c['dur'], 3), loop=c['loop']) for c in b.clips}, extras=b.extras)
    print('BEAST ' + json.dumps(info), flush=True)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(sys.argv[2])), 'work'))
