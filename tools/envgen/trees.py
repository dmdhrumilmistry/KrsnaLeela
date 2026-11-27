"""Trees: layered leaf-cluster canopies over inked branching wood."""
import math
import random
from kit import (INK, Doc, set_precision, Ink, add, sub, mul, lerp, norm, dot, polar, dist, clamp, smoothstep, stroke,
                 brush_poly, cr_sample, resample, ellipse_pts, ellipse_d, scallop, polar_clamp, edge_band,
                 ink_contour, ink_open, normals_closed, Region, hatch, leaf, leaf_vein, heart_leaf, mix, shade,
                 tint, circle_d, poly_d, smooth_d, wobble_closed, wobble_open, pip, bbox, SHADOW_DIR, LIGHT)
import motifs

# ------------------------------------------------------------------ palettes


def ramp(cols, x):
    x = clamp(x, 0, len(cols) - 1.0001)
    i = int(x)
    return mix(cols[i], cols[i + 1], x - i)


KADAMBA = dict(ramp=["#2c4127", "#3f5a32", "#5d7a36", "#7f9a40", "#a3b452", "#c9cf78"], vein="#3f5a32")
TAMALA = dict(ramp=["#1b2e30", "#25413f", "#33584f", "#4b7462", "#6d917a", "#9cb59a"], vein="#203a38")
MANGO = dict(ramp=["#1f3424", "#2d4a2c", "#40653a", "#5e8443", "#83a352", "#aec274"], vein="#2d4a2c")
BANYAN = dict(ramp=["#26392a", "#365233", "#4f6e3a", "#6f8b3a", "#8fa64a", "#b9c46e"], vein="#365233")
PEEPAL = dict(ramp=["#2f4628", "#45652f", "#628536", "#86a443", "#a8bf57", "#d1da86"], vein="#45652f")
ASHOKA = dict(ramp=["#1e3324", "#2b4a2f", "#3e6537", "#5b8240", "#7da04e", "#a8c070"], vein="#2b4a2f")

BARK = dict(base="#86684f", sh="#5e463a", hi="#b09072", line=INK)
BARK_GREY = dict(base="#857a6c", sh="#5d5550", hi="#b2a794", line=INK)
BARK_DARK = dict(base="#5a4b4a", sh="#3a2f33", hi="#7e6c66", line=INK)

# ------------------------------------------------------------------ wood


class Wood:
    def __init__(self, bark):
        self.bark = bark
        self.segs = []

    def seg(self, pts, w0, w1, order=0, kids=True, per=8, flare=0.0, base_hidden=True, wob=0.0, rng=None,
            hide_base=4):
        c = cr_sample(pts, False, per)
        if wob and rng:
            c = wobble_open(c, wob, rng, 3)
        m = len(c)
        ws = []
        for i in range(m):
            t = i / (m - 1)
            w = w0 + (w1 - w0) * (t ** 0.8)
            if flare:
                w += flare * (1 - smoothstep(0, 0.25, t)) ** 2
            ws.append(w)
        s = dict(c=c, w=ws, order=order, kids=kids, base_hidden=base_hidden, hide_base=hide_base)
        self.segs.append(s)
        return c

    def draw(self, doc, rng, hatch_sp=6.0, bark_lines=True):
        b = self.bark
        for s in sorted(self.segs, key=lambda s: s["order"]):
            c, ws = s["c"], s["w"]
            poly = brush_poly(c, ws)
            m = len(c)
            doc.fill(poly, b["base"])
            mw = sum(ws) / m
            sb = edge_band(poly, mw * 0.42, norm((1.0, 0.25)), thresh=-0.1, power=0.7)
            doc.polys(sb, b["sh"])
            if mw > 7 and hatch_sp:
                segs = hatch(Region(sb), rng, -1.1, hatch_sp * (0.8 if mw < 20 else 1.0), shrink=0.12)
                doc.lines(segs, INK, 1.0, op=0.4)
            hb = edge_band(poly, mw * 0.14, norm((-1.0, -0.15)), thresh=0.3, power=1.0)
            doc.polys(hb, b["hi"])
            if bark_lines and mw > 14:
                lines = []
                nl = int(mw / 9)
                for k in range(nl):
                    off = rng.uniform(-0.38, 0.3)
                    t0 = rng.uniform(0.0, 0.5)
                    t1 = min(0.97, t0 + rng.uniform(0.15, 0.5))
                    i0, i1 = int(t0 * (m - 1)), int(t1 * (m - 1))
                    pts = []
                    for i in range(i0, i1 + 1, 2):
                        a = c[max(0, i - 1)]
                        bb = c[min(m - 1, i + 1)]
                        d = norm(sub(bb, a))
                        nn = (-d[1], d[0])
                        o = off * ws[i] + math.sin(i * 0.5 + k) * 1.5
                        pts.append((c[i][0] + nn[0] * o, c[i][1] + nn[1] * o))
                    if len(pts) > 2:
                        lines.append(pts)
                polys = []
                for pl in lines:
                    polys += ink_open(pl, rng.uniform(0.9, 1.6), rng)
                doc.ink(polys, INK, op=0.55)
                # knots
                for k in range(int(mw / 25)):
                    i = rng.randrange(int(m * 0.2), int(m * 0.8))
                    p = c[i]
                    o = rng.uniform(-0.25, 0.2) * ws[i]
                    kp = (p[0] + o, p[1])
                    doc.path(smooth_d(ellipse_pts(kp, ws[i] * 0.09, ws[i] * 0.14, 8)), "none", INK, 1.2, op=0.6)

            def hidden(i, m=m, s=s):
                # contour indices: left side 0..m-1, right side m..2m-1 (reversed)
                k = i if i < m else 2 * m - 1 - i
                if s["kids"] and k > m - 4:
                    return True
                if s["base_hidden"] and k < s["hide_base"]:
                    return True
                return False
            w_ink = clamp(mw * 0.12, 1.4, 3.2)
            doc.ink(ink_contour(poly, w_ink, rng, hidden=hidden, runs=(0.3, 0.7)))


# ------------------------------------------------------------------ canopy clumps


class Leafy:
    """Leaf style for clumps."""

    def __init__(self, kind="broad", L=34, W=16, sil_every=1.2, rosettes=2, ros_n=6, marks=10, droop=0.35,
                 depth=0.18, bumps=(8, 11), hatch_sp=7.0, gloss=True):
        self.gloss = gloss
        self.kind = kind
        self.L = L
        self.W = W
        self.sil_every = sil_every
        self.rosettes = rosettes
        self.ros_n = ros_n
        self.marks = marks
        self.droop = droop
        self.depth = depth
        self.bumps = bumps
        self.hatch_sp = hatch_sp


def _leaf_shape(kind, base, ang, L, W, rng):
    if kind == "heart":
        return heart_leaf(base, ang, L, W, 0.28)
    if kind == "lance":
        return leaf(base, ang, L, W, rng.uniform(-0.15, 0.15), n=7, wide_at=0.3, tip=1.3)
    if kind == "small":
        return leaf(base, ang, L, W, rng.uniform(-0.1, 0.1), n=5, wide_at=0.45)
    return leaf(base, ang, L, W, rng.uniform(-0.12, 0.12), n=6, wide_at=0.42)


def _droop_angle(a, droop):
    """Bend an angle toward straight down (pi/2) by droop."""
    dx, dy = math.cos(a), math.sin(a)
    dy += droop
    return math.atan2(dy, dx)


def clump(doc, rng, c, rx, ry, pal, f, sty, out_dir, ink_w=2.4, blossoms=None, rim=True):
    """One leaf cluster.  f = lightness 0..1 (from its place in the canopy)."""
    R = pal["ramp"]
    col_base = ramp(R, 0.5 + f * 1.9)
    col_lit = ramp(R, 1.5 + f * 2.2)
    col_hi = ramp(R, 2.6 + f * 2.3)
    col_dark = ramp(R, 0.0 + f * 1.3)
    n = rng.randint(*sty.bumps)
    base = scallop(c, rx, ry, n, sty.depth, rng, per=7)
    base = wobble_closed(base, min(rx, ry) * 0.025, rng)
    ns = normals_closed(base)
    # 1. silhouette leaves sticking out from behind (only on the canopy rim)
    if sty.sil_every and rim:
        fills = Ink()
        veins = []
        acc = 0.0
        step = sty.W * sty.sil_every
        for i in range(len(base)):
            p = base[i]
            q = base[(i + 1) % len(base)]
            acc += dist(p, q)
            if acc < step:
                continue
            acc = rng.uniform(-0.3, 0.3) * step
            facing = dot(ns[i], out_dir)
            if facing < 0.3 or rng.random() < 0.3:
                continue
            a = math.atan2(ns[i][1], ns[i][0]) + rng.uniform(-0.45, 0.45)
            a = _droop_angle(a, sty.droop)
            L = sty.L * rng.uniform(0.75, 1.15)
            W = sty.W * rng.uniform(0.8, 1.15)
            b0 = (p[0] - ns[i][0] * L * 0.45, p[1] - ns[i][1] * L * 0.45)
            fills.smooth(_leaf_shape(sty.kind, b0, a, L, W, rng))
            veins.append(leaf_vein(b0, a, L, 0.0, 0.85))
        doc.path(fills.d(), col_base, INK, 1.1)
        doc.open_lines(veins, col_dark, 1.0, op=0.8)
    # 2. base mass
    doc.fill(base, col_base)
    # 3. lit mass (upper-left), size grows with lightness, clamped inside
    k = 0.45 + 0.42 * f
    lc = (c[0] - rx * (0.5 - k * 0.45), c[1] - ry * (0.55 - k * 0.45))
    lit = scallop(lc, rx * k, ry * k * 0.95, max(5, n - 2), sty.depth * 1.15, rng, per=6)
    lit = polar_clamp(lit, c, base, 0.95)
    doc.fill(lit, col_lit)
    hi = None
    if f > 0.3:
        kh = 0.2 + 0.3 * f
        hc = (lc[0] - rx * 0.16, lc[1] - ry * 0.18)
        hi = scallop(hc, rx * kh, ry * kh * 0.9, rng.randint(4, 6), sty.depth * 1.3, rng, per=5)
        hi = polar_clamp(hi, c, lit, 0.94)
        doc.fill(hi, col_hi)
    # 4. hatching in the shadow (base minus lit); cross-hatch the darkest
    if f < 0.85:
        reg = Region([base], [lit])
        segs = hatch(reg, rng, -1.0, sty.hatch_sp * 1.25, shrink=0.25, minlen=7)
        doc.lines(segs, INK, 1.1, op=0.32)
    if f < 0.32:
        deep = scallop((c[0] - rx * 0.3, c[1] - ry * 0.36), rx * 1.05, ry * 1.0, n, sty.depth, rng, per=5)
        segs = hatch(Region([base], [deep]), rng, 0.4, sty.hatch_sp * 1.4, shrink=0.25, minlen=7)
        doc.lines(segs, INK, 0.9, op=0.28)
    # 5. leaf rosettes / marks on the lit mass
    lfill = {}
    veins = []
    glints = []
    lbb = bbox(lit)
    nros = sty.rosettes if f > 0.35 else (1 if f > 0.15 else 0)
    for r_i in range(nros):
        for _ in range(10):
            rc = (rng.uniform(lbb[0], lbb[2]), rng.uniform(lbb[1], lbb[3]))
            if pip(rc, lit):
                break
        else:
            continue
        a0 = rng.uniform(0, 6.28)
        kk = sty.ros_n
        for j in range(kk):
            a = a0 + 6.283 * j / kk + rng.uniform(-0.2, 0.2)
            a = _droop_angle(a, sty.droop * 0.5)
            L = sty.L * rng.uniform(0.7, 1.0)
            W = sty.W * rng.uniform(0.85, 1.1)
            if not pip(polar(rc, L, a), base):
                continue
            up = -math.sin(a) * 0.6 - math.cos(a) * 0.4
            colk = col_hi if up > 0.2 else (col_lit if up > -0.4 else col_base)
            lfill.setdefault(colk, Ink()).smooth(_leaf_shape(sty.kind, rc, a, L, W, rng))
            veins.append(leaf_vein(rc, a, L, 0.0, 0.8))
            if colk == col_hi and sty.gloss and rng.random() < 0.7:
                glints.append((polar(rc, L * 0.3, a - 0.14), polar(rc, L * 0.6, a - 0.1)))
    bb = bbox(base)
    for _ in range(sty.marks):
        p = (rng.uniform(bb[0], bb[2]), rng.uniform(bb[1], bb[3]))
        if not pip(p, base):
            continue
        in_lit = pip(p, lit)
        if not in_lit and rng.random() < 0.5:
            continue
        a = _droop_angle(rng.uniform(-math.pi, math.pi), sty.droop)
        L = sty.L * rng.uniform(0.55, 0.85)
        W = sty.W * rng.uniform(0.7, 1.0)
        if not pip(polar(p, L, a), base):
            continue
        colk = col_hi if (hi and pip(p, hi)) else (col_lit if in_lit else col_base)
        lfill.setdefault(colk, Ink()).smooth(_leaf_shape(sty.kind, p, a, L, W, rng))
        veins.append(leaf_vein(p, a, L, 0.0, 0.75))
    for col in (col_base, col_lit, col_hi):
        if col in lfill:
            doc.path(lfill[col].d(), col, INK, 0.9, sop=0.8)
    doc.open_lines(veins, col_dark, 0.9, op=0.7)
    if glints:
        doc.lines(glints, "#f6f3d0", 1.6, op=0.85)
    # 6. silhouette ink
    doc.ink(ink_contour(base, ink_w, rng, runs=(0.25, 0.6)))
    # 7. blossoms / fruit
    if blossoms:
        blossoms(doc, rng, base, lit, c, rx, ry, f)
    return base

# ------------------------------------------------------------------ canopy layout


def layout(rng, C, RX, RY, n_back, n_mid, n_front, kr=0.33, bottom_flat=0.0, a_jit=0.15):
    """Clumps as [z, centre, radius, outward dir, rim?]."""
    out = []
    for i in range(n_back):
        a = -math.pi / 2 + 6.283 * (i + rng.uniform(-a_jit, a_jit)) / n_back
        under = math.sin(a) > 0.45
        if math.sin(a) > 0.86:
            continue
        rr = 0.74 if not under else 0.62
        p = (C[0] + math.cos(a) * RX * rr, C[1] + math.sin(a) * RY * rr * (1 - bottom_flat * max(0, math.sin(a))))
        r = RX * kr * rng.uniform(0.9, 1.12) * (0.85 if under else 1.0)
        out.append([0.0, p, r, (math.cos(a), math.sin(a)), True])
    for i in range(n_mid):
        # upper 3/4 of the ring only: keep the underside open so branches show
        a = -math.pi / 2 + 4.6 * (i + 0.5 + rng.uniform(-a_jit, a_jit)) / n_mid - 2.3
        p = (C[0] + math.cos(a) * RX * 0.42, C[1] + math.sin(a) * RY * 0.36 - RY * 0.06)
        r = RX * kr * 0.92 * rng.uniform(0.9, 1.1)
        out.append([0.5, p, r, (math.cos(a), math.sin(a)), False])
    for i in range(n_front):
        a = -2.4 + 6.283 * i / max(1, n_front) + rng.uniform(-0.3, 0.3)
        rr = rng.uniform(0.08, 0.2)
        p = (C[0] + math.cos(a) * RX * rr - RX * 0.04, C[1] + math.sin(a) * RY * rr - RY * 0.16)
        r = RX * kr * 0.82 * rng.uniform(0.9, 1.1)
        out.append([1.0, p, r, (math.cos(a), math.sin(a)), False])
    return out


def lightness(z, p, C, RX, RY):
    """Canopy-scale light: upper-left bright, lower-right and underside dark."""
    ox = (p[0] - C[0]) / RX
    oy = (p[1] - C[1]) / RY
    lit = -(ox * 0.55 + oy * 0.85)          # >0 toward the light
    f = 0.42 + 0.55 * lit + 0.12 * z
    return clamp(f, 0.0, 1.0)


def ground_base(doc, rng, cx, gy, w, tufts=3, stones=2, cols=None, shadow=True):
    if shadow:
        doc.path(ellipse_d((cx, gy - 2), w * 0.62, w * 0.09), INK, op=0.13)
    items = []
    for i in range(stones):
        x = cx + rng.uniform(-w * 0.55, w * 0.55)
        items.append(((x, gy - 4), rng.uniform(7, 13), rng.uniform(5, 8)))
    if items:
        motifs.pebbles(doc, items, rng)
    for i in range(tufts):
        x = cx + (i / max(1, tufts - 1) - 0.5) * w * 1.1 + rng.uniform(-10, 10)
        motifs.tuft(doc, (x, gy + 2), rng.uniform(40, 70), rng.uniform(26, 44), rng, cols=cols or motifs.GRASS_COLS)


def underside(doc, rng, C, RX, RY, pal, k=(0.7, 0.4), dy=0.3, sty=None):
    """Deep shadow mass under the canopy; branches show against it."""
    R = pal["ramp"]
    c = (C[0], C[1] + RY * dy)
    pts = scallop(c, RX * k[0], RY * k[1], 13, 0.2, rng, per=6)
    if sty:
        ns = normals_closed(pts)
        fills = Ink()
        for i in range(0, len(pts), 3):
            if ns[i][1] < 0.35 or rng.random() < 0.3:
                continue
            a = _droop_angle(math.atan2(ns[i][1], ns[i][0]) + rng.uniform(-0.5, 0.5), sty.droop)
            L = sty.L * rng.uniform(0.7, 1.05)
            b0 = (pts[i][0] - ns[i][0] * L * 0.45, pts[i][1] - ns[i][1] * L * 0.45)
            fills.smooth(_leaf_shape(sty.kind, b0, a, L, sty.W * rng.uniform(0.8, 1.1), rng))
        doc.path(fills.d(), ramp(R, 0.35), INK, 1.1)
    doc.fill(pts, ramp(R, 0.2))
    segs = hatch(Region([pts]), rng, -1.0, 8.0, shrink=0.2)
    doc.lines(segs, INK, 1.0, op=0.3)
    segs = hatch(Region([pts]), rng, 0.45, 10.0, shrink=0.3)
    doc.lines(segs, INK, 0.9, op=0.22)
    doc.ink(ink_contour(pts, 2.2, rng, runs=(0.3, 0.6)))
    return pts

# ------------------------------------------------------------------ generic broadleaf tree


def broadleaf(seed, W, H, pal, sty, bark=BARK, env=(0.5, 0.36, 0.44, 0.3), counts=(9, 5, 2), kr=0.36,
              trunk_w=64, flare=40, lean=0.0, n_branch=4, blossoms=None, roots=None, under_flat=0.0,
              branch_spread=1.0, base_w=None, tufts=3, extra_wood=None, ground_cols=None, fork_k=0.5,
              under_k=(0.66, 0.42)):
    rng = random.Random(seed)
    set_precision(0)
    doc = Doc(W, H)
    gy = H - 22
    C = (W * env[0] + lean * W * 0.04, H * (env[1] + 0.035))
    RX, RY = W * env[2], H * env[3] * 1.08
    trunk_w *= 1.15
    flare *= 1.2
    cx = W * 0.5
    ground_base(doc, rng, cx, gy, base_w or trunk_w * 1.6, tufts=0, stones=0)
    clumps = layout(rng, C, RX, RY, *counts, kr=kr, bottom_flat=under_flat)
    # wood
    wood = Wood(bark)
    fork = (cx + lean * RX * 0.3, C[1] + RY * fork_k)
    wood.seg([(cx, gy + 4), (cx + lean * 10 + rng.uniform(-22, 22), (gy + fork[1]) / 2), fork], trunk_w,
             trunk_w * 0.66, order=0, kids=True, flare=flare, base_hidden=False, wob=3.0, rng=rng)
    for side in (-1, 1):
        for k in range(rng.randint(1, 2)):
            y0 = gy - trunk_w * rng.uniform(0.3, 0.45)
            x0 = cx + side * trunk_w * rng.uniform(0.2, 0.32)
            x1 = cx + side * trunk_w * rng.uniform(0.7, 0.85) * (1 + k * 0.25)
            wood.seg([(x0, y0), (lerp((x0, y0), (x1, gy), 0.5)[0], gy - trunk_w * 0.08), (x1, gy + 2)],
                     trunk_w * 0.26, trunk_w * 0.05, order=-1, kids=False, hide_base=6)
    spread = [(-1 + 2 * i / max(1, n_branch - 1)) for i in range(n_branch)]
    for i, s in enumerate(spread):
        tgt = (C[0] + s * RX * 0.62 * branch_spread + rng.uniform(-15, 15),
               C[1] - RY * (0.05 - 0.25 * abs(s)) + rng.uniform(-15, 15))
        mid = lerp(fork, tgt, 0.45)
        mid = (mid[0] + rng.uniform(-12, 12) - s * 10, mid[1] + rng.uniform(0, 18))
        w0 = trunk_w * 0.66 * (0.6 - 0.15 * abs(s)) * rng.uniform(0.9, 1.05)
        b0 = add(fork, (s * trunk_w * 0.08, trunk_w * 0.3))
        wood.seg([b0, add(fork, (s * trunk_w * 0.18, 0)), mid, tgt], w0 * 1.15, w0 * 0.32, order=1, kids=False,
                 wob=1.5, rng=rng, hide_base=7)
        for tw in range(2):
            tp = lerp(mid, tgt, rng.uniform(0.15, 0.6))
            side = (1 if s >= 0 else -1) * (1 if tw == 0 else -0.4)
            t2 = (tp[0] + side * rng.uniform(40, 90), tp[1] - rng.uniform(20, 70))
            wood.seg([tp, lerp(tp, t2, 0.5), t2], w0 * 0.36, w0 * 0.12, order=2, kids=False)
    if extra_wood:
        extra_wood(wood, rng, fork, C, RX, RY, gy)
    backs = [cl for cl in clumps if cl[0] < 0.5]
    fronts = [cl for cl in clumps if cl[0] >= 0.5]
    backs.sort(key=lambda cl: lightness(cl[0], cl[1], C, RX, RY))
    fronts.sort(key=lambda cl: (cl[0], cl[1][1]))
    if roots:
        roots(doc, rng, wood, clumps, gy, "behind")
    underside(doc, rng, C, RX, RY, pal, under_k, sty=sty)
    for z, p, r, od, rim in backs:
        f = lightness(z, p, C, RX, RY)
        clump(doc, rng, p, r, r * 0.86, pal, f, sty, od, ink_w=2.6, blossoms=blossoms, rim=rim)
    wood.draw(doc, rng)
    if roots:
        roots(doc, rng, wood, clumps, gy, "front")
    for z, p, r, od, rim in fronts:
        f = lightness(z, p, C, RX, RY)
        clump(doc, rng, p, r, r * 0.86, pal, f, sty, od, ink_w=2.2, blossoms=blossoms, rim=rim)
    ground_base(doc, rng, cx, gy, base_w or trunk_w * 1.6, tufts=tufts, stones=2, cols=ground_cols, shadow=False)
    return doc


def kadamba_flowers(density=0.55):
    def f(doc, rng, base, lit, c, rx, ry, light):
        items = []
        n = int((rx / 30.0) * density * (0.6 + light) + rng.random())
        tries = 0
        while len(items) < n and tries < 60:
            tries += 1
            a = rng.uniform(-math.pi, math.pi * 0.25)
            rr = rng.uniform(0.25, 0.95)
            p = (c[0] + math.cos(a) * rx * rr, c[1] + math.sin(a) * ry * rr)
            r = rng.uniform(8.5, 13.5)
            if not pip(p, base):
                continue
            if any(dist(p, q) < r + rq + 3 for q, rq in items):
                continue
            items.append((p, r))
        motifs.kadamba_blossoms(doc, items, rng)
    return f


def kadamba(seed, variant):
    sty = Leafy("broad", L=40, W=19, sil_every=1.05, rosettes=2, ros_n=6, marks=6, droop=0.3, depth=0.2,
                bumps=(7, 10), hatch_sp=7.5)
    if variant == 1:
        return broadleaf(seed, 820, 900, KADAMBA, sty, env=(0.5, 0.38, 0.44, 0.32), counts=(10, 5, 2),
                         trunk_w=72, flare=46, blossoms=kadamba_flowers(0.6))
    if variant == 2:
        return broadleaf(seed, 760, 940, KADAMBA, sty, env=(0.5, 0.37, 0.43, 0.33), counts=(9, 5, 2),
                         trunk_w=64, flare=40, lean=0.25, blossoms=kadamba_flowers(0.5))
    return broadleaf(seed, 880, 860, KADAMBA, sty, env=(0.5, 0.4, 0.45, 0.31), counts=(11, 6, 2), kr=0.34,
                     trunk_w=76, flare=50, lean=-0.2, n_branch=5, blossoms=kadamba_flowers(0.7))



# ------------------------------------------------------------------ fruit & flower decorations


def mango_fruit(doc, rng, base, lit, c, rx, ry, light):
    if light > 0.75 or rng.random() < 0.35:
        return
    items = []
    for _ in range(rng.randint(1, 3)):
        a = rng.uniform(0.3, 2.8)
        p = (c[0] + math.cos(a) * rx * 0.75, c[1] + math.sin(a) * ry * 0.75)
        items.append(p)
    for p in items:
        stem_end = (p[0] + rng.uniform(-4, 4), p[1] + rng.uniform(16, 26))
        doc.path(poly_d([p, stem_end], False), "none", "#4a5a2c", 1.6)
        fr = ellipse_pts((stem_end[0], stem_end[1] + 11), 9.5, 13, 18, 0.2)
        fr = wobble_closed(fr, 0.8, rng)
        col = rng.choice(["#c8c23c", "#e3b034", "#a9b23a", "#eaa23a"])
        doc.fill(fr, col)
        doc.polys(edge_band(fr, 6, SHADOW_DIR, -0.2), shade(col, 0.75))
        doc.path(circle_d((stem_end[0] - 3.5, stem_end[1] + 6), 2.6), tint(col, 0.6))
        doc.ink(ink_contour(fr, 1.4, rng, runs=(0.6, 1.0)))


def ashoka_flowers(density=1.0):
    def f(doc, rng, base, lit, c, rx, ry, light):
        n = int((1 + light * 2.5) * density + rng.random())
        items = []
        for _ in range(n * 4):
            if len(items) >= n:
                break
            a = rng.uniform(-math.pi, math.pi)
            rr = rng.uniform(0.3, 0.9)
            p = (c[0] + math.cos(a) * rx * rr, c[1] + math.sin(a) * ry * rr)
            if pip(p, base) and not any(dist(p, q) < 30 for q in items):
                items.append(p)
        for p in items:
            r = rng.uniform(13, 19)
            cl = scallop(p, r, r * 0.85, rng.randint(7, 10), 0.35, rng, per=4)
            doc.fill(cl, "#f07a2a")
            doc.polys(edge_band(cl, r * 0.6, SHADOW_DIR, -0.2), "#cf3a22")
            small = []
            for k in range(int(r * 0.9)):
                q = polar(p, r * math.sqrt(rng.random()) * 0.85, rng.uniform(0, 6.28))
                small.append((q, rng.uniform(1.6, 2.6)))
            doc.circles(small, "#ffc15a")
            stam = []
            for k in range(7):
                a = rng.uniform(-3.0, -0.2)
                q0 = polar(p, r * 0.6, a)
                stam.append((q0, polar(p, r * 1.25, a)))
            doc.lines(stam, "#d8302a", 1.0)
            doc.ink(ink_contour(cl, 1.3, rng, runs=(0.5, 1.0)))
    return f


def peepal_flutter(doc, rng, base, lit, c, rx, ry, light):
    """A few loose heart leaves catching the light."""
    if light < 0.4:
        return
    for _ in range(rng.randint(0, 2)):
        p = (c[0] + rng.uniform(-rx, rx) * 0.6, c[1] + rng.uniform(-ry, ry) * 0.5)
        a = rng.uniform(1.0, 2.2)
        lp = heart_leaf(p, a, 30, 22, 0.3)
        doc.path(smooth_d(lp), "#c4d27a", INK, 1.0)
        doc.open_lines([leaf_vein(p, a, 30, 0, 0.75)], "#6f8b3a", 0.9)

# ------------------------------------------------------------------ species


def kadamba(seed, variant):
    sty = Leafy("broad", L=40, W=19, sil_every=1.05, rosettes=2, ros_n=6, marks=6, droop=0.3, depth=0.2,
                bumps=(7, 10), hatch_sp=7.5)
    if variant == 1:
        return broadleaf(seed, 820, 900, KADAMBA, sty, env=(0.5, 0.38, 0.44, 0.32), counts=(10, 5, 2),
                         trunk_w=72, flare=46, blossoms=kadamba_flowers(0.6))
    if variant == 2:
        return broadleaf(seed, 760, 940, KADAMBA, sty, env=(0.5, 0.37, 0.43, 0.33), counts=(9, 5, 2),
                         trunk_w=64, flare=40, lean=0.25, blossoms=kadamba_flowers(0.5))
    return broadleaf(seed, 880, 860, KADAMBA, sty, env=(0.5, 0.4, 0.45, 0.31), counts=(11, 6, 2), kr=0.34,
                     trunk_w=76, flare=50, lean=-0.2, n_branch=5, blossoms=kadamba_flowers(0.7))


def tamala(seed, variant):
    sty = Leafy("small", L=22, W=11, sil_every=0.95, rosettes=3, ros_n=7, marks=14, droop=0.15, depth=0.22,
                bumps=(9, 12), hatch_sp=6.5, gloss=False)
    if variant == 1:
        return broadleaf(seed, 640, 900, TAMALA, sty, bark=BARK_DARK, env=(0.5, 0.42, 0.43, 0.4),
                         counts=(12, 6, 3), kr=0.3, trunk_w=54, flare=30, n_branch=3, fork_k=0.55,
                         under_k=(0.55, 0.35))
    return broadleaf(seed, 700, 820, TAMALA, sty, bark=BARK_DARK, env=(0.5, 0.42, 0.44, 0.37),
                     counts=(11, 6, 3), kr=0.31, trunk_w=58, flare=34, lean=-0.15, n_branch=3, fork_k=0.55,
                     under_k=(0.58, 0.36))


def mango(seed):
    sty = Leafy("lance", L=40, W=12, sil_every=0.9, rosettes=3, ros_n=8, marks=8, droop=0.55, depth=0.17,
                bumps=(8, 11), hatch_sp=6.5)
    return broadleaf(seed, 860, 820, MANGO, sty, env=(0.5, 0.4, 0.45, 0.32), counts=(11, 6, 2), kr=0.34,
                     trunk_w=80, flare=50, n_branch=5, blossoms=mango_fruit, fork_k=0.45)


def ashoka(seed):
    sty = Leafy("lance", L=44, W=11, sil_every=0.8, rosettes=2, ros_n=7, marks=8, droop=0.9, depth=0.16,
                bumps=(8, 10), hatch_sp=6.5)
    return broadleaf(seed, 620, 900, ASHOKA, sty, bark=BARK_GREY, env=(0.5, 0.4, 0.42, 0.37),
                     counts=(10, 6, 3), kr=0.31, trunk_w=50, flare=26, n_branch=3, blossoms=ashoka_flowers(1.0),
                     fork_k=0.55, under_k=(0.55, 0.36))


def peepal(seed):
    sty = Leafy("heart", L=34, W=24, sil_every=0.85, rosettes=2, ros_n=6, marks=8, droop=0.75, depth=0.2,
                bumps=(8, 11), hatch_sp=7.5)
    return broadleaf(seed, 920, 900, PEEPAL, sty, bark=BARK_GREY, env=(0.5, 0.38, 0.45, 0.33), counts=(11, 6, 2),
                     kr=0.33, trunk_w=92, flare=64, n_branch=5, blossoms=peepal_flutter, fork_k=0.4)


_BANYAN = {}


def banyan_roots(doc, rng, wood, clumps, gy, phase):
    """Pillar roots go behind the canopy (their tops hidden); hanging strands in front of the wood."""
    W = doc.w
    if phase == "behind":
        strands = []
        pillars = []
        for i in range(26):
            x = W * rng.uniform(0.1, 0.9)
            if abs(x - W / 2) < 80:
                continue
            y0 = rng.uniform(0.5, 0.6) * doc.h
            reach = rng.random() < 0.25 and abs(x - W / 2) > 150
            if reach:
                y0 = 0.4 * doc.h
            y1 = gy + 2 if reach else y0 + rng.uniform(80, 300)
            pts = [(x, y0), (x + rng.uniform(-6, 6), (y0 + y1) / 2), (x + rng.uniform(-10, 10), y1)]
            (pillars if reach else strands).append(pts)
        _BANYAN[id(doc)] = strands
        saved = wood.segs
        for pts in pillars:
            wood.segs = []
            wood.seg(pts, rng.uniform(10, 15), rng.uniform(13, 19), order=0, kids=False, base_hidden=True, wob=2,
                     rng=rng)
            wood.draw(doc, rng, bark_lines=False)
        wood.segs = saved
        return
    strands = _BANYAN.pop(id(doc), [])
    polys = []
    for pts in strands:
        for k in range(rng.randint(1, 3)):
            q = [(p[0] + k * rng.uniform(2, 5), p[1] + (k * 12 if i == 2 else 0)) for i, p in enumerate(pts)]
            c = wobble_open(cr_sample(q, False, 8), 2.5, rng, 3)
            polys += ink_open(c, rng.uniform(1.8, 3.4), rng, kind="in")
    doc.ink(polys, "#5e4a3c")
    doc.ink([p for p in polys[::2]], INK, op=0.6)


def banyan(seed):
    sty = Leafy("broad", L=30, W=17, sil_every=1.0, rosettes=2, ros_n=6, marks=8, droop=0.35, depth=0.17,
                bumps=(9, 12), hatch_sp=7.0)
    return broadleaf(seed, 1180, 860, BANYAN, sty, bark=BARK_GREY, env=(0.5, 0.33, 0.46, 0.27),
                     counts=(12, 6, 3), kr=0.29, trunk_w=120, flare=70, n_branch=6, roots=banyan_roots,
                     branch_spread=0.95, fork_k=0.45, under_k=(0.78, 0.45), base_w=200, tufts=4)

# ------------------------------------------------------------------ palmyra (tala) palm


def fan_leaf(doc, rng, end, dirn, R, squash, tone, pal, spread=2.7, nseg=17, droop=0.18, ink_w=1.5):
    """Palmyra fan: pleated segments radiating from the petiole tip `end`.

    squash < 1 foreshortens the fan across its axis (leaf seen at an angle)."""
    d = (math.cos(dirn), math.sin(dirn))
    nn = (-d[1], d[0])

    def P(u, v):
        x = end[0] + d[0] * u + nn[0] * v * squash
        y = end[1] + d[1] * u + nn[1] * v * squash
        # droop grows with distance
        return (x, y + droop * (u * u + v * v) / R)
    rays = []
    for k in range(nseg + 1):
        a = -spread / 2 + spread * k / nseg
        rays.append((a, R * (0.9 + 0.1 * math.cos(a * 0.8)) * rng.uniform(0.95, 1.04)))
    light_side = []
    contour = [P(0, 0)]
    pleats = {0: Ink(), 1: Ink()}
    ribs = []
    for k in range(nseg):
        a0, r0 = rays[k]
        a1, r1 = rays[k + 1]
        am = (a0 + a1) / 2
        rm = (r0 + r1) / 2 * 1.1
        q0 = P(math.cos(a0) * r0 * 0.12, math.sin(a0) * r0 * 0.12)
        p0 = P(math.cos(a0) * r0 * 0.86, math.sin(a0) * r0 * 0.86)
        tip = P(math.cos(am) * rm, math.sin(am) * rm)
        p1 = P(math.cos(a1) * r1 * 0.86, math.sin(a1) * r1 * 0.86)
        q1 = P(math.cos(a1) * r1 * 0.12, math.sin(a1) * r1 * 0.12)
        pleats[k % 2].poly([q0, p0, tip, p1, q1])
        contour += [p0, tip]
        ribs.append((P(math.cos(am) * rm * 0.15, math.sin(am) * rm * 0.15), P(math.cos(am) * rm * 0.8, math.sin(am) * rm * 0.8)))
        # split tips: a little thread beyond some tips
        if rng.random() < 0.3:
            ribs.append((tip, P(math.cos(am) * rm * 1.12, math.sin(am) * rm * 1.12 + 6)))
    a, r = rays[-1]
    contour.append(P(math.cos(a) * r * 0.86, math.sin(a) * r * 0.86))
    c_light = ramp(pal, tone + 0.8)
    c_dark = ramp(pal, tone - 0.2)
    doc.fill(contour, c_dark)
    doc.path(pleats[0].d(), c_light)
    doc.path(pleats[1].d(), c_dark)
    doc.lines(ribs, INK, 0.9, op=0.5)
    doc.ink(ink_contour(contour, ink_w, rng, runs=(0.35, 0.8), thin=0.5))


def palm(seed, H=1000, lean=0.0, crown=1.0, fruit=True):
    rng = random.Random(seed)
    set_precision(0)
    W = 660
    doc = Doc(W, H)
    gy = H - 22
    cx = W / 2
    top = (cx + lean * 150, 300)
    ground_base(doc, rng, cx, gy, 90, tufts=0, stones=0)
    mid = (cx + lean * 30 + rng.uniform(-14, 14), (gy + top[1]) / 2)
    c = cr_sample([(cx, gy + 4), mid, top], False, 30)
    m = len(c)
    ws = [44 + 34 * (1 - smoothstep(0, 0.16, i / (m - 1))) ** 2 + 10 * smoothstep(0.75, 1, i / (m - 1))
          - 6 * math.sin(math.pi * i / (m - 1)) for i in range(m)]
    poly = brush_poly(c, ws)
    pal = ["#24392a", "#36522f", "#4f6e3a", "#6f8b3a", "#8fa64a", "#b4c46c", "#d3da95"]
    # crown leaves on a sphere
    leaves = []
    nf = int(22 * crown)
    for i in range(nf):
        az = rng.uniform(0, 6.283)                  # around the trunk axis
        el = rng.uniform(-0.25, 1.05)                 # elevation (0 = horizontal)
        x = math.cos(az) * math.cos(el)
        z = math.sin(az) * math.cos(el)               # depth (+ toward viewer)
        y = -math.sin(el)
        dirn = math.atan2(y * 0.9 + 0.15, x)
        squash = clamp(0.35 + 0.65 * abs(z) + 0.2 * rng.random(), 0.3, 1.0)
        L = rng.uniform(95, 125)
        leaves.append((z, dirn, L, squash, x, y))
    for k in range(int(4 * crown)):
        x = rng.uniform(-0.35, 0.35)
        y = rng.uniform(-0.45, 0.05)
        leaves.append((0.9 + k * 0.01, math.atan2(y - 0.3, x), rng.uniform(85, 105), rng.uniform(0.75, 1.0), x, y))
    leaves.sort(key=lambda l: l[0])
    # dead hanging leaves (behind fruit)
    dead = []
    for i in range(int(5 * crown)):
        a = math.pi / 2 + rng.uniform(-0.9, 0.9)
        dead.append(a)

    def leaf_at(z, dirn, L, squash, x, y):
        pr = max(0.18, math.hypot(x, y))
        end = (top[0] + x * L * 0.8, top[1] + (y * 0.9 + 0.12) * L * 0.8 + 6)
        if pr < 0.5:
            dirn = math.atan2(y * 0.9 + 0.15 + rng.uniform(-0.6, 0.2), x + rng.uniform(-0.4, 0.4))
        lit = 0.5 * (-x) + 0.5 * (-y) + 0.5 * z
        tone = 1.4 + 1.6 * (z + 1) / 2 + 1.0 * lit
        doc.ink(ink_open(cr_sample([top, lerp(top, end, 0.5), end], False, 5), 6, rng, kind="in"), "#6b6a3c")
        fan_leaf(doc, rng, end, dirn, L * 1.05, squash, tone, pal, droop=0.25)
    core = scallop((top[0], top[1] - 10), 95, 70, 12, 0.3, rng, per=4)
    doc.fill(core, pal[0])
    doc.ink(ink_contour(core, 1.5, rng))
    for lf in leaves:
        if lf[0] < -0.2:
            leaf_at(*lf)
    for a in dead:
        end = polar(top, 60, a)
        fan_leaf(doc, rng, end, a, 105, 0.35, 0, ["#4a3424", "#6b4a2e", "#8a6640", "#a88454"], spread=1.4,
                 nseg=9, droop=0.05, ink_w=1.3)
    # trunk
    doc.fill(poly, "#6e665e")
    sb = edge_band(poly, 24, norm((1, 0.1)), -0.1, 0.8)
    doc.polys(sb, "#4a433f")
    doc.polys(edge_band(poly, 7, norm((-1, -0.1)), 0.3), "#9a9184")
    rings = []
    i = 3
    while i < m - 2:
        p = c[i]
        w = ws[i] * 0.5
        d = norm(sub(c[min(m - 1, i + 1)], c[i - 1]))
        nn = (-d[1], d[0])
        y_off = rng.uniform(-1, 1)
        a0 = (p[0] - nn[0] * w * 0.96, p[1] - nn[1] * w * 0.96 + y_off)
        a1 = (p[0] + nn[0] * w * 0.96, p[1] + nn[1] * w * 0.96 + y_off)
        rings.append([a0, (p[0], p[1] + 5), a1])
        i += rng.choice([1, 2, 2])
    doc.open_lines(rings, INK, 1.3, op=0.45)
    doc.lines(hatch(Region(sb), rng, -1.1, 6), INK, 1.0, op=0.35)
    doc.ink(ink_contour(poly, 2.8, rng, hidden=lambda i: abs(i - m) < 3 or abs(i - (m - 1)) < 3))
    # leaf-base boss
    boss = scallop((top[0], top[1] + 8), 44, 30, 10, 0.3, rng, per=4)
    doc.fill(boss, "#5e5234")
    doc.polys(edge_band(boss, 14, SHADOW_DIR, -0.1), "#433a26")
    doc.ink(ink_contour(boss, 1.8, rng))
    for lf in leaves:
        if -0.2 <= lf[0] < 0.35:
            leaf_at(*lf)
    if fruit:
        items = []
        for k in range(rng.randint(10, 15)):
            p = (top[0] + rng.uniform(-46, 46), top[1] + rng.uniform(16, 52))
            items.append((p, rng.uniform(12, 16)))
        items.sort(key=lambda it: it[0][1])
        for p, r in items:
            fr = wobble_closed(ellipse_pts(p, r, r * 0.95, 16), 0.6, rng)
            doc.fill(fr, "#3a2a3a")
            doc.polys(edge_band(fr, r * 0.5, SHADOW_DIR, -0.2), "#22182a")
            doc.path(ellipse_d((p[0] - r * 0.35, p[1] - r * 0.4), r * 0.3, r * 0.18), "#8d7e96")
            doc.path(ellipse_d((p[0], p[1] - r * 0.85), r * 0.42, r * 0.22), "#7d7a3e")
            doc.ink(ink_contour(fr, 1.3, rng, runs=(0.6, 1.0)))
    for lf in leaves:
        if lf[0] >= 0.35:
            leaf_at(*lf)
    ground_base(doc, rng, cx, gy, 90, tufts=3, stones=1, shadow=False)
    return doc

# ------------------------------------------------------------------ withered trees (Kaliya's lake)


def bare(seed, W=760, H=820, n0=5):
    rng = random.Random(seed)
    set_precision(0)
    doc = Doc(W, H)
    gy = H - 22
    cx = W / 2
    ground_base(doc, rng, cx, gy, 120, tufts=0, stones=0)
    wood = Wood(dict(base="#4e4446", sh="#2e2730", hi="#77686a", line=INK))

    def grow(p, ang, L, w, depth, order):
        end = polar(p, L, ang)
        mid = polar(p, L * 0.5, ang + rng.uniform(-0.25, 0.25))
        kids = depth > 0
        wood.seg([p, mid, end], w, w * 0.6 if kids else w * 0.15, order=order, kids=kids, wob=1.5 if w > 8 else 0,
                 rng=rng)
        if not kids:
            return
        nk = rng.choice([2, 2, 3])
        for k in range(nk):
            a = ang + (k - (nk - 1) / 2) * rng.uniform(0.45, 0.8) + rng.uniform(-0.15, 0.15)
            a = a + (-math.pi / 2 - a) * 0.15            # tend upward
            grow(end, a, L * rng.uniform(0.6, 0.78), w * 0.6, depth - 1, order + 1)
        if depth >= 2 and rng.random() < 0.6:
            sp = lerp(p, end, rng.uniform(0.4, 0.7))
            a = ang + rng.choice([-1, 1]) * rng.uniform(0.7, 1.1)
            grow(sp, a, L * 0.5, w * 0.45, depth - 2, order + 1)
    trunk_top = (cx + rng.uniform(-30, 30), gy - H * 0.38)
    wood.seg([(cx, gy + 3), ((cx + trunk_top[0]) / 2 + rng.uniform(-25, 25), (gy + trunk_top[1]) / 2), trunk_top],
             62, 40, order=0, kids=True, flare=40, base_hidden=False, wob=4, rng=rng)
    for k in range(n0 - 2):
        a = -math.pi / 2 + (k - (n0 - 3) / 2) * 0.55 + rng.uniform(-0.2, 0.2)
        grow(trunk_top, a, H * 0.2 * rng.uniform(0.85, 1.1), 30, 3, 1)
    sp = lerp((cx, gy), trunk_top, 0.55)
    grow(sp, -math.pi / 2 + rng.choice([-1, 1]) * 1.0, H * 0.16, 22, 2, 1)
    wood.draw(doc, rng, hatch_sp=5.0)
    # a few dead curled leaves still clinging
    for k in range(7):
        s = rng.choice(wood.segs)
        p = s["c"][-1]
        a = rng.uniform(1.0, 2.2)
        lp = leaf(p, a, 16, 8, 0.25)
        doc.path(smooth_d(lp), rng.choice(["#6b5a3a", "#5a4a3a", "#7a6040"]), INK, 1.0)
    ground_base(doc, rng, cx, gy, 120, tufts=3, stones=3, cols=["#5d5a3a", "#7a7146", "#8f8452", "#a39a68"],
                shadow=False)
    return doc


TREES = {
    "kadamba_1": lambda: kadamba(11, 1),
    "kadamba_2": lambda: kadamba(23, 2),
    "kadamba_3": lambda: kadamba(37, 3),
    "tamala_1": lambda: tamala(41, 1),
    "tamala_2": lambda: tamala(43, 2),
    "banyan": lambda: banyan(51),
    "peepal": lambda: peepal(61),
    "ashoka": lambda: ashoka(71),
    "mango": lambda: mango(81),
    "palm_1": lambda: palm(91, 1000, 0.05),
    "palm_2": lambda: palm(92, 1100, 0.35),
    "palm_3": lambda: palm(93, 900, -0.25, 0.9),
    "tree_bare_1": lambda: bare(101),
    "tree_bare_2": lambda: bare(107, 680, 760, 4),
}


def _card(fn, w, sway=0.35, solid=0.35, kind="tree", ground=22):
    def make():
        d = fn()
        d.anchor = (d.w / 2, d.h - ground)
        return d
    return dict(fn=make, w=w, sway=sway, solid=solid, kind=kind)


CARDS = {
    "kadamba_1": _card(TREES["kadamba_1"], 7.0),
    "kadamba_2": _card(TREES["kadamba_2"], 6.4),
    "kadamba_3": _card(TREES["kadamba_3"], 7.5),
    "tamala_1": _card(TREES["tamala_1"], 5.2, solid=0.3),
    "tamala_2": _card(TREES["tamala_2"], 5.6, solid=0.3),
    "banyan": _card(TREES["banyan"], 12.0, sway=0.2, solid=0.8),
    "peepal": _card(TREES["peepal"], 8.5, sway=0.4, solid=0.5),
    "ashoka": _card(TREES["ashoka"], 4.6, sway=0.4, solid=0.25),
    "mango": _card(TREES["mango"], 7.5, sway=0.3, solid=0.4),
    "palm_1": _card(TREES["palm_1"], 6.2, sway=0.6, solid=0.25),
    "palm_2": _card(TREES["palm_2"], 6.2, sway=0.6, solid=0.25),
    "palm_3": _card(TREES["palm_3"], 6.2, sway=0.6, solid=0.25),
    "tree_bare_1": _card(TREES["tree_bare_1"], 6.0, sway=0.1, solid=0.35),
    "tree_bare_2": _card(TREES["tree_bare_2"], 5.4, sway=0.1, solid=0.3),
}
