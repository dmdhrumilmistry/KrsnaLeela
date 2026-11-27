"""Small reusable motifs: grass tufts, pebbles, blossoms, flowers, leaf rosettes."""
import math
from kit import (INK, Ink, add, sub, mul, lerp, norm, polar, dist, stroke, cr_sample, ellipse_pts, scallop,
                 edge_band, ink_contour, normals_closed, Region, hatch, leaf, leaf_vein, mix, shade, tint,
                 circle_d, poly_d, smooth_d, wobble_closed, SHADOW_DIR, LIGHT, clamp, resample, bbox)

GRASS_COLS = ["#4f6e3a", "#6f8b3a", "#8fa64a", "#a9b85a"]


def blade(base, ang, L, w, bend, per=5):
    """Curved grass blade polygon from base toward angle (radians), bending sideways."""
    d = (math.cos(ang), math.sin(ang))
    nn = (-d[1], d[0])
    pts = []
    for i in range(4):
        t = i / 3
        off = bend * L * t * t
        pts.append((base[0] + d[0] * L * t + nn[0] * off, base[1] + d[1] * L * t + nn[1] * off))
    return stroke(pts, w, "blade", per=per)


def tuft(doc, base, w, h, rng, cols=GRASS_COLS, n=None, ink=True, ink_w=1.0, back_dark=True, spread=1.0):
    """Grass tuft rooted at base (bottom-centre)."""
    n = n or max(5, int(w / 5))
    by_col = {c: Ink() for c in cols}
    inks = Ink()
    blades = []
    for i in range(n):
        u = (i + rng.uniform(0.1, 0.9)) / n * 2 - 1
        x = base[0] + u * w * 0.35
        ang = -math.pi / 2 + u * 0.9 * spread + rng.uniform(-0.25, 0.25)
        L = h * rng.uniform(0.55, 1.0) * (1 - 0.35 * abs(u))
        bw = max(2.0, w / n * rng.uniform(1.2, 2.2))
        bend = rng.uniform(-0.35, 0.35) + u * 0.3
        depth = rng.random()
        blades.append((depth, (x, base[1] + rng.uniform(-1, 2)), ang, L, bw, bend))
    blades.sort(key=lambda b: b[0])
    for depth, p, ang, L, bw, bend in blades:
        k = min(len(cols) - 1, int(depth * len(cols))) if not back_dark else min(len(cols) - 1, int(depth * len(cols)))
        poly = blade(p, ang, L, bw, bend)
        by_col[cols[k]].poly(poly)
        if ink and depth > 0.35:
            # thin ink on one side of the blade only (hand-drawn economy)
            c = [lerp(p, add(p, (math.cos(ang) * L, math.sin(ang) * L)), t) for t in (0, 0.5, 1)]
            mid = poly[: len(poly) // 2]
            inks.poly(stroke(mid, ink_w, "taper", per=2) if len(mid) > 1 else [])
    for c in cols:
        if by_col[c]:
            doc.path(by_col[c].d(), c)
    if inks:
        doc.path(inks.d(), INK, op=0.85)


def pebble_pts(c, rx, ry, rng, n=22):
    pts = ellipse_pts(c, rx, ry, n, rng.uniform(0, 6))
    pts = [(p[0], min(p[1], c[1] + ry * 0.55)) for p in pts]       # flatter bottom
    return wobble_closed(pts, min(rx, ry) * 0.12, rng)


def pebbles(doc, items, rng, col="#b9a68a", sh=None, hi=None, ink_w=1.3):
    """items: list of (center, rx, ry)."""
    sh = sh or shade(col, 0.78)
    hi = hi or tint(col, 0.45)
    base = Ink()
    shp = Ink()
    hip = Ink()
    inks = Ink()
    for c, rx, ry in items:
        pts = pebble_pts(c, rx, ry, rng)
        base.poly(pts)
        for b in edge_band(pts, ry * 0.55, SHADOW_DIR, thresh=-0.1):
            shp.poly(b)
        for b in edge_band(pts, ry * 0.25, LIGHT, thresh=0.4):
            hip.poly(b)
        for b in ink_contour(pts, ink_w, rng, runs=(0.4, 0.9)):
            inks.poly(b)
    doc.path(base.d(), col)
    doc.path(shp.d(), sh)
    doc.path(hip.d(), hi)
    doc.path(inks.d(), INK)


def kadamba_blossoms(doc, items, rng, ink_w=1.1):
    """Golden ball flowers covered in cream filament tips. items: list of (center, r)."""
    if not items:
        return
    base = Ink()
    shp = Ink()
    hip = Ink()
    dots = Ink()
    dots_sh = Ink()
    inks = Ink()
    stems = []
    for c, r in items:
        pts = scallop(c, r, r, rng.randint(11, 15), 0.16, rng, per=3)
        base.poly(pts)
        for b in edge_band(pts, r * 0.6, SHADOW_DIR, thresh=-0.3):
            shp.poly(b)
        hip.raw(circle_d((c[0] - r * 0.34, c[1] - r * 0.36), r * 0.3))
        for b in ink_contour(pts, ink_w, rng, runs=(0.5, 1.0), gap_p=0.6, thin=0.6):
            inks.poly(b)
        k = int(r * r * 0.22) + 6
        for i in range(k):
            a = rng.uniform(0, 6.283)
            rr = r * math.sqrt(rng.random()) * 0.92
            p = polar(c, rr, a)
            lit = (p[0] - c[0]) * -0.55 + (p[1] - c[1]) * -0.83
            (dots if lit > -r * 0.25 else dots_sh).raw(circle_d(p, max(0.8, r * rng.uniform(0.07, 0.11))))
        if rng.random() < 0.5:
            stems.append([(c[0] + r * 0.2, c[1] + r * 0.9), (c[0] + r * 0.45, c[1] + r * 1.5)])
    doc.open_lines(stems, "#4a5a2c", 1.6, smooth=False)
    doc.path(base.d(), "#f0ae2e")
    doc.path(shp.d(), "#d47522")
    doc.path(hip.d(), "#ffdf86")
    doc.path(dots_sh.d(), "#f6d58e")
    doc.path(dots.d(), "#fff6dc")
    doc.path(inks.d(), INK)


def flower5(c, r, rng, petals=5, a0=None, pw=0.55):
    """Five-petal flower polygon list (each petal a separate polygon)."""
    a0 = rng.uniform(0, 6.28) if a0 is None else a0
    out = []
    for i in range(petals):
        a = a0 + 6.283 * i / petals
        out.append(leaf(c, a, r, r * pw * 2, 0.0, n=5, wide_at=0.6, tip=0.4))
    return out


def blooms(doc, items, rng, col="#fbf6ea", centre="#f2b61b", sh=None, petals=5, ink_w=0.8, ink_op=0.8):
    """items: list of (center, r).  Small open flowers seen roughly from the front."""
    if not items:
        return
    sh = sh or shade(col, 0.86)
    pet = Ink()
    psh = Ink()
    cen = Ink()
    inks = Ink()
    for c, r in items:
        ps = flower5(c, r, rng, petals)
        for p in ps:
            pet.smooth(p)
            inks.raw(smooth_d(p))
        # shade: lower-right petals
        for p in ps:
            tipc = p[len(p) // 2]
            if (tipc[0] - c[0]) * 0.55 + (tipc[1] - c[1]) * 0.83 > r * 0.3:
                psh.smooth(p)
        cen.raw(circle_d(c, r * 0.28))
    doc.path(pet.d(), col)
    doc.path(psh.d(), sh, op=0.9)
    doc.path(inks.d(), "none", INK, ink_w, op=ink_op)
    doc.path(cen.d(), centre)


def marigolds(doc, items, rng, col="#f39a1e", sh="#d9661a", hi="#ffd15a", ink_w=1.0):
    """Ruffled pompom flowers. items: (center, r)."""
    if not items:
        return
    base = Ink()
    shp = Ink()
    hip = Ink()
    ruff = []
    inks = Ink()
    for c, r in items:
        pts = scallop(c, r, r * 0.86, rng.randint(9, 12), 0.22, rng, per=4)
        base.poly(pts)
        for b in edge_band(pts, r * 0.5, SHADOW_DIR, thresh=-0.2):
            shp.poly(b)
        hip.poly(scallop((c[0] - r * 0.22, c[1] - r * 0.25), r * 0.45, r * 0.38, 7, 0.3, rng, per=3))
        for b in ink_contour(pts, ink_w, rng, runs=(0.5, 1.0)):
            inks.poly(b)
        for k in range(3):
            a = rng.uniform(0, 6.28)
            rr = r * rng.uniform(0.3, 0.6)
            p0 = polar(c, rr, a)
            ruff.append([p0, polar(c, rr * 1.15, a + 0.5)])
    doc.path(base.d(), col)
    doc.path(shp.d(), sh)
    doc.path(hip.d(), hi)
    doc.lines([(a, b) for a, b in ruff], sh, 1.0, op=0.9)
    doc.path(inks.d(), INK)


def leaf_spray(doc, base, ang, L, n, leaf_L, leaf_W, rng, col, vein, ink_w=0.9, stem_col=None, droop=0.0):
    """A twig with paired leaves.  Returns nothing; draws directly."""
    d = (math.cos(ang), math.sin(ang))
    stem = [base, add(base, mul(d, L * 0.5)), add(add(base, mul(d, L)), (0, droop * L))]
    c = cr_sample(stem, False, 6)
    fills = Ink()
    veins = []
    inks = Ink()
    for i in range(n):
        t = 0.25 + 0.75 * i / max(1, n - 1)
        p = c[min(len(c) - 1, int(t * (len(c) - 1)))]
        for side in (-1, 1):
            if i == n - 1 and side == 1:
                continue
            a = ang + side * rng.uniform(0.6, 1.0) + rng.uniform(-0.15, 0.15)
            lp = leaf(p, a, leaf_L, leaf_W, rng.uniform(-0.12, 0.12))
            fills.smooth(lp)
            inks.raw(smooth_d(lp))
            veins.append(leaf_vein(p, a, leaf_L))
    tip = c[-1]
    lp = leaf(tip, ang, leaf_L, leaf_W)
    fills.smooth(lp)
    inks.raw(smooth_d(lp))
    doc.path(poly_d(c, False), "none", stem_col or shade(col, 0.6), 1.6)
    doc.path(fills.d(), col)
    doc.open_lines(veins, vein, 0.8)
    doc.path(inks.d(), "none", INK, ink_w)
