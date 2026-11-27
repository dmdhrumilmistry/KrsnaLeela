"""Quadrupeds (cows, calves, bull, horse, donkey, elephant) and creatures
(peacock, crane, serpents, python head)."""
import math
from geom import (Group, smooth, polyline, ellipse, circle, add, sub, mul, lerp, rot, norm, perp, dist, halfplane,
                  ellipse_pts, clip, vgrad, rgrad, curve_pts, frame, Aff)
from kit import brush, tube, shade_in, ellipse_region, W_SIL, W_IN, bead_chain, band, flower, leaf, peacock_feather
from palette import INK, shade, light, mix, GOLD, GOLD_SH, GOLD_HI, GOLD_INK, RUBY, PEARL, EMERALD
from rig import Character
from characters import character

SW = 2.0


def _P(pts, s, ox=0.0, oy=0.0):
    out = []
    for p in pts:
        q = (ox + p[0] * s, oy + p[1] * s)
        out.append(q + tuple(p[2:]))
    return out


def _fill(g, path, col, sh_col, region, ink=INK, sw=SW, grad=False, hi=None):
    if grad:
        g.add(path, vgrad((0, mix(col, "#fffaf0", 0.18)), (0.6, col), (1, col)))
    else:
        g.add(path, col)
    if region is not None:
        shade_in(g, path, region, sh_col)
    if hi is not None:
        shade_in(g, path, hi, mix(col, "#ffffff", 0.35))
    g.ink(path, sw, ink)


class Quad:
    def __init__(self, cid, name, s=1.0, coat="#f4efe6", coat_sh=None, ink=INK, hoof="#5a4a44", kind="quadruped"):
        self.ch = Character(cid, name, kind)
        self.s = s
        self.coat = coat
        self.sh = coat_sh or shade(coat, 0.84)
        self.ink = ink
        self.hoof = hoof
        self.sw = SW * (0.85 + 0.15 * s)

    def back(self, c):
        return mix(c, shade(c, 0.7), 0.45)

    # ------------------------------------------------------------- legs
    def leg(self, name, pts, radii, z, far=False, hoof=True, foot="hoof", top_ink_from=0.35, col=None):
        s = self.s
        P = _P(pts, s)
        Rr = [r * s for r in radii]
        g = self.ch.part(name, "body", P[0], z)
        c = col or self.coat
        if far:
            c = self.back(c)
        t = tube(P, Rr, cap1=False if foot else True)
        g.add(t["path"], c)
        lo = lerp(P[0], P[1], 0.6)
        shade_in(g, t["path"], halfplane(add(lo, (Rr[1] * 0.25, 0)), add(P[-1], (Rr[-1] * 0.3, 50))), self.sh if not far else self.back(self.sh))
        n = len(t["left"])
        i0 = int(n * top_ink_from)
        g.ink(smooth(t["left"][i0:], False), self.sw, self.ink, out=lerp(P[1], P[-1], 0.5))
        g.ink(smooth(t["right"][i0:], False), self.sw, self.ink, out=lerp(P[1], P[-1], 0.5))
        end = P[-1]
        r = Rr[-1]
        if foot == "hoof":
            hc = self.hoof if not far else self.back(self.hoof)
            hp = smooth([add(end, (-r * 1.05, -r * 0.2)), add(end, (r * 1.05, -r * 0.4)), add(end, (r * 1.45, r * 1.0)),
                         (end[0] + r * 1.35, -0.2, "s"), (end[0] - r * 1.05, -0.2, "s")], True)
            g.add(hp, hc)
            g.ink(hp, self.sw * 0.9, self.ink)
            g.add(brush([add(end, (r * 0.3, 0)), (end[0] + r * 0.4, -1.5 * s)], 0.8 * s, "taper", n=4), mix(hc, "#000", 0.3))
            g.add(brush([add(end, (-r * 0.6, r * 0.05)), add(end, (r * 0.8, -r * 0.1))], 1.4 * s, "taper", n=6),
                  light(hc, 0.4), opacity=0.6)
        elif foot == "pad":  # elephant
            pc = mix(c, "#8a8090", 0.3)
            for i in range(3):
                g.add(ellipse(add(end, (-r * 0.5 + r * 0.5 * i, r * 0.55)), r * 0.22, r * 0.14), "#efe6da", self.ink, 0.6)
        return g

    # ------------------------------------------------------------- tail
    def tail(self, pts, w, tuft=True, z=-1, col=None, tuft_col=None):
        s = self.s
        P = _P(pts, s)
        g = self.ch.part("tail", "body", P[0], z)
        c = col or self.coat
        tp = brush(P, w * s, lambda t: 1 - 0.55 * t, n=20)
        g.add(tp, c)
        shade_in(g, tp, halfplane(add(P[0], (2, -10)), add(P[-1], (2, 10))), shade(c))
        g.ink(tp, self.sw * 0.85, self.ink)
        if tuft:
            tc = tuft_col or mix(c, "#3a2a2a", 0.35)
            e = P[-1]
            d = norm(sub(P[-1], P[-2]))
            tf = smooth([add(e, mul(perp(d), 5 * s)), add(add(e, mul(d, 14 * s)), mul(perp(d), 6 * s)),
                         (add(e, mul(d, 30 * s))[0], add(e, mul(d, 30 * s))[1], "s"),
                         add(add(e, mul(d, 14 * s)), mul(perp(d), -6 * s)), add(e, mul(perp(d), -5 * s))], True)
            g.add(tf, tc)
            g.ink(tf, self.sw * 0.8, self.ink)
            for k in (-2, 0, 2):
                g.add(brush([add(e, mul(perp(d), k * s)), add(add(e, mul(d, 24 * s)), mul(perp(d), k * 1.2 * s))], 0.8 * s,
                            "taper", n=5), mix(tc, "#000", 0.3), opacity=0.6)
        return g


# ----------------------------------------------------------------- eyes for animals
def animal_eye(g, c, w, h, iris=("#2a1a14", "#5a3624", "#a8703c"), state="open", lashes=True, glow=None, ang=0.0,
               ink=INK):
    """Large gentle almond eye (profile-ish).  glow: colour for demonic burning eyes."""
    def E(x, y):
        return add(c, rot((x * w, y * h), ang))
    if state == "closed":
        g.add(brush([E(-0.55, 0.05), E(-0.1, 0.32), E(0.5, 0.05)], 0.09 * h * 2.2, "lash", n=16), ink)
        if lashes:
            for x in (-0.3, -0.05, 0.2):
                g.add(brush([E(x, 0.25), E(x - 0.08, 0.55)], 0.05 * h * 2, "head", n=5), ink)
        return
    sc = smooth([E(-0.55, 0.05) + ("s",), E(-0.25, -0.42), E(0.2, -0.46), E(0.55, 0.0) + ("s",), E(0.15, 0.42),
                 E(-0.3, 0.36)], True)
    sp = sc.poly(10)
    if glow:
        g.add(sc, glow)
        ip = clip(ellipse_pts(E(0.08, 0.0), w * 0.30, h * 0.48, 30), sp)
        g.add(ip, "#fff2a0")
        pp = clip(ellipse_pts(E(0.08, 0.0), w * 0.08, h * 0.40, 20), sp)
        g.add(pp, "#2a0a0a")
        g.ink(sc, 0.11 * h, ink)
        return
    g.add(sc, "#fbf6ee")
    ip = clip(ellipse_pts(E(0.06, 0.02), w * 0.36, h * 0.52, 36), sp)
    if len(ip) > 2:
        g.add(ip, vgrad((0, iris[0]), (0.45, iris[1]), (1, iris[2])))
        pp = clip(ellipse_pts(E(0.06, -0.02), w * 0.18, h * 0.30, 24), sp)
        g.add(pp, mix(iris[0], "#000", 0.4))
    g.add(ellipse(E(-0.08, -0.16), w * 0.11, h * 0.14), "#ffffff")
    g.add(circle(E(0.20, 0.18), h * 0.07), "#ffffff", opacity=0.9)
    g.add(brush([E(-0.62, 0.02), E(-0.25, -0.44), E(0.2, -0.48), E(0.56, 0.0)], 0.13 * h, "lash", n=18), ink)
    if lashes:
        for x, y in ((-0.40, -0.30), (-0.18, -0.44), (0.06, -0.48)):
            g.add(brush([E(x, y), E(x - 0.16, y - 0.30)], 0.07 * h, "head", n=5), ink)
    g.add(brush([E(-0.4, 0.3), E(0.0, 0.44), E(0.4, 0.2)], 0.04 * h, "taper", n=8), ink, opacity=0.5)


# ----------------------------------------------------------------- cows
def build_cow(cid, name, s=1.0, coat="#f5f0e6", coat_sh=None, patches=None, horns="cow", hump=True, calf=False,
              iris=("#2a1a14", "#5a3624", "#a8703c"), glow=None, ornaments=False, bell=True, muzzle="#e9c6be",
              ink=INK, demon=False):
    q = Quad(cid, name, s, coat, coat_sh, ink=ink)
    S = s
    ch = q.ch
    hs = 1.25 if calf else 1.0  # calf: bigger head relative
    # ---------------- body
    body = ch.part("body", "", (0, 0), 0)
    bpts = [(118, -236), (104, -272 if hump else -248), (74, -276 if hump else -248), (48, -248), (0, -240), (-80, -238),
            (-140, -248), (-172, -228), (-186, -192), (-178, -150), (-150, -126), (-90, -116), (0, -112), (70, -120),
            (112, -138), (138, -168), (142, -206)]
    if calf:
        bpts = [(118, -232), (90, -246), (40, -244), (-40, -240), (-120, -244), (-160, -226), (-172, -196), (-164, -162),
                (-140, -146), (-80, -138), (0, -132), (70, -138), (110, -152), (134, -174), (140, -206)]
    bp = smooth(_P(bpts, S), True)
    _fill(body, bp, coat, q.sh, ellipse_region((10 * S, -40 * S), 230 * S, 120 * S, n=40), ink=ink, sw=q.sw)
    if patches:
        for (cx, cy, rx, ry, a) in [(-60, -200, 46, 30, 0.3), (40, -215, 30, 20, -0.2), (-140, -205, 24, 30, 0.2)]:
            pp = clip(ellipse_pts((cx * S, cy * S), rx * S, ry * S, 24, a), bp.poly(8))
            if len(pp) > 2:
                body.add(pp, patches, opacity=0.95)
        body.ink(bp, q.sw, ink)
    # belly line / rib hints in a mid tone
    det = mix(q.sh, ink, 0.35)
    body.add(brush(_P([(-120, -150), (-60, -140), (20, -136)], S), 1.4 * S, "taper"), det, opacity=0.6)
    body.add(brush(_P([(60, -226), (40, -190), (46, -160)], S), 1.2 * S, "taper"), det, opacity=0.4)
    if hump and not calf:
        body.add(brush(_P([(100, -262), (76, -266), (56, -246)], S), 3.0 * S, "taper"), mix(coat, "#ffffff", 0.5), opacity=0.7)
    if ornaments:
        # decorated cloth on the back (jhool) with gold border
        jp = smooth(_P([(60, -246), (-90, -240), (-100, -180), (-10, -168), (70, -182)], S), True)
        body.add(jp, vgrad((0, "#c8406a"), (1, "#9a2a50")))
        body.add(brush(_P([(-100, -180), (-10, -168), (70, -182)], S), 5 * S, "flat"), GOLD, GOLD_INK, 0.6)
        for i in range(6):
            x = -90 + i * 30
            body.add(circle((x * S, (-176 + (i % 2) * 6) * S), 3 * S), GOLD, GOLD_INK, 0.5)
            body.add(brush([(x * S, -172 * S), (x * S, -160 * S)], 1.4 * S, "taper", n=4), GOLD)
        body.ink(jp, q.sw * 0.9, ink)
    # ---------------- legs (far ones first, darker)
    L = 1.0 if not calf else 0.92
    q.leg("leg_fb", [(70, -168), (78, -84 * L), (80, -26 * L), (82, -8)], [18, 9.5, 7.5, 7.5], -2, far=True, top_ink_from=0.0)
    q.leg("leg_bb", [(-104, -176), (-100, -128), (-124, -74 * L), (-120, -26 * L), (-118, -8)], [24, 16, 9, 7.5, 7.5], -2,
          far=True, top_ink_from=0.0)
    q.leg("leg_ff", [(96, -168), (100, -84 * L), (102, -26 * L), (104, -8)], [19, 10, 8, 8], -1, top_ink_from=0.0)
    q.leg("leg_bf", [(-128, -180), (-122, -128), (-150, -74 * L), (-146, -26 * L), (-144, -8)], [26, 17, 9.5, 8, 8], -1,
          top_ink_from=0.0)
    # ---------------- tail
    q.tail([(-172, -228), (-186, -190), (-188, -150), (-184, -112)], 6.5, z=-1)
    # ---------------- head (pivot at the neck joint)
    head = ch.part("head", "body", (128 * S, -214 * S), 2)
    T = frame((128 * S, -214 * S), S * hs)
    hg = Group()
    hp = [(-30, -40), (10, -66), (40, -84), (60, -92), (80, -94), (96, -80), (114, -48), (128, -20), (134, -4),
          (130, 10), (110, 14), (88, 4), (70, 8), (52, 26), (34, 50), (12, 64), (-14, 58), (-30, 30)]
    if calf:
        hp = [(-26, -34), (10, -56), (40, -76), (62, -86), (82, -86), (98, -70), (112, -42), (122, -18), (126, -4),
              (120, 8), (100, 11), (80, 2), (64, 8), (44, 24), (18, 34), (-10, 34), (-26, 20)]
    head_path = smooth(hp, True)
    hg.add(head_path, coat)
    shade_in(hg, head_path, ellipse_pts((40, 64), 64, 46, 30), q.sh)
    shade_in(hg, head_path, ellipse_pts((112, 30), 30, 26, 24), q.sh)
    if patches:
        pp = clip(ellipse_pts((74, -80), 20, 14, 20, 0.4), head_path.poly(8))
        if len(pp) > 2:
            hg.add(pp, patches)
    # muzzle
    mz = smooth([(108, -28), (124, -34), (136, -12), (132, 10), (108, 14), (100, -4)], True)
    mzp = clip(mz.poly(8), head_path.poly(8))
    hg.add(mzp, muzzle)
    # ink: only the visible head/neck contour (not where the neck enters the body)
    poly = head_path.poly(8)
    i0 = min(range(len(poly)), key=lambda i: dist(poly[i], (10, -66)))
    i1 = min(range(len(poly)), key=lambda i: dist(poly[i], (12, 64)))
    hg.ink(smooth(poly[i0:i1 + 1], False), q.sw, ink, out=(70, -30))
    hg.add(brush([(120, -16), (126, -10), (123, -3)], 2.4, "taper", n=6), mix(muzzle, ink, 0.6))
    hg.add(brush([(110, 6), (120, 8), (128, 5)], 1.3, "taper", n=6), mix(muzzle, ink, 0.5), opacity=0.8)
    hg.add(brush([(86, -84), (104, -60), (114, -40)], 2.2, "taper"), mix(coat, "#ffffff", 0.6), opacity=0.8)
    # dewlap folds
    hg.add(brush([(48, 22), (34, 44), (16, 58)], 1.3, "taper"), mix(q.sh, ink, 0.3), opacity=0.7)
    hg.add(brush([(36, 12), (22, 32)], 1.1, "taper"), mix(q.sh, ink, 0.3), opacity=0.5)
    # ear: big, drooping down and back
    ear = smooth([(70, -80), (58, -74), (42, -56), (34, -30, "s"), (46, -38), (62, -56), (72, -68)], True)
    hg.add(ear, coat if not patches else patches)
    shade_in(hg, ear, ellipse_pts((50, -52), 6, 16, 16, 0.6), "#e8b4ac" if not demon else shade(coat))
    hg.ink(ear, q.sw * 0.9, ink)
    # horns
    hc = "#efe4cc" if not demon else "#d8cdb6"
    if horns == "cow":
        for base, mid, tip, w in (((64, -90), (58, -112), (48, -128), 8.0), ((80, -92), (86, -112), (82, -128), 6.5)):
            hn = brush([base, mid, tip], w, lambda t: 1 - 0.85 * t, n=12)
            hg.add(hn, vgrad((0, hc), (1, "#9a8a78")))
            hg.ink(hn, q.sw * 0.8, ink)
    elif horns == "nubs":
        for c in ((64, -88), (80, -90)):
            hg.add(ellipse(c, 4, 3), hc, ink, 1.0)
    elif horns == "bull":
        for base, mid, tip, w in (((62, -88), (26, -118), (36, -160), 15), ((84, -90), (112, -118), (104, -156), 12)):
            hn = brush([base, mid, tip], w, lambda t: 1 - 0.9 * t, n=16)
            hg.add(hn, vgrad((0, hc), (1, "#6a5a50")))
            hg.ink(hn, q.sw * 0.9, ink)
    # forehead tilak / ornaments
    if ornaments:
        hg.add(brush([(98, -80), (104, -62)], 4, "taper"), "#e0303a")
        bead_chain(hg, [(72, -90), (88, -84), (104, -80)], 2.2, GOLD)
        hg.add(circle((88, -84), 4), RUBY, GOLD_INK, 0.6)
        for (x, y) in ((50, -126), (82, -126)):
            hg.add(circle((x, y), 3.4), GOLD, GOLD_INK, 0.6)
    elif not demon:
        hg.add(circle((98, -74), 3.2), "#e0303a", ink, 0.5)
    # bell on a red cord
    if bell:
        cord = [(30, -50), (40, -10), (46, 22)]
        hg.add(brush(cord, 4.2, "flat", n=10), "#c8303a", ink, 0.6)
        bc = (48, 36)
        bl = smooth([(bc[0] - 4, bc[1] - 9), (bc[0] + 4, bc[1] - 9), (bc[0] + 9, bc[1] + 6), (bc[0] - 9, bc[1] + 6)], True)
        hg.add(bl, GOLD, GOLD_INK, 0.9)
        shade_in(hg, bl, halfplane((bc[0] + 2, bc[1] - 20), (bc[0] + 4, bc[1] + 20)), GOLD_SH)
        hg.ink(bl, 0.9, GOLD_INK)
        hg.add(circle((bc[0], bc[1] + 8), 2.6), "#6a4a20", GOLD_INK, 0.5)
        hg.add(brush([(bc[0] - 4, bc[1] - 4), (bc[0] - 5, bc[1] + 3)], 1.5, "taper", n=4), GOLD_HI)
    if ornaments:
        for i, p in enumerate(curve_pts([(16, -40), (28, -6), (38, 22)], 7)):
            flower(hg, p, 5.5, ("#fbf3e6", "#eea04a", "#d9506a")[i % 3], "#f2c84a", sw=0.5, ink=GOLD_INK)
    head.extend(hg.mapped(T))
    # eye layers
    ec, ew, eh = (90, -60), 28, 17
    if calf:
        ec, ew, eh = (90, -54), 30, 19
    layers = {"eyes": {}}
    for st in ("open", "half", "closed", "wide", "happy"):
        eg = Group()
        stt = {"half": "open", "wide": "open", "happy": "closed"}.get(st, st)
        animal_eye(eg, ec, ew * (1.1 if st == "wide" else 1), eh * (0.6 if st == "half" else 1.0), iris, stt,
                   glow=glow, ang=-0.12, ink=ink)
        if glow and stt == "open":
            eg.add(brush([(ec[0] - 16, ec[1] - 14), (ec[0] + 2, ec[1] - 8), (ec[0] + 14, ec[1] - 12)], 4, "taper"), ink)
        layers["eyes"][st] = eg.mapped(T)
    ch.set_layers(layers)
    return ch


@character("cow")
def cow():
    return build_cow("cow", "Cow", 1.0)


@character("cow_brown")
def cow_brown():
    return build_cow("cow_brown", "Brown cow", 0.97, coat="#c08a5e", coat_sh="#9a6a44", patches="#f2e8da",
                     muzzle="#e8c0b0")


@character("calf")
def calf():
    return build_cow("calf", "Calf", 0.62, coat="#f6efe4", horns="nubs", hump=False, calf=True, patches="#d8a878",
                     bell=True)


@character("surabhi")
def surabhi():
    return build_cow("surabhi", "Surabhi", 1.1, coat="#fbf6ec", coat_sh="#e6d6c0", ornaments=True,
                     iris=("#2a1a24", "#5a3a50", "#c08a9a"))


@character("vatsasura")
def vatsasura():
    return build_cow("vatsasura", "Vatsāsura", 0.66, coat="#5a4a58", coat_sh="#3e3242", horns="nubs", hump=False,
                     calf=True, glow="#e0302a", bell=False, muzzle="#8a6a72", ink="#2a1a22", demon=True)


@character("arista")
def arista():
    return build_cow("arista", "Ariṣṭāsura", 1.45, coat="#3a3040", coat_sh="#262030", horns="bull", hump=True,
                     glow="#e8402a", bell=False, muzzle="#6a5258", ink="#1e161c", demon=True)
