#!/usr/bin/env python3
"""Generate Krsna Leela UI art (SVG, ThorVG-safe) into assets/art/ui and assets/art/icons.

    python3 tools/uigen/build.py
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))

import ui  # noqa: E402


def main():
    uidir = os.path.join(ROOT, 'assets', 'art', 'ui')
    icdir = os.path.join(ROOT, 'assets', 'art', 'icons')
    os.makedirs(uidir, exist_ok=True)
    os.makedirs(icdir, exist_ok=True)
    files = ui.build_all()
    for name, svg in files.items():
        with open(os.path.join(uidir, name), 'w') as fh:
            fh.write(svg)
    with open(os.path.join(uidir, 'slices.json'), 'w') as fh:
        json.dump(dict(sorted(ui.SLICES.items())), fh, indent=2)
        fh.write('\n')
    n_icons = 0
    try:
        import icons
        for name, svg in icons.build_all().items():
            with open(os.path.join(icdir, name), 'w') as fh:
                fh.write(svg)
            n_icons += 1
    except ImportError:
        pass
    print('wrote %d ui files, %d icons' % (len(files), n_icons))


if __name__ == '__main__':
    main()
