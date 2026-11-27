"""Village props: cart, butter pots, churn, pots, haystack, well, swing, lamp, torana, fences, gate,
mortar, peacock."""
import math
import random
from kit import (INK, Doc, Ink, set_precision, add, sub, mul, lerp, norm, dot, polar, dist, clamp, smoothstep,
                 stroke, brush_poly, cr_sample, ellipse_pts, ellipse_d, circle_d, scallop, edge_band, ink_contour,
                 ink_open, normals_closed, Region, hatch, leaf, leaf_vein, mix, shade, tint, poly_d, smooth_d,
                 wobble_closed, wobble_open, pip, bbox, shaded_shape, resample, SHADOW_DIR, LIGHT, LIME)
import motifs
from trees import clump, Leafy, ramp, lightness

WOOD = "#a87a4c"
WOOD_SH = "#7a5432"
WOOD_HI = "#d2a670"
WOOD_DK = "#6e4a2e"
CLAY = "#c4703e"
CLAY_SH = "#8f4628"
CLAY_HI = "#e8a06a"
LIME_SH = "#d8cbb0"
VERM = "#d9442b"
VERM_SH = "#a8301f"
TURM = "#f2b61b"
BRASS = "#d9a43a"
BRASS_SH = "#9c681c"
BRASS_HI = "#ffe7a0"
ROPE = "#c9a86c"
ROPE_SH = "#93743e"
STRAW = "#e2bf68"
STRAW_SH = "#b88d3c"
BAMBOO = "#c9b36a"
BAMBOO_SH = "#93803c"


def rect(x0, y0, x1, y1, step=6):
    return resample([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], step, True)


def contact(doc, cx, gy, w, k=0.07):
    doc.path(ellipse_d((cx, gy - 1), w * 0.5, w * k), INK, op=0.15)


def solid(doc, pts, col, rng, sh=None, hi=None, band=0.3, ink_w=2.2, hatch_sp=6.0, xhatch=False, size=None,
          resamp=5):
    if resamp:
        pts = resample(pts, resamp, True)
    return shaded_shape(doc, pts, col, rng, sh=sh or shade(col, 0.74), band=band, hi=hi or tint(col, 0.4),
                        hi_band=0.07, ink_w=ink_w, hatch_sp=hatch_sp, xhatch=xhatch, size=size)


def plank(doc, rng, a, b, w, col=WOOD, sh=WOOD_SH, hi=WOOD_HI, ink_w=2.0, grain=True):
    """A straight beam/post from a to b of width w, with grain."""
    poly = brush_poly([a, lerp(a, b, 0.5), b], [w, w * rng.uniform(0.95, 1.05), w])
    poly = resample(poly, 5, True)
    d = norm(sub(b, a))
    sd = norm((abs(d[1]) * (1 if d[1] >= 0 else 1), abs(d[0])))      # side facing away from light
    doc.fill(poly, col)
    doc.polys(edge_band(poly, w * 0.35, norm((0.8, 0.6)), -0.1, 0.8), sh)
    doc.polys(edge_band(poly, w * 0.15, norm((-0.8, -0.6)), 0.3, 1.0), hi)
    if grain:
        L = dist(a, b)
        nn = (-d[1], d[0])
        lines = []
        for k in range(max(1, int(w / 7))):
            o = rng.uniform(-0.3, 0.3) * w
            t0 = rng.uniform(0.05, 0.4)
            t1 = min(0.95, t0 + rng.uniform(0.2, 0.6))
            p0 = add(lerp(a, b, t0), mul(nn, o))
            p1 = add(lerp(a, b, t1), mul(nn, o + rng.uniform(-2, 2)))
            lines.append([p0, lerp(p0, p1, 0.5), p1])
        doc.open_lines(lines, INK, 0.9, op=0.45)
    doc.ink(ink_contour(poly, ink_w, rng))
    return poly


def rope(doc, pts, rng, w=3.4, col=ROPE, per=6, twist=True):
    c = cr_sample(pts, False, per) if len(pts) > 2 else [lerp(pts[0], pts[1], t / 8) for t in range(9)]
    c = resample(c, 3, False)
    poly = brush_poly(c, [w] * len(c))
    doc.path(poly_d(poly), col, INK, 0.9)
    if twist:
        ticks = []
        for i in range(1, len(c) - 1, 2):
            d = norm(sub(c[i + 1], c[i - 1]))
            nn = (-d[1], d[0])
            ticks.append((add(c[i], mul(nn, w * 0.45)), add(add(c[i], mul(nn, -w * 0.45)), mul(d, w * 0.6))))
        doc.lines(ticks, ROPE_SH, 0.9)
    return c


def pot_pts(cx, by, H, belly, neck, rim, shoulder=0.55, foot=0.45):
    """Closed contour of a round clay pot (side view)."""
    prof = [(rim, by - H), (rim * 1.06, by - H + H * 0.035), (neck, by - H + H * 0.1),
            (belly * 0.86, by - H * (shoulder + 0.2)), (belly, by - H * shoulder + H * 0.05),
            (belly * 0.9, by - H * 0.22), (belly * foot, by - H * 0.03), (0, by)]
    right = cr_sample(prof, False, 6)
    return [(cx + x, y) for x, y in right] + [(cx - x, y) for x, y in reversed(right[1:-1])]


def pot(doc, rng, cx, by, H, belly, neck=None, rim=None, col=CLAY, pattern=1, lid=None, ink_w=2.2):
    neck = neck or belly * 0.5
    rim = rim or belly * 0.58
    pts = pot_pts(cx, by, H, belly, neck, rim)
    pts = resample(pts, 4, True)
    shaded_shape(doc, pts, col, rng, sh=shade(col, 0.72), band=belly * 0.55, hi=tint(col, 0.35), hi_band=belly * 0.12,
                 ink_w=ink_w, hatch_sp=6, xhatch=True)

    def halfw(y):
        xs = [p[0] - cx for p in pts if abs(p[1] - y) < 4]
        return max(xs) if xs else belly * 0.5
    # lime-white folk patterns, curving round the belly
    if pattern:
        lines = []
        dots = []
        zig = []
        for k, yy in enumerate((by - H * 0.62, by - H * 0.42)):
            w = halfw(yy) * 0.92
            arc = [(cx + x, yy + 5 * (1 - (x / w) ** 2)) for x in [w * (i / 10 - 1) * 1 for i in range(21)]]
            lines.append(arc)
        y1, y2 = by - H * 0.62, by - H * 0.42
        w = halfw((y1 + y2) / 2) * 0.88
        n = 12
        zz = []
        for i in range(n + 1):
            x = -w + 2 * w * i / n
            bulge = 5 * (1 - (x / w) ** 2)
            zz.append((cx + x, (y1 + 6 if i % 2 else y2 - 6) + bulge))
            if pattern == 2 and i % 2:
                dots.append(((cx + x, y2 - 2 + bulge), 2.4))
        if pattern in (1, 2):
            lines.append(zz)
        if pattern == 3:
            for i in range(8):
                x = -w + 2 * w * (i + 0.5) / 8
                dots.append(((cx + x, (y1 + y2) / 2 + 5 * (1 - (x / w) ** 2)), 3.2))
        doc.open_lines(lines, LIME, 2.4, smooth=False)
        doc.circles(dots, LIME)
    # mouth
    my = by - H
    if lid is None:
        doc.path(ellipse_d((cx, my + 1), rim * 0.95, rim * 0.26), "#3b2420")
        doc.path(ellipse_d((cx, my + 1), rim * 1.02, rim * 0.3), "none", INK, 1.6)
    return pts


def wheel(doc, rng, c, r, col=VERM, dark=False, spokes=10):
    rim_w = r * 0.13
    outer = ellipse_pts(c, r, r, 64)
    inner = ellipse_pts(c, r - rim_w, r - rim_w, 64)
    k = 0.6 if dark else 1.0
    wcol = mix(WOOD, INK, 0.0 if not dark else 0.35)
    # spokes
    sp = []
    for i in range(spokes):
        a = 6.283 * i / spokes + 0.15
        p0 = polar(c, r * 0.16, a)
        p1 = polar(c, r - rim_w * 0.6, a)
        sp.append(brush_poly([p0, lerp(p0, p1, 0.5), p1], [r * 0.07, r * 0.055, r * 0.06]))
    doc.polys(sp, mix(col, INK, 0.35 if dark else 0.0))
    doc.path("".join(poly_d(p) for p in sp), "none", INK, 1.2)
    # rim (ring)
    ring = poly_d(outer) + poly_d(inner[::-1])
    doc.path(ring, wcol, rule="evenodd")
    doc.path(poly_d(edge_band(outer, rim_w * 0.6, SHADOW_DIR, -0.1)[0]) if edge_band(outer, rim_w * 0.6, SHADOW_DIR, -0.1) else "",
             mix(WOOD_SH, INK, 0.3 if dark else 0))
    # painted dots on the rim
    doc.circles([(polar(c, r - rim_w / 2, 6.283 * i / 20), rim_w * 0.18) for i in range(20)],
                TURM if not dark else "#a07a20")
    doc.path(ring, "none", INK, 2.2)
    # hub
    doc.path(circle_d(c, r * 0.2), mix(WOOD_SH, INK, 0.2 if dark else 0), INK, 2.0)
    doc.path(circle_d(c, r * 0.1), TURM if not dark else "#7a5a20", INK, 1.4)
    doc.path(circle_d(add(c, (-r * 0.06, -r * 0.06)), r * 0.04), BRASS_HI)

# ---------------------------------------------------------------- cart


def cart():
    rng = random.Random(501)
    set_precision(1)
    W, H = 660, 420
    doc = Doc(W, H)
    gy = H - 12
    contact(doc, 360, gy, 460)
    R = 118
    wc = (380, gy - R)
    # far wheel
    wheel(doc, rng, (wc[0] + 36, wc[1] - 14), R, dark=True)
    # shaft & yoke (to the left)
    plank(doc, rng, (250, gy - 196), (36, gy - 150), 16)
    plank(doc, rng, (270, gy - 206), (58, gy - 168), 12, col=mix(WOOD, INK, 0.25))
    plank(doc, rng, (30, gy - 190), (70, gy - 120), 14)                  # yoke cross piece
    plank(doc, rng, (60, gy - 150), (54, gy + 2), 9)                      # prop stick
    # bed
    bed = rect(180, gy - 214, 600, gy - 184)
    solid(doc, bed, WOOD, rng, band=12, ink_w=2.4)
    # side rails with slats
    for x in range(196, 600, 34):
        plank(doc, rng, (x, gy - 284), (x, gy - 210), 7, grain=False)
    plank(doc, rng, (186, gy - 286), (598, gy - 286), 10)
    # hooped canopy of cloth (turmeric with vermilion border)
    hoop = []
    for i in range(31):
        t = i / 30
        x = 220 + 340 * t
        y = gy - 290 - 120 * math.sin(math.pi * t) ** 0.8
        hoop.append((x, y))
    canopy = hoop + [(560, gy - 280), (220, gy - 280)]
    solid(doc, canopy, "#f2b23a", rng, sh="#d1822a", band=40, ink_w=2.4, hatch_sp=0)
    stripes = []
    for k in range(1, 6):
        t = k / 6
        x = 220 + 340 * t
        top = gy - 290 - 120 * math.sin(math.pi * t) ** 0.8
        stripes.append([(x, top + 4), (x + 2, gy - 284)])
    doc.open_lines(stripes, VERM, 5.0, smooth=False)
    border = [(x, y + 10) for x, y in hoop[1:-1]]
    doc.ink([brush_poly(border, [9] * len(border))], VERM)
    doc.circles([((x, y + 10), 2) for x, y in hoop[2:-2:2]], LIME)
    # fringe tassels along the canopy edge
    doc.lines([((x, gy - 282), (x, gy - 268)) for x in range(228, 556, 12)], VERM, 2.0)
    # near wheel
    wheel(doc, rng, wc, R)
    # axle cap & a hanging water pot
    pot(doc, rng, 560, gy - 120, 50, 26, pattern=3, ink_w=1.6)
    rope(doc, [(548, gy - 186), (556, gy - 172), (560, gy - 168)], rng, w=2.4)
    doc.anchor = (360, gy)
    return doc

# ---------------------------------------------------------------- sika (hanging butter pots)


def sika_pots():
    rng = random.Random(511)
    set_precision(1)
    W, H = 420, 460
    doc = Doc(W, H)
    gy = H - 10
    contact(doc, W / 2, gy, 380, 0.05)
    plank(doc, rng, (40, gy + 2), (46, 34), 16)
    plank(doc, rng, (W - 40, gy + 2), (W - 46, 34), 16)
    plank(doc, rng, (16, 44), (W - 16, 40), 20)
    for i, (x, drop, belly, pat) in enumerate([(120, 150, 46, 1), (215, 230, 52, 2), (305, 170, 44, 3)]):
        top = (x, 50)
        by = 50 + drop + belly * 1.5
        Hh = belly * 1.75
        # sling: four ropes converging to a ring above the pot, net under the pot
        ring = (x, 50 + drop - 40)
        rope(doc, [top, ring], rng, w=3.0)
        pts = pot(doc, rng, x, by, Hh, belly, pattern=pat, lid=True)
        # cloth lid tied with string
        lid = scallop((x, by - Hh - 4), belly * 0.7, belly * 0.28, 9, 0.2, rng, per=4)
        doc.path(poly_d(lid), ["#f6efe0", "#e8c35a", "#f0a0b0"][i], INK, 1.6)
        doc.path(ellipse_d((x, by - Hh + 6), belly * 0.55, belly * 0.12), "none", VERM, 2.2)
        for sx in (-1, -0.35, 0.35, 1):
            rope(doc, [ring, (x + sx * belly * 0.95, by - Hh * 0.5), (x + sx * belly * 0.5, by - 4), (x, by + 2)], rng,
                 w=2.2, twist=False)
        net = [[(x - belly * 0.9, by - Hh * 0.38 + k * 10), (x, by - Hh * 0.34 + k * 10 + 10),
                (x + belly * 0.9, by - Hh * 0.38 + k * 10)] for k in range(3)]
        doc.open_lines(net, ROPE, 2.0)
        doc.open_lines(net, INK, 0.6, op=0.6)
        doc.path(circle_d(ring, 5), "none", ROPE_SH, 2.4)
    doc.anchor = (W / 2, gy)
    return doc

# ---------------------------------------------------------------- churn


def churn():
    rng = random.Random(521)
    set_precision(1)
    W, H = 300, 440
    doc = Doc(W, H)
    gy = H - 10
    cx = 140
    contact(doc, cx + 20, gy, 240)
    # stake behind (holds the rod with a rope loop)
    plank(doc, rng, (238, gy + 2), (236, 150), 20)
    doc.circles([((236, 150), 11)], WOOD_SH)
    # rod
    rod_top = (cx + 6, 30)
    plank(doc, rng, (cx, gy - 60), rod_top, 12)
    knob = scallop(rod_top, 14, 11, 8, 0.25, rng, per=4)
    doc.path(poly_d(knob), BRASS, INK, 1.8)
    # rope loop rod -> stake
    rope(doc, [(cx + 4, 170), (190, 162), (236, 168)], rng, w=4)
    rope(doc, [(cx + 4, 182), (190, 186), (236, 180)], rng, w=4)
    # pot
    pts = pot(doc, rng, cx, gy, 190, 98, neck=52, rim=60, pattern=2, lid=True)
    # mouth with butter froth
    my = gy - 190
    doc.path(ellipse_d((cx, my + 2), 58, 14), "#3b2420")
    froth = scallop((cx, my), 50, 10, 9, 0.4, rng, per=4)
    doc.path(poly_d(froth), "#fbf6e6", INK, 1.2)
    doc.path(ellipse_d((cx, my + 2), 61, 16), "none", INK, 1.8)
    # rod continues inside -> visible above froth; rope wound round the rod with two ends hanging
    plank(doc, rng, (cx + 1, my + 6), (cx + 3, 250), 12, grain=False)
    for k in range(4):
        y = 214 + k * 8
        doc.path(poly_d(brush_poly([(cx - 9, y), (cx + 9, y - 3)], [4, 4])), ROPE, INK, 0.8)
    rope(doc, [(cx - 8, 216), (cx - 50, 230), (cx - 74, 250), (cx - 80, 280)], rng, w=3.2)
    rope(doc, [(cx + 8, 238), (cx + 46, 250), (cx + 60, 268), (cx + 66, 292)], rng, w=3.2)
    # a ring of earth under it
    doc.path(ellipse_d((cx, gy), 84, 10), "#8a6a48", INK, 1.6)
    doc.anchor = (cx + 20, gy)
    return doc

# ---------------------------------------------------------------- stack of pots


def pots():
    rng = random.Random(531)
    set_precision(1)
    W, H = 340, 330
    doc = Doc(W, H)
    gy = H - 10
    contact(doc, W / 2, gy, 300)
    pot(doc, rng, 105, gy - 4, 118, 64, pattern=1, col="#b9653a")
    pot(doc, rng, 235, gy - 2, 126, 70, pattern=2)
    pot(doc, rng, 170, gy - 112, 108, 58, pattern=3, col="#c97a48")     # on top, resting on both
    pot(doc, rng, 172, 118, 64, 34, pattern=1, col="#b9653a", ink_w=1.8)
    # small lota in front
    pot(doc, rng, 300, gy, 52, 26, neck=14, rim=17, pattern=0, col=BRASS, ink_w=1.6)
    pot(doc, rng, 46, gy, 46, 24, pattern=3, ink_w=1.6)
    doc.anchor = (W / 2, gy)
    return doc

# ---------------------------------------------------------------- haystack


def haystack():
    rng = random.Random(541)
    set_precision(0)
    W, H = 420, 380
    doc = Doc(W, H)
    gy = H - 12
    cx = W / 2
    contact(doc, cx, gy, 400)
    plank(doc, rng, (cx + 4, 120), (cx - 2, 14), 9, grain=False)
    prof = []
    for i in range(41):
        t = i / 40
        a = math.pi * t
        x = cx - math.cos(a) * 190 * (1 - 0.06 * math.sin(a * 3))
        y = gy - math.sin(a) ** 0.75 * 270 + (0 if 0.1 < t < 0.9 else 6)
        prof.append((x, y))
    body = prof + [(cx + 186, gy), (cx - 186, gy)]
    body = wobble_closed(resample(body, 5, True), 3, rng)
    doc.fill(body, STRAW)
    sb = edge_band(body, 90, SHADOW_DIR, -0.3, 0.8)
    doc.polys(sb, STRAW_SH)
    # straw strokes following the dome
    by_col = {"#f3d98a": Ink(), "#c99a46": Ink(), "#a87a32": Ink()}
    for k in range(900):
        x = cx + rng.uniform(-185, 185)
        top = gy - 270 * max(0, 1 - ((x - cx) / 192) ** 2) ** 0.75 * 0.98
        y = rng.uniform(top + 6, gy - 6)
        if not pip((x, y), body):
            continue
        slope = (x - cx) / 192
        a = math.pi / 2 + slope * 0.9 + rng.uniform(-0.2, 0.2)
        L = rng.uniform(14, 30)
        p1 = polar((x, y), L, a)
        in_sh = any(pip((x, y), p) for p in sb)
        col = "#a87a32" if in_sh and rng.random() < 0.7 else ("#f3d98a" if rng.random() < 0.5 else "#c99a46")
        by_col[col].poly(stroke([(x, y), lerp((x, y), p1, 0.5), p1], rng.uniform(1.8, 2.8), "taper", per=2))
    for col, ink in by_col.items():
        doc.path(ink.d(), col)
    doc.lines(hatch(Region(sb), rng, -1.1, 8), INK, 1.0, op=0.3)
    # rope bands
    for yk in (0.35, 0.65):
        y = gy - 270 * yk
        w = 190 * (1 - yk ** 1.3) ** 0.6
        band = [(cx + x, y + 12 * (1 - (x / w) ** 2)) for x in [w * (i / 12 - 1) for i in range(25)]]
        rope(doc, band, rng, w=5)
    # thatch cap
    cap = [(cx - 70, gy - 230), (cx, gy - 300), (cx + 70, gy - 232), (cx + 40, gy - 222), (cx, gy - 226), (cx - 40, gy - 220)]
    solid(doc, cap, "#c9a050", rng, band=18, ink_w=2.0, hatch_sp=0)
    doc.lines([((cx + x, gy - 290 + abs(x) * 0.9), (cx + x * 1.25, gy - 228)) for x in range(-50, 60, 12)], "#8a6a2e", 1.4)
    doc.ink(ink_contour(body, 2.6, rng))
    for x in (-150, -40, 90, 175):
        motifs.tuft(doc, (cx + x, gy + 4), 50, 28, rng, cols=["#a88a3a", "#c2a450", STRAW, "#efd48a"])
    doc.anchor = (cx, gy)
    return doc

# ---------------------------------------------------------------- well


def well():
    rng = random.Random(551)
    set_precision(1)
    W, H = 380, 460
    doc = Doc(W, H)
    gy = H - 10
    cx = W / 2
    contact(doc, cx, gy, 340)
    R = 130
    top_y = gy - 120
    # posts + beam + pulley (behind the rim on the far side)
    plank(doc, rng, (cx - 112, top_y + 6), (cx - 104, 60), 18)
    plank(doc, rng, (cx + 112, top_y + 6), (cx + 104, 60), 18)
    plank(doc, rng, (cx - 130, 70), (cx + 130, 66), 18)
    doc.path(circle_d((cx, 98), 22), WOOD, INK, 2.2)
    doc.path(circle_d((cx, 98), 6), WOOD_DK, INK, 1.4)
    rope(doc, [(cx, 76), (cx - 2, 72)], rng, w=3)
    rope(doc, [(cx + 21, 100), (cx + 22, 180), (cx + 22, top_y - 20)], rng, w=3)
    rope(doc, [(cx - 21, 100), (cx - 30, 160), (cx - 60, top_y - 30), (cx - 70, top_y - 6)], rng, w=3)
    # far rim (inner wall)
    doc.path(ellipse_d((cx, top_y), R, R * 0.26), "#a8865e")
    doc.path(ellipse_d((cx, top_y + 4), R * 0.84, R * 0.2), "#2a2024")
    # body: cylinder with brick courses and lime band
    body = [(cx - R, top_y)] + [(cx - R * math.cos(math.pi * i / 24), gy - 10 + R * 0.26 * math.sin(math.pi * i / 24))
                                for i in range(25)] + [(cx + R, top_y)] + \
           [(cx + R * math.cos(math.pi * i / 24), top_y + R * 0.26 * math.sin(math.pi * i / 24)) for i in range(25)]
    body = resample(body, 5, True)
    doc.fill(body, "#b9875a")
    bricks = []
    for row in range(6):
        y0 = top_y + 12 + row * 17
        for x in range(-R, R, 30):
            xx = x + (15 if row % 2 else 0)
            if abs(xx) > R - 4:
                continue
            bulge = R * 0.26 * math.sqrt(max(0, 1 - (xx / R) ** 2))
            bricks.append(((cx + xx, y0 + bulge), (cx + xx, y0 + bulge + 16)))
        arc = [(cx + x, y0 + R * 0.26 * math.sqrt(max(0, 1 - (x / R) ** 2))) for x in range(-R, R + 1, 13)]
        doc.open_lines([arc], "#7d5636", 1.4)
    doc.lines(bricks, "#7d5636", 1.3)
    # lime-wash band with vermilion triangles
    bandy = top_y + 2
    sb = edge_band(body, 70, norm((1, 0.15)), -0.1, 0.9)
    doc.polys(sb, "#8a5a3a", op=0.6)
    doc.lines(hatch(Region(sb), rng, -1.1, 6.5), INK, 1.0, op=0.3)
    doc.ink(ink_contour(body, 2.6, rng))
    # rim coping (thick ring seen from slightly above)
    ro = ellipse_pts((cx, top_y), R + 8, R * 0.26 + 8, 64)
    ri = ellipse_pts((cx, top_y + 2), R - 12, R * 0.26 - 6, 64)
    doc.path(poly_d(ro) + poly_d(ri[::-1]), LIME, rule="evenodd")
    doc.path(poly_d(ro) + poly_d(ri[::-1]), "none", INK, 2.0)
    front = [(cx + (R + 8) * math.cos(a), top_y + (R * 0.26 + 8) * math.sin(a)) for a in [math.pi * i / 30 for i in range(31)]]
    front_low = [(x, y + 12) for x, y in front][::-1]
    doc.path(poly_d(front + front_low), LIME_SH, INK, 2.0)
    doc.polys([[(x - 6, y + 2), (x + 6, y + 2), (x, y + 10)] for x, y in front[3:-3:3]], VERM)
    # bucket pot on the rim
    pot(doc, rng, cx + 70, top_y + 30, 50, 26, pattern=1, ink_w=1.6)
    doc.anchor = (cx, gy)
    return doc

# ---------------------------------------------------------------- swing (jhula)


def garland_strand(doc, rng, pts, cols=("#f39a1e", "#fbf6ea", "#f2c43a"), r=6.5, step=11):
    c = resample(cr_sample(pts, False, 8), step, False)
    items = [(p, r * rng.uniform(0.85, 1.1)) for p in c]
    by = {}
    for i, it in enumerate(items):
        by.setdefault(cols[i % len(cols)], []).append(it)
    for col, its in by.items():
        if col == "#fbf6ea":
            motifs.blooms(doc, its, rng, col=col, sh="#e2dccd", petals=5, ink_w=0.7)
        else:
            motifs.marigolds(doc, its, rng, col=col, sh=shade(col, 0.8), hi=tint(col, 0.4), ink_w=0.9)


def swing():
    rng = random.Random(561)
    set_precision(1)
    W, H = 560, 720
    doc = Doc(W, H)
    gy = H - 10
    cx = W / 2
    contact(doc, cx, gy, 260, 0.06)
    # branch overhead with leaf clusters at both ends
    sty = Leafy("broad", L=30, W=15, sil_every=1.0, rosettes=2, ros_n=6, marks=5, droop=0.3, depth=0.2,
                bumps=(7, 9), hatch_sp=6.5)
    from trees import KADAMBA, Wood, BARK, kadamba_flowers
    for p, r in (((60, 70), 70), ((500, 60), 76), ((150, 40), 56), ((420, 34), 60)):
        clump(doc, rng, p, r, r * 0.8, KADAMBA, 0.45, sty, norm(sub(p, (cx, 120))), ink_w=2.2)
    wood = Wood(BARK)
    wood.seg([(0, 120), (cx, 96), (W, 112)], 46, 34, order=0, kids=False, base_hidden=False, wob=3, rng=rng)
    wood.draw(doc, rng)
    for p, r in (((30, 120), 52), ((540, 128), 54)):
        clump(doc, rng, p, r, r * 0.8, KADAMBA, 0.7, sty, norm(sub(p, (cx, 120))), ink_w=2.2,
              blossoms=kadamba_flowers(0.6))
    seat_y = gy - 150
    xs = (cx - 120, cx + 120)
    for x in xs:
        rope(doc, [(x, 100), (x + 2, (100 + seat_y) / 2), (x, seat_y)], rng, w=5)
        # garland spiralling down the rope
        pts = [(x + 9 * math.sin(t * 0.9), 120 + t * 14) for t in range(int((seat_y - 130) / 14))]
        garland_strand(doc, rng, pts, r=6, step=15)
        doc.path(circle_d((x, 102), 8), "none", ROPE_SH, 3)
    # seat plank with red cushion and tassels
    seat = rect(cx - 150, seat_y - 6, cx + 150, seat_y + 16)
    solid(doc, seat, WOOD, rng, band=9, ink_w=2.2, hatch_sp=0)
    cush = resample([(cx - 132, seat_y - 4), (cx + 132, seat_y - 4), (cx + 126, seat_y - 22), (cx - 126, seat_y - 22)], 5, True)
    solid(doc, cush, VERM, rng, sh=VERM_SH, band=8, ink_w=1.8, hatch_sp=0)
    doc.circles([((x, seat_y - 13), 2.4) for x in range(int(cx - 118), int(cx + 120), 14)], TURM)
    fr = [((x, seat_y + 16), (x + rng.uniform(-2, 2), seat_y + 34)) for x in range(int(cx - 144), int(cx + 146), 10)]
    doc.lines(fr, TURM, 3.0)
    doc.lines(fr, INK, 0.7, op=0.5)
    # garland swag under the seat
    garland_strand(doc, rng, [(cx - 140, seat_y + 18), (cx, seat_y + 60), (cx + 140, seat_y + 18)], r=7, step=13)
    doc.anchor = (cx, gy)
    return doc

# ---------------------------------------------------------------- lamp (deepa stand)


def flame(doc, c, h):
    halo = doc.rad(c[0], c[1] - h * 0.3, h * 2.4, [(0, "#ffe9a0", 0.55), (0.5, "#ffc860", 0.18), (1, "#ffb040", 0)])
    doc.path(circle_d((c[0], c[1] - h * 0.3), h * 2.4), halo)
    outer = [(c[0] - h * 0.32, c[1]), (c[0] - h * 0.26, c[1] - h * 0.5), (c[0] + h * 0.04, c[1] - h * 1.05),
             (c[0] + h * 0.22, c[1] - h * 0.45), (c[0] + h * 0.3, c[1])]
    doc.path(smooth_d(outer + [(c[0], c[1] + h * 0.18)]), "#f59a2a", INK, 1.2)
    inner = [(c[0] - h * 0.16, c[1] - h * 0.05), (c[0] - h * 0.1, c[1] - h * 0.45), (c[0] + h * 0.03, c[1] - h * 0.75),
             (c[0] + h * 0.12, c[1] - h * 0.35), (c[0] + h * 0.15, c[1] - h * 0.02)]
    doc.path(smooth_d(inner + [(c[0], c[1] + h * 0.06)]), "#fff1b0")


def lamp():
    rng = random.Random(571)
    set_precision(1)
    W, H = 200, 520
    doc = Doc(W, H)
    gy = H - 10
    cx = W / 2
    contact(doc, cx, gy, 160)

    def brass_part(pts, band=0.4):
        shaded_shape(doc, resample(pts, 3, True), BRASS, rng, sh=BRASS_SH, band=band, hi=BRASS_HI, hi_band=0.12,
                     ink_w=1.8, hatch_sp=0)
    # profile of the whole stand: (half-width, y) from bottom to top
    prof = [(64, gy), (62, gy - 12), (44, gy - 26), (22, gy - 42), (13, gy - 62), (11, gy - 98), (19, gy - 108),
            (11, gy - 118), (9, gy - 198), (17, gy - 208), (9, gy - 218), (8, gy - 298), (15, gy - 308),
            (8, gy - 318), (10, gy - 340), (16, gy - 352)]
    right = cr_sample([(cx + w, y) for w, y in prof], False, 4)
    left = [(cx - w, y) for w, y in reversed(prof)]
    brass_part(right + left, band=0.45)
    # knob rings
    for y in (gy - 110, gy - 210, gy - 310):
        doc.path(ellipse_d((cx, y), 20, 5), "none", BRASS_SH, 1.6)
    # dish with five wicks
    dish = [(cx - 74, gy - 366), (cx + 74, gy - 366), (cx + 56, gy - 346), (cx + 14, gy - 340), (cx - 14, gy - 340),
            (cx - 56, gy - 346)]
    brass_part(cr_sample(dish, True, 4), band=0.5)
    doc.path(ellipse_d((cx, gy - 366), 74, 10), "#b07a26", INK, 1.6)
    doc.path(ellipse_d((cx, gy - 365), 62, 6), "#e0b04a")
    # peacock finial
    pk_base = (cx, gy - 372)
    plank(doc, rng, (cx, gy - 366), (cx, gy - 400), 8, col=BRASS, sh=BRASS_SH, hi=BRASS_HI, grain=False, ink_w=1.4)
    body = [(cx - 16, gy - 402), (cx + 16, gy - 402), (cx + 12, gy - 418), (cx + 2, gy - 428), (cx + 4, gy - 448),
            (cx + 12, gy - 456), (cx + 6, gy - 462), (cx - 4, gy - 452), (cx - 6, gy - 428), (cx - 14, gy - 418)]
    brass_part(cr_sample(body, True, 3), band=0.4)
    tail = [(cx - 10, gy - 408), (cx - 44, gy - 420), (cx - 56, gy - 446), (cx - 40, gy - 440), (cx - 14, gy - 420)]
    brass_part(cr_sample(tail, True, 3), band=0.4)
    doc.circles([((cx + 7, gy - 456), 1.5)], INK)
    doc.lines([((cx + 4, gy - 462), (cx + 2, gy - 472)), ((cx + 6, gy - 462), (cx + 8, gy - 471))], BRASS_SH, 1.4)
    for x in (cx - 56, cx - 28, cx, cx + 28, cx + 56):
        if x == cx:
            continue
        doc.path(ellipse_d((x, gy - 368), 6, 3), "#5a3a1a")
        flame(doc, (x, gy - 370), 34)
    doc.anchor = (cx, gy)
    return doc

# ---------------------------------------------------------------- torana


def torana():
    rng = random.Random(581)
    set_precision(1)
    W, H = 1000, 230
    doc = Doc(W, H)
    # catenary-ish string with gentle scallops
    pts = []
    for i in range(101):
        t = i / 100
        x = 14 + (W - 28) * t
        y = 22 + 26 * math.sin(math.pi * t) + 10 * abs(math.sin(math.pi * t * 6))
        pts.append((x, y))
    rope(doc, pts, rng, w=3.4, per=1)
    c = resample(pts, 30, False)
    leaves = Ink()
    veins = []
    mg = []
    for i, p in enumerate(c[1:-1]):
        a = math.pi / 2 + rng.uniform(-0.12, 0.12)
        L = rng.uniform(110, 140)
        lp = leaf(p, a, L, 34, rng.uniform(-0.06, 0.06), n=7, wide_at=0.35, tip=1.2)
        col = "#4f7a34" if i % 2 else "#6f9a3e"
        doc.path(smooth_d(lp), col)
        doc.polys([leaf(p, a, L, 17, 0.0, n=6, wide_at=0.35, tip=1.2)], shade(col, 0.8), smooth=True)
        doc.open_lines([leaf_vein(p, a, L, 0, 0.9)], "#3a5a28", 1.2)
        doc.path(smooth_d(lp), "none", INK, 1.5)
        if i % 2 == 0:
            q = c[i + 1]
            mg.append(((q[0] + 15, q[1] + 14), 11))
            mg.append(((q[0] + 15, q[1] + 36), 10))
    motifs.marigolds(doc, mg, rng)
    # tassels at the ends
    for x in (14, W - 14):
        motifs.marigolds(doc, [((x, 30 + k * 22), 11) for k in range(5)], rng, col="#f2c43a", sh="#d89a22", hi="#fff0a0")
    doc.anchor = (W / 2, 0)
    return doc

# ---------------------------------------------------------------- fences & gate


def fence(seed, kind):
    rng = random.Random(seed)
    set_precision(1)
    W, H = 560, 220
    doc = Doc(W, H)
    gy = H - 10
    contact(doc, W / 2, gy, W * 1.05, 0.03)
    if kind == 1:
        # wattle: stakes + woven withies
        xs = [16 + (W - 32) * i / 7 for i in range(8)]
        for x in xs:
            plank(doc, rng, (x + rng.uniform(-3, 3), gy + 2), (x + rng.uniform(-6, 6), 40 + rng.uniform(-8, 8)), 14,
                  col="#8e6a46", grain=True)
        for row in range(7):
            y = 70 + row * 18
            pts = []
            for i, x in enumerate(xs):
                pts.append((x, y + (5 if (i + row) % 2 else -5) + rng.uniform(-2, 2)))
            c = cr_sample(pts, False, 6)
            poly = brush_poly(c, [9] * len(c))
            col = ["#a07a50", "#b48a5a", "#8a6640"][row % 3]
            doc.path(poly_d(poly), col)
            doc.polys(edge_band(poly, 3.5, (0, 1), 0.3), shade(col, 0.72))
            doc.ink(ink_contour(poly, 1.4, rng, runs=(0.3, 0.8)))
            # little twig ends
            if rng.random() < 0.6:
                p = c[rng.randrange(len(c))]
                doc.ink(ink_open([p, add(p, (rng.uniform(-14, 14), rng.uniform(-16, -6)))], 2.0, rng, "in"), "#6e4a2e")
        for x in xs:   # stakes in front on every other crossing
            pass
    else:
        # bamboo: vertical poles with nodes, two rails lashed with rope
        for k, y in enumerate((80, 150)):
            plank(doc, rng, (4, y), (W - 4, y + rng.uniform(-4, 4)), 13, col=BAMBOO, sh=BAMBOO_SH, hi="#efe0a0",
                  grain=False)
        n = 13
        for i in range(n):
            x = 18 + (W - 36) * i / (n - 1) + rng.uniform(-3, 3)
            top = 34 + rng.uniform(-10, 10)
            p = plank(doc, rng, (x, gy + 2), (x + rng.uniform(-3, 3), top), 16, col=BAMBOO, sh=BAMBOO_SH,
                      hi="#efe0a0", grain=False)
            for y in (top + 30, top + 70, top + 110):
                doc.path(poly_d([(x - 8, y), (x + 8, y - 1)], False), "none", BAMBOO_SH, 2.2)
            doc.path(ellipse_d((x, top), 7, 3), "#e8d690", INK, 1.2)
            for y in (80, 150):
                doc.path(poly_d([(x - 9, y - 7), (x + 9, y + 5)], False) + poly_d([(x - 9, y + 3), (x + 9, y - 7)], False),
                         "none", ROPE_SH, 2.6)
    for x in (40, 280, 500):
        motifs.tuft(doc, (x, gy + 3), 60, 34, rng)
    doc.anchor = (W / 2, gy)
    return doc


def gate():
    rng = random.Random(591)
    set_precision(1)
    W, H = 760, 640
    doc = Doc(W, H)
    gy = H - 10
    cx = W / 2
    contact(doc, 90, gy, 120, 0.1)
    contact(doc, W - 90, gy, 120, 0.1)
    # posts
    for x in (90, W - 90):
        plank(doc, rng, (x, gy + 2), (x, 70), 38)
        # painted bands
        for y in (gy - 120, gy - 300):
            doc.fill(rect(x - 19, y, x + 19, y + 18, 4), VERM)
            doc.circles([((x - 10 + k * 10, y + 9), 2.2) for k in range(3)], LIME)
        doc.path(poly_d(rect(x - 19, gy - 120, x + 19, gy - 102, 4)), "none", INK, 1.4)
        cap = [(x - 30, 76), (x + 30, 76), (x + 22, 58), (x, 44), (x - 22, 58)]
        solid(doc, cap, WOOD_SH, rng, band=10, ink_w=2.0, hatch_sp=0)
        doc.circles([((x, 40), 7)], BRASS)
        doc.path(circle_d((x, 40), 7), "none", INK, 1.4)
    # bamboo cross-bars, lashed
    for y in (96, 130):
        plank(doc, rng, (36, y), (W - 36, y + 2), 15, col=BAMBOO, sh=BAMBOO_SH, hi="#efe0a0", grain=False)
        for x in range(120, W - 100, 90):
            doc.path(poly_d([(x, y - 8), (x, y + 8)], False), "none", BAMBOO_SH, 2.2)
        for x in (90, W - 90):
            doc.path(poly_d([(x - 20, y - 9), (x + 20, y + 9)], False) + poly_d([(x - 20, y + 9), (x + 20, y - 9)], False),
                     "none", ROPE_SH, 3.2)
    # garlands in swags + mango-leaf torana under the bars
    for k in range(3):
        x0 = 110 + k * (W - 220) / 3
        x1 = x0 + (W - 220) / 3
        garland_strand(doc, rng, [(x0, 140), ((x0 + x1) / 2, 196), (x1, 140)], r=9, step=15)
    for x0 in (110, W - 110):
        garland_strand(doc, rng, [(x0, 140), (x0 + rng.uniform(-6, 6), 230), (x0, 300)], r=9, step=16,
                       cols=("#f39a1e", "#f2c43a"))
    lv = []
    for i in range(16):
        x = 130 + (W - 260) * i / 15
        p = (x, 136)
        lp = leaf(p, math.pi / 2 + rng.uniform(-0.1, 0.1), 56, 18, rng.uniform(-0.06, 0.06), n=6, wide_at=0.35)
        doc.path(smooth_d(lp), "#5a8a3a" if i % 2 else "#78a044", INK, 1.2)
    doc.anchor = (cx, gy)
    return doc

# ---------------------------------------------------------------- mortar (ulukhala)


def mortar():
    rng = random.Random(601)
    set_precision(1)
    W, H = 220, 240
    doc = Doc(W, H)
    gy = H - 10
    cx = W / 2
    contact(doc, cx, gy, 180)
    prof = [(66, gy), (70, gy - 12), (58, gy - 40), (48, gy - 80), (50, gy - 120), (62, gy - 160), (70, gy - 176)]
    right = cr_sample([(cx + w, y) for w, y in prof], False, 5)
    left = [(2 * cx - x, y) for x, y in reversed(right)]
    body = resample(right + left, 4, True)
    shaded_shape(doc, body, "#8c6a46", rng, sh="#5e4430", band=40, hi="#b8925e", hi_band=8, ink_w=2.6,
                 hatch_sp=6, xhatch=True)
    # carved bands
    for y in (gy - 30, gy - 150):
        w = 60
        doc.open_lines([[(cx - w, y), (cx, y + 8), (cx + w, y)]], INK, 1.4, op=0.7)
    grain = [[(cx + o, gy - 50), (cx + o + 3, gy - 90), (cx + o, gy - 130)] for o in (-26, -8, 12)]
    doc.open_lines(grain, INK, 1.0, op=0.45)
    # bowl opening
    doc.path(ellipse_d((cx, gy - 176), 70, 16), "#a07c52", INK, 2.0)
    doc.path(ellipse_d((cx, gy - 174), 50, 10), "#3a2620")
    # pestle leaning
    plank(doc, rng, (cx + 30, gy - 168), (cx + 70, gy - 228), 12, col=WOOD)
    doc.anchor = (cx, gy)
    return doc

# ---------------------------------------------------------------- peacock (sitting)


def peacock():
    rng = random.Random(611)
    set_precision(1)
    W, H = 500, 300
    doc = Doc(W, H)
    gy = H - 10
    contact(doc, 200, gy, 300)
    # train of long feathers trailing to the right and resting on the ground
    base = (176, gy - 52)
    feathers = []
    for k in range(15):
        u = k / 14
        L = 150 + 140 * math.sin(math.pi * u * 0.9) + rng.uniform(-12, 12)
        end = (base[0] + L, gy - 8 - 46 * (1 - u) ** 1.5 + rng.uniform(-4, 4))
        feathers.append((u, end))
    for u, end in sorted(feathers, key=lambda f: -abs(f[0] - 0.5)):
        mid = lerp(base, end, 0.5)
        mid = (mid[0], mid[1] + 10 + 8 * u)
        spine = cr_sample([base, mid, end], False, 8)
        m = len(spine)
        ws = [3 + 16 * (i / (m - 1)) ** 1.6 for i in range(m)]
        poly = brush_poly(spine, ws)
        col = mix("#2f6a46", "#4f8a3e", u)
        doc.path(poly_d(poly), col, INK, 1.1)
        barbs = []
        for i in range(2, m - 2, 2):
            p = spine[i]
            d = norm(sub(spine[i + 1], spine[i - 1]))
            nn = (-d[1], d[0])
            for sd in (-1, 1):
                barbs.append((p, add(p, add(mul(nn, sd * ws[i] * 0.5), mul(d, 4)))))
        doc.lines(barbs, "#a8b84a", 0.8, op=0.7)
        e = spine[-3]
        ang = math.atan2(end[1] - spine[-5][1], end[0] - spine[-5][0])
        for rr, cc in ((11, "#d9b13a"), (8, "#2a9a8a"), (5, "#1d3f8a"), (2.4, "#0f1f3a")):
            doc.path(smooth_d(ellipse_pts(e, rr * 1.25, rr * 0.85, 16, ang)), cc)
        doc.path(smooth_d(ellipse_pts(e, 11 * 1.25, 11 * 0.85, 16, ang)), "none", INK, 0.9)
    # body
    body = [(120, gy - 30), (150, gy - 76), (196, gy - 88), (230, gy - 64), (226, gy - 36), (190, gy - 24)]
    shaded_shape(doc, resample(cr_sample(body, True, 4), 4, True), "#2160a8", rng, sh="#143c78", band=18,
                 hi="#4a90d0", hi_band=5, ink_w=2.2, hatch_sp=0)
    # wing with brown barred feathers
    wing = [(170, gy - 70), (212, gy - 72), (226, gy - 46), (196, gy - 34), (170, gy - 46)]
    doc.path(smooth_d(wing), "#c49a6a", INK, 1.6)
    doc.open_lines([[(178 + k * 9, gy - 66), (176 + k * 9, gy - 42)] for k in range(5)], "#6a4a2a", 1.2)
    # neck + head
    neck = [(150, gy - 74), (140, gy - 120), (146, gy - 150), (162, gy - 156), (170, gy - 144), (164, gy - 120),
            (178, gy - 80)]
    shaded_shape(doc, resample(cr_sample(neck, True, 4), 3, True), "#1f6fb8", rng, sh="#164e8a", band=8,
                 hi="#5aa8e0", hi_band=3, ink_w=2.0, hatch_sp=0)
    doc.path(poly_d([(144, gy - 150), (132, gy - 146), (144, gy - 143)]), "#c9b08a", INK, 1.2)
    doc.path(ellipse_d((152, gy - 148), 4, 3), "#ffffff", INK, 1.0)
    doc.circles([((151, gy - 148), 1.6)], INK)
    doc.path(poly_d([(150, gy - 154), (166, gy - 147)], False), "none", "#ffffff", 1.6)
    for k in range(5):
        a = -math.pi / 2 - 0.5 + k * 0.22
        tip = polar((156, gy - 156), 22, a)
        doc.path(poly_d([(156, gy - 156), tip], False), "none", INK, 1.0)
        doc.circles([(tip, 2.6)], "#2a6ab0")
    doc.anchor = (230, gy)
    return doc


def _c(fn, w, solid=0.0, sway=0.0, kind="prop", note=None):
    d = dict(fn=fn, w=w, solid=solid, sway=sway, kind=kind)
    if note:
        d["note"] = note
    return d


CARDS = {
    "cart": _c(cart, 4.0, 1.2, note="faces left (shaft/yoke on the left); flip for the other direction"),
    "sika_pots": _c(sika_pots, 1.9, 0.5),
    "churn": _c(churn, 1.2, 0.45),
    "pots": _c(pots, 1.3, 0.5),
    "haystack": _c(haystack, 3.2, 1.3, 0.05),
    "well": _c(well, 2.6, 1.1),
    "swing": _c(swing, 3.4, 0.0, 0.15, note="includes the overhead branch; seat ~0.9 m above ground"),
    "lamp": _c(lamp, 0.55, 0.2, note="lit: flames at y~140 px from the top; add a warm point light there"),
    "torana": _c(torana, 4.0, 0.0, 0.2, note="hangs: anchor is the TOP centre (hang it under a lintel)"),
    "fence_1": _c(lambda: fence(621, 1), 3.0, 0.0, note="segments butt end to end along x"),
    "fence_2": _c(lambda: fence(622, 2), 3.0, 0.0, note="segments butt end to end along x"),
    "gate": _c(gate, 4.8, 0.0, 0.05, note="walk-through: posts at x=90 and x=W-90 px; give the posts colliders"),
    "mortar": _c(mortar, 0.85, 0.35),
    "peacock_sit": _c(peacock, 1.5, 0.0, kind="prop"),
}
