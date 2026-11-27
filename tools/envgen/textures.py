"""Seamless tileable textures (512x512, wrap in both axes unless noted) and ground decals."""
import math
import random
from kit import (INK, Doc, Ink, set_precision, add, sub, mul, lerp, norm, dot, polar, dist, clamp, stroke,
                 brush_poly, cr_sample, ellipse_pts, ellipse_d, circle_d, scallop, edge_band, ink_contour, ink_open,
                 Region, hatch, leaf, mix, shade, tint, poly_d, smooth_d, wobble_closed, wobble_open, pip, bbox,
                 resample, tiled, tiled_circles, tiled_segs, translate, SHADOW_DIR, LIGHT, LIME)

S = 512


def base(doc, col, W=S, H=S):
    doc.path("M0,0H%dV%dH0Z" % (W, H), col)


def mottle(doc, rng, cols, n, rmin, rmax, op, W=S, H=S, wrap_y=True):
    """Soft-edged colour patches: each blob is three nested translucent shapes."""
    by = {c: [] for c in cols}
    for _ in range(n):
        c = (rng.uniform(0, W), rng.uniform(0, H))
        r = rng.uniform(rmin, rmax)
        pts = wobble_closed(ellipse_pts(c, r * rng.uniform(0.8, 1.3), r, 22, rng.uniform(0, 6)), r * 0.15, rng)
        by[rng.choice(cols)].append(pts)
    for col, ps in by.items():
        for k in (1.0, 0.72, 0.45):
            sc = [[(cc[0] + (p[0] - cc[0]) * k, cc[1] + (p[1] - cc[1]) * k) for p in P]
                  for P in ps for cc in [(sum(q[0] for q in P) / len(P), sum(q[1] for q in P) / len(P))]]
            doc.polys(tiled(sc, W, H, True, wrap_y), col, op=op * 0.4, smooth=True)


def blades(doc, rng, cols, n, L=(8, 16), w=(2.4, 4.0), ang=(-math.pi / 2, 0.55), W=S, H=S, wrap_y=True, ops=None):
    by = {c: [] for c in cols}
    for _ in range(n):
        p = (rng.uniform(0, W), rng.uniform(0, H))
        a = ang[0] + rng.uniform(-ang[1], ang[1])
        l = rng.uniform(*L)
        bend = rng.uniform(-0.3, 0.3)
        d = (math.cos(a), math.sin(a))
        nn = (-d[1], d[0])
        pts = [p, (p[0] + d[0] * l * 0.5 + nn[0] * bend * l * 0.2, p[1] + d[1] * l * 0.5 + nn[1] * bend * l * 0.2),
               (p[0] + d[0] * l + nn[0] * bend * l * 0.6, p[1] + d[1] * l + nn[1] * bend * l * 0.6)]
        by[rng.choice(cols)].append(stroke(pts, rng.uniform(*w), "blade", per=3))
    for i, (col, ps) in enumerate(by.items()):
        doc.polys(tiled(ps, W, H, True, wrap_y), col, op=(ops[i] if ops else None))


def specks(doc, rng, cols, n, r=(0.8, 2.0), op=None, W=S, H=S):
    by = {c: [] for c in cols}
    for _ in range(n):
        by[rng.choice(cols)].append(((rng.uniform(0, W), rng.uniform(0, H)), rng.uniform(*r)))
    for col, cs in by.items():
        doc.circles(tiled_circles(cs, W, H), col, op=op)


def pebbles(doc, rng, n, cols, rr=(3, 8), ink_op=0.5, W=S, H=S):
    fills = {c: [] for c in cols}
    shs = []
    his = []
    inks = []
    for _ in range(n):
        c = (rng.uniform(0, W), rng.uniform(0, H))
        rx = rng.uniform(*rr)
        pts = wobble_closed(ellipse_pts(c, rx, rx * rng.uniform(0.55, 0.85), 14, rng.uniform(0, 6)), rx * 0.1, rng)
        col = rng.choice(cols)
        fills[col].append(pts)
        shs += edge_band(pts, rx * 0.5, SHADOW_DIR, -0.1, max_k=0)
        his += edge_band(pts, rx * 0.25, LIGHT, 0.35, max_k=0)
        inks += ink_contour(pts, 0.9, rng, runs=(0.5, 1.0), thin=0.3)
    # soft contact shadow
    doc.polys(tiled([translate(p, (1.5, 2)) for ps in fills.values() for p in ps], W, H), INK, op=0.12)
    for col, ps in fills.items():
        doc.polys(tiled(ps, W, H), col)
    doc.polys(tiled(shs, W, H), INK, op=0.18)
    doc.polys(tiled(his, W, H), "#fff6e0", op=0.35)
    doc.polys(tiled(inks, W, H), INK, op=ink_op)

# ---------------------------------------------------------------- grass


def tex_grass(dry=False):
    rng = random.Random(1001 if not dry else 1002)
    set_precision(1)
    doc = Doc(S, S)
    if not dry:
        bg = "#7c9644"
        mott = ["#86a04a", "#718c3e", "#8aa652", "#6e8a40"]
        cols = ["#6a863a", "#8fa64a", "#5f7c34", "#9fb256"]
        flowers = [("#fbf6ea", 9), ("#f2c43a", 7), ("#c9a6e0", 5)]
    else:
        bg = "#b4a45c"
        mott = ["#bdae66", "#a8984f", "#c4b56e", "#9f9a52"]
        cols = ["#a39652", "#c4b46a", "#8f8648", "#d2c27e"]
        flowers = [("#f6efdc", 4), ("#e0a03a", 4)]
    base(doc, bg)
    mottle(doc, rng, mott, 34, 40, 95, 0.45)
    blades(doc, rng, cols[:2], 900, L=(7, 13), w=(2.2, 3.4))
    mottle(doc, rng, mott, 16, 18, 40, 0.3)
    blades(doc, rng, cols[2:], 1000, L=(8, 15), w=(2.2, 3.6))
    blades(doc, rng, [tint(cols[1], 0.3)], 220, L=(6, 10), w=(1.6, 2.4))
    for col, n in flowers:
        cs = []
        for _ in range(n):
            c = (rng.uniform(0, S), rng.uniform(0, S))
            for k in range(rng.randint(3, 6)):
                p = polar(c, rng.uniform(0, 9), rng.uniform(0, 6.28))
                cs.append((p, rng.uniform(1.6, 2.6)))
        doc.circles(tiled_circles(cs, S, S), col, op=0.9)
        doc.circles(tiled_circles([(c, r * 0.4) for c, r in cs], S, S), "#e0a030", op=0.8)
    return doc

# ---------------------------------------------------------------- dirt & sand


def tex_dirt():
    rng = random.Random(1011)
    set_precision(1)
    doc = Doc(S, S)
    base(doc, "#c9a372")
    mottle(doc, rng, ["#d2ad7c", "#bf9868", "#cfa877", "#b89262"], 40, 30, 90, 0.45)
    # faint wheel-worn streaks running along x (straight, so they wrap)
    streaks = []
    for k in range(14):
        y = rng.uniform(0, S)
        x = rng.uniform(0, S)
        L = rng.uniform(80, 260)
        pts = [(x + L * t, y + 2 * math.sin(t * 6 + k)) for t in [i / 8 for i in range(9)]]
        streaks += ink_open(pts, rng.uniform(3, 8), rng, kind="soft")
    doc.polys(tiled(streaks, S, S), "#b08a5c", op=0.35)
    hl = []
    for k in range(10):
        y = rng.uniform(0, S)
        x = rng.uniform(0, S)
        L = rng.uniform(60, 200)
        hl += ink_open([(x + L * t, y + 1.5 * math.sin(t * 5)) for t in [i / 6 for i in range(7)]], rng.uniform(2, 5), rng,
                       kind="soft")
    doc.polys(tiled(hl, S, S), "#e2c697", op=0.4)
    specks(doc, rng, ["#a88358", "#e6cfa2", "#8f6c48"], 700, (0.7, 1.8), op=0.7)
    # hairline cracks
    cr = []
    for k in range(7):
        p = (rng.uniform(0, S), rng.uniform(0, S))
        pts = [p]
        for j in range(4):
            pts.append(add(pts[-1], (rng.uniform(-14, 14), rng.uniform(-14, 14))))
        cr += ink_open(pts, 1.1, rng, kind="taper")
    doc.polys(tiled(cr, S, S), INK, op=0.25)
    # faint cow hoof prints
    hp = []
    for k in range(9):
        c = (rng.uniform(0, S), rng.uniform(0, S))
        a = rng.uniform(-0.4, 0.4)
        for side in (-1, 1):
            q = polar(c, 3.2, a + side * math.pi / 2)
            hp.append(wobble_closed(ellipse_pts(q, 2.6, 6, 10, a), 0.4, rng))
    doc.polys(tiled(hp, S, S), "#9c7a50", op=0.45)
    pebbles(doc, rng, 40, ["#c9b48e", "#b89f7c", "#d8c6a2", "#a8927a"], (2.5, 6.5))
    pebbles(doc, rng, 6, ["#c9b48e", "#b89f7c"], (8, 12))
    # a few dry grass blades and fallen leaves at the edges of use
    blades(doc, rng, ["#a39652", "#8f8648"], 60, L=(5, 10), w=(1.4, 2.2))
    return doc


def tex_sand():
    rng = random.Random(1021)
    set_precision(1)
    doc = Doc(S, S)
    base(doc, "#e2cc9a")
    mottle(doc, rng, ["#e8d4a6", "#d9c08c", "#ecdab0"], 26, 40, 100, 0.45)
    # ripples: periodic in x, gently wandering
    dark = []
    light = []
    n = 13
    for k in range(n):
        y0 = S * k / n + rng.uniform(-6, 6)
        ph = rng.uniform(0, 6.28)
        amp = rng.uniform(5, 10)
        pts = [(x, y0 + amp * math.sin(6.283 * 2 * x / S + ph) + 3 * math.sin(6.283 * 5 * x / S + ph * 2))
               for x in range(-8, S + 9, 8)]
        dark += ink_open(pts, rng.uniform(2.5, 4), rng, kind="flat", wn=0.4)
        light += ink_open([(x, y + 4) for x, y in pts], rng.uniform(2, 3.5), rng, kind="flat", wn=0.4)
    doc.polys(tiled(dark, S, S, False, True), "#c9ae78", op=0.55)
    doc.polys(tiled(light, S, S, False, True), "#f6e8c4", op=0.6)
    specks(doc, rng, ["#c2a46c", "#f8efd6", "#a88e5c", "#d8c8b0"], 900, (0.5, 1.3), op=0.75)
    pebbles(doc, rng, 10, ["#d8cbb5", "#c9b8a0", "#f0e6d4"], (2, 4), ink_op=0.35)
    # tiny shells
    sh = []
    for k in range(6):
        c = (rng.uniform(0, S), rng.uniform(0, S))
        a = rng.uniform(0, 6.28)
        sh.append([polar(c, 4, a + 2.4), polar(c, 5, a), polar(c, 4, a - 2.4), c])
    doc.polys(tiled(sh, S, S), "#fbf3e6")
    return doc

# ---------------------------------------------------------------- walls


def tex_mud_wall():
    rng = random.Random(1031)
    set_precision(1)
    doc = Doc(S, S)
    base(doc, "#cc9d62")
    mottle(doc, rng, ["#d4a86e", "#c29158", "#d8ae76", "#bd8c54"], 30, 40, 110, 0.4)
    # hand-smoothed swipes: broad curved strokes, light and dark
    for col, op in (("#dcb47e", 0.45), ("#b9884f", 0.35)):
        sw = []
        for k in range(40):
            c = (rng.uniform(0, S), rng.uniform(0, S))
            r = rng.uniform(30, 70)
            a0 = rng.uniform(0, 6.28)
            arc = [polar(c, r, a0 + t * rng.uniform(0.8, 1.4)) for t in [i / 8 for i in range(9)]]
            sw.append(stroke(arc, rng.uniform(8, 16), "taper", dense=False, per=3))
        doc.polys(tiled(sw, S, S), col, op=op)
    specks(doc, rng, ["#a87a46", "#e8c896"], 400, (0.6, 1.5), op=0.6)
    # straw bits in the plaster
    bits = []
    for k in range(70):
        p = (rng.uniform(0, S), rng.uniform(0, S))
        a = rng.uniform(0, 6.28)
        bits.append((p, polar(p, rng.uniform(4, 9), a)))
    doc.lines(tiled_segs(bits, S, S), "#e8cc84", 1.2, op=0.6)
    cr = []
    for k in range(5):
        p = (rng.uniform(0, S), rng.uniform(0, S))
        pts = [p]
        for j in range(5):
            pts.append(add(pts[-1], (rng.uniform(-10, 10), rng.uniform(6, 16))))
        cr += ink_open(pts, 1.2, rng, kind="taper")
    doc.polys(tiled(cr, S, S), INK, op=0.3)
    return doc


def peacock_motif(c, s):
    """White line-art peacock (mandana style) centred at c, scale s. Returns (polys, lines, dots)."""
    x, y = c
    body = [(x - 14 * s, y + 10 * s), (x - 4 * s, y - 6 * s), (x + 10 * s, y - 4 * s), (x + 16 * s, y + 8 * s),
            (x + 4 * s, y + 16 * s)]
    neck = [(x + 6 * s, y - 4 * s), (x + 10 * s, y - 24 * s), (x + 16 * s, y - 30 * s), (x + 20 * s, y - 26 * s),
            (x + 14 * s, y - 20 * s), (x + 12 * s, y - 4 * s)]
    beak = [(x + 20 * s, y - 28 * s), (x + 27 * s, y - 26 * s), (x + 20 * s, y - 24 * s)]
    tail = []
    dots = []
    for k in range(7):
        a = math.pi * 0.62 + k * 0.17
        p0 = (x - 10 * s, y + 8 * s)
        p1 = polar(p0, 44 * s, a + math.pi * 0.35)
        tail.append([p0, p1])
        dots.append((p1, 3.6 * s))
    crest = [((x + 16 * s, y - 30 * s), (x + 14 * s + k * 3 * s, y - 40 * s)) for k in range(3)]
    for a, b in crest:
        dots.append((b, 1.8 * s))
    legs = [((x - 2 * s, y + 14 * s), (x - 4 * s, y + 26 * s)), ((x + 6 * s, y + 14 * s), (x + 6 * s, y + 26 * s))]
    return [body, neck, beak], [t for t in tail] + [list(c) for c in crest] + [list(l) for l in legs], dots


def lotus_motif(c, s, petals=8):
    polys = []
    for k in range(petals):
        a = 6.283 * k / petals
        polys.append(leaf(c, a, 30 * s, 16 * s, 0, n=5, wide_at=0.5, tip=1.2))
    dots = [(polar(c, 38 * s, 6.283 * k / 16 + 0.2), 2.2 * s) for k in range(16)]
    return polys, dots


def tex_wall_band():
    rng = random.Random(1041)
    set_precision(1)
    W, H = 512, 256
    doc = Doc(W, H)
    red = "#a8452c"
    white = "#f6efdc"
    base(doc, red, W, H)
    mottle(doc, rng, ["#b24e32", "#9c3e28"], 18, 20, 60, 0.4, W, H, wrap_y=False)
    # borders: double lines + triangle rows + dots
    for y0, dirn in ((14, 1), (H - 14, -1)):
        doc.path("M0,%dH%d" % (y0, W), "none", white, 3)
        doc.path("M0,%dH%d" % (y0 + dirn * 10, W), "none", white, 1.6)
        tri = []
        for x in range(0, W, 16):
            tri.append([(x, y0 + dirn * 12), (x + 16, y0 + dirn * 12), (x + 8, y0 + dirn * 26)])
        doc.polys(tri, white)
        doc.circles([((x + 16, y0 + dirn * 22), 2.2) for x in range(0, W, 16)], white)
    # motifs: lotus at x=128, peacock at x=384 (two per tile)
    lines = []
    polys = []
    dots = []
    lp, ld = lotus_motif((128, H / 2), 1.4)
    polys += lp
    dots += ld
    pp, pl, pd = peacock_motif((384, H / 2 + 6), 1.45)
    doc.polys(pp, white, smooth=True)
    doc.polys(polys, "none")
    doc.path("".join(smooth_d(p) for p in lp), "none", white, 2.6)
    doc.circles([((128, H / 2), 7)], white)
    doc.circles([((128, H / 2), 3)], red)
    doc.open_lines(pl, white, 2.4, smooth=False)
    doc.circles(dots + pd, white)
    # geometric dot rosettes between motifs (at x=0/512 wrap and 256)
    for cx in (0, 256, 512):
        for k in range(8):
            doc.circles([(polar((cx, H / 2), 16, 6.283 * k / 8), 3)], white)
        doc.circles([((cx, H / 2), 4.5)], white)
        doc.circles([((cx, H / 2 - 40), 2.6), ((cx, H / 2 + 40), 2.6), ((cx, H / 2 - 52), 1.8), ((cx, H / 2 + 52), 1.8)],
                    white)
    # chalky irregularity: a few broken specks of red over the white
    specks(doc, rng, [red], 140, (0.6, 1.4), op=0.7, W=W, H=H)
    return doc


def tex_thatch():
    rng = random.Random(1051)
    set_precision(1)
    doc = Doc(S, S)
    base(doc, "#a88a4c")
    layer_h = 128
    cols = ["#c9a95e", "#b8964e", "#dcc07a", "#a3843f", "#e6d08e"]
    for row in range(4):
        y_bot = layer_h * (row + 1)
        by = {c: [] for c in cols}
        for k in range(190):
            x = rng.uniform(0, S)
            yb = y_bot + rng.uniform(-6, 8)
            L = rng.uniform(70, 150)
            a = -math.pi / 2 + rng.uniform(-0.12, 0.12)
            pts = [(x, yb), polar((x, yb), L * 0.5, a + rng.uniform(-0.05, 0.05)), polar((x, yb), L, a)]
            by[rng.choice(cols)].append(stroke(pts, rng.uniform(3, 5.5), "in", per=2))
        for col, ps in by.items():
            doc.polys(tiled(ps, S, S), col)
        # shadow under the next layer's ragged edge + its edge ink
        edge = [(x, y_bot - layer_h + rng.uniform(-3, 5)) for x in range(-8, S + 9, 8)]
        sh = brush_poly(edge, [14] * len(edge))
        doc.polys(tiled([translate(sh, (0, 6))], S, S), "#5e4a26", op=0.45)
        tips = []
        for x in range(0, S, 7):
            yb = y_bot + rng.uniform(-2, 8)
            tips.append(((x, yb - 10), (x + rng.uniform(-2, 2), yb)))
        doc.lines(tiled_segs(tips, S, S), "#7a6232", 1.0, op=0.6)
    # binding cords
    for y in (64, 192, 320, 448):
        doc.path("M0,%dH%d" % (y, S), "none", "#6e5630", 3.2, op=0.6)
        doc.lines([((x, y - 3), (x + 6, y + 3)) for x in range(0, S, 10)], "#d8c080", 1.2, op=0.6)
    return doc

# ---------------------------------------------------------------- stone, marble, wood


def tex_stone():
    rng = random.Random(1061)
    set_precision(1)
    doc = Doc(S, S)
    mortar = "#8a5a44"
    base(doc, mortar)
    rows = 4
    bh = S / rows
    for r in range(rows):
        y0 = r * bh
        off = (r % 2) * 128 + rng.uniform(-16, 16)
        x = off - 256
        while x < S + 256:
            w = rng.choice([192, 256, 256, 320])
            x0 = x + 3
            x1 = x + w - 3
            pts = [(x0 + 3, y0 + 3), (x1 - 2, y0 + 3), (x1, y0 + bh - 4), (x0 + 1, y0 + bh - 3)]
            pts = wobble_closed(resample(pts, 8, True), 1.6, rng)
            col = rng.choice(["#cf8f6a", "#c98466", "#d69b74", "#c27c5e", "#d4a07a"])
            for P in tiled([pts], S, S):
                doc.fill(P, col)
                doc.polys(edge_band(P, 9, SHADOW_DIR, 0.2, max_k=0), shade(col, 0.84))
                doc.polys(edge_band(P, 4, LIGHT, 0.4, max_k=0), tint(col, 0.35))
                doc.lines(hatch(Region(edge_band(P, 9, SHADOW_DIR, 0.2, max_k=0)), rng, -1.0, 5), INK, 0.8, op=0.2)
            # chisel marks
            cm = []
            for k in range(rng.randint(5, 10)):
                p = (rng.uniform(x0 + 8, x1 - 8), rng.uniform(y0 + 8, y0 + bh - 10))
                cm.append((p, add(p, (rng.uniform(4, 9), rng.uniform(-2, 2)))))
            doc.lines(tiled_segs(cm, S, S), shade(col, 0.8), 1.0, op=0.6)
            x += w
    specks(doc, rng, ["#a86a50", "#f0c8a8"], 500, (0.5, 1.3), op=0.5)
    lines = []
    for r in range(rows + 1):
        lines.append(((0, r * bh), (S, r * bh)))
    doc.lines(lines, INK, 1.0, op=0.25)
    return doc


def tex_marble():
    rng = random.Random(1071)
    set_precision(1)
    doc = Doc(S, S)
    base(doc, "#f1ece1")
    mottle(doc, rng, ["#f6f2ea", "#e9e3d6"], 24, 40, 110, 0.6)
    veins = []
    for k in range(9):
        p = (rng.uniform(0, S), rng.uniform(0, S))
        a = rng.uniform(-0.6, 0.6) + 0.6
        pts = [p]
        for j in range(8):
            a += rng.uniform(-0.5, 0.5)
            pts.append(polar(pts[-1], rng.uniform(18, 34), a))
        veins += ink_open(cr_sample(pts, False, 3), rng.uniform(0.8, 2.0), rng, kind="taper")
    doc.polys(tiled(veins, S, S), "#b9bcc4", op=0.5)
    # tile joints (256 grid) + pietra-dura inlay at each crossing
    doc.lines([((0, 0), (S, 0)), ((0, 256), (S, 256)), ((0, 0), (0, S)), ((256, 0), (256, S))], "#c8c0ae", 1.6)
    for cx, cy in ((0, 0), (256, 0), (0, 256), (256, 256), (512, 0), (0, 512), (512, 512), (512, 256), (256, 512)):
        c = (cx, cy)
        pet = [leaf(c, 6.283 * k / 4 + 0.785, 26, 12, 0, n=5) for k in range(4)]
        lv = [leaf(c, 6.283 * k / 4, 22, 8, 0, n=5) for k in range(4)]
        doc.polys(lv, "#4f7a52", smooth=True)
        doc.polys(pet, "#b8424a", smooth=True)
        doc.path("".join(smooth_d(p) for p in pet + lv), "none", "#8a7a5a", 0.9)
        doc.circles([(c, 5)], "#e0b040")
        doc.circles([(c, 2)], "#2e4f9a")
    # borders of thin inlaid lines inside each tile
    for ox in (0, 256):
        for oy in (0, 256):
            doc.path(poly_d([(ox + 40, oy + 40), (ox + 216, oy + 40), (ox + 216, oy + 216), (ox + 40, oy + 216)]),
                     "none", "#d4c8a8", 1.4, op=0.7)
    return doc


def tex_wood():
    rng = random.Random(1081)
    set_precision(1)
    doc = Doc(S, S)
    base(doc, "#a87a4c")
    planks = 4
    pw = S / planks
    for i in range(planks):
        x0 = i * pw
        col = ["#a87a4c", "#b08250", "#9e7246", "#ab7e4e"][i]
        doc.path("M%d,0H%dV%dH%dZ" % (x0, x0 + pw, S, x0), col)
        lines = []
        for k in range(9):
            xo = x0 + 8 + k * (pw - 16) / 8 + rng.uniform(-3, 3)
            ph = rng.uniform(0, 6.28)
            amp = rng.uniform(2, 5)
            pts = [(xo + amp * math.sin(6.283 * 2 * y / S + ph) + 1.5 * math.sin(6.283 * 7 * y / S + ph), y)
                   for y in range(-8, S + 9, 16)]
            lines += ink_open(pts, rng.uniform(0.9, 1.8), rng, kind="flat", wn=0.5)
        doc.polys(tiled(lines, S, S, False, True), "#6e4a2e", op=0.45)
        # knot
        if rng.random() < 0.8:
            c = (x0 + rng.uniform(30, pw - 30), rng.uniform(40, S - 40))
            for k in range(4):
                doc.path(ellipse_d(c, 4 + k * 4, 8 + k * 7), "none", "#6e4a2e", 1.2, op=0.6 - k * 0.1)
            doc.path(ellipse_d(c, 3.5, 6), "#5e3e24")
        doc.path("M%d,0V%d" % (x0 + pw - 2, S), "none", "#5a3a22", 3.0, op=0.7)
        doc.path("M%d,0V%d" % (x0 + 2, S), "none", "#d0a06a", 1.6, op=0.5)
    return doc

# ---------------------------------------------------------------- decals (top-down, transparent)


def rangoli():
    rng = random.Random(1091)
    set_precision(1)
    doc = Doc(512, 512)
    c = (256, 256)
    white = "#fbf6ea"
    rings = [(220, 24, "#d9442b", 0.75), (182, 16, "#f2b61b", 0.62), (146, 12, "#f08aa6", 0.58),
             (110, 10, "#4f9a45", 0.5), (76, 8, "#d9442b", 0.5)]
    doc.path(circle_d(c, 236), "#e9dcc0", op=0.0)
    for R, n, col, wk in rings[::-1][::-1]:
        pet = []
        for k in range(n):
            a = 6.283 * k / n + (0.5 * 6.283 / n if n % 2 else 0)
            pet.append(leaf(polar(c, R * 0.42, a), a, R * 0.6, R * wk * 2 * math.pi / n * 0.9, 0, n=6, wide_at=0.45,
                            tip=1.3))
        doc.path("".join(smooth_d(p) for p in pet), col, white, 3.0)
        doc.circles([(polar(c, R * 0.98, 6.283 * (k + 0.5) / n), 4) for k in range(n)], white)
    doc.circles([(c, 34)], "#f2b61b")
    doc.path(circle_d(c, 34), "none", white, 3)
    doc.circles([(polar(c, 20, 6.283 * k / 8), 4) for k in range(8)], "#d9442b")
    doc.circles([(c, 8)], white)
    doc.path(circle_d(c, 244), "none", white, 4)
    doc.circles([(polar(c, 250, 6.283 * k / 48), 3) for k in range(48)], white)
    doc.anchor = (256, 256)
    return doc


def path_stones():
    rng = random.Random(1101)
    set_precision(1)
    doc = Doc(512, 512)
    items = []
    y = 470
    side = 1
    while y > 40:
        x = 256 + side * rng.uniform(30, 60) + rng.uniform(-15, 15)
        items.append(((x, y), rng.uniform(42, 58), rng.uniform(30, 40)))
        y -= rng.uniform(80, 100)
        side = -side
    for c, rx, ry in items:
        pts = wobble_closed(ellipse_pts(c, rx, ry, 24, rng.uniform(0, 6)), rx * 0.1, rng, 2, 5)
        doc.fill(translate(pts, (3, 4)), INK, op=0.18)
        col = rng.choice(["#c4b49a", "#b8a88e", "#cfc0a4"])
        doc.fill(pts, col)
        doc.polys(edge_band(pts, 10, SHADOW_DIR, 0.0), shade(col, 0.82))
        doc.polys(edge_band(pts, 6, LIGHT, 0.3), tint(col, 0.4))
        doc.circles([(add(c, (rng.uniform(-rx, rx) * 0.5, rng.uniform(-ry, ry) * 0.5)), rng.uniform(1.5, 3)) for _ in range(6)],
                    "#9fae62", op=0.8)
        doc.ink(ink_contour(pts, 2.0, rng))
        # grass creeping round the edge
        bl = []
        for k in range(10):
            a = rng.uniform(0, 6.28)
            p = (c[0] + math.cos(a) * rx * 1.02, c[1] + math.sin(a) * ry * 1.02)
            bl.append(stroke([p, polar(p, 9, a + rng.uniform(-0.5, 0.5))], 3, "blade", per=2))
        doc.polys(bl, "#6f8b3a")
    doc.anchor = (256, 256)
    return doc


def _t(fn, metres, note=None):
    d = dict(fn=fn, metres=metres)
    if note:
        d["note"] = note
    return d


TEXTURES = {
    "tex_grass": _t(lambda: tex_grass(False), 4.0),
    "tex_grass_dry": _t(lambda: tex_grass(True), 4.0),
    "tex_dirt": _t(tex_dirt, 3.0, "streaks run along +x (orient along paths)"),
    "tex_sand": _t(tex_sand, 3.0, "ripples run along x"),
    "tex_mud_wall": _t(tex_mud_wall, 2.0),
    "tex_wall_band": _t(tex_wall_band, 2.0, "512x256, tiles horizontally only; one tile = 2 m wide x 1 m tall"),
    "tex_thatch": _t(tex_thatch, 2.0, "straw runs along -y (down the slope): map v down the roof"),
    "tex_stone": _t(tex_stone, 2.0, "red sandstone ashlar, 4 courses per tile (50 cm courses)"),
    "tex_marble": _t(tex_marble, 2.0, "2x2 slabs with inlay at the joints"),
    "tex_wood": _t(tex_wood, 1.0, "4 vertical planks; grain along y"),
}

CARDS = {
    "rangoli_1": dict(fn=rangoli, w=1.6, sway=0.0, solid=0.0, kind="decal",
                      note="top-down; lay flat on the ground, anchor = centre"),
    "path_stones": dict(fn=path_stones, w=2.4, sway=0.0, solid=0.0, kind="decal",
                        note="top-down; lay flat, path runs along y"),
}
