"""The villages' texture sheet: photographed surfaces (Poly Haven, CC0; see
scripts/photos.mjs) for thatch, mud and lime plaster, clay floors, planks,
beams, bamboo, brick, red sandstone, cloth, and the painted red-earth dado
with its white mandana border.

Writes village_color.png, village_normal.png (red, green: the slope; blue:
lamplight at night, unused here), village_surface.png (red: how far the
building's own colour tints it; green: roughness; blue: metal) and
village_tiles.json: { size, tiles: { name: [x, y, w, h, metres wide, metres high] } }.

    python village_sheet.py <photo dir> <out dir>
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

SIZE, T, PAD = 2048, 512, 8


def load(src, name, kind, n):
    im = Image.open(os.path.join(src, f'{name}_{kind}.jpg')).convert('RGB').resize((n, n), Image.LANCZOS)
    return np.asarray(im).astype(float) / 255


def even(c):
    """Take out broad light and dark patches, which would show as a grid."""
    lum = c.mean(-1)
    broad = ndimage.gaussian_filter(lum, c.shape[0] / 7, mode='wrap')
    return c * (lum.mean() / np.maximum(broad, 0.05))[..., None] ** 0.85


def grade(c, tint=(1, 1, 1), bright=1.0, sat=1.0, contrast=1.0):
    m = c.mean((0, 1))
    c = m + (c - m) * contrast
    grey = c @ np.array([0.3, 0.6, 0.1])
    c = grey[..., None] + (c - grey[..., None]) * sat
    return np.clip(c * np.array(tint) * bright, 0, 1)


def noise(n, scale, seed):
    r = np.random.default_rng(seed)
    a = r.random((n, n))
    return ndimage.gaussian_filter(a, scale, mode='wrap')


def photo(src, name, tint=(1, 1, 1), bright=1.0, sat=1.0, contrast=1.0, depth=1.0):
    def fn(n):
        c = grade(even(load(src, name, 'diff', n)), tint, bright, sat, contrast)
        nm = load(src, name, 'nor_gl', n)
        nm[..., :2] = 0.5 + (nm[..., :2] - 0.5) * depth
        return c, nm
    return fn


def dado(src):
    """Red earth (geru) to the knee, a white painted border above it, lime over that."""
    def fn(n):
        mud, nm = photo(src, 'clay_plaster', (1.0, 0.95, 0.9), 1.2)(n)
        lime, _ = photo(src, 'patterned_clay_plaster', (1.08, 1.05, 1.0), 1.12, 0.6)(n)
        y = np.arange(n)[:, None] / n                       # 0 at the top of the image
        geru = grade(mud, (1.25, 0.62, 0.42), 0.85, 1.4)
        c = np.where((y > 0.55)[..., None], geru, lime)
        # The border: a white band with a row of painted dots and triangles.
        x = np.arange(n)[None] / n
        band = (y > 0.47) & (y < 0.55)
        c = np.where(band[..., None], geru * 0.95, c)
        k = (x * 12) % 1
        tri = band & (np.abs(k - 0.5) * 2 < (y - 0.47) / 0.08) & (y > 0.48)
        dots = (((x * 24) % 1 - 0.5) ** 2 + ((y - 0.505) * 24 * 0.5 / 0.04 * 0.04) ** 2 < 0.04) & band
        paint = np.clip(0.92 - 0.12 * noise(n, 2, 3), 0, 1)[..., None] * np.array([1, 0.97, 0.9])
        c = np.where((tri | dots)[..., None], paint, c)
        c = c * (1 - 0.18 * np.exp(-((y - 1) / 0.08) ** 2))[..., None]    # damp at the foot
        return np.clip(c, 0, 1), nm
    return fn


def dark(n):
    c = np.zeros((n, n, 3)) + np.array([0.06, 0.05, 0.045]) * (0.8 + 0.4 * noise(n, 6, 1))[..., None]
    return c, np.zeros((n, n, 3)) + [0.5, 0.5, 1]


# name: (column, row, metres wide, metres high, maker, tint mask, roughness)
def tiles(src):
    return {
        'thatch': (0, 0, 2.2, 2.2, photo(src, 'thatch_roof_angled', (1.15, 1.02, 0.78), 1.55, 0.95, 1.05, 1.3), 0.35, 0.95),
        'mud': (1, 0, 2.0, 2.0, photo(src, 'clay_plaster', (1.0, 0.97, 0.93), 1.42, 0.72, 1.5, 1.4), 0.6, 0.9),
        'lime': (2, 0, 2.0, 2.0, photo(src, 'patterned_clay_plaster', (1.06, 1.04, 1.0), 1.15, 0.55, 1.0, 1.0), 1.0, 0.85),
        'floor': (3, 0, 2.4, 2.4, photo(src, 'clay_floor_001', (1.0, 0.96, 0.92), 1.3, 0.7), 0.5, 0.9),
        'planks': (0, 1, 2.0, 2.0, photo(src, 'old_planks_02', (1.08, 0.98, 0.86), 1.1, 1.1), 0.3, 0.8),
        'beam': (1, 1, 1.4, 1.4, photo(src, 'rough_wood', (1.12, 0.96, 0.80), 1.0, 1.3), 0.35, 0.8),
        'bamboo': (2, 1, 2.0, 2.0, photo(src, 'bamboo_wall', (1.04, 1.0, 0.9), 1.05), 0.3, 0.7),
        'brick': (3, 1, 2.0, 2.0, photo(src, 'red_bricks_04', (1.0, 0.95, 0.92)), 0.4, 0.9),
        'sandstone': (0, 2, 2.6, 2.6, photo(src, 'red_sandstone_wall', (1.12, 0.94, 0.84), 1.05, 1.05), 0.4, 0.85),
        'cloth': (1, 2, 1.0, 1.0, photo(src, 'hessian_230', (1.15, 1.1, 1.0), 1.25, 0.4), 1.0, 0.95),
        'stucco': (2, 2, 2.0, 2.0, photo(src, 'white_stucco', (1, 0.98, 0.95), 1.0, 1.0, 1.6, 2.0), 1.0, 0.8),
        'straw': (3, 2, 1.0, 1.0, photo(src, 'thatch_roof_angled', (1.25, 1.1, 0.78), 1.75, 0.95, 0.9), 0.4, 0.95),
        'dado': (0, 3, 2.0, 2.0, dado(src), 0.2, 0.9),
        'earth': (1, 3, 2.4, 2.4, photo(src, 'brown_mud_dry', (1.0, 0.96, 0.92), 1.3, 0.75), 0.5, 0.95),
        'clay': (2, 3, 1.0, 1.0, photo(src, 'clay_plaster', (1.0, 1.0, 1.0), 1.25, 0.2, 1.2, 1.2), 1.0, 0.7),
        'soot': (3, 3, 1.0, 1.0, dark, 0.0, 1.0),
    }


def main(src, out):
    color = np.zeros((SIZE, SIZE, 3))
    normal = np.zeros((SIZE, SIZE, 3)) + [0.5, 0.5, 0]
    surface = np.zeros((SIZE, SIZE, 3))
    table = {}
    n = T
    for name, (cx, cy, mw, mh, fn, tint, rough) in tiles(src).items():
        c, nm = fn(n)
        x0, y0 = cx * T, cy * T
        # Wrap the edges into the padding, so mips do not bleed.
        idx = (np.arange(T) - PAD) % n
        color[y0:y0 + T, x0:x0 + T] = c[idx][:, idx]
        normal[y0:y0 + T, x0:x0 + T, :2] = nm[idx][:, idx][..., :2]
        surface[y0:y0 + T, x0:x0 + T] = [tint, rough, 0]
        table[name] = [x0 + PAD, y0 + PAD, T - 2 * PAD, T - 2 * PAD, mw, mh]
        print(f'  {name}: {np.round(c.mean((0, 1)), 2)}', flush=True)
    for nm, a in (('village_color', color), ('village_normal', normal), ('village_surface', surface)):
        Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(out, nm + '.png'))
    with open(os.path.join(out, 'village_tiles.json'), 'w') as f:
        json.dump({'size': SIZE, 'tiles': table}, f, indent=0)


if __name__ == '__main__':
    main(*sys.argv[1:3])
