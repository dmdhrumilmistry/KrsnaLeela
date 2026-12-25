"""The pieces of a cowherds' village, wearing the villages' photographed sheet
(village_sheet.py): a round mud hut under its thatch, doors and window
grilles, carved veranda posts, Yaśodā's churning pot, butter pots in their
rope slings, the wooden mortar, the bullock cart, a well, haystacks, the
tulasī altar, clay pots and grain bins, rope beds, fences, troughs and
woodpiles.

Every piece is named v_<name>. Axes: X right, Z up, the front faces -Y
(the game's +Z). Metres; the game stands pieces at their true size.

    python village_parts.py <village_tiles.json> out.glb
"""
import json
import os
import sys

import bpy
import numpy as np

from model import Model, Mat
from core import Surface, unit

PI = np.pi
rng = np.random.default_rng(7)

THATCH = Mat('#ffffff', tile='thatch')
STRAW = Mat('#ffffff', tile='straw')
MUD = Mat('#ffffff', tile='mud')
DADO = Mat('#ffffff', tile='dado')
LIME = Mat('#ffffff', tile='lime')
STUCCO = Mat('#ffffff', tile='stucco')
PLANK = Mat('#ffffff', tile='planks')
BEAM = Mat('#ffffff', tile='beam')
BAMBOO = Mat('#ffffff', tile='bamboo')
BRICK = Mat('#ffffff', tile='brick')
CLOTH = Mat('#ffffff', tile='cloth')
CLAY = Mat('#ffffff', tile='clay')
EARTH = Mat('#ffffff', tile='earth')
FLOOR = Mat('#ffffff', tile='floor')
SOOT = Mat('#ffffff', tile='soot')
STONE = Mat('#ffffff', tile='sandstone')


def tri(x):
    """0 to 1 and back: a texture coordinate that repeats without a seam, mirrored."""
    return np.abs((np.asarray(x, float) % 2) - 1)


def cyl(m, x, y, z, r, h, mat, seg=10, laps=1, cap=True):
    prof = [(0, 0), (r, 0), (r, h), (0, h)] if cap else [(r, 0), (r, h)]
    m.lathe(prof, x, y, z, mat, seg=seg, laps=laps, sharp=40)


def rod(m, a, b, r, mat, seg=6):
    m.tube([a, b], r, mat, seg=seg)


def pot_profile(s=1.0, neck=1.0):
    p = [(0.0, 0.0), (0.10, 0.004), (0.19, 0.05), (0.25, 0.14), (0.265, 0.22), (0.24, 0.31), (0.17, 0.39), (0.11 * neck, 0.43), (0.105 * neck, 0.46), (0.13 * neck, 0.485), (0.12 * neck, 0.50), (0.09 * neck, 0.49)]
    return [(r * s, z * s) for r, z in p]


# -- pieces ----------------------------------------------------------------------------------

def matka(m):
    """A clay water pot, 0.5 m tall."""
    m.lathe(pot_profile(), 0, 0, 0, CLAY, seg=20, laps=2)


def pots(m):
    """Three pots stacked by a wall, the smallest on top."""
    m.lathe(pot_profile(1.0), 0, 0, 0, CLAY, seg=18, laps=2)
    m.lathe(pot_profile(0.8), 0, 0, 0.47, CLAY, seg=16, laps=2)
    m.lathe(pot_profile(0.62), 0.02, 0, 0.85, CLAY, seg=14, laps=1)
    m.lathe(pot_profile(0.9), 0.62, 0.12, 0, CLAY, seg=18, laps=2)
    m.lathe([(0, 0), (0.13, 0.0), (0.17, 0.06), (0.15, 0.1)], -0.48, -0.2, 0, CLAY, seg=14)   # a shallow dish


def churn(m):
    """Yaśodā's churning: the great curd pot, its rod standing in it, the rope
    wound round the rod. The rod's top is tied to a post (the game sets the post)."""
    m.lathe(pot_profile(1.45, 1.25), 0, 0, 0, CLAY, seg=22, laps=2)
    rod(m, (0, 0, 0.25), (0, 0, 1.75), 0.03, BEAM)
    for k in range(6):                                   # the rope's turns
        z = 0.95 + k * 0.05
        a = np.linspace(0, 2 * PI, 13)
        m.tube(np.stack([np.cos(a) * 0.04, np.sin(a) * 0.04, z + a * 0.006], 1), 0.009, CLOTH, seg=4)
    for s in (-1, 1):                                    # the two ends, hanging
        rod(m, (s * 0.04, 0, 1.0), (s * 0.18, -0.25, 0.55), 0.009, CLOTH, seg=4)
    # The paddle at the rod's foot, inside the pot.
    m.box(0, 0, 0.25, 0.22, 0.03, 0.08, BEAM)
    # A ring of rope round the rod at the post, where it turns.
    a = np.linspace(0, 2 * PI, 13)
    m.tube(np.stack([np.cos(a) * 0.05, np.sin(a) * 0.05 + 0.0, a * 0 + 1.55], 1), 0.012, CLOTH, seg=4)


def sikya(m):
    """A butter pot in its rope sling, hung from a hook 1 m above its foot."""
    m.lathe(pot_profile(0.8), 0, 0, 0, CLAY, seg=16, laps=2)
    m.lathe([(0.0, 0.42), (0.12, 0.42), (0.11, 0.45), (0.0, 0.46)], 0, 0, 0, CLOTH, seg=12)   # a cloth over its mouth
    for i in range(4):
        a = i / 4 * 2 * PI + 0.4
        p = np.array([np.cos(a), np.sin(a)])
        # Cords from under the belly, up its side, to the knot.
        m.tube([(p[0] * 0.08, p[1] * 0.08, -0.01), (p[0] * 0.22, p[1] * 0.22, 0.17), (p[0] * 0.17, p[1] * 0.17, 0.36), (0, 0, 1.0)], 0.007, CLOTH, seg=4)
    a = np.linspace(0, 2 * PI, 17)
    m.tube(np.stack([np.cos(a) * 0.215, np.sin(a) * 0.215, a * 0 + 0.17], 1), 0.008, CLOTH, seg=4)


def mortar(m):
    """The wooden mortar (ulūkhala): a log hollowed at the top, 0.62 m; the pestle leans on it."""
    prof = [(0, 0.47), (0.17, 0.47), (0.2, 0.58), (0.27, 0.62), (0.29, 0.58), (0.26, 0.45), (0.22, 0.31), (0.26, 0.12), (0.3, 0.03), (0.3, 0.0), (0.0, 0.0)]
    m.lathe(prof[::-1], 0, 0, 0, BEAM, seg=16, laps=1)
    rod(m, (0.32, 0.12, 0.0), (0.12, 0.05, 1.45), 0.04, BEAM, seg=7)


def bed(m):
    """A rope bed (khāṭ): turned legs, a frame, a woven top, 1.9 x 0.9."""
    W, D, H = 0.9, 1.9, 0.44
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.lathe([(0.0, 0.0), (0.045, 0.0), (0.06, 0.12), (0.04, 0.22), (0.055, 0.32), (0.045, H), (0.0, H)], sx * (W / 2 - 0.05), sy * (D / 2 - 0.05), 0, BEAM, seg=8)
    for sx in (-1, 1):
        m.box(sx * (W / 2 - 0.05), 0, H - 0.07, 0.07, D, 0.07, BEAM, bevel=0.01)
    for sy in (-1, 1):
        m.box(0, sy * (D / 2 - 0.05), H - 0.07, W - 0.1, 0.06, 0.06, BEAM, bevel=0.01)
    m.box(0, 0, H - 0.05, W - 0.12, D - 0.12, 0.02, CLOTH, faces='tu')


def door(m):
    """A plank door, ajar, in a timber frame with a heavy lintel: 1.1 x 2.0."""
    W, H = 1.1, 1.95
    m.box(0, 0.05, 0, W, 0.06, H, SOOT, faces='f')                # the dark room behind
    for s in (-1, 1):
        m.box(s * (W / 2 + 0.06), 0, 0, 0.13, 0.2, H, BEAM, bevel=0.015)
    m.box(0, 0, H, W + 0.5, 0.22, 0.2, BEAM, bevel=0.02)
    m.box(0, -0.02, -0.02, W + 0.3, 0.26, 0.1, BEAM, bevel=0.015)  # the sill
    # One leaf open into the room, one closed.
    m.box(-W / 4, 0.0, 0.02, W / 2 - 0.02, 0.05, H - 0.04, PLANK, bevel=0.01)
    with m.at(W / 2 - 0.02, 0.03, 0.02, yaw=-1.1):
        m.box(-W / 4, 0, 0, W / 2 - 0.02, 0.05, H - 0.04, PLANK, bevel=0.01)
    for z in (0.35, 1.0, 1.6):                                     # battens and nails
        m.box(-W / 4, -0.03, z, W / 2 - 0.08, 0.02, 0.08, BEAM)
    # A painted auspicious mark on the lintel.
    m.box(0, -0.12, H + 0.07, 0.3, 0.01, 0.07, STUCCO, faces='f')


def window(m):
    """A small window with a wooden grille, 0.65 x 0.6, set in a frame."""
    W, H = 0.65, 0.6
    m.box(0, 0.06, 0, W, 0.04, H, SOOT, faces='f')
    for s in (-1, 1):
        m.box(s * (W / 2 + 0.04), 0, -0.04, 0.08, 0.14, H + 0.08, BEAM, bevel=0.01)
    for z in (-0.06, H):
        m.box(0, 0, z, W + 0.24, 0.16, 0.08, BEAM, bevel=0.01)
    for i in range(5):
        x = -W / 2 + W * (i + 0.5) / 5
        m.lathe([(0.0, 0.0), (0.02, 0.0), (0.028, H * 0.3), (0.018, H * 0.5), (0.028, H * 0.7), (0.02, H), (0.0, H)], x, 0.02, 0, BEAM, seg=6)


def vpost(m):
    """A carved veranda post, 2.4 m: a stone foot, an octagonal shaft, a
    bracket capital carrying the beam."""
    m.box(0, 0, 0, 0.34, 0.34, 0.22, STONE, bevel=0.03)
    m.lathe([(0.11, 0.22), (0.12, 0.3), (0.095, 0.38), (0.095, 1.85), (0.115, 1.9), (0.09, 1.96), (0.11, 2.02)], 0, 0, 0, BEAM, seg=8, laps=1)
    m.box(0, 0, 2.02, 0.24, 0.24, 0.1, BEAM, bevel=0.02)
    # Brackets along the beam: curled ends.
    prof = [(-0.5, 0.0), (-0.5, 0.08), (-0.3, 0.1), (-0.1, 0.17), (0.1, 0.17), (0.3, 0.1), (0.5, 0.08), (0.5, 0.0), (0.3, -0.08), (0.12, -0.16), (-0.12, -0.16), (-0.3, -0.08)]
    m.slab([(x, z + 2.28) for x, z in prof], -0.1, 0.1, BEAM, bevel=0.015)


def hut(m):
    """A round mud hut, 4.6 m across: a limewashed wall over a red-earth foot,
    a low door, and a deep conical thatch with a pot on its point."""
    R, H = 2.0, 2.05
    m.lathe([(R + 0.25, -0.5), (R + 0.25, 0.25), (R + 0.05, 0.3)], 0, 0, 0, EARTH, seg=28, laps=6)        # the plinth
    m.lathe([(R, 0.25), (R, H)], 0, 0, 0, DADO, seg=36, laps=6, arc=(0.32, 2 * PI - 0.32))
    m.lathe([(R - 0.25, H), (R - 0.25, 0.25)], 0, 0, 0, MUD, seg=28, laps=4, arc=(0.32, 2 * PI - 0.32))
    # The doorway: its reveals and lintel.
    for s in (-1, 1):
        a = PI - s * 0.32 + PI   # the doorway is at -Y (angle 0 in lathe is -Y)
        x, y = np.sin(s * 0.32) * R, -np.cos(s * 0.32) * R
        m.box(x - s * 0.06, y + 0.12, 0.25, 0.14, 0.32, 1.65, BEAM, bevel=0.01)
        del a
    m.box(0, -R + 0.1, 1.85, 1.6, 0.32, 0.2, BEAM, bevel=0.02)
    m.box(0, -R + 0.25, 0.25, 0.62, 0.05, 1.6, SOOT, faces='f')
    # The thatch: four shaggy courses, each hanging over the last.
    for k in range(4):
        r0, r1 = 2.85 - k * 0.66, 2.2 - k * 0.68
        z0 = H - 0.25 + k * 0.58
        n = 56
        a = np.linspace(0, 2 * PI, n + 1)
        shag = 0.06 * np.sin(a * 13 + k * 2) + 0.04 * np.sin(a * 23 + k)
        R0 = r0 + shag
        rows = [np.stack([np.sin(a) * R0, -np.cos(a) * R0, z0 - 0.12 + shag], 1),
                np.stack([np.sin(a) * R0, -np.cos(a) * R0, z0 + 0.06 + shag * 0.5], 1),
                np.stack([np.sin(a) * max(r1, 0.05), -np.cos(a) * max(r1, 0.05), np.full(n + 1, z0 + 0.9)], 1)]
        G = np.stack(rows, 0)
        UV = np.stack(np.meshgrid(tri(np.linspace(0, 8, n + 1)), [0, 0.12, 1]), -1)
        m.grid(G, THATCH, UV=UV, smooth=True)
        under = np.stack([rows[0], np.stack([np.sin(a) * (r1 * 0.6), -np.cos(a) * (r1 * 0.6), np.full(n + 1, z0 + 0.45)], 1)], 0)[::-1]
        m.grid(under, STRAW, smooth=True)
    m.lathe([(0.0, H + 2.7), (0.24, H + 2.7), (0.15, H + 2.95), (0.0, H + 3.0)], 0, 0, 0, STRAW, seg=12)
    m.lathe(pot_profile(0.55), 0, 0, H + 2.93, CLAY, seg=12)


def haystack(m):
    """A haystack round a pole, 3.4 m across, combed down its sides."""
    n, k = 48, 9
    a = np.linspace(0, 2 * PI, n + 1)
    t = np.linspace(0, 1, k)
    prof_r = 1.7 * np.sin(np.clip(1 - t, 0, 1) * PI / 2) ** 0.7 * (1 - 0.15 * t) + 0.05
    prof_z = 3.0 * np.sin(t * PI / 2) - 0.1
    prof_r[0] = 1.55
    shag = 0.08 * np.sin(a[None] * 9 + t[:, None] * 4) + 0.05 * np.sin(a[None] * 17)
    Rr = prof_r[:, None] + shag * (1 - t[:, None])
    G = np.stack([np.sin(a)[None] * Rr, -np.cos(a)[None] * Rr, prof_z[:, None] + 0 * a[None]], -1)
    UV = np.stack(np.meshgrid(tri(np.linspace(0, 10, n + 1)), tri(t * 3)), -1)
    m.grid(G, STRAW, UV=UV, smooth=True)
    rod(m, (0.05, 0, 2.6), (0.12, 0.05, 3.9), 0.05, BEAM)
    m.lathe([(0.0, 2.85), (0.35, 2.85), (0.0, 3.25)], 0, 0, 0, THATCH, seg=10)


def well(m):
    """A village well: a brick ring with a plastered lip, two posts, a beam
    with a pulley, a rope and a pot."""
    R = 1.15
    m.lathe([(R, -0.4), (R, 0.9)], 0, 0, 0, BRICK, seg=28, laps=4)
    m.lathe([(R - 0.3, 0.9), (R - 0.3, -0.4)], 0, 0, 0, BRICK, seg=28, laps=3)
    m.lathe([(R + 0.06, 0.9), (R + 0.06, 1.0), (R - 0.32, 1.0), (R - 0.32, 0.9)], 0, 0, 0, STUCCO, seg=28, laps=4, sharp=40)
    m.lathe([(0, -0.2), (R - 0.3, -0.2)], 0, 0, 0, SOOT, seg=20)
    m.lathe([(R + 1.0, -0.3), (R + 1.0, 0.06), (R + 0.04, 0.12)], 0, 0, 0, STONE, seg=28, laps=6)   # the apron, wet and worn
    for s in (-1, 1):
        m.box(s * (R + 0.15), 0, 0.9, 0.2, 0.2, 1.5, BEAM, bevel=0.02)
    rod(m, (-(R + 0.3), 0, 2.32), (R + 0.3, 0, 2.32), 0.07, BEAM, seg=8)
    with m.at(0, 0, 2.15, roll=PI / 2):
        m.lathe([(0.0, -0.05), (0.16, -0.05), (0.12, 0.0), (0.16, 0.05), (0.0, 0.05)], 0, 0, 0, BEAM, seg=12)
    rod(m, (0.16, 0, 2.15), (0.16, -0.25, 1.15), 0.01, CLOTH, seg=4)
    m.lathe(pot_profile(0.7), 0.16, -0.25, 0.8, CLAY, seg=14)


def tulasi(m):
    """The tulasī altar (vṛndāvana): a stepped square pedestal, limewashed,
    a niche for the lamp, horns at its corners; the plant is set on top by the game."""
    m.box(0, 0, -0.3, 1.2, 1.2, 0.45, STUCCO, bevel=0.03)
    m.box(0, 0, 0.15, 0.9, 0.9, 0.62, STUCCO, bevel=0.03)
    m.box(0, 0, 0.77, 1.02, 1.02, 0.1, DADO, bevel=0.02)
    m.box(0, 0, 0.87, 0.82, 0.82, 0.18, STUCCO, bevel=0.03)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.lathe([(0.0, 0.0), (0.07, 0.0), (0.04, 0.16), (0.0, 0.2)], sx * 0.36, sy * 0.36, 1.05, STUCCO, seg=6)
    m.box(0, -0.45, 0.25, 0.3, 0.05, 0.36, SOOT, faces='f')                          # the lamp niche
    m.lathe([(0.0, 1.05), (0.3, 1.05), (0.28, 1.12), (0.0, 1.12)], 0, 0, 0, EARTH, seg=12)     # the soil


def cart(m):
    """The bullock cart (śakaṭa): a plank bed between side rails, two spoked
    wheels 1.35 m high, the pole run forward to the yoke, resting on a prop."""
    R = 0.68
    m.box(0, 0.2, 0.98, 1.4, 2.6, 0.09, PLANK, bevel=0.01)
    for s in (-1, 1):
        m.box(s * 0.75, 0.2, 0.92, 0.12, 3.0, 0.14, BEAM, bevel=0.015)
        for i in range(6):
            y = -0.95 + i * 0.46
            rod(m, (s * 0.72, y, 1.0), (s * 0.78, y, 1.5), 0.025, BEAM, seg=5)
        rod(m, (s * 0.75, -1.0, 1.5), (s * 0.75, 1.4, 1.5), 0.03, BAMBOO, seg=6)
    rod(m, (-1.0, 0.1, R), (1.0, 0.1, R), 0.05, BEAM)
    for s in (-1, 1):                                    # the wheels, facing out along x
        with m.at(s * 0.92, 0.1, R, roll=PI / 2):
            a = np.linspace(0, 2 * PI, 33)
            m.tube(np.stack([np.cos(a) * (R - 0.04), np.sin(a) * (R - 0.04), a * 0], 1), 0.05, BEAM, seg=6)
            m.lathe([(0.0, -0.12), (0.1, -0.12), (0.12, 0.0), (0.1, 0.12), (0.0, 0.12)], 0, 0, 0, BEAM, seg=10)
            for i in range(10):
                b = i / 10 * 2 * PI
                rod(m, (np.cos(b) * 0.1, np.sin(b) * 0.1, 0), (np.cos(b) * (R - 0.06), np.sin(b) * (R - 0.06), 0), 0.022, BEAM, seg=5)
    # The pole and the yoke, the yoke resting on a forked prop.
    rod(m, (0, 1.4, 0.98), (0, -2.6, 0.62), 0.06, BEAM, seg=7)
    rod(m, (-0.9, -2.4, 0.66), (0.9, -2.4, 0.66), 0.05, BEAM, seg=7)
    rod(m, (0, -2.35, 0.0), (0, -2.35, 0.6), 0.04, BEAM, seg=6)


def bin_(m):
    """A grain bin (kothī) of mud, 1.4 m, with a lid and a little spout."""
    prof = [(0.0, 0.0), (0.38, 0.0), (0.45, 0.2), (0.48, 0.7), (0.45, 1.15), (0.36, 1.3), (0.2, 1.36), (0.22, 1.4), (0.0, 1.42)]
    m.lathe(prof, 0, 0, 0, MUD, seg=18, laps=2)
    m.lathe([(0.0, 1.4), (0.26, 1.4), (0.24, 1.46), (0.0, 1.5)], 0, 0, 0, CLAY, seg=12)
    m.box(0, -0.46, 0.18, 0.14, 0.12, 0.1, SOOT, bevel=0.02)
    m.lathe([(0.0, 0.0), (0.12, 0.0), (0.12, 0.05)], 0, -0.62, 0.0, CLAY, seg=8)


def trough(m):
    """A cattle trough of plastered mud, 1.8 x 0.6, water in it."""
    m.box(0, 0, -0.2, 1.8, 0.62, 0.62, MUD, bevel=0.06)
    m.box(0, 0, 0.32, 1.55, 0.4, 0.02, SOOT, faces='t')


def woodpile(m):
    """Split logs stacked against a wall, 1.6 m long."""
    for row in range(5):
        n = 6 - row % 2
        for i in range(n):
            y = (i - (n - 1) / 2) * 0.17
            z = 0.08 + row * 0.15
            L = 0.75 + rng.uniform(-0.08, 0.08)
            with m.at(rng.uniform(-0.04, 0.04), y, z, roll=PI / 2):
                m.lathe([(0.0, -L / 2), (0.075, -L / 2), (0.08, L / 2), (0.0, L / 2)], 0, 0, 0, BEAM, seg=6, sharp=40)


def fence(m):
    """A wattle fence panel 2.4 m long and 1.2 m high: three posts with
    withies woven between them."""
    for x in (-1.2, 0, 1.2):
        rod(m, (x, 0, -0.3), (x + rng.uniform(-0.03, 0.03), rng.uniform(-0.03, 0.03), 1.3), 0.06, BEAM, seg=6)
    for k in range(9):
        z = 0.12 + k * 0.12
        x = np.linspace(-1.2, 1.2, 25)
        y = 0.035 * np.sin(x / 0.6 * PI + k * PI)
        m.tube(np.stack([x, y, z + 0.01 * np.sin(x * 3 + k)], 1), 0.022, BAMBOO, seg=5)


def gate(m):
    """A pen gate of bamboo poles lashed to two uprights, 2.6 m wide."""
    for x in (-1.3, 1.3):
        rod(m, (x, 0, -0.3), (x, 0, 1.55), 0.08, BEAM, seg=7)
    for z in (0.3, 0.65, 1.0, 1.3):
        rod(m, (-1.25, -0.08, z), (1.25, -0.08, z + 0.03), 0.035, BAMBOO, seg=6)
    rod(m, (-1.2, -0.11, 0.25), (1.2, -0.11, 1.35), 0.035, BAMBOO, seg=6)


def mat_(m):
    """A woven reed mat, 1.8 x 0.9, to sit on."""
    m.box(0, 0, 0, 0.9, 1.8, 0.015, BAMBOO, faces='tfblr')


def lampstand(m):
    """A clay lamp on a turned wooden stand, 1.1 m."""
    m.lathe([(0.0, 0.0), (0.16, 0.0), (0.14, 0.05), (0.05, 0.1), (0.035, 0.3), (0.05, 0.5), (0.03, 0.7), (0.04, 0.95), (0.1, 1.0), (0.1, 1.03), (0.0, 1.03)], 0, 0, 0, BEAM, seg=10)
    m.lathe([(0.0, 1.03), (0.07, 1.03), (0.08, 1.07), (0.06, 1.08), (0.0, 1.06)], 0, 0, 0, CLAY, seg=10)


def ladder(m):
    """A bamboo ladder, 3 m, to lean on a roof."""
    for s in (-1, 1):
        rod(m, (s * 0.24, 0, 0), (s * 0.2, 0, 3.0), 0.035, BAMBOO, seg=6)
    for i in range(9):
        z = 0.3 + i * 0.3
        rod(m, (-0.24, 0, z), (0.24, 0, z), 0.022, BAMBOO, seg=5)


def ridge(m):
    """A thatch ridge roll, 1 m long along x (stretched by the game), with ties."""
    a = np.linspace(0, PI, 9)
    for x0 in (-0.5,):
        G = np.stack([np.stack([np.full(9, x), -np.cos(a) * 0.22, np.sin(a) * 0.18], 1) for x in np.linspace(x0, x0 + 1, 5)], 0)
        m.grid(G[:, ::-1], STRAW, smooth=True)
    for x in (-0.3, 0.0, 0.3):
        a2 = np.linspace(0, PI, 9)
        m.tube(np.stack([np.full(9, x), -np.cos(a2) * 0.225, np.sin(a2) * 0.185], 1), 0.012, CLOTH, seg=4)


def eave(m):
    """The shaggy hanging edge of a thatch, 1 m long (stretched by the game), 0.35 deep."""
    n = 21
    x = np.linspace(-0.5, 0.5, n)
    shag = 0.04 * np.sin(x * 37) + 0.03 * np.sin(x * 71 + 1)
    G = np.stack([np.stack([x, np.full(n, 0.0), np.full(n, 0.0)], 1),
                  np.stack([x, np.full(n, -0.05), -0.18 + shag * 0.5], 1),
                  np.stack([x, np.full(n, -0.04), -0.34 + shag], 1)], 0)
    UV = np.stack(np.meshgrid(np.linspace(0, 0.45, n), [1, 0.85, 0.7]), -1)
    m.grid(G[:, ::-1], THATCH, UV=UV[:, ::-1], smooth=True)
    G2 = G.copy()
    G2[..., 1] += 0.06
    m.grid(G2, STRAW, UV=UV, smooth=True)


def doorway(m):
    """An open doorway, 1.1 x 1.95: frame, lintel and a low sill, both leaves
    swung back into the room so one can walk or look in."""
    W, H = 1.1, 1.95
    for s in (-1, 1):
        m.box(s * (W / 2 + 0.06), 0, 0, 0.13, 0.2, H, BEAM, bevel=0.015)
    m.box(0, 0, H, W + 0.5, 0.22, 0.2, BEAM, bevel=0.02)
    m.box(0, -0.02, -0.02, W + 0.3, 0.26, 0.06, BEAM, bevel=0.015)
    for s, a in ((-1, PI / 2 - 0.15), (1, -PI / 2 + 0.15)):
        with m.at(s * (W / 2 - 0.03), 0.08, 0.02, yaw=a):
            m.box(-s * W / 4, 0, 0, W / 2 - 0.02, 0.05, H - 0.04, PLANK, bevel=0.01)
            for z in (0.35, 1.0, 1.6):
                m.box(-s * W / 4, 0.035, z, W / 2 - 0.08, 0.02, 0.08, BEAM)
    m.box(0, -0.12, H + 0.07, 0.3, 0.01, 0.07, STUCCO, faces='f')


def grille(m):
    """A window with its turned wooden grille and no shutter behind: light and
    eyes pass through. 0.65 x 0.6."""
    W, H = 0.65, 0.6
    for s in (-1, 1):
        m.box(s * (W / 2 + 0.04), 0, -0.04, 0.08, 0.14, H + 0.08, BEAM, bevel=0.01)
    for z in (-0.06, H):
        m.box(0, 0, z, W + 0.24, 0.16, 0.08, BEAM, bevel=0.01)
    for i in range(5):
        x = -W / 2 + W * (i + 0.5) / 5
        m.lathe([(0.0, 0.0), (0.02, 0.0), (0.028, H * 0.3), (0.018, H * 0.5), (0.028, H * 0.7), (0.02, H), (0.0, H)], x, 0.02, 0, BEAM, seg=6)


def logfire(m):
    """A cowherds' fire: a ring of blackened stones, an ash bed, logs laid
    tepee-wise and half burnt. The flames and embers are the game's."""
    for i in range(11):
        a = i / 11 * 2 * PI + rng.uniform(-0.1, 0.1)
        r = 0.62 + rng.uniform(-0.04, 0.05)
        s = rng.uniform(0.75, 1.2)
        with m.at(np.cos(a) * r, np.sin(a) * r, -0.04, yaw=a + rng.uniform(-0.4, 0.4)):
            m.box(0, 0, 0, 0.26 * s, 0.2 * s, 0.17 * s, STONE, bevel=0.05)
    m.lathe([(0.0, 0.05), (0.3, 0.04), (0.52, 0.01), (0.6, -0.02)], 0, 0, 0, SOOT, seg=16)
    for i in range(6):
        a = i / 6 * 2 * PI + 0.3
        foot = np.array([np.cos(a) * 0.5, np.sin(a) * 0.5, 0.02])
        top = np.array([np.cos(a + 0.4) * 0.06, np.sin(a + 0.4) * 0.06, 0.62 + 0.05 * (i % 2)])
        m.tube(np.linspace(foot, top, 4), np.array([0.055, 0.05, 0.04, 0.025]), BEAM if i % 2 else SOOT, seg=6)
    for i in range(3):                       # logs fallen into the ash
        a = i * 2.1
        c, s_ = np.cos(a), np.sin(a)
        m.tube([(-c * 0.42, -s_ * 0.42, 0.06), (c * 0.35, s_ * 0.35, 0.09)], 0.06, SOOT, seg=6)


def tent(m):
    """A camp tent of tinted cloth, 5 x 4 m, 3.3 at the ridge: a sagging double
    roof over curtain walls with folds, a red-and-white border along the eaves,
    the front open with its flaps tied back, poles, guy ropes and pegs."""
    W, D, Hw, Hr = 5.0, 4.0, 1.85, 3.3
    nx = 15
    X = np.linspace(-W / 2 - 0.25, W / 2 + 0.25, nx)
    sc = 0.06 * np.abs(np.sin((X + W / 2 + 0.25) / (W + 0.5) * 3 * PI))  # scalloped between the poles
    for side in (-1, 1):
        rows = []
        for t in np.linspace(0, 1, 7):
            y = side * (D / 2 + 0.3) * (1 - t)
            z = (Hw - 0.1) + (Hr - Hw + 0.1) * t - 0.16 * np.sin(PI * t) - sc * (1 - t)
            rows.append(np.stack([X, np.full(nx, y), z], 1))
        G = np.array(rows)
        G = G if side < 0 else G[:, ::-1]
        m.grid(G, CLOTH, smooth=True)
        G2 = G.copy()
        G2[..., 2] -= 0.02
        m.grid(G2[:, ::-1], CLOTH, smooth=True)     # its underside, seen from within
        # The border hanging from the eave.
        e = G[0]
        V = np.array([e, e + [0, side * 0.02, -0.28]])
        V[1, :, 2] += 0.05 * np.sin(np.linspace(0, 9 * PI, nx)) - 0.03
        m.grid(V[::-1] if False else V[[1, 0]], DADO, smooth=True)
        m.grid(V[[1, 0]][:, ::-1] + [0, -side * 0.01, 0], DADO, smooth=True)
    # Gable ends: triangles of cloth.
    for sx in (-1, 1):
        x = sx * W / 2
        tri_ = [(-D / 2, Hw), (D / 2, Hw), (0, Hr - 0.1)]
        m.slab([(y, z) for y, z in tri_][::-sx], x - 0.01, x + 0.01, CLOTH, plane='yz') if False else None
        P = np.array([[[x, -D / 2, Hw], [x, D / 2, Hw]], [[x, -0.05, Hr - 0.12], [x, 0.05, Hr - 0.12]]])
        m.grid(P if sx > 0 else P[:, ::-1], CLOTH, smooth=False)
        m.grid(P[:, ::-1] if sx > 0 else P, CLOTH, smooth=False)
    # Curtain walls with folds; the front left open in the middle.
    def curtain(x0, x1, y, facing, n=None):
        n = n or max(4, int(abs(x1 - x0) / 0.25))
        x = np.linspace(x0, x1, n)
        fold = 0.05 * np.sin(np.linspace(0, abs(x1 - x0) / 0.32 * PI, n))
        G = np.array([np.stack([x, y + fold * facing * -1, np.full(n, z)], 1) for z in (0.0, Hw * 0.5, Hw)])
        G[0, :, 1] += facing * -0.05      # the hem kicked out a little
        m.grid(G if facing < 0 else G[:, ::-1], CLOTH, smooth=True)
        m.grid(G[:, ::-1] if facing < 0 else G, CLOTH, smooth=True)
    curtain(-W / 2, -0.75, -D / 2, -1)
    curtain(0.75, W / 2, -D / 2, -1)
    curtain(-W / 2, W / 2, D / 2, 1)
    for sx in (-1, 1):                        # side walls, along y
        n = 14
        y = np.linspace(-D / 2, D / 2, n)
        fold = 0.05 * np.sin(np.linspace(0, D / 0.32 * PI, n))
        G = np.array([np.stack([np.full(n, sx * W / 2) + fold * sx, y, np.full(n, z)], 1) for z in (0.0, Hw * 0.5, Hw)])
        m.grid(G[:, ::-1] if sx < 0 else G, CLOTH, smooth=True)
        m.grid(G if sx < 0 else G[:, ::-1], CLOTH, smooth=True)
    # The door flaps, tied back in swags.
    for sx in (-1, 1):
        x0 = sx * 0.75
        G = np.array([[[x0, -D / 2 - 0.02, z], [x0 + sx * 0.55 * (1 - z / Hw) ** 0.5 * 0 + sx * 0.25, -D / 2 - 0.06, z]] for z in (0.0, 0.9, Hw)])
        G[1, 1, 0] = x0 + sx * 0.45
        G[0, 1, 0] = x0 + sx * 0.1
        G[2, 1, 0] = x0 + sx * 0.05
        m.grid(G if sx > 0 else G[:, ::-1], CLOTH, smooth=True)
        m.grid(G[:, ::-1] if sx > 0 else G, CLOTH, smooth=True)
        rod(m, (x0 + sx * 0.4, -D / 2 - 0.08, 0.85), (x0 + sx * 0.5, -D / 2 - 0.08, 0.95), 0.03, CLOTH, seg=5)
    # Poles: two at the gables carrying the ridge, finials, and the ridge pole.
    for sx in (-1, 1):
        rod(m, (sx * W / 2, 0, -0.2), (sx * W / 2, 0, Hr + 0.3), 0.06, BEAM, seg=7)
        m.lathe([(0.0, 0), (0.07, 0.02), (0.09, 0.12), (0.03, 0.26), (0.0, 0.3)], sx * W / 2, 0, Hr + 0.3, BEAM, seg=8)
        for sy in (-1, 1):
            rod(m, (sx * W / 2, sy * D / 2, -0.2), (sx * W / 2, sy * D / 2, Hw + 0.05), 0.045, BEAM, seg=6)
    rod(m, (-W / 2, 0, Hr - 0.05), (W / 2, 0, Hr - 0.05), 0.05, BEAM, seg=7)
    # Guy ropes from the eave corners and the gables, out to pegs.
    for sx in (-1, 1):
        for sy in (-1, 1):
            a = np.array([sx * (W / 2 + 0.25), sy * (D / 2 + 0.3), Hw - 0.1])
            b = a + [sx * 1.0, sy * 1.3, -Hw + 0.12]
            rod(m, a, b, 0.012, CLOTH, seg=4)
            m.box(b[0], b[1], -0.1, 0.06, 0.06, 0.25, BEAM)
        a = np.array([sx * W / 2, 0, Hr + 0.1])
        b = a + [sx * 2.4, 0, -Hr]
        rod(m, a, b, 0.014, CLOTH, seg=4)
        m.box(b[0], b[1], -0.1, 0.07, 0.07, 0.28, BEAM)
    # Inside: a rug and a low cot.
    m.box(0, 0.3, 0.01, 2.6, 2.0, 0.02, DADO, faces='t')
    m.box(1.4, 1.1, 0.0, 1.8, 0.8, 0.42, PLANK, bevel=0.03)


def banner(m):
    """A war banner (dhvaja): a tall pole with a finial, and a long tinted
    flag with a swallow tail, caught by the wind. 8 m."""
    rod(m, (0, 0, -0.3), (0, 0, 8.0), 0.07, BEAM, seg=8)
    m.lathe([(0.0, 0), (0.1, 0.02), (0.12, 0.12), (0.05, 0.3), (0.08, 0.42), (0.0, 0.6)], 0, 0, 8.0, BEAM, seg=8)
    n, L, H0 = 14, 3.2, 1.4
    u = np.linspace(0, 1, n)
    x = u * L
    wave = 0.22 * np.sin(u * 2.6 * PI) * u ** 0.7
    rows = []
    for v in np.linspace(0, 1, 5):
        h = H0 * (1 - 0.35 * u)
        z = 7.85 - h * (1 - v) - 0.35 * u ** 1.5
        # the swallow tail: the middle of the free end cut back
        xx = x - (0.6 * (1 - abs(v - 0.5) * 2) * u ** 6)
        rows.append(np.stack([xx, wave + 0.04 * np.sin(v * 3), z], 1))
    G = np.array(rows)
    m.grid(G, CLOTH, smooth=True)
    m.grid(G[:, ::-1] + [0, 0.005, 0], CLOTH, smooth=True)


def chariot(m):
    """A war chariot (ratha): two tall spoked wheels, the car with its curved
    breastwork and rails, a canopy on four posts, the banner staff behind,
    the pole forward to the yoke. Forward is -Y."""
    R, X = 0.78, 0.98
    for sx in (-1, 1):
        x = sx * X
        a = np.linspace(0, 2 * PI, 33)
        ring = np.stack([np.full(33, x), np.cos(a) * R, R + np.sin(a) * R], 1)
        m.tube(ring, 0.05, BEAM, seg=6)
        ring2 = np.stack([np.full(33, x), np.cos(a) * (R - 0.07), R + np.sin(a) * (R - 0.07)], 1)
        m.tube(ring2, 0.025, BEAM, seg=5)
        for i in range(12):
            b = i / 12 * 2 * PI
            rod(m, (x, np.cos(b) * 0.12, R + np.sin(b) * 0.12), (x, np.cos(b) * (R - 0.06), R + np.sin(b) * (R - 0.06)), 0.022, BEAM, seg=5)
        with m.at(x, 0, R, roll=PI / 2):
            m.lathe([(0.0, -0.2), (0.07, -0.2), (0.13, -0.1), (0.14, 0.0), (0.13, 0.1), (0.07, 0.2), (0.0, 0.2)], 0, 0, 0, BEAM, seg=10)
    rod(m, (-X - 0.2, 0, R), (X + 0.2, 0, R), 0.045, BEAM, seg=6)
    # The car: a floor, a curved front, rails, a step behind.
    Z0 = R + 0.12
    m.box(0, 0.05, Z0, 1.55, 1.25, 0.09, PLANK, bevel=0.02)
    front = [(np.sin(t) * 0.78, -0.55 - np.cos(t) * 0.25) for t in np.linspace(-PI / 2, PI / 2, 9)]
    pts = np.array([(x, y, Z0 + 0.09) for x, y in front])
    G = np.array([pts, pts + [0, 0, 0.85]])
    m.grid(G[:, ::-1], PLANK, smooth=True)
    m.grid(G + [0, 0.02, 0], PLANK, smooth=True)
    m.tube(pts + [0, 0, 0.9], 0.04, BEAM, seg=6)
    for sx in (-1, 1):
        x = sx * 0.78
        rod(m, (x, -0.55, Z0 + 0.95), (x, 0.65, Z0 + 0.75), 0.035, BEAM, seg=6)
        for y in (-0.2, 0.2, 0.6):
            rod(m, (x, y, Z0 + 0.09), (x, y, Z0 + 0.84 - (y + 0.55) * 0.16), 0.025, BEAM, seg=5)
        m.box(x, 0.0, Z0 + 0.09, 0.03, 1.1, 0.4, CLOTH, faces='lr')
    m.box(0, 0.75, Z0 - 0.25, 0.6, 0.25, 0.05, PLANK)
    # Canopy: four posts and a domed cloth roof with a finial.
    for sx in (-1, 1):
        for y in (-0.45, 0.55):
            rod(m, (sx * 0.68, y, Z0 + 0.09), (sx * 0.62, y, Z0 + 2.3), 0.03, BEAM, seg=6)
    with m.at(0, 0.05, Z0 + 2.25, s=(1.0, 0.85, 1.0)):
        m.lathe([(0.98, -0.05), (0.95, 0.0), (0.86, 0.2), (0.6, 0.42), (0.3, 0.56), (0.08, 0.62), (0.0, 0.63)], 0, 0, 0, CLOTH, seg=16)
        m.lathe([(0.0, 0.6), (0.06, 0.62), (0.08, 0.75), (0.02, 0.92), (0.0, 0.95)], 0, 0, 0, BEAM, seg=8)
        a = np.linspace(0, 2 * PI, 25)
        m.tube(np.stack([np.cos(a) * 0.97, np.sin(a) * 0.97, np.full(25, -0.04)], 1), 0.03, DADO, seg=5)
    # The banner staff behind the car.
    rod(m, (-0.62, 0.6, Z0), (-0.62, 0.6, Z0 + 4.4), 0.04, BEAM, seg=6)
    # Pole forward, rising to the yoke.
    pole = np.array([(0, -0.6, Z0 - 0.05), (0, -1.6, Z0 - 0.08), (0, -2.6, Z0 + 0.15), (0, -3.2, Z0 + 0.35)])
    m.tube(pole, np.array([0.07, 0.06, 0.055, 0.05]), BEAM, seg=7)
    yk = np.array([(x, -3.1, Z0 + 0.4 + 0.12 * (x / 1.1) ** 2) for x in np.linspace(-1.1, 1.1, 9)])
    m.tube(yk, 0.05, BEAM, seg=6)
    for x in (-0.6, 0.6):
        m.tube([(x - 0.15, -3.1, Z0 + 0.36), (x - 0.12, -3.12, Z0 + 0.1), (x + 0.12, -3.12, Z0 + 0.1), (x + 0.15, -3.1, Z0 + 0.36)], 0.025, BEAM, seg=5)


def chhajja(m):
    """A sandstone eave on carved brackets, 1 m long (stretched by the game)."""
    m.box(0, -0.3, 0.0, 1.0, 0.62, 0.06, STONE, bevel=0.01)
    G = np.array([[(-0.5, 0.0, 0.0), (0.5, 0.0, 0.0)], [(-0.5, -0.62, -0.12), (0.5, -0.62, -0.12)]])
    m.grid(G[:, ::-1][::-1], STONE, smooth=False)
    for x in (-0.3, 0.3):
        m.slab([(-0.05, 0.0), (0.05, 0.0), (0.05, -0.08), (-0.2, -0.36), (-0.32, -0.4), (-0.5, -0.36), (-0.5, -0.1), (-0.3, -0.05)], x - 0.05, x + 0.05, STONE, plane='yz') if False else None
        m.tube([(x, 0, -0.42), (x, -0.25, -0.3), (x, -0.45, -0.08), (x, -0.5, 0.0)], np.array([0.06, 0.05, 0.04, 0.03]), STONE, seg=6)


def jharokha(m):
    """A projecting balcony window of sandstone: corbelled base, two pillars,
    a curved roof (bangaldar) with a little finial. 1.4 x 2.2 m."""
    m.lathe([(0.0, -0.5), (0.25, -0.45), (0.45, -0.25), (0.6, -0.05), (0.62, 0.0), (0.0, 0.0)], 0, -0.25, 0, STONE, seg=12, arc=(-PI / 2, PI / 2))
    m.box(0, -0.25, 0.0, 1.4, 0.6, 0.12, STONE, bevel=0.02)
    m.box(0, -0.52, 0.12, 1.3, 0.04, 0.45, STONE, faces='fblrt')
    for x in (-0.55, 0.55):
        m.lathe([(0.07, 0), (0.06, 0.1), (0.05, 1.0), (0.08, 1.1), (0.09, 1.15)], x, -0.45, 0.12, STONE, seg=8)
    m.box(0, -0.1, 0.12, 1.1, 0.02, 1.15, SOOT, faces='f')
    n = 13
    x = np.linspace(-0.78, 0.78, n)
    zc = 1.42 + 0.22 * np.cos(x / 0.78 * PI / 2) ** 1.5
    G = np.array([np.stack([x, np.full(n, y), zc - (abs(y + 0.25) > 0.3) * 0.12], 1) for y in (-0.65, -0.25, 0.08)])
    m.grid(G[::-1][:, ::-1] if False else G, STONE, smooth=True)
    m.grid(G[:, ::-1] + [0, 0, -0.04], STONE, smooth=True)
    m.lathe([(0.0, 0), (0.06, 0.03), (0.04, 0.16), (0.0, 0.22)], 0, -0.25, 1.64, STONE, seg=8)


VILLAGE = dict(
    matka=matka, pots=pots, churn=churn, sikya=sikya, mortar=mortar, bed=bed, door=door, window=window, vpost=vpost, hut=hut,
    haystack=haystack, well=well, tulasi=tulasi, cart=cart, bin=bin_, trough=trough, woodpile=woodpile, fence=fence, gate=gate,
    mat=mat_, lampstand=lampstand, ladder=ladder, ridge=ridge, eave=eave,
    doorway=doorway, grille=grille, logfire=logfire, tent=tent, banner=banner, chariot=chariot, chhajja=chhajja, jharokha=jharokha,
)


# -- output ----------------------------------------------------------------------------------

def to_object(name, m, mat, table, size):
    """One piece: corners welded, uv laid into its tile at true scale, occlusion baked."""
    V, F, N, _, _, _ = m.arrays()
    UV = []
    for p in m.parts:
        x, y, w, h, mw, mh = table[p['tile']]
        u = p['UV'] if p['UV'] is not None else np.full((len(p['V']), 2), 0.5)
        u = np.asarray(u, float).copy()
        # How many metres a whole uv unit spans on this piece: if less than
        # the tile, use only that much of it, from a random spot, so small
        # pieces wear the grain at its true size.
        P, Fp = p['V'], p['F']
        if len(Fp):
            e1, e2 = P[Fp[:, 1]] - P[Fp[:, 0]], P[Fp[:, 2]] - P[Fp[:, 0]]
            d1, d2 = u[Fp[:, 1]] - u[Fp[:, 0]], u[Fp[:, 2]] - u[Fp[:, 0]]
            det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]
            ok = np.abs(det) > 1e-9
            if ok.any():
                inv = 1 / det[ok]
                Ju = (e1[ok] * d2[ok, 1:2] - e2[ok] * d1[ok, 1:2]) * inv[:, None]
                Jv = (e2[ok] * d1[ok, 0:1] - e1[ok] * d2[ok, 0:1]) * inv[:, None]
                su = min(1.0, np.median(np.linalg.norm(Ju, axis=1)) / mw)
                sv = min(1.0, np.median(np.linalg.norm(Jv, axis=1)) / mh)
                lo = u.min(0)
                u = (u - lo) * [su, sv] + [rng.uniform(0, 1 - su), rng.uniform(0, 1 - sv)]
        u = np.clip(u, 0, 1)
        UV.append(np.stack([(x + u[:, 0] * w) / size, 1 - (y + (1 - u[:, 1]) * h) / size], 1))
    UV = np.concatenate(UV)
    key = np.round(np.c_[V * 2e4, N * 200, UV * 8192]).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    inv = inv.ravel()
    V, N, UV, F = V[first], N[first], UV[first], inv[F]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    a = np.ones(len(V))
    srf = Surface(V, F)
    ext = np.ptp(V, axis=0).max()
    R = 0.2 * ext
    D = unit(np.random.default_rng(1).normal(size=(32, 3)))
    for i, (p, n) in enumerate(zip(V, N)):
        hit = tot = 0.0
        for v in D:
            c = v @ n
            if c < 0:
                v, c = -v, -c
            tot += c
            h = srf.tree.ray_cast(p + n * ext * 2e-3 + v * ext * 1e-3, v, R)
            if h[0] is not None:
                hit += c * (1 - h[3] / R)
        a[i] = 1 - 0.8 * hit / tot
    # The ground darkens what stands on it.
    a *= 0.72 + 0.28 * np.clip((V[:, 2] + 0.05) / 0.5, 0, 1)
    me = bpy.data.meshes.new(name)
    me.from_pydata(V.tolist(), [], F.tolist())
    me.uv_layers.new(name='UVMap').data.foreach_set('uv', UV[F.ravel()].astype(np.float32).ravel())
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.c_[a, a, a, np.ones(len(a))].astype(np.float32).ravel())
    me.color_attributes.active_color = at
    me.materials.append(mat)
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    me.normals_split_custom_set_from_vertices(unit(N).tolist())
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    print(f'  {name} {len(F)} triangles', flush=True)


def main(tiles_json, out):
    with open(tiles_json) as f:
        T = json.load(f)
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    from parts import plain_material, export
    mat = plain_material('Village')
    for name, fn in VILLAGE.items():
        m = Model()
        fn(m)
        to_object('v_' + name, m, mat, T['tiles'], T['size'])
    export(out)


if __name__ == '__main__':
    os.makedirs(os.path.dirname(os.path.abspath(sys.argv[2])), exist_ok=True)
    main(sys.argv[1], sys.argv[2])
