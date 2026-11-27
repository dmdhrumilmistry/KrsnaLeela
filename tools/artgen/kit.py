"""Drawing kit: brushes, tubes (limbs), cel shading, hair locks, jewellery,
flowers, garlands, peacock feathers."""
import math
from geom import (Path, smooth, polyline, ellipse, circle, curve_pts, normals, add, sub,
                  mul, lerp, norm, perp, rot, dist, length, clip, halfplane, ellipse_pts,
                  simplify, vgrad, rgrad)
from palette import INK, GOLD, GOLD_SH, GOLD_HI, GOLD_INK, shade, light, mix

# outline widths (at scale 1)
W_SIL = 2.0     # silhouette base (variable-weight swell added on the shadow side)
W_IN = 1.2      # interior detail
W_FINE = 0.8


# ------------------------------------------------------------- brushes
def _profile(kind, t):
    if callable(kind):
        return kind(t)
    if kind == "taper":
        return max(0.0, math.sin(math.pi * t)) ** 0.65
    if kind == "in":     # thick at start -> point at end
        return (1 - t) ** 0.8 * min(1.0, t * 6 + 0.35)
    if kind == "out":    # point at start -> thick at end
        return t ** 0.8 * min(1.0, (1 - t) * 6 + 0.35)
    if kind == "head":   # full at start, pointy end
        return (1 - t) ** 0.9
    if kind == "tail":
        return t ** 0.9
    if kind == "flat":
        return 1.0
    if kind == "lash":   # thick, slowly thinning, rounded ends
        return (0.55 + 0.45 * math.sin(math.pi * min(1, t * 1.3))) * (1 - 0.55 * t) * min(1, (1 - t) * 8 + 0.15)
    return 1.0


def brush(pts, w, profile="taper", n=22, k=1.0, wmin=0.0):
    """A tapered ink stroke as a filled polygon."""
    c = curve_pts(pts, n, k) if len(pts) > 2 else [lerp(pts[0], pts[1], i / n) for i in range(n + 1)]
    ns = normals(c)
    m = len(c)
    L, R = [], []
    for i, (p, nn) in enumerate(zip(c, ns)):
        t = i / (m - 1)
        hw = max(w * _profile(profile, t), wmin) / 2
        L.append(add(p, mul(nn, hw)))
        R.append(sub(p, mul(nn, hw)))
    return polyline(L + R[::-1], True)


def strand(g, pts, w, color=INK, profile="taper", opacity=1.0, n=18):
    g.add(brush(pts, w, profile, n), color, opacity=opacity)


# ------------------------------------------------------------- tubes
def tube(pts, radii, step=7.0, cap0=True, cap1=True):
    """Limb outline around a centre line with per-point radii.
    Returns dict(path, left, right, cap0, cap1) with point lists so callers can ink
    only part of the silhouette."""
    c = curve_pts(pts, max(6, int(sum(dist(a, b) for a, b in zip(pts, pts[1:])) / step)))
    # radius by arc length
    seglen = [dist(a, b) for a, b in zip(pts, pts[1:])]
    total = sum(seglen) or 1
    cum = [0]
    for s in seglen:
        cum.append(cum[-1] + s)

    def rad(f):
        x = f * total
        for i in range(len(seglen)):
            if x <= cum[i + 1] or i == len(seglen) - 1:
                t = (x - cum[i]) / (seglen[i] or 1)
                t = max(0, min(1, t))
                # smoothstep between control radii
                t = t * t * (3 - 2 * t)
                return radii[i] + (radii[i + 1] - radii[i]) * t
        return radii[-1]

    cl = [0]
    for a, b in zip(c, c[1:]):
        cl.append(cl[-1] + dist(a, b))
    ns = normals(c)
    left, right = [], []
    for p, nn, s in zip(c, ns, cl):
        r = rad(s / cl[-1])
        left.append(add(p, mul(nn, r)))
        right.append(sub(p, mul(nn, r)))
    d0 = norm(sub(c[1], c[0]))
    d1 = norm(sub(c[-1], c[-2]))
    r0, r1 = radii[0], radii[-1]
    a0 = math.atan2(d0[1], d0[0])
    a1 = math.atan2(d1[1], d1[0])
    # end cap: from right side around the tip to left side
    capE = [add(c[-1], (r1 * math.cos(a1 - math.pi / 2 + math.pi * i / 6) * 1, 0)) for i in range(0)]
    capE = []
    for i in range(1, 6):
        ang = a1 - math.pi / 2 + math.pi * i / 6
        capE.append(add(c[-1], (r1 * math.cos(ang), r1 * math.sin(ang))))
    # note: normals are perp(d) = (-dy, dx) => 'left' is at a+90deg.
    capE = capE[::-1]
    capS = []
    for i in range(1, 6):
        ang = a0 + math.pi / 2 + math.pi * i / 6
        capS.append(add(c[0], (r0 * math.cos(ang), r0 * math.sin(ang))))
    capS = capS[::-1]
    ring = left + (capE if cap1 else []) + right[::-1] + (capS if cap0 else [])
    ring = simplify(ring, 0.15)
    path = smooth(ring, True, k=0.9)
    return dict(path=path, left=left, right=right, capE=capE, capS=capS, center=c)


def open_curve(pts):
    return smooth(simplify(pts, 0.15), closed=False, k=0.9)


# ------------------------------------------------------------- objects
def shade_in(g, path, region, color, opacity=1.0):
    """Fill path ∩ convex region with a flat cel tone."""
    poly = path.poly(8)
    res = clip(poly, region)
    if len(res) >= 3:
        g.add(polyline(simplify(res, 0.08), True), color, opacity=opacity)


def obj(g, path, fill, sh=None, shade_col=None, sw=W_SIL, ink=INK, hi=None, hi_col=None):
    """Fill + cel shade(s) + highlight + outline."""
    g.add(path, fill)
    if sh is not None:
        regions = [sh] if isinstance(sh[0][0], (int, float)) else sh
        for r in regions:
            shade_in(g, path, r, shade_col or shade(fill if isinstance(fill, str) else "#888888"))
    if hi is not None:
        shade_in(g, path, hi, hi_col or light(fill), opacity=0.9)
    if sw:
        g.ink(path, sw, ink)


def ellipse_region(c, rx, ry, ang=0.0, n=28):
    return ellipse_pts(c, rx, ry, n, ang)


def side_region(a, b):
    """Convex half-plane on the right-hand side (screen) of a->b."""
    return halfplane(b, a)


# ------------------------------------------------------------- hair locks
def lock(root, tip, w, bend=0.0, w_tip=0.0, belly=0.5, curl=0.0):
    """Pointed hair lock (comet shape) from root to tip.
    bend: sideways bow as a fraction of length (+ = to the left of root->tip, screen coords).
    curl: flick of the last part of the lock (radians, + = clockwise)."""
    d = sub(tip, root)
    L = length(d)
    n = perp(norm(d))
    p1 = add(lerp(root, tip, 0.33), mul(n, bend * L * 0.9))
    p2 = add(lerp(root, tip, 0.68), mul(n, bend * L * 0.75))
    pts = [root, p1, p2, tip]
    if curl:
        dd = norm(sub(tip, p2))
        t2 = add(tip, mul(rot(dd, curl), L * 0.16))
        pts = [root, p1, p2, tip, t2]

    def prof(t):
        return max(0.0, 1 - t ** 1.7) * min(1.0, 0.75 + t * 2) + w_tip / max(w, 1e-6) * t

    return brush(pts, w, prof, n=18)


# ------------------------------------------------------------- jewellery
def bead_chain(g, pts, r, color=GOLD, step=None, ink=GOLD_INK, sw=0.6, hi=True, closed=False, every=None):
    from geom import resample
    c = curve_pts(pts, 40)
    step = step or r * 2.1
    beads = resample(c, step)
    for i, p in enumerate(beads):
        col = color
        rr = r
        if every:
            k, c2, r2 = every
            if i % k == k // 2:
                col, rr = c2, r2
        g.add(circle(p, rr), col, ink, sw)
        if hi and rr > 1.4:
            g.add(circle(add(p, (-rr * 0.35, -rr * 0.35)), rr * 0.35), GOLD_HI if col == color else "#ffffff", opacity=0.85)


def band(g, a, b, wid, color=GOLD, sag=0.25, ink=GOLD_INK, sw=0.7, jewel=None, studs=0):
    """Ornamental band across a limb from edge a to edge b, sagging (3D wrap)."""
    m = lerp(a, b, 0.5)
    d = norm(sub(b, a))
    n = perp(d)
    if n[1] < 0:
        n = mul(n, -1)
    m2 = add(m, mul(n, dist(a, b) * sag))
    pth = brush([a, m2, b], wid, "flat", n=14)
    g.add(pth, color, ink, sw)
    # highlight line
    off = mul(n, -wid * 0.18)
    g.add(brush([add(a, off), add(m2, off), add(b, off)], wid * 0.22, "taper", n=10), GOLD_HI, opacity=0.8)
    if jewel:
        g.add(circle(m2, wid * 0.62), jewel, ink, sw * 0.8)
        g.add(circle(add(m2, (-wid * 0.2, -wid * 0.2)), wid * 0.2), "#ffffff", opacity=0.8)
    return m2


def pendant_drop(g, top, size, color=GOLD, gem=None, ang=0.0):
    pts = [(0, 0), (size * 0.55, size * 0.6), (0, size * 1.25, "s"), (-size * 0.55, size * 0.6)]
    pts = [(rot((p[0], p[1]), ang)[0] + top[0], rot((p[0], p[1]), ang)[1] + top[1]) + ((p[2],) if len(p) > 2 else ()) for p in pts]
    pth = smooth(pts, True)
    g.add(pth, color, GOLD_INK, 0.8)
    if gem:
        c = add(top, rot((0, size * 0.62), ang))
        g.add(circle(c, size * 0.3), gem, GOLD_INK, 0.5)


def makara_earring(g, top, s, color=GOLD):
    """Stylised makara (sea-creature) earring: curled body, forked tail, ruby."""
    def P(x, y):
        return (top[0] + x * s, top[1] + y * s)
    # hook
    g.add(brush([P(0, -0.1), P(0.08, 0.15), P(0.25, 0.28)], 0.12 * s, "flat", n=6), color, GOLD_INK, 0.4)
    body = brush([P(0.30, 0.30), P(0.42, 0.62), P(0.20, 0.98), P(-0.20, 1.12), P(-0.50, 0.95)], 0.62 * s,
                 lambda t: (1 - 0.72 * t) * min(1, 0.55 + t * 4), n=18)
    g.add(body, color, GOLD_INK, 0.7)
    shade_in(g, body, halfplane(P(1, 0.55), P(-1, 1.25)), GOLD_SH)
    g.ink(body, 0.7)
    for ang in (-0.6, 0.5):
        tip = P(-0.50 + math.cos(math.pi + ang) * 0.42, 0.95 + math.sin(math.pi + ang) * 0.42)
        f = smooth([(P(-0.48, 0.95)[0], P(-0.48, 0.95)[1], "s"), lerp(P(-0.48, 0.95), tip, 0.5), (tip[0], tip[1], "s")], True)
        g.add(brush([P(-0.48, 0.95), tip], 0.22 * s, "head", n=6), color, GOLD_INK, 0.5)
    # snout curl + eye + crest
    g.add(brush([P(0.36, 0.30), P(0.62, 0.22), P(0.66, 0.40)], 0.16 * s, "head", n=8), color, GOLD_INK, 0.5)
    g.add(circle(P(0.30, 0.48), 0.07 * s), "#4a2c2a")
    g.add(brush([P(0.05, 0.62), P(-0.12, 0.45), P(-0.05, 0.30)], 0.14 * s, "head", n=8), color, GOLD_INK, 0.4)
    g.add(circle(P(0.08, 0.86), 0.15 * s), RUBY_C, GOLD_INK, 0.4)
    g.add(circle(P(0.05, 0.83), 0.05 * s), "#ffffff", opacity=0.8)
    g.add(brush([P(0.36, 0.52), P(0.30, 0.80)], 0.08 * s, "taper"), GOLD_HI, opacity=0.9)


RUBY_C = "#d8304a"


# ------------------------------------------------------------- flowers
def flower(g, c, r, color, center="#f7d23a", petals=5, ang=0.0, sw=0.6, ink=INK):
    for i in range(petals):
        a = ang + 2 * math.pi * i / petals
        pc = add(c, (math.cos(a) * r * 0.55, math.sin(a) * r * 0.55))
        g.add(ellipse(pc, r * 0.55, r * 0.36, a), color, ink, sw)
    g.add(circle(c, r * 0.3), center, ink, sw * 0.8)


def leaf(c, ang, L, w):
    tip = add(c, (math.cos(ang) * L, math.sin(ang) * L))
    n = (math.cos(ang + math.pi / 2) * w / 2, math.sin(ang + math.pi / 2) * w / 2)
    m = lerp(c, tip, 0.45)
    return smooth([(c[0], c[1], "s"), add(m, n), (tip[0], tip[1], "s"), sub(m, n)], True)


def garland(g, pts, s=1.0, flowers=("#d9506a", "#fbf3e6", "#eea04a", "#efa3b8"), leafc="#6a9a4f", step=None, seed=0,
            density=3):
    """Vanamālā: slender cord of tulasī-like leaves with forest flowers along a curve."""
    from geom import resample
    c = curve_pts(pts, 80)
    step = step or 5.6 * s
    nodes = resample(c, step)
    ns = normals(nodes)
    lc_sh = shade(leafc, 0.8)
    lc_ink = mix(leafc, "#1e3a1e", 0.6)
    g.add(brush(c, 1.6 * s, "flat", n=60), lc_ink)
    leaves = {leafc: [], lc_sh: []}
    ribs = []
    for i, (p, n) in enumerate(zip(nodes, ns)):
        if i + 1 < len(nodes):
            d = norm(sub(nodes[i + 1], p))
        side = 1 if i % 2 else -1
        a = math.atan2(d[1], d[0]) + side * 0.75
        leaves[leafc if i % 3 else lc_sh].append(leaf(p, a, 8.0 * s, 3.6 * s))
        ribs.append(brush([p, (p[0] + math.cos(a) * 6 * s, p[1] + math.sin(a) * 6 * s)], 0.5 * s, "taper", n=4))
    for col, lst in leaves.items():
        for lp in lst:
            g.add(lp, col, lc_ink, 0.55 * s)
    for r in ribs:
        g.add(r, lc_ink)
    for i, p in enumerate(nodes):
        if i % density == 1:
            col = flowers[(i // density + seed) % len(flowers)]
            oc = mix(col, "#5a2a2a", 0.55)
            if (i // density) % 2 == 0:
                flower(g, p, 4.6 * s, col, "#f2c84a", 5, ang=i * 0.7, sw=0.45 * s, ink=oc)
            else:
                g.add(circle(p, 2.4 * s), col, oc, 0.45 * s)
                g.add(circle(add(p, (-0.7 * s, -0.7 * s)), 0.8 * s), "#ffffff", opacity=0.6)


def peacock_feather(g, base, tip, s=1.0):
    """Peacock feather: shaft, fine barbs, eye.  base->tip."""
    d = norm(sub(tip, base))
    n = perp(d)
    L = dist(base, tip)
    # vane outline (teardrop widening toward the eye)
    eye_c = lerp(base, tip, 0.78)
    pts = [base,
           add(lerp(base, tip, 0.35), mul(n, 5 * s)),
           add(lerp(base, tip, 0.7), mul(n, 13 * s)),
           add(tip, mul(d, 2 * s)),
           sub(lerp(base, tip, 0.7), mul(n, 13 * s)),
           sub(lerp(base, tip, 0.35), mul(n, 5 * s))]
    vane = smooth([(base[0], base[1], "s")] + pts[1:], True)
    g.add(vane, "#4f9a5e", "#2f5a3a", 0.8 * s)
    # golden-green fringe barbs
    for i in range(14):
        t = 0.25 + 0.7 * i / 13
        p = lerp(base, tip, t)
        w = (5 + 9 * (t - 0.25) / 0.7) * s
        for side in (-1, 1):
            q = add(add(p, mul(n, side * w * 0.95)), mul(d, 3 * s))
            g.add(brush([p, q], 1.1 * s, "taper", n=6), "#9bc94a", opacity=0.9)
    ang = math.atan2(d[1], d[0])
    g.add(ellipse(eye_c, 10.5 * s, 8.5 * s, ang), "#c8a040", "#6a5020", 0.5 * s)
    g.add(ellipse(add(eye_c, mul(d, -0.5 * s)), 8.2 * s, 6.6 * s, ang), "#2fae9a")
    g.add(ellipse(add(eye_c, mul(d, -1.0 * s)), 5.8 * s, 4.8 * s, ang), "#1d4fb0")
    g.add(ellipse(add(eye_c, mul(d, -1.4 * s)), 3.4 * s, 3.0 * s, ang), "#122a66")
    g.add(ellipse(add(add(eye_c, mul(d, 0.6 * s)), mul(n, 1.5 * s)), 1.3 * s, 1.0 * s, ang), "#ffffff", opacity=0.6)
    # shaft
    g.add(brush([sub(base, mul(d, 4 * s)), lerp(base, tip, 0.6)], 1.6 * s, "head", n=8), "#efe6c8", "#6a5a40", 0.4 * s)


# ------------------------------------------------------------- textures
def inside(p, poly):
    x, y = p
    c = False
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / ((y2 - y1) or 1e-9) + x1:
            c = not c
    return c


def fur(g, path, col, n=30, length=10.0, w=1.6, ang=1.9, spread=0.5, seed=1, op=0.7, margin=0.0):
    """Short tapered fur/feather strokes scattered inside a shape."""
    import random
    rnd = random.Random(seed)
    poly = path.poly(8)
    xs = [p[0] for p in poly]
    ys = [p[1] for p in poly]
    tries = 0
    k = 0
    while k < n and tries < n * 30:
        tries += 1
        p = (rnd.uniform(min(xs), max(xs)), rnd.uniform(min(ys), max(ys)))
        a = ang + rnd.uniform(-spread, spread)
        q = (p[0] + math.cos(a) * length, p[1] + math.sin(a) * length)
        if inside(p, poly) and inside(q, poly):
            m = lerp(p, q, 0.5)
            m = (m[0] + math.cos(a + 1.57) * length * 0.12, m[1] + math.sin(a + 1.57) * length * 0.12)
            g.add(brush([p, m, q], w, "taper", n=6), col, opacity=op)
            k += 1


def scales(g, path, col, size=10.0, op=0.6, w=1.2, hi=None, rows_dir=0.0, jitter=0.0):
    """Overlapping scale arcs (snake skin) inside a shape."""
    poly = path.poly(8)
    xs = [p[0] for p in poly]
    ys = [p[1] for p in poly]
    row = 0
    y = min(ys) + size * 0.5
    while y < max(ys):
        x = min(xs) + (size * 0.5 if row % 2 else 0)
        while x < max(xs):
            c = (x, y)
            a = [(c[0] - size * 0.5, c[1] - size * 0.15), (c[0], c[1] + size * 0.35), (c[0] + size * 0.5, c[1] - size * 0.15)]
            if inside(c, poly) and inside(a[0], poly) and inside(a[2], poly):
                g.add(brush(a, w, "taper", n=4), col, opacity=op)
                if hi:
                    g.add(brush([(c[0] - size * 0.25, c[1] - size * 0.05), (c[0], c[1] + size * 0.12)], w * 0.8, "taper", n=4),
                          hi, opacity=op * 0.7)
            x += size
        y += size * 0.55
        row += 1
