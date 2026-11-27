"""Low plants: bushes, tulasi, reeds, grass tufts, wildflowers, lotus, rocks, fern."""
import math
import random
from kit import (INK, Doc, Ink, set_precision, add, sub, mul, lerp, norm, dot, polar, dist, clamp, smoothstep,
                 stroke, brush_poly, cr_sample, ellipse_pts, ellipse_d, circle_d, scallop, polar_clamp, edge_band,
                 ink_contour, ink_open, normals_closed, Region, hatch, leaf, leaf_vein, mix, shade, tint, poly_d,
                 smooth_d, wobble_closed, wobble_open, pip, bbox, shaded_shape, resample, SHADOW_DIR, LIGHT)
import motifs
from trees import clump, Leafy, ramp, lightness, KADAMBA, TAMALA, MANGO, BANYAN

BUSH = dict(ramp=["#283f28", "#3a5a30", "#55773a", "#769442", "#9cb25a", "#c4cf86"], vein="#3a5a30")
BUSH_BLUE = dict(ramp=["#223a33", "#30503f", "#46684a", "#638554", "#88a56a", "#b2c690"], vein="#30503f")


def _contact(doc, cx, gy, w):
    doc.path(ellipse_d((cx, gy - 1), w * 0.5, w * 0.06), INK, op=0.14)


def shrub(seed, W, H, pal, sty, blossoms=None, n=(5, 3), extra=None, tufts=True):
    rng = random.Random(seed)
    set_precision(0)
    doc = Doc(W, H)
    gy = H - 12
    cx = W / 2
    RX, RY = W * 0.42, (H - 20) * 0.44
    C = (cx, gy - RY * 1.0)
    _contact(doc, cx, gy, W * 0.8)
    cl = []
    nb, nf = n
    for i in range(nb):
        a = math.pi + math.pi * (i + 0.5) / nb * 1.0 + rng.uniform(-0.1, 0.1)    # upper arc
        p = (C[0] + math.cos(a) * RX * 0.6, C[1] + math.sin(a) * RY * 0.5)
        cl.append((0.0, p, RX * 0.45 * rng.uniform(0.9, 1.1), (math.cos(a), math.sin(a)), True))
    for side in (-1, 1):
        p = (C[0] + side * RX * 0.62, gy - RY * 0.45)
        cl.append((0.0, p, RX * 0.38, (side * 1.0, 0.3), True))
    for i in range(nf):
        x = (i + 0.5) / nf * 2 - 1
        p = (C[0] + x * RX * 0.45, C[1] + RY * 0.25 + rng.uniform(-8, 8))
        cl.append((1.0, p, RX * 0.4 * rng.uniform(0.9, 1.1), (x, 0.6), False))
    cl.sort(key=lambda c: (c[0], -c[1][1] if c[0] == 0 else c[1][1]))
    for z, p, r, od, rim in cl:
        f = lightness(z, p, C, RX, RY)
        clump(doc, rng, p, r, r * 0.85, pal, f, sty, od, ink_w=2.0, blossoms=blossoms, rim=rim)
    if extra:
        extra(doc, rng, C, RX, RY, gy)
    if tufts:
        for x in (-0.55, 0.0, 0.5):
            motifs.tuft(doc, (cx + x * W * 0.55, gy + 2), 40, 24, rng)
    doc.anchor = (cx, gy)
    return doc


def _scatter(rng, base, c, rx, ry, n, minsep, lit_bias=0.5):
    items = []
    for _ in range(n * 8):
        if len(items) >= n:
            break
        a = rng.uniform(-math.pi, math.pi)
        if rng.random() < lit_bias:
            a = rng.uniform(-math.pi, -0.2)
        rr = rng.uniform(0.2, 0.95)
        p = (c[0] + math.cos(a) * rx * rr, c[1] + math.sin(a) * ry * rr)
        if pip(p, base) and not any(dist(p, q) < minsep for q in items):
            items.append(p)
    return items


def jasmine_blooms(doc, rng, base, lit, c, rx, ry, f):
    pts = _scatter(rng, base, c, rx, ry, int(4 + 6 * f), 13)
    items = [(p, rng.uniform(6.5, 9)) for p in pts]
    motifs.blooms(doc, items, rng, col="#fffaf0", centre="#f2c43a", sh="#e8e2d4", petals=6)
    buds = [(polar(p, rng.uniform(10, 16), rng.uniform(-2.6, -0.5)), 2.6) for p in pts[::2]]
    doc.circles(buds, "#fbf3e2")
    doc.path("".join(circle_d(b, r) for b, r in buds), "none", INK, 0.8)


def oleander_blooms(doc, rng, base, lit, c, rx, ry, f):
    pts = _scatter(rng, base, c, rx, ry, int(3 + 5 * f), 18)
    items = [(p, rng.uniform(8, 11)) for p in pts]
    motifs.blooms(doc, items, rng, col="#f39bb5", centre="#fff0d8", sh="#d8668e", petals=5)


def hibiscus_blooms(doc, rng, base, lit, c, rx, ry, f):
    pts = _scatter(rng, base, c, rx, ry, int(1 + 3 * f), 30)
    items = [(p, rng.uniform(11, 14)) for p in pts]
    motifs.blooms(doc, items, rng, col="#e0362c", centre="#ffd45a", sh="#b02028", petals=5, ink_w=1.0)
    st = []
    for p, r in items:
        a = rng.uniform(-2.2, -1.0)
        st.append((p, polar(p, r * 1.3, a)))
    doc.lines(st, "#f7d050", 1.6)


def berries(doc, rng, base, lit, c, rx, ry, f):
    pts = _scatter(rng, base, c, rx, ry, int(2 + 4 * f), 14, 0.3)
    cs = []
    for p in pts:
        for k in range(3):
            cs.append((add(p, (rng.uniform(-5, 5), rng.uniform(-4, 4))), 3.2))
    doc.circles(cs, "#7c3a6a")
    doc.circles([(add(c0, (-1, -1)), 1.0) for c0, r in cs], "#e8c8e0")


# ---------------------------------------------------------------- tulasi


def tulasi():
    rng = random.Random(201)
    set_precision(1)
    W, H = 300, 420
    doc = Doc(W, H)
    gy = H - 10
    cx = W / 2
    _contact(doc, cx, gy, 240)
    lime = "#f4ecd8"
    lime_sh = "#d9ccb0"
    verm = "#d9442b"
    verm_sh = "#a8301f"
    # plinth
    base = [(cx - 112, gy), (cx + 112, gy), (cx + 106, gy - 22), (cx - 106, gy - 22)]
    shaded_shape(doc, resample(base, 6, True), lime, rng, sh=lime_sh, band=10, ink_w=2.0)
    # body
    bx0, bx1, by0, by1 = cx - 88, cx + 88, gy - 160, gy - 22
    body = resample([(bx0, by1), (bx1, by1), (bx1, by0), (bx0, by0)], 6, True)
    doc.fill(body, lime)
    doc.fill([(bx1 - 26, by1), (bx1, by1), (bx1, by0), (bx1 - 22, by0)], lime_sh)
    doc.lines(hatch(Region([[(bx1 - 22, by1), (bx1, by1), (bx1, by0), (bx1 - 20, by0)]]), rng, -1.1, 6), INK, 1, 0.3)
    # vermilion border bands with white dots
    for y0, y1 in ((by0 + 4, by0 + 18), (by1 - 18, by1 - 4)):
        doc.fill([(bx0 + 4, y0), (bx1 - 4, y0), (bx1 - 4, y1), (bx0 + 4, y1)], verm)
        doc.fill([(bx1 - 24, y0), (bx1 - 4, y0), (bx1 - 4, y1), (bx1 - 24, y1)], verm_sh)
        doc.circles([((x, (y0 + y1) / 2), 2.2) for x in range(int(bx0 + 12), int(bx1 - 6), 12)], lime)
    # side borders
    for x0 in (bx0 + 4, bx1 - 18):
        doc.fill([(x0, by0 + 18), (x0 + 14, by0 + 18), (x0 + 14, by1 - 18), (x0, by1 - 18)], verm if x0 < cx else verm_sh)
    # niche with lamp
    nx, ny = cx - 6, by1 - 30
    niche = [(nx - 26, ny)] + [polar((nx, ny - 40), 26, math.pi + math.pi * k / 12) for k in range(13)] + [(nx + 26, ny)]
    niche = [niche[0], (nx - 26, ny - 40)] + niche[1:-1] + [(nx + 26, ny - 40), niche[-1]]
    doc.fill(niche, "#6b3a2a")
    doc.ink(ink_contour(resample(niche, 4, True), 1.6, rng))
    doc.path(ellipse_d((nx, ny - 6), 11, 4), "#c98a3a", INK, 1.0)
    doc.path(smooth_d([(nx - 3, ny - 9), (nx, ny - 26), (nx + 3, ny - 9)], True), "#ffd25a", INK, 0.8)
    doc.path(ellipse_d((nx, ny - 14), 22, 22), "#ffd25a", op=0.18)
    # mandana motifs: lotus + dots on the faces
    for mx in (cx - 54, cx + 46):
        my = by0 + 62
        pet = []
        for k in range(8):
            a = 6.283 * k / 8
            pet.append(leaf((mx, my), a, 17, 9))
        doc.polys(pet, verm, smooth=True)
        doc.circles([((mx, my), 4.5)], "#f2b61b")
        doc.circles([(polar((mx, my), 24, 6.283 * k / 12 + 0.26), 1.8) for k in range(12)], verm)
    doc.circles([((x, by0 + 98 + (6 if (x // 9) % 2 else 0)), 1.6) for x in range(int(bx0 + 22), int(bx1 - 22), 9)], verm)
    doc.ink(ink_contour(body, 2.2, rng))
    # cornice + top lip (seen slightly from above)
    corn = resample([(cx - 102, by0 + 2), (cx + 102, by0 + 2), (cx + 96, by0 - 14), (cx - 96, by0 - 14)], 6, True)
    shaded_shape(doc, corn, lime, rng, sh=lime_sh, band=6, ink_w=2.0)
    doc.fill([(cx - 96, by0 - 14), (cx + 96, by0 - 14), (cx + 84, by0 - 24), (cx - 84, by0 - 24)], "#7a5a3a")
    doc.path(poly_d([(cx - 96, by0 - 14), (cx - 84, by0 - 24), (cx + 84, by0 - 24), (cx + 96, by0 - 14)]), "none", INK, 1.6)
    # corner finials
    for x in (cx - 96, cx + 96):
        doc.path(smooth_d([(x - 9, by0 - 14), (x, by0 - 40), (x + 9, by0 - 14)]), lime, INK, 1.6)
        doc.circles([((x, by0 - 41), 3)], verm)
    # the tulasi plant
    sty = Leafy("small", L=13, W=8, sil_every=0.9, rosettes=3, ros_n=6, marks=12, droop=0.1, depth=0.2,
                bumps=(7, 9), hatch_sp=5.5, gloss=False)
    TUL = dict(ramp=["#22361f", "#33502b", "#4b6d34", "#6b8c3e", "#91aa52", "#bccb7e"], vein="#33502b")
    pc = (cx, by0 - 100)
    stems = []
    for k in range(7):
        a = -math.pi / 2 + (k - 3) * 0.28
        stems.append(cr_sample([(cx + (k - 3) * 4, by0 - 22), polar((cx, by0 - 22), 50, a), polar((cx, by0 - 30), 110, a)], False, 6))
    for st in stems:
        doc.ink(ink_open(st, 3.0, rng, kind="in"), "#6a4a52")
    spots = [((cx - 48, pc[1] + 22), 44), ((cx + 46, pc[1] + 24), 42), ((cx, pc[1] - 10), 52),
             ((cx - 30, pc[1] - 44), 34), ((cx + 30, pc[1] - 42), 34), ((cx, pc[1] + 34), 40)]
    C = (cx, pc[1])
    for i, (p, r) in enumerate(spots):
        z = 1.0 if i >= 5 else 0.0
        f = lightness(z, p, C, 110, 90)
        clump(doc, rng, p, r, r * 0.85, TUL, f, sty, norm(sub(p, C)), ink_w=1.8)
    # manjari spikes (purple-tinged flower spikes)
    for k in range(9):
        a = -math.pi / 2 + rng.uniform(-1.1, 1.1)
        p0 = polar(C, rng.uniform(40, 80), a)
        p1 = polar(p0, rng.uniform(26, 38), a + rng.uniform(-0.2, 0.2))
        doc.ink(ink_open([p0, lerp(p0, p1, 0.5), p1], 2.2, rng, kind="in"), "#7a4a6a")
        beads = [(lerp(p0, p1, t), 3.4 * (1 - t * 0.6)) for t in (0.15, 0.35, 0.55, 0.75, 0.92)]
        doc.circles(beads, "#9a5a8a")
        doc.circles([(add(b, (-0.8, -0.8)), r * 0.4) for b, r in beads], "#d8a8d0")
    doc.anchor = (cx, gy)
    return doc

# ---------------------------------------------------------------- reeds, grass


def reeds(seed, kind):
    rng = random.Random(seed)
    set_precision(1)
    W, H = 300, 380
    doc = Doc(W, H)
    gy = H - 10
    cx = W / 2
    _contact(doc, cx, gy, 170)
    cols = ["#56703a", "#6f8b3a", "#8fa64a", "#a9b35c", "#c2bf74"]
    blades = []
    for i in range(46):
        u = rng.uniform(-1, 1)
        x = cx + u * 70
        ang = -math.pi / 2 + u * 0.45 + rng.uniform(-0.22, 0.22)
        L = rng.uniform(170, 330) * (1 - 0.3 * abs(u))
        bend = rng.uniform(-0.45, 0.45) + u * 0.25
        blades.append((rng.random(), x, ang, L, bend))
    blades.sort()
    plumes = []
    for depth, x, ang, L, bend in blades:
        col = cols[min(4, int(depth * 4.99))]
        pts = []
        d = (math.cos(ang), math.sin(ang))
        nn = (-d[1], d[0])
        for k in range(5):
            t = k / 4
            pts.append((x + d[0] * L * t + nn[0] * bend * L * t * t, gy + d[1] * L * t + nn[1] * bend * L * t * t))
        poly = stroke(pts, rng.uniform(5, 8), "blade", per=5)
        doc.path(poly_d(poly), col, INK, 0.9 if depth > 0.3 else 0.0001, sop=0.9)
        if kind == 2 and rng.random() < 0.22 and L > 220:
            plumes.append((pts[-1], math.atan2(pts[-1][1] - pts[-2][1], pts[-1][0] - pts[-2][0])))
        if kind == 1 and rng.random() < 0.12:
            # cat-tail spike on a separate thin stem
            top = (x + rng.uniform(-20, 20), gy - L * 0.95)
            doc.path(poly_d([(x, gy), top], False), "none", "#6a6a3a", 2.2)
            sp = [(top[0] - 5, top[1] + 30), (top[0] - 5, top[1] + 4), (top[0], top[1] - 2), (top[0] + 5, top[1] + 4),
                  (top[0] + 5, top[1] + 30), (top[0], top[1] + 33)]
            doc.path(smooth_d(sp), "#7a4a2e", INK, 1.3)
            doc.path(poly_d([(top[0] + 2, top[1] + 6), (top[0] + 2, top[1] + 26)], False), "none", "#a8704a", 1.4)
    for tip, a in plumes:
        # kasa grass: soft white feathery plume
        L = rng.uniform(55, 80)
        a2 = _bend_down(a, 0.4)
        axis = [tip, polar(tip, L * 0.5, (a + a2) / 2), polar(tip, L, a2)]
        c = cr_sample(axis, False, 6)
        plume = stroke(c, 18, "taper", dense=True)
        doc.path(poly_d(plume), "#f5efe0")
        doc.polys(edge_band(plume, 5, SHADOW_DIR, 0.0), "#dcd2c0")
        fl = []
        for i, p in enumerate(c[1:-1]):
            for s in (-1, 1):
                fl.append((p, polar(p, rng.uniform(6, 10), a2 + s * 0.9)))
        doc.lines(fl, "#c9bea8", 0.8, op=0.9)
        doc.ink(ink_contour(plume, 1.0, rng, runs=(0.5, 1.0)), INK, op=0.8)
    doc.anchor = (cx, gy)
    return doc


def _bend_down(a, k):
    return math.atan2(math.sin(a) + k, math.cos(a))


def grass(seed, W, H, dry=False):
    rng = random.Random(seed)
    set_precision(1)
    doc = Doc(W, H)
    gy = H - 6
    cols = motifs.GRASS_COLS if not dry else ["#7d7a3e", "#a39a52", "#c2b466", "#d8c98a"]
    motifs.tuft(doc, (W / 2, gy), W * 0.85, H * 0.92, rng, cols=cols, n=int(W / 2.6), ink_w=0.7)
    doc.anchor = (W / 2, gy)
    return doc

# ---------------------------------------------------------------- wildflower patches


def flowers(seed, kind):
    rng = random.Random(seed)
    set_precision(1)
    W, H = 260, 170
    doc = Doc(W, H)
    gy = H - 8
    cx = W / 2
    _contact(doc, cx, gy, 220)
    # leafy base
    motifs.tuft(doc, (cx - 40, gy), 110, 70, rng, n=14)
    motifs.tuft(doc, (cx + 45, gy), 100, 64, rng, n=13)
    stems = []
    heads = []
    nhead = {1: 9, 2: 14, 3: 14, 4: 12}[kind]
    for i in range(nhead):
        x = cx + rng.uniform(-100, 100)
        h = rng.uniform(40, 120)
        top = (x + rng.uniform(-14, 14), gy - h)
        stems.append([(x, gy), ((x + top[0]) / 2 + rng.uniform(-6, 6), gy - h / 2), top])
        heads.append(top)
    for st in stems:
        doc.ink(ink_open(cr_sample(st, False, 5), 2.2, rng, kind="in"), "#4f6e3a")
    # small leaves on stems
    for st in stems[::2]:
        p = st[1]
        a = rng.choice([-0.6, -2.5])
        doc.path(smooth_d(leaf(p, a, 16, 7)), "#6f8b3a", INK, 0.8)
    heads.sort(key=lambda p: p[1])
    if kind == 1:          # marigolds
        motifs.marigolds(doc, [(p, rng.uniform(10, 14)) for p in heads], rng)
    elif kind == 2:        # small white flowers
        motifs.blooms(doc, [(p, rng.uniform(6, 8.5)) for p in heads], rng, col="#fbf8ee", centre="#f2b61b",
                      sh="#e2dccd")
    elif kind == 3:        # lilac
        motifs.blooms(doc, [(p, rng.uniform(6, 8.5)) for p in heads], rng, col="#c7a6e0", centre="#fff0b0",
                      sh="#9c7cc0")
    else:                  # mixed
        a, b, c = heads[0::3], heads[1::3], heads[2::3]
        motifs.marigolds(doc, [(p, rng.uniform(9, 12)) for p in a], rng)
        motifs.blooms(doc, [(p, rng.uniform(6, 8)) for p in b], rng, col="#fbf8ee", sh="#e2dccd")
        motifs.blooms(doc, [(p, rng.uniform(6, 8)) for p in c], rng, col="#c7a6e0", centre="#fff0b0", sh="#9c7cc0")
    doc.anchor = (cx, gy)
    return doc

# ---------------------------------------------------------------- lotus


def lotus_flower(doc, rng, c, r, open_k=1.0):
    """Side view of a pink lotus: outer spreading petals, inner cup, golden heart."""
    pink = "#f4a3bd"
    pink_l = "#fcd6e0"
    pink_d = "#e07198"
    tip_col = "#d94f80"
    petals = []
    # back row (upright, darker)
    for k in range(5):
        a = -math.pi / 2 + (k - 2) * 0.32 * open_k
        petals.append((0, a, r * 1.05, r * 0.55))
    # side spreading
    for s in (-1, 1):
        petals.append((1, -math.pi / 2 + s * 1.15 * open_k, r * 1.0, r * 0.58))
        petals.append((1, -math.pi / 2 + s * 0.72 * open_k, r * 1.1, r * 0.6))
    for k in range(3):
        a = -math.pi / 2 + (k - 1) * 0.42 * open_k
        petals.append((2, a, r * 1.15, r * 0.62))
    for layer, a, L, Wd in petals:
        base = (c[0], c[1] + r * 0.25)
        lp = leaf(base, a, L, Wd, 0.0, n=7, wide_at=0.5, tip=1.4)
        col = [pink_d, pink, pink_l][layer]
        doc.path(smooth_d(lp), col)
        # pink tip and veins
        tipp = polar(base, L, a)
        doc.path(smooth_d(leaf(polar(base, L * 0.62, a), a, L * 0.38, Wd * 0.5, 0, n=4, wide_at=0.2)), tip_col, op=0.55)
        doc.open_lines([[polar(base, L * 0.2, a + s * 0.12), polar(base, L * 0.75, a + s * 0.06)] for s in (-1, 1)],
                       pink_d, 0.8, op=0.7)
        doc.path(smooth_d(lp), "none", INK, 1.3)
        if layer == 1 and abs(a + math.pi / 2) < 1.0:
            doc.circles([(add(c, (0, -r * 0.05)), r * 0.22)], "#f2c43a")
    # receptacle / sepals
    doc.path(ellipse_d((c[0], c[1] + r * 0.3), r * 0.35, r * 0.15), "#6f8b3a", INK, 1.2)


def lotus(seed, variant):
    rng = random.Random(seed)
    set_precision(1)
    W, H = 360, 280 if variant == 1 else 300
    doc = Doc(W, H)
    wy = H - 40         # water line
    cx = W / 2
    # ripples
    rip = []
    for k in range(4):
        rx = 60 + k * 40
        rip.append([(cx - rx, wy + 10 + k * 5), (cx, wy + 14 + k * 6), (cx + rx, wy + 10 + k * 5)])
    doc.open_lines(rip, "#ffffff", 2.0, op=0.45)
    # pads (seen at a low angle: wide flat ellipses with a notch)
    pads = [(cx - 80, wy + 8, 70), (cx + 95, wy + 14, 60), (cx + 10, wy + 22, 88)]
    if variant == 2:
        pads = [(cx - 95, wy + 6, 58), (cx + 70, wy + 10, 74), (cx - 20, wy + 24, 80)]
    pads.sort(key=lambda p: p[1])
    for x, y, r in pads:
        pts = ellipse_pts((x, y), r, r * 0.26, 40, 0)
        notch_a = rng.uniform(-2.4, -0.7)
        nb = (x + math.cos(notch_a) * r * 0.98, y + math.sin(notch_a) * r * 0.26 * 0.98)
        pts = [p for p in pts if abs(math.atan2((p[1] - y) / 0.26, p[0] - x) - notch_a) > 0.13]
        i = min(range(len(pts)), key=lambda i: abs(math.atan2((pts[i][1] - y) / 0.26, pts[i][0] - x) - notch_a))
        pts.insert(i, (x, y))
        doc.fill(pts, "#5d8a46")
        inner = [(x + (p[0] - x) * 0.8 - r * 0.05, y + (p[1] - y) * 0.7 - 2) for p in pts]
        doc.fill(inner, "#7fa556")
        rays = [((x, y), (x + math.cos(a) * r * 0.85, y + math.sin(a) * r * 0.22)) for a in
                [6.283 * k / 9 for k in range(9)]]
        doc.lines(rays, "#3f6a36", 0.9, op=0.7)
        doc.polys(edge_band(pts, r * 0.08, (0, 1), 0.2), "#3f6a36")
        doc.ink(ink_contour(pts, 1.8, rng))
    # standing rolled leaf (variant 2) and bud
    if variant == 2:
        st = [(cx - 110, wy + 4), (cx - 115, wy - 60), (cx - 105, wy - 110)]
        doc.ink(ink_open(cr_sample(st, False, 6), 3.2, rng, kind="flat"), "#5d7a36")
        cup = [(cx - 160, wy - 130), (cx - 105, wy - 108), (cx - 50, wy - 140), (cx - 80, wy - 118), (cx - 105, wy - 115),
               (cx - 135, wy - 120)]
        doc.path(smooth_d(cup), "#7fa556", INK, 1.6)
        doc.path(smooth_d([(cx - 160, wy - 130), (cx - 105, wy - 108), (cx - 50, wy - 140), (cx - 105, wy - 125)]),
                 "#5d8a46", INK, 1.2)
    # bud
    bx = cx + (90 if variant == 1 else 60)
    st = [(bx, wy + 6), (bx + 6, wy - 50), (bx - 2, wy - 92)]
    doc.ink(ink_open(cr_sample(st, False, 6), 3.0, rng, kind="flat"), "#5d7a36")
    bud = leaf((bx - 2, wy - 88), -math.pi / 2 - 0.1, 50, 30, 0, n=7, wide_at=0.38, tip=1.3)
    doc.path(smooth_d(bud), "#f4a3bd")
    doc.path(smooth_d(leaf((bx - 2, wy - 88), -math.pi / 2 - 0.1, 50, 15, 0.08, n=6, wide_at=0.4)), "#e07198")
    doc.path(smooth_d(bud), "none", INK, 1.4)
    # main flower(s)
    fx = cx - (10 if variant == 1 else -10)
    st = [(fx, wy + 10), (fx - 4, wy - 30), (fx, wy - 62)]
    doc.ink(ink_open(cr_sample(st, False, 6), 3.4, rng, kind="flat"), "#5d7a36")
    lotus_flower(doc, rng, (fx, wy - 82), 56)
    if variant == 1:
        st = [(cx - 100, wy + 8), (cx - 104, wy - 20)]
        doc.ink(ink_open(cr_sample(st, False, 4), 2.6, rng, kind="flat"), "#5d7a36")
        lotus_flower(doc, rng, (cx - 104, wy - 34), 30, 0.8)
    doc.anchor = (cx, wy + 14)
    return doc

# ---------------------------------------------------------------- rocks


def rock(seed, W, H, col="#a89a86", moss=True, n_lumps=3):
    rng = random.Random(seed)
    set_precision(1)
    doc = Doc(W, H)
    gy = H - 10
    cx = W / 2
    _contact(doc, cx, gy + 2, W * 0.95)
    lumps = []
    for k in range(n_lumps):
        u = (k / max(1, n_lumps - 1) - 0.5) if n_lumps > 1 else 0
        big = k == n_lumps // 2
        rx = W * (0.34 if big else 0.24) * rng.uniform(0.9, 1.05)
        ry = (H - 16) * (0.56 if big else 0.36) * rng.uniform(0.9, 1.05)
        off = (0.47 - 0.24 * 1.05) * 2 if n_lumps > 2 else (0.47 - 0.34 * 1.05) * 2 - 0.02
        sx = 0 if u == 0 else (1 if u > 0 else -1)
        c = (cx + sx * (W * 0.47 - rx * 1.06), gy - ry * 0.82)
        lumps.append((0 if big else 1, c, rx, ry))
    lumps.sort(key=lambda l: -l[0] if n_lumps > 2 else l[1][0])
    for i, (u, c, rx, ry) in enumerate(lumps):
        # boulder: rounded top, slightly flattened facets, flat bottom
        pts = []
        n = 36
        for j in range(n):
            a = 6.283 * j / n
            k = 1.0 + 0.08 * math.cos(3 * a + rng.uniform(0, 0.3))
            pts.append((c[0] + math.cos(a) * rx * k, min(gy, c[1] + math.sin(a) * ry * k)))
        pts = wobble_closed(pts, min(rx, ry) * 0.06, rng, 2, 5)
        pts = resample(pts, 4, True)
        colk = mix(col, "#7f8070", 0.18 * u)
        shaded_shape(doc, pts, colk, rng, sh=shade(colk, 0.72), band=0.5, hi=tint(colk, 0.5), hi_band=0.1,
                     ink_w=2.6, hatch_sp=5.5, xhatch=True, size=min(rx, ry) * 2)
        # facet line + cracks
        cr = []
        fl = [(c[0] - rx * 0.5, c[1] - ry * 0.35), (c[0] - rx * 0.05, c[1] - ry * 0.48), (c[0] + rx * 0.3, c[1] - ry * 0.1)]
        cr += ink_open(cr_sample(fl, False, 4), 1.4, rng, kind="taper")
        for k in range(rng.randint(1, 2)):
            p0 = (c[0] + rng.uniform(-0.2, 0.5) * rx, c[1] + rng.uniform(-0.1, 0.4) * ry)
            pp = [p0]
            for j in range(3):
                pp.append(add(pp[-1], (rng.uniform(-8, 8), rng.uniform(5, 10))))
            if all(pip(q, pts) for q in pp):
                cr += ink_open(pp, 1.5, rng, kind="taper")
        doc.ink(cr, INK, op=0.75)
        # lichen speckles on the lit top
        if moss:
            sp = []
            for k in range(int(rx * 0.25)):
                q = (c[0] + rng.uniform(-0.6, 0.3) * rx, c[1] + rng.uniform(-0.8, -0.3) * ry)
                if pip(q, pts):
                    sp.append((q, rng.uniform(1.2, 2.6)))
            doc.circles(sp, "#9fae62", op=0.8)
    motifs.tuft(doc, (cx - W * 0.42, gy + 2), 40, 28, rng)
    motifs.tuft(doc, (cx + W * 0.4, gy + 2), 46, 32, rng)
    motifs.tuft(doc, (cx + W * 0.05, gy + 3), 36, 20, rng)
    doc.anchor = (cx, gy)
    return doc

# ---------------------------------------------------------------- fern


def fern(seed=401):
    rng = random.Random(seed)
    set_precision(1)
    W, H = 300, 230
    doc = Doc(W, H)
    gy = H - 8
    cx = W / 2
    _contact(doc, cx, gy, 220)
    fronds = []
    for k in range(11):
        u = (k / 10) * 2 - 1
        a = -math.pi / 2 + u * 1.25 + rng.uniform(-0.1, 0.1)
        L = rng.uniform(140, 190) * (1 - 0.25 * abs(u))
        fronds.append((rng.random(), a, L))
    fronds.sort()
    pal = ["#36522f", "#4f6e3a", "#6f8b3a", "#8fa64a", "#a9bd62"]
    for depth, a, L in fronds:
        droop = 0.9
        pts = []
        for i in range(6):
            t = i / 5
            pts.append((cx + math.cos(a) * L * t, gy - 4 + math.sin(a) * L * t + droop * L * t * t * 0.45))
        c = cr_sample(pts, False, 6)
        col = ramp(pal, 0.6 + depth * 3.2)
        fill = Ink()
        m = len(c)
        for i in range(2, m - 1, 2):
            t = i / (m - 1)
            p = c[i]
            d = norm(sub(c[min(m - 1, i + 1)], c[i - 1]))
            ang = math.atan2(d[1], d[0])
            ll = 26 * (1 - t) ** 0.7 + 4
            for s in (-1, 1):
                fill.smooth(leaf(p, ang + s * 1.05, ll, ll * 0.36, 0.08 * s, n=4))
        doc.path(fill.d(), col, INK, 0.8, sop=0.85)
        doc.ink(ink_open(c, 2.2, rng, kind="in"), shade(col, 0.6))
    doc.anchor = (cx, gy)
    return doc

# ---------------------------------------------------------------- registry


def bush(seed, kind):
    if kind == 1:   # jasmine (mallika)
        sty = Leafy("small", L=17, W=9, sil_every=0.95, rosettes=2, ros_n=6, marks=8, droop=0.2, depth=0.2,
                    bumps=(7, 9), hatch_sp=5.5, gloss=True)
        return shrub(seed, 300, 230, BUSH, sty, blossoms=jasmine_blooms)
    if kind == 2:   # oleander, pink
        sty = Leafy("lance", L=26, W=7, sil_every=0.8, rosettes=2, ros_n=7, marks=8, droop=0.35, depth=0.18,
                    bumps=(7, 9), hatch_sp=5.5)
        return shrub(seed, 300, 260, BUSH_BLUE, sty, blossoms=oleander_blooms)
    if kind == 3:   # plain lush karanda with berries
        sty = Leafy("broad", L=18, W=10, sil_every=1.0, rosettes=2, ros_n=6, marks=6, droop=0.25, depth=0.2,
                    bumps=(7, 9), hatch_sp=5.5)
        return shrub(seed, 280, 200, BUSH, sty, blossoms=berries)
    sty = Leafy("broad", L=22, W=13, sil_every=1.0, rosettes=2, ros_n=5, marks=6, droop=0.3, depth=0.2,
                bumps=(7, 9), hatch_sp=5.5)
    return shrub(seed, 320, 250, BUSH, sty, blossoms=hibiscus_blooms, n=(5, 2))


def _c(fn, w, sway, solid=0.0, kind="plant"):
    return dict(fn=fn, w=w, sway=sway, solid=solid, kind=kind)


CARDS = {
    "bush_1": _c(lambda: bush(301, 1), 1.5, 0.25, 0.4),
    "bush_2": _c(lambda: bush(302, 2), 1.6, 0.25, 0.4),
    "bush_3": _c(lambda: bush(303, 3), 1.4, 0.25, 0.4),
    "bush_4": _c(lambda: bush(304, 4), 1.7, 0.25, 0.45),
    "tulasi": _c(tulasi, 1.3, 0.1, 0.5),
    "reeds_1": _c(lambda: reeds(311, 1), 1.2, 0.8),
    "reeds_2": _c(lambda: reeds(312, 2), 1.3, 0.8),
    "grass_1": _c(lambda: grass(321, 110, 90), 0.4, 0.7),
    "grass_2": _c(lambda: grass(322, 140, 110), 0.5, 0.7),
    "grass_3": _c(lambda: grass(323, 90, 80), 0.35, 0.7),
    "grass_4": _c(lambda: grass(324, 130, 140), 0.45, 0.7),
    "flowers_1": _c(lambda: flowers(331, 1), 0.9, 0.5),
    "flowers_2": _c(lambda: flowers(332, 2), 0.9, 0.5),
    "flowers_3": _c(lambda: flowers(333, 3), 0.9, 0.5),
    "flowers_4": _c(lambda: flowers(334, 4), 0.9, 0.5),
    "lotus_1": _c(lambda: lotus(341, 1), 1.6, 0.15),
    "lotus_2": _c(lambda: lotus(342, 2), 1.6, 0.15),
    "rock_1": _c(lambda: rock(351, 260, 150), 1.4, 0.0, 0.6),
    "rock_2": _c(lambda: rock(352, 180, 130, "#b3a38c", n_lumps=2), 0.9, 0.0, 0.4),
    "rock_3": _c(lambda: rock(353, 360, 230, "#9c9080", n_lumps=3), 2.2, 0.0, 1.0),
    "fern_1": _c(fern, 1.1, 0.5),
}
