"""Far scenery: layered Vraja hills, Govardhana, miniature-painting clouds, Mathura and Dvaraka skylines,
sun and moon."""
import math
import random
from kit import (INK, Doc, Ink, set_precision, add, sub, mul, lerp, norm, dot, polar, dist, clamp, smoothstep,
                 stroke, brush_poly, cr_sample, ellipse_pts, ellipse_d, circle_d, scallop, edge_band, ink_contour,
                 ink_open, normals_closed, Region, hatch, leaf, mix, shade, tint, poly_d, smooth_d, wobble_closed,
                 wobble_open, pip, bbox, shaded_shape, resample, SHADOW_DIR, LIGHT, LIME, tiled, translate)
import motifs

SKY_HAZE = "#e9eadf"

# ---------------------------------------------------------------- hills


def periodic(rng, W, terms, base, amp):
    waves = [(rng.uniform(0.4, 1.0) / k ** 0.9, k, rng.uniform(0, 6.283)) for k in terms]
    tot = sum(w[0] for w in waves)

    def h(x):
        return base - amp * sum(a * math.sin(6.283185 * k * x / W + ph) for a, k, ph in waves) / tot
    return h


def mini_tree(c, r, rng):
    """Tiny far tree: rounded canopy blob + trunk."""
    pts = scallop((c[0], c[1] - r), r, r * 0.9, rng.randint(5, 7), 0.22, rng, per=4)
    return pts, [(c[0], c[1] - r * 0.2), (c[0], c[1] + r * 0.35)]


def hills(seed, layers, W=2048, H=600, trees=True):
    rng = random.Random(seed)
    set_precision(0)
    doc = Doc(W, H)
    for li, (base, amp, terms, col, haze, ink_op, tree_n, tree_r) in enumerate(layers):
        h = periodic(rng, W, terms, base, amp)
        xs = [W * i / 256 for i in range(257)]
        ridge = [(x, h(x)) for x in xs]
        poly = ridge + [(W, H), (0, H)]
        grad = doc.lin(0, base - amp, 0, H, [(0, col), (0.55, mix(col, haze, 0.35)), (1, mix(col, haze, 0.75))])
        doc.path(poly_d(poly), grad)
        # sunlit slope strokes + shadowed folds
        lit = Ink()
        sh = Ink()
        for i in range(1, 256, 2):
            x0, y0 = ridge[i]
            slope = (ridge[i + 1][1] - ridge[i - 1][1])
            if rng.random() < 0.35:
                L = rng.uniform(30, 90)
                tgt = (x0 + rng.uniform(-30, 10) - slope * 2, y0 + L)
                pol = stroke([(x0, y0 + 4), lerp((x0, y0 + 4), tgt, 0.5), tgt], rng.uniform(6, 14), "taper", per=4)
                (lit if slope > 0 else sh).poly(pol)
        doc.path(lit.d(), tint(col, 0.25), op=0.55)
        doc.path(sh.d(), shade(col, 0.88), op=0.5)
        # ridge ink (soft, atmospheric)
        doc.ink(ink_open(resample(ridge, 6, False), 2.2, rng, kind="flat", wn=0.4), mix(INK, col, 0.5), op=ink_op)
        # tiny trees along the ridge and slopes
        if trees and tree_n:
            fills = Ink()
            darks = Ink()
            trunks = []
            items = []
            for k in range(tree_n):
                x = rng.uniform(0, W)
                y = h(x) + (rng.uniform(2, 6) if rng.random() < 0.55 else rng.uniform(10, 90))
                r = tree_r * rng.uniform(0.7, 1.3) * (1 + (y - h(x)) / 200)
                items.append((y, x, r))
            items.sort()
            tc = shade(col, 0.82)
            for y, x, r in items:
                pts, tr = mini_tree((x, y), r, rng)
                for P in tiled([pts], W, H, True, False):
                    fills.poly(P)
                    darks.poly(edge_band(P, r * 0.5, SHADOW_DIR, -0.1, max_k=0)[0] if edge_band(P, r * 0.5, SHADOW_DIR, -0.1, max_k=0) else [])
                trunks.append(tr)
            doc.path(fills.d(), tc, mix(INK, col, 0.45), 1.0, sop=ink_op)
            doc.path(darks.d(), shade(tc, 0.85))
            doc.lines([(a, b) for a, b in trunks], mix(INK, col, 0.4), 1.4, op=ink_op)
    return doc


HILLS1 = [  # far: pale, hazy blue-violet to sage
    (300, 140, (1, 2, 3, 5, 8), "#b7bfc8", "#eef0ea", 0.25, 0, 0),
    (380, 110, (1, 2, 4, 6, 9), "#a9b7b3", "#eef0e6", 0.3, 60, 7),
    (470, 70, (2, 3, 5, 7, 11), "#9fb19c", "#eef0e2", 0.35, 90, 9),
]
HILLS2 = [  # nearer: soft greens with more trees
    (260, 120, (1, 2, 3, 5, 7), "#9db08e", "#eef0e0", 0.35, 70, 10),
    (360, 110, (1, 3, 4, 6, 10), "#8ea578", "#edeedb", 0.4, 110, 12),
    (460, 70, (2, 3, 5, 8, 12), "#7f9a66", "#ebecd6", 0.45, 150, 14),
]

# ---------------------------------------------------------------- Govardhana


def mini_canopy(doc, rng, x, y, r, pal, flowers=False):
    d, m, l = pal
    doc.ink(ink_open([(x, y + 2), (x + rng.uniform(-3, 3), y - r * 0.9)], 4.0, rng, kind="in"), "#5e4632")
    can = scallop((x, y - r * 1.2), r, r * 0.85, rng.randint(6, 8), 0.2, rng, per=5)
    doc.fill(can, m)
    doc.polys(edge_band(can, r * 0.5, SHADOW_DIR, -0.1), d)
    lit = scallop((x - r * 0.25, y - r * 1.45), r * 0.5, r * 0.4, 5, 0.25, rng, per=4)
    doc.fill(lit, l)
    if flowers:
        doc.circles([((x + rng.uniform(-r, r) * 0.6, y - r * 1.2 + rng.uniform(-r, r) * 0.5), 3.6) for _ in range(5)],
                    "#f0ae2e")
    doc.ink(ink_contour(can, 1.8, rng))


TREE_PALS = [("#4f6e3a", "#6f8b3a", "#8fa64a"), ("#2f4a45", "#3d5f57", "#5d806e"), ("#5d7a36", "#7f9a40", "#a3b452")]
ROCK_COLS = ["#d4a96a", "#c99a5e", "#dcb47a", "#b9a27a", "#c2915a", "#d8b07c", "#a9a080"]


def govardhana():
    rng = random.Random(701)
    set_precision(0)
    W, H = 1600, 900
    doc = Doc(W, H)
    gy = 750                     # foot line (anchor); below it the underside, hidden when grounded
    x0, x1 = 30, W - 30
    HT = 560

    def top_at(x):
        t = clamp((x - x0) / (x1 - x0))
        prof = math.sin(math.pi * t) ** 0.75
        prof = prof * (0.82 + 0.1 * math.sin(t * 9 + 0.5) + 0.06 * math.sin(t * 23)) + 0.12 * math.exp(-((t - 0.4) / 0.12) ** 2)
        return gy - HT * prof
    top = [(x0 + (x1 - x0) * i / 160, top_at(x0 + (x1 - x0) * i / 160)) for i in range(161)]
    # ---- underside (below the foot line): an upturned mass of earth, rock and roots
    under = []
    for i in range(81):
        t = 1 - i / 80
        x = x0 + (x1 - x0) * t
        y = gy + 16 + 84 * math.sin(math.pi * t) ** 0.7 + rng.uniform(-6, 6)
        under.append((x, y))
    und_poly = [(x1, gy - 10), (x0, gy - 10)][::-1] + []
    und_poly = [(x0, gy - 10), (x1, gy - 10)] + under
    doc.fill(und_poly, "#6e4e34")
    doc.polys(edge_band(und_poly, 50, (0.2, 1.0), 0.0, 1.0), "#523826")
    clods = []
    for k in range(26):
        x = rng.uniform(x0 + 100, x1 - 100)
        t = (x - x0) / (x1 - x0)
        y = gy + rng.uniform(15, 70 * math.sin(math.pi * t) ** 0.7 + 12)
        clods.append((x, y, rng.uniform(10, 26)))
    for x, y, r in clods:
        pts = wobble_closed(ellipse_pts((x, y), r * 1.3, r, 18, rng.uniform(0, 6)), r * 0.1, rng)
        shaded_shape(doc, pts, rng.choice(["#8a6a4a", "#9a7a58", "#7a5a40"]), rng, sh="#5a3e2a", band=0.4,
                     ink_w=1.6, hatch_sp=0)
    roots = []
    for k in range(48):
        x = rng.uniform(x0 + 70, x1 - 70)
        t = (x - x0) / (x1 - x0)
        yb = gy + 16 + 84 * math.sin(math.pi * t) ** 0.7
        L = rng.uniform(16, min(50, 900 - yb - 6))
        roots += ink_open(wobble_open(cr_sample([(x, yb - 14), (x + rng.uniform(-8, 8), yb + L * 0.5),
                                                 (x + rng.uniform(-16, 16), yb + L)], False, 5), 2, rng),
                          rng.uniform(2, 4.5), rng, kind="in")
    doc.ink(roots, "#4e3624")
    doc.ink(ink_contour(resample(und_poly, 6, True), 3.0, rng, runs=(0.2, 0.4)))
    # ---- the hill: crevice-dark base silhouette, then stacked rounded rock lumps (miniature style)
    sil = top + [(x1, gy), (x0, gy)]
    doc.fill(sil, "#58743a")

    rows = []
    r = 0
    y = gy - 26
    while y > gy - HT * 1.1:
        rows.append(y)
        y -= rng.uniform(44, 56)
    trees_by_row = {}
    for ri, yrow in enumerate(rows):
        for k in range(rng.randint(0, 2) + (1 if ri > len(rows) - 4 else 0)):
            pass
    caves = [(400, 0), (980, 0), (1250, 0)]
    for ri in range(len(rows) - 1, -1, -1):       # top (far) rows first, lower rows overlap them
        yrow = rows[ri]
        x = x0 + rng.uniform(-40, 10)
        lumps = []
        while x < x1 + 40:
            big = rng.random() < 0.18
            w = rng.uniform(80, 150) * (1.5 if big else 1)
            h = rng.uniform(44, 72) * (1.4 if big else 1)
            cxl = x + w / 2
            cyl = yrow + rng.uniform(-12, 10)
            ttop = top_at(cxl)
            if cyl - h * 0.55 > ttop - 18 and cyl - h * 0.1 > ttop - 4 and x0 + 20 < cxl < x1 - 20:
                if cyl - h * 0.5 < ttop - 22:
                    h = (cyl - ttop + 22) * 2
                if h > 22:
                    lumps.append((cxl, cyl, w, h))
            x += w * rng.uniform(0.7, 1.15)
        for cxl, cyl, w, h in lumps:
            pts = []
            n = 30
            for j in range(n):
                a = 6.283 * j / n
                ca, sa = math.cos(a), math.sin(a)
                # superellipse: flat-ish bottom, rounded top
                ex = 2.6 if sa > 0 else 2.0
                rx = w / 2 * (abs(ca) ** (2 / ex)) * (1 if ca >= 0 else -1)
                ry = h / 2 * (abs(sa) ** (2 / ex)) * (1 if sa >= 0 else -1)
                pts.append((cxl + rx, cyl + ry))
            pts = wobble_closed(pts, min(w, h) * 0.05, rng, 2, 5)
            pts = resample(pts, 6, True)
            col = rng.choice(ROCK_COLS)
            # higher rows a touch cooler/hazier
            col = mix(col, "#c9c0b0", 0.25 * ri / max(1, len(rows)))
            shaded_shape(doc, pts, col, rng, sh=shade(col, 0.72), band=h * 0.42, hi=tint(col, 0.45), hi_band=h * 0.1,
                         ink_w=2.2, hatch_sp=7.5 if rng.random() < 0.25 else 0, size=h)
            # grass/moss cap on some lumps
            if rng.random() < 0.4:
                capp = [p for p in pts if p[1] < cyl - h * 0.25]
                if len(capp) > 3:
                    band = stroke([(p[0], p[1] + 3) for p in sorted(capp)], rng.uniform(8, 13), "taper", dense=True)
                    doc.path(poly_d(band), "#7f9a40")
                    doc.path(poly_d(band), "none", "#4f6e3a", 1.0)
        # bushes & trees that sit on this row (drawn before the lower rows overlap their bases)
        for k in range(rng.randint(1, 3)):
            x = rng.uniform(x0 + 80, x1 - 80)
            if top_at(x) > yrow - 30:
                continue
            if rng.random() < 0.5:
                mini_canopy(doc, rng, x, yrow - 8, rng.uniform(20, 34), rng.choice(TREE_PALS), rng.random() < 0.3)
            else:
                b = scallop((x, yrow - 12), rng.uniform(22, 36), rng.uniform(14, 20), 7, 0.25, rng, per=4)
                pal = rng.choice(TREE_PALS)
                doc.fill(b, pal[1])
                doc.polys(edge_band(b, 10, SHADOW_DIR, -0.1), pal[0])
                doc.ink(ink_contour(b, 1.6, rng))
        if ri == 0:
            for cx_, _ in caves:
                w, h = rng.uniform(60, 90), rng.uniform(50, 70)
                cave = [(cx_ - w, gy + 2)] + [(cx_ - w * math.cos(a), gy - h * math.sin(a) ** 0.8) for a in
                                             [math.pi * i / 18 for i in range(19)]] + [(cx_ + w, gy + 2)]
                cave = wobble_closed(resample(cave, 6, True), 3, rng)
                doc.fill(cave, "#2e1e1c")
                lip = edge_band(cave, 10, (0, -1), 0.2, 1.0)
                doc.polys(lip, "#8a6a4a")
                doc.ink(ink_contour(cave, 3, rng))
    # trees along the crest
    crest = []
    for k in range(30):
        x = rng.uniform(x0 + 90, x1 - 90)
        crest.append((top_at(x) + rng.uniform(6, 22), x))
    crest.sort()
    for y, x in crest:
        mini_canopy(doc, rng, x, y, rng.uniform(22, 40), rng.choice(TREE_PALS), rng.random() < 0.3)
    # silhouette ink
    doc.ink(ink_contour(resample(sil, 6, True), 3.0, rng, runs=(0.15, 0.35)), op=0.7)
    for x in range(int(x0 + 20), int(x1), 64):
        motifs.tuft(doc, (x + rng.uniform(-20, 20), gy + 6), rng.uniform(50, 90), rng.uniform(26, 44), rng)
    doc.anchor = (W / 2, gy)
    return doc


def scallop_line(pts, rng, step, depth):
    """Turn an open polyline into a run of outward bumps (foliage edge)."""
    c = resample(pts, step, False)
    out = []
    for a, b in zip(c, c[1:]):
        m = lerp(a, b, 0.5)
        d = norm(sub(b, a))
        nn = (d[1], -d[0])
        dd = depth * rng.uniform(0.6, 1.2)
        out += [a, add(lerp(a, m, 0.5), mul(nn, -dd * 0.7)), add(m, mul(nn, -dd)), add(lerp(m, b, 0.5), mul(nn, -dd * 0.7))]
    out.append(c[-1])
    return out

# ---------------------------------------------------------------- clouds


def cloud(seed, W, H, n_lobes=7):
    rng = random.Random(seed)
    set_precision(1)
    doc = Doc(W, H)
    base_y = H * 0.72
    lobes = []
    x = W * 0.1
    while x < W * 0.9:
        t = (x - W * 0.1) / (W * 0.8)
        r = (H * 0.18 + H * 0.26 * math.sin(math.pi * t) ** 0.8) * rng.uniform(0.85, 1.1)
        lobes.append((x, base_y - r * 0.55 - H * 0.08 * math.sin(math.pi * t), r))
        x += r * rng.uniform(0.9, 1.25)
    # second tier of smaller lobes on top
    tops = []
    for i in range(1, len(lobes) - 1):
        if rng.random() < 0.55:
            x, y, r = lobes[i]
            tops.append((x + r * rng.uniform(-0.3, 0.3), y - r * 0.55, r * 0.6))
    allc = lobes + tops
    xs = [W * 0.04 + (W * 0.92) * i / 220 for i in range(221)]
    upper = []
    for x in xs:
        ys = [cy - math.sqrt(r * r - (x - cx) ** 2) for cx, cy, r in allc if abs(x - cx) < r]
        if ys:
            upper.append((x, min(ys)))
    # bottom: gently wavy with small lobes
    lower = []
    bl = []
    x = upper[-1][0]
    while x > upper[0][0]:
        r = rng.uniform(H * 0.05, H * 0.09)
        bl.append((x - r, base_y + rng.uniform(-3, 3), r))
        x -= r * 1.7
    for x in reversed(xs):
        ys = [cy + math.sqrt(r * r - (x - cx) ** 2) * 0.45 for cx, cy, r in bl if abs(x - cx) < r]
        if x < upper[0][0] or x > upper[-1][0]:
            continue
        lower.append((x, max(ys) if ys else base_y))
    body = upper + lower
    cream = "#fdf6e4"
    pink = "#f4cfc8"
    blue = "#cfd9ea"
    doc.fill(body, cream)
    # soft shade bands: pink low, blue at the very bottom
    band1 = [(x, y - H * 0.16 - 8 * math.sin(x * 0.03)) for x, y in reversed(lower)]
    doc.fill(band1 + lower, pink, op=0.85)
    band2 = [(x, y - H * 0.07 - 4 * math.sin(x * 0.05 + 1)) for x, y in reversed(lower)]
    doc.fill(band2 + lower, blue, op=0.9)
    # lit tops: smaller lobes of warm white
    hl = Ink()
    for cx, cy, r in allc:
        hl.poly(ellipse_pts((cx - r * 0.2, cy - r * 0.25), r * 0.55, r * 0.45, 24))
    doc.path(hl.d(), "#fffdf5", op=0.8)
    # inner swirl arcs echoing each lobe (miniature-painting curls)
    arcs = []
    for cx, cy, r in allc:
        rr = r * rng.uniform(0.62, 0.78)
        a0 = rng.uniform(math.pi * 1.05, math.pi * 1.25)
        a1 = rng.uniform(math.pi * 1.7, math.pi * 1.95)
        arc = [polar((cx, cy), rr * (1 - 0.15 * (k / 10)), a0 + (a1 - a0) * k / 10) for k in range(11)]
        # curl inward at the end
        endc = arc[-1]
        for k in range(1, 6):
            arc.append(polar((cx + (endc[0] - cx) * 0.6, cy + (endc[1] - cy) * 0.6), rr * 0.4 * (1 - k / 7),
                             a1 + k * 0.9))
        if all(pip(p, body) for p in arc[::3]):
            arcs.append(arc)
    polys = []
    for a in arcs:
        polys += ink_open(cr_sample(a, False, 3), 1.6, rng, kind="taper")
    doc.ink(polys, "#b98a7a", op=0.9)
    # spiral curls at the two ends
    for side in (-1, 1):
        p = upper[0] if side < 0 else upper[-1]
        q = lower[-1] if side < 0 else lower[0]
        c = lerp(p, q, 0.5)
        R0 = dist(p, q) * 0.5
        sp = []
        for k in range(30):
            t = k / 29
            a = (-math.pi / 2) + side * (-t * 4.2)
            rr = R0 * (1 - t * 0.75)
            sp.append(polar((c[0] - side * R0 * 0.1, c[1]), rr, a if side > 0 else math.pi - a))
        polys2 = ink_open(sp, 2.6, rng, kind="in")
        doc.ink(polys2, INK)
    # outline
    doc.ink(ink_contour(resample(body, 5, True), 2.6, rng, runs=(0.2, 0.45)))
    doc.anchor = (W / 2, H * 0.72)
    return doc

# ---------------------------------------------------------------- skylines


def dome(cx, by, r, h=None, onion=True):
    h = h or r * 1.3
    pts = []
    for i in range(21):
        t = i / 20
        a = math.pi * t
        if onion:
            w = r * (math.sin(a) ** 0.8) * (1 + 0.18 * math.sin(a * 2)) if t < 0.5 else r * (math.sin(a) ** 0.8) * (1 + 0.18 * math.sin(a * 2))
        x = cx - r * math.cos(a)
        y = by - h * math.sin(a) ** 0.9
        pts.append((x, y))
    # pointed tip
    pts.insert(11, (cx, by - h * 1.18))
    return pts


def building(doc, rng, x, by, w, h, col, sh, roof="dome", detail=1.0, ink_w=1.8, win="#7a3a28", gold="#e8b84a",
             flag=True, flag_col="#f29a2e"):
    """A palace block with an arcade, jharokhas and a roof (dome/chhatris/shikhara)."""
    body = [(x - w / 2, by), (x + w / 2, by), (x + w / 2, by - h), (x - w / 2, by - h)]
    body = resample(body, 6, True)
    doc.fill(body, col)
    doc.fill([(x + w / 2 - w * 0.22, by), (x + w / 2, by), (x + w / 2, by - h), (x + w / 2 - w * 0.2, by - h)], sh)
    # cornice
    doc.fill([(x - w / 2 - 4, by - h), (x + w / 2 + 4, by - h), (x + w / 2 + 4, by - h + 7), (x - w / 2 - 4, by - h + 7)],
             shade(col, 0.85))
    # arched windows in rows
    rows = max(1, int(h / 46 * detail))
    cols = max(1, int(w / 26))
    arches = Ink()
    for r in range(rows):
        wy = by - h + 22 + r * (h - 20) / rows
        for c in range(cols):
            wx = x - w / 2 + (c + 0.5) * w / cols
            aw = min(8, w / cols * 0.32)
            ah = min(18, (h - 20) / rows * 0.55)
            arches.poly([(wx - aw, wy + ah), (wx - aw, wy + aw * 0.3), (wx - aw * 0.6, wy - aw * 0.5), (wx, wy - aw),
                         (wx + aw * 0.6, wy - aw * 0.5), (wx + aw, wy + aw * 0.3), (wx + aw, wy + ah)])
    doc.path(arches.d(), win)
    doc.ink(ink_contour(body, ink_w, rng, runs=(0.4, 0.9)))
    top = by - h
    if roof == "dome":
        d = dome(x, top, w * 0.36, w * 0.42)
        doc.path(smooth_d(d), gold if gold else col, INK, ink_w)
        doc.path(poly_d([(x, top - w * 0.48), (x, top - w * 0.6)], False), "none", INK, 1.6)
        if flag:
            fl = [(x, top - w * 0.6 - 26), (x + 30, top - w * 0.6 - 20), (x, top - w * 0.6 - 12)]
            doc.path(poly_d([(x, top - w * 0.42), (x, top - w * 0.6 - 26)], False), "none", INK, 1.6)
            doc.path(poly_d(fl), flag_col, INK, 1.2)
    elif roof == "chhatri":
        n = max(2, int(w / 44))
        for k in range(n):
            cx = x - w / 2 + (k + 0.5) * w / n
            r = w / n * 0.3
            doc.fill([(cx - r, top), (cx + r, top), (cx + r, top - r * 1.2), (cx - r, top - r * 1.2)], shade(col, 0.8))
            doc.lines([((cx - r * 0.6, top), (cx - r * 0.6, top - r * 1.2)), ((cx + r * 0.6, top), (cx + r * 0.6, top - r * 1.2))],
                      INK, 1.2)
            d = dome(cx, top - r * 1.2, r * 1.15, r * 1.1)
            doc.path(smooth_d(d), gold or col, INK, 1.4)
    elif roof == "shikhara":
        sp = [(x - w * 0.38, top), (x - w * 0.3, top - w * 0.6), (x - w * 0.12, top - w * 1.05), (x, top - w * 1.2),
              (x + w * 0.12, top - w * 1.05), (x + w * 0.3, top - w * 0.6), (x + w * 0.38, top)]
        doc.path(smooth_d(sp, True, 0.6), col, INK, ink_w)
        doc.open_lines([[(x - w * 0.3 + k * w * 0.15, top), (x - w * 0.08 + k * w * 0.04, top - w * 1.0)] for k in range(5)],
                       shade(col, 0.8), 1.2)
        doc.path(ellipse_d((x, top - w * 1.2), w * 0.1, w * 0.05), gold or col, INK, 1.2)
        doc.path(poly_d([(x, top - w * 1.25), (x, top - w * 1.45)], False), "none", INK, 1.6)
        if flag:
            doc.path(poly_d([(x, top - w * 1.45), (x + 34, top - w * 1.4), (x, top - w * 1.33)]), flag_col, INK, 1.2)
    elif roof == "battlement":
        for k in range(int(w / 16)):
            bx = x - w / 2 + k * 16 + 3
            doc.fill([(bx, top), (bx + 10, top), (bx + 10, top - 9), (bx, top - 9)], col)
            doc.path(poly_d([(bx, top), (bx, top - 9), (bx + 10, top - 9), (bx + 10, top)], False), "none", INK, 1.2)


def city(seed, kind):
    rng = random.Random(seed)
    set_precision(0)
    W, H = 1800, 620
    doc = Doc(W, H)
    if kind == "mathura":
        back = ("#d9a08a", "#c48a74")
        front = ("#c4603e", "#9c4630")
        gold = "#e0a03a"
        by = H - 30
        # back layer (hazier)
        doc.group(0.75)
        x = 60
        while x < W - 60:
            w = rng.uniform(90, 170)
            h = rng.uniform(140, 260)
            building(doc, rng, x + w / 2, by - 60, w, h, back[0], back[1], rng.choice(["dome", "chhatri", "shikhara"]),
                     detail=0.6, ink_w=1.4, win="#a8644e", gold="#e6b878", flag_col="#f2a04a")
            x += w * rng.uniform(0.75, 1.0)
        doc.end()
        x = 40
        while x < W - 40:
            w = rng.uniform(110, 200)
            h = rng.uniform(110, 220)
            building(doc, rng, x + w / 2, by, w, h, front[0], front[1],
                     rng.choice(["dome", "chhatri", "shikhara", "battlement"]), gold=gold, flag_col="#f29a2e")
            x += w * rng.uniform(0.85, 1.05)
        # fort wall along the front with bastions
        wall = resample([(0, H), (W, H), (W, by - 50), (0, by - 50)], 8, True)
        doc.fill(wall, "#b0583a")
        doc.fill([(0, by - 50), (W, by - 50), (W, by - 42), (0, by - 42)], "#d9784e")
        for bx in range(80, W, 260):
            bast = resample([(bx - 40, H), (bx + 40, H), (bx + 36, by - 74), (bx - 36, by - 74)], 6, True)
            doc.fill(bast, "#a34e34")
            building(doc, rng, bx, by - 74, 72, 0.1, "#a34e34", "#86402a", "chhatri", gold=gold)
        doc.ink(ink_contour(wall, 2.2, rng))
        battl = [((x, by - 50), (x, by - 62)) for x in range(6, W, 18)]
        doc.lines(battl, "#b0583a", 10, op=1.0)
    else:
        by = H - 110
        # back layer
        doc.group(0.7)
        x = 60
        while x < W - 60:
            w = rng.uniform(90, 160)
            h = rng.uniform(160, 300)
            building(doc, rng, x + w / 2, by - 30, w, h, "#ece6da", "#d4cbbb", rng.choice(["dome", "shikhara", "chhatri"]),
                     detail=0.6, ink_w=1.3, win="#b8a888", gold="#f0cc78", flag_col="#e84a3a")
            x += w * rng.uniform(0.75, 1.0)
        doc.end()
        x = 40
        while x < W - 40:
            w = rng.uniform(110, 190)
            h = rng.uniform(120, 240)
            building(doc, rng, x + w / 2, by, w, h, "#f6f1e6", "#d9cfbd", rng.choice(["dome", "shikhara", "chhatri"]),
                     gold="#e8b84a", win="#c9a24a", flag_col=rng.choice(["#e0482f", "#f29a2e", "#d92a5a"]))
            x += w * rng.uniform(0.85, 1.05)
        # long banners on poles
        for bx in range(120, W, 310):
            top = by - rng.uniform(320, 380)
            doc.path(poly_d([(bx, by), (bx, top)], False), "none", INK, 2.4)
            ban = [(bx, top), (bx + 70, top + 30), (bx + 40, top + 44), (bx + 90, top + 80), (bx, top + 60)]
            doc.path(smooth_d(ban, True, 0.5), rng.choice(["#e0482f", "#f2b61b"]), INK, 1.4)
        # golden quay
        doc.fill([(0, by), (W, by), (W, by + 22), (0, by + 22)], "#e3c27a")
        doc.path(poly_d([(0, by + 22), (W, by + 22)], False), "none", INK, 2.0)
        # the sea with stylised curling waves
        sea = doc.lin(0, by + 22, 0, H, [(0, "#5aa6b8"), (1, "#2f7a9a")])
        doc.path(poly_d([(0, by + 22), (W, by + 22), (W, H), (0, H)]), sea)
        curls = []
        for row in range(4):
            y = by + 40 + row * 20
            for x in range(-20 + (row % 2) * 30, W + 40, 60):
                c = (x, y)
                arc = [polar(c, 14, math.pi + k * 0.35) for k in range(10)]
                arc += [polar((c[0] + 4, c[1] - 2), 7 * (1 - k / 8), math.pi * 1.2 + 3.4 + k * 0.7) for k in range(6)]
                curls.append(arc)
        doc.open_lines(curls, "#eaf6f4", 1.8, op=0.85)
    doc.anchor = (W / 2, H)
    return doc

# ---------------------------------------------------------------- sun & moon


def moon():
    set_precision(1)
    rng = random.Random(801)
    W = H = 512
    doc = Doc(W, H)
    c = (256, 256)
    for k, (r, op) in enumerate(((250, 0.10), (215, 0.12), (182, 0.16), (156, 0.22))):
        doc.path(circle_d(c, r), "#fff6d8", op=op)
        doc.path(circle_d(c, r), "none", "#f4e4b0", 1.4, op=0.5)
    g = doc.rad(226, 220, 140, [(0, "#fffdf2"), (0.7, "#f8eecf"), (1, "#ecdcae")])
    doc.path(circle_d(c, 124), g)
    maria = Ink()
    for p, rx, ry in (((215, 225), 34, 22), ((262, 280), 40, 26), ((300, 230), 22, 30), ((236, 300), 18, 12)):
        maria.poly(wobble_closed(ellipse_pts(p, rx, ry, 24, rng.uniform(0, 6)), 4, rng))
    doc.path(maria.d(), "#d9cdb2", op=0.65)
    doc.ink(ink_contour(ellipse_pts(c, 124, 124, 72), 2.2, rng), "#9a7e5a")
    doc.anchor = (256, 256)
    return doc


def sun():
    set_precision(1)
    rng = random.Random(811)
    W = H = 512
    doc = Doc(W, H)
    c = (256, 256)
    halo = doc.rad(256, 256, 256, [(0, "#fff0b0", 0.75), (0.45, "#ffd070", 0.35), (1, "#ffb040", 0.0)])
    doc.path(circle_d(c, 256), halo)
    # wavy flame rays, alternating long/short
    rays_l = Ink()
    rays_s = Ink()
    n = 16
    for i in range(n):
        a = 6.283 * i / n
        L = 200 if i % 2 == 0 else 160
        w = 0.17
        base_l = polar(c, 118, a - w)
        base_r = polar(c, 118, a + w)
        mid_l = polar(c, (118 + L) / 2, a - w * 0.3 + 0.08)
        mid_r = polar(c, (118 + L) / 2, a + w * 0.5 + 0.08)
        tip = polar(c, L, a + 0.12)
        pts = [base_l, mid_l, tip, mid_r, base_r]
        (rays_l if i % 2 == 0 else rays_s).smooth(pts)
    doc.path(rays_l.d(), "#f5a623", INK, 1.6)
    doc.path(rays_s.d(), "#f7c948", INK, 1.4)
    g = doc.rad(232, 228, 140, [(0, "#fff5c0"), (0.6, "#ffd24a"), (1, "#f4a62a")])
    doc.path(circle_d(c, 122), g)
    doc.path(circle_d(c, 100), "none", "#e88a1a", 3, op=0.6)
    doc.circles([(polar(c, 110, 6.283 * i / 32), 3) for i in range(32)], "#fff0b0")
    doc.ink(ink_contour(ellipse_pts(c, 122, 122, 72), 2.6, rng))
    doc.anchor = (256, 256)
    return doc


def _c(fn, w, kind="far", note=None):
    d = dict(fn=fn, w=w, sway=0.0, solid=0.0, kind=kind)
    if note:
        d["note"] = note
    return d


CARDS = {
    "hills_far_1": _c(lambda: hills(901, HILLS1), 120.0, note="farthest layer; tiles seamlessly left-right"),
    "hills_far_2": _c(lambda: hills(902, HILLS2), 120.0, note="nearer layer; tiles seamlessly left-right"),
    "govardhana": _c(govardhana, 60.0, note="anchor = foot line; the earthy underside below the anchor is "
                                            "hidden under terrain when grounded and shows when the hill is lifted"),
    "clouds_1": _c(lambda: cloud(911, 820, 360), 20.0),
    "clouds_2": _c(lambda: cloud(912, 700, 320), 17.0),
    "clouds_3": _c(lambda: cloud(913, 900, 340), 22.0),
    "clouds_4": _c(lambda: cloud(914, 560, 280), 13.0),
    "clouds_5": _c(lambda: cloud(915, 1000, 380), 25.0),
    "city_mathura": _c(lambda: city(921, "mathura"), 160.0),
    "city_dvaraka": _c(lambda: city(922, "dvaraka"), 160.0, note="includes the sea strip at the bottom"),
    "moon": _c(moon, 14.0, note="anchor = centre; halo rings are translucent"),
    "sun": _c(sun, 16.0, note="anchor = centre; halo is a translucent radial gradient"),
}
