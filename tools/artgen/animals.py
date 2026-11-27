"""Quadrupeds (cows, calves, bull, horse, donkey, elephant) and creatures
(peacock, crane, serpents, python head)."""
import math
from geom import (Group, smooth, polyline, ellipse, circle, add, sub, mul, lerp, rot, norm, perp, dist, halfplane,
                  ellipse_pts, clip, vgrad, rgrad, curve_pts, frame, Aff)
from kit import brush, tube, lock, shade_in, ellipse_region, W_SIL, W_IN, bead_chain, band, flower, leaf, peacock_feather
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


def dress(g, path, coat, sh, ink, s=1.0, demon=None, seed=1, sw=2.0, fur_n=26, fur_ang=2.6, light_rim=True):
    """Texture + light for a coat: fur strokes, soft back highlight, ember rim for demons; re-inks."""
    from kit import fur
    fur(g, path, mix(sh, ink, 0.25), n=fur_n, length=16 * s, w=1.6 * s, ang=fur_ang, spread=0.35, seed=seed, op=0.55)
    fur(g, path, mix(coat, "#ffffff", 0.35), n=fur_n // 2, length=12 * s, w=1.3 * s, ang=fur_ang, spread=0.35,
        seed=seed + 11, op=0.45)
    if light_rim:
        g.rim(path, 6 * s, mix(coat, "#fff6e0", 0.55), 0.7)
    if demon:
        g.rim(path, 7 * s, demon, 0.55, side=(0.55, 0.83))
    g.ink(path, sw, ink)


class Quad:
    def __init__(self, cid, name, s=1.0, coat="#f4efe6", coat_sh=None, ink=INK, hoof="#5a4a44", kind="quadruped",
                 ember=None):
        self.ch = Character(cid, name, kind)
        self.s = s
        self.coat = coat
        self.sh = coat_sh or shade(coat, 0.84)
        self.ink = ink
        self.hoof = hoof
        self.sw = SW * (0.85 + 0.15 * s)
        self.ember = ember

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
        if self.ember and not far:
            g.rim(t["path"], 4 * s, self.ember, 0.5, side=(0.55, 0.83))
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
                g.add(ellipse((end[0] - r * 0.3 + r * 0.42 * i, -r * 0.16), r * 0.17, r * 0.12), "#efe6da", self.ink, 0.6)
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
    q = Quad(cid, name, s, coat, coat_sh, ink=ink, ember="#ff7a3a" if demon else None)
    S = s
    ch = q.ch
    hs = 1.25 if calf else 1.0  # calf: bigger head relative
    # ---------------- body
    body = ch.part("body", "", (0, 0), 0)
    hy_ = -298 if horns == "bull" else -272
    bpts = [(118, -236), (104, hy_ if hump else -248), (74, hy_ - 4 if hump else -248), (40, -250), (0, -240), (-80, -238),
            (-140, -248), (-172, -228), (-186, -192), (-178, -150), (-150, -126), (-90, -116), (0, -112), (70, -120),
            (112, -138), (138, -168), (142, -206)]
    if calf:
        bpts = [(118, -232), (90, -246), (40, -244), (-40, -240), (-120, -244), (-160, -226), (-172, -196), (-164, -162),
                (-140, -146), (-80, -138), (0, -132), (70, -138), (110, -152), (134, -174), (140, -206)]
    bp = smooth(_P(bpts, S), True)
    _fill(body, bp, coat, q.sh, ellipse_region((10 * S, -40 * S), 230 * S, 120 * S, n=40), ink=ink, sw=q.sw)
    if demon:
        dress(body, bp, coat, q.sh, ink, S, demon=q.ember, seed=5, sw=q.sw, fur_n=40)
        for pts in ([(60, -246), (30, -200), (44, -150)], [(-120, -232), (-150, -190), (-130, -146)], [(-20, -238), (-30, -200)]):
            body.add(brush(_P(pts, S), 2.4 * S, "taper"), mix(q.sh, ink, 0.4), opacity=0.7)
    else:
        body.rim(bp, 5 * S, "#ffffff", 0.6)
        body.ink(bp, q.sw, ink)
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
    if demon:
        from kit import fur as _fur
        _fur(hg, head_path, mix(q.sh, ink, 0.3), n=16, length=12, w=1.4, ang=2.2, spread=0.4, seed=9, op=0.6)
        hg.rim(head_path, 5, q.ember, 0.5, side=(0.55, 0.83))
        # flared, steaming nostrils
        for i in range(3):
            p0 = (136 + i * 8, -8 + i * 5)
            hg.add(brush([p0, (p0[0] + 16, p0[1] - 10), (p0[0] + 30, p0[1] - 4)], 4 - i, "taper", n=8), "#e8e0e8", opacity=0.55)
    else:
        hg.rim(head_path, 4, "#ffffff", 0.6)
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
        for base, mid, tip, w in (((62, -88), (14, -112), (34, -172), 22), ((84, -90), (122, -114), (108, -166), 18)):
            hn = brush([base, mid, tip], w, lambda t: 1 - 0.92 * t, n=18)
            hg.add(hn, vgrad((0, "#f4ead4"), (0.6, hc), (1, "#4a3a34")))
            for t_ in (0.12, 0.22, 0.32):
                p_ = lerp(base, mid, t_ * 2)
                hg.add(brush([add(p_, (-w * 0.4, 0)), add(p_, (w * 0.4, -2))], 1.6, "taper", n=4), "#8a7a68", opacity=0.8)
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
            eg.add(ellipse(ec, ew * 0.95, eh * 1.25, -0.12), glow, opacity=0.22)
            eg.add(brush([(ec[0] - 18, ec[1] - 16), (ec[0] + 2, ec[1] - 9), (ec[0] + 16, ec[1] - 14)], 5, "taper"), ink)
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


# ----------------------------------------------------------------- equines
def build_equine(cid, name, s=1.0, kind="horse", coat="#4a3a4a", coat_sh=None, mane="#1a1014", mane_tip="#c8302a",
                 glow="#e8402a", belly=None, ink="#1e161c"):
    q = Quad(cid, name, s, coat, coat_sh, ink=ink, hoof="#2a2224", ember="#ff7a3a")
    S = s
    ch = q.ch
    body = ch.part("body", "", (0, 0), 0)
    if kind == "horse":
        bpts = [(120, -250), (60, -262), (-20, -252), (-100, -262), (-150, -250), (-170, -222), (-168, -186), (-146, -160),
                (-80, -150), (0, -146), (70, -150), (112, -166), (138, -196), (140, -232)]
        legs_y = -170
    else:
        bpts = [(110, -214), (50, -222), (-20, -214), (-100, -220), (-140, -208), (-156, -182), (-152, -150), (-130, -128),
                (-70, -118), (0, -114), (60, -120), (100, -136), (124, -162), (128, -196)]
        legs_y = -140
    bp = smooth(_P(bpts, S), True)
    _fill(body, bp, coat, q.sh, ellipse_region((0, -40 * S), 230 * S, 110 * S if kind == "horse" else 85 * S, n=40),
          ink=ink, sw=q.sw)
    if belly:
        pp = clip(ellipse_pts((-10 * S, (legs_y + 18) * S), 120 * S, 24 * S, 30), bp.poly(8))
        body.add(pp, belly, opacity=0.9)
        body.ink(bp, q.sw, ink)
    body.add(brush(_P([(80, -240), (60, -200), (70, -168)], S), 1.4 * S, "taper"), mix(q.sh, ink, 0.35), opacity=0.6)
    body.add(brush(_P([(-120, -248), (-150, -224)], S), 1.4 * S, "taper"), mix(q.sh, ink, 0.35), opacity=0.5)
    for pts in ([(96, -244), (70, -206), (88, -170)], [(-110, -246), (-140, -206), (-120, -170)], [(-30, -250), (-10, -200)]):
        body.add(brush(_P(pts, S), 2.6 * S, "taper"), mix(q.sh, ink, 0.4), opacity=0.7)
    if kind == "donkey":
        body.add(brush(_P([(70, -216), (30, -212), (-60, -210)], S), 6 * S, "taper"), mane, opacity=0.7)
        body.add(brush(_P([(60, -214), (64, -180)], S), 5 * S, "taper"), mane, opacity=0.6)
    dress(body, bp, coat, q.sh, ink, S, demon=q.ember, seed=8, sw=q.sw, fur_n=34, fur_ang=2.8)
    ly = 1.0 if kind == "horse" else 0.82
    q.leg("leg_fb", [(78, legs_y + 4), (86, -96 * ly), (88, -30 * ly), (90, -8)], [17, 9, 7.5, 8], -2, far=True, top_ink_from=0)
    q.leg("leg_bb", [(-112, legs_y - 6), (-104, -120 * ly), (-128, -70 * ly), (-122, -28 * ly), (-120, -8)],
          [24, 14, 8.5, 7.5, 8], -2, far=True, top_ink_from=0)
    q.leg("leg_ff", [(102, legs_y + 2), (106, -96 * ly), (108, -30 * ly), (110, -8)], [18, 9.5, 8, 8.5], -1, top_ink_from=0)
    q.leg("leg_bf", [(-134, legs_y - 4), (-124, -120 * ly), (-150, -70 * ly), (-144, -28 * ly), (-142, -8)],
          [26, 15, 9, 8, 8.5], -1, top_ink_from=0)
    # tail: long hair
    tail = ch.part("tail", "body", ((-160 if kind == "horse" else -150) * S, (-232 if kind == "horse" else -196) * S), -1)
    tr = tail and None
    tp0 = (-160 if kind == "horse" else -150, -232 if kind == "horse" else -196)
    if kind == "horse":
        locks = [[tp0, (-196, -214), (-226, -170), (-236, -110), (-220, -70)], [tp0, (-190, -200), (-200, -140), (-188, -84)],
                 [tp0, (-180, -196), (-176, -140), (-166, -96)], [tp0, (-200, -226), (-246, -206), (-262, -160)],
                 [tp0, (-186, -210), (-214, -150), (-206, -100)]]
        for i, L in enumerate(locks):
            lp = brush(_P(L, S), (18 - i) * S, lambda t: (1 - t ** 1.4) * 0.9 + 0.1, n=22)
            tail.add(lp, vgrad((0, mane), (0.55, mane), (1, mane_tip)), ink, q.sw * 0.8)
            tail.add(brush(_P(L[1:-1], S), 2 * S, "taper", n=10), mix(mane, "#ffffff", 0.25), opacity=0.6)
    else:
        tl = brush(_P([tp0, (-164, -170), (-166, -130)], S), 5 * S, "flat", n=12)
        tail.add(tl, coat, ink, q.sw * 0.8)
        tf = smooth(_P([(-170, -136), (-160, -136), (-158, -110), (-166, -96, "s"), (-174, -110)], S), True)
        tail.add(tf, mane, ink, q.sw * 0.8)
    # head + neck
    pv = (112 * S, (-226 if kind == "horse" else -192) * S)
    head = ch.part("head", "body", pv, 2)
    T = frame(pv, S)
    hg = Group()
    if kind == "horse":
        hp = [(-30, -30), (10, -90), (50, -142), (74, -160), (96, -152), (120, -118), (148, -84), (160, -66), (156, -50),
              (138, -46), (116, -60), (98, -70), (76, -40), (44, 10), (14, 40), (-20, 30)]
        ears = [[(72, -156), (70, -186), (84, -160)], [(82, -154), (86, -182), (94, -152)]]
        ec = (102, -124)
        mz = [(130, -86), (158, -78), (160, -52), (138, -46), (126, -60)]
    else:
        hp = [(-26, -24), (12, -64), (46, -100), (70, -112), (90, -104), (114, -74), (138, -46), (146, -28), (140, -14),
              (122, -12), (104, -24), (88, -30), (66, -10), (36, 20), (10, 34), (-20, 24)]
        ears = [[(60, -110), (36, -178), (74, -116)], [(72, -110), (62, -176), (86, -108)]]
        ec = (92, -82)
        mz = [(116, -48), (142, -42), (146, -20), (124, -12), (110, -26)]
    hpath = smooth(hp, True)
    hg.add(hpath, coat)
    shade_in(hg, hpath, ellipse_pts((40, 40), 70, 50, 30), q.sh)
    mzp = clip(smooth(mz, True).poly(8), hpath.poly(8))
    hg.add(mzp, belly or mix(coat, "#000", 0.25))
    poly = hpath.poly(8)
    i0 = min(range(len(poly)), key=lambda i: dist(poly[i], hp[1]))
    i1 = min(range(len(poly)), key=lambda i: dist(poly[i], hp[-2]))
    from kit import fur as _fur
    _fur(hg, hpath, mix(q.sh, ink, 0.3), n=14, length=12, w=1.4, ang=2.4, spread=0.4, seed=4, op=0.55)
    hg.rim(hpath, 5, mix(coat, "#fff6e0", 0.5), 0.6)
    hg.rim(hpath, 5, q.ember, 0.5, side=(0.55, 0.83))
    hg.ink(smooth(poly[i0:i1 + 1], False), q.sw, ink, out=(80, -60))
    nost = (mz[1][0] - 6, mz[1][1] + 8)
    hg.add(ellipse(nost, 4, 2.6, 0.5), mix(coat, "#000", 0.6))
    hg.add(brush([(mz[3][0] + 4, mz[3][1] - 4), (mz[3][0] - 10, mz[3][1] - 8)], 1.5, "taper"), ink, opacity=0.7)
    for e in ears:
        ep = smooth([(e[0][0], e[0][1]), (e[1][0], e[1][1], "s"), (e[2][0], e[2][1])], True)
        hg.add(ep, coat, ink, q.sw * 0.9)
        hg.add(brush([lerp(e[0], e[2], 0.5), lerp(lerp(e[0], e[2], 0.5), e[1], 0.7)], 3, "taper", n=6), mix(coat, "#e8a0a0", 0.4))
    # mane
    mane_pts = [(-24, -36), (4, -80), (36, -124), (64, -152)] if kind == "horse" else [(-18, -30), (14, -62), (44, -96), (64, -108)]
    for i, p in enumerate(mane_pts + [lerp(mane_pts[j], mane_pts[j + 1], 0.5) for j in range(len(mane_pts) - 1)]):
        if kind == "horse":
            for jj, (dx_, dy_, ww) in enumerate(((-84, 18, 34), (-56, 50, 26))):
                tip = add(p, (dx_ - 12 * (i % 3), dy_ + 14 * (i % 2)))
                mid = add(lerp(p, tip, 0.5), (8, -18 if jj == 0 else -6))
                tip2 = add(tip, (-14, 16))
                lk = brush([p, mid, tip, tip2], ww, lambda t: (1 - t ** 1.3), n=16)
                hg.add(lk, vgrad((0, mane), (0.5, mane), (1, mane_tip)), ink, q.sw * 0.8)
                hg.add(brush([lerp(p, mid, 0.4), mid, tip], 2.2, "taper", n=8), mix(mane, "#ffffff", 0.3), opacity=0.55)
        else:
            tip = add(p, (-14, -18))
            hg.add(brush([p, tip], 9, "head", n=6), mane, ink, q.sw * 0.6)
    if kind == "horse":
        for fl_pts in ([(70, -160), (98, -170), (112, -138)], [(74, -158), (106, -160), (110, -124)]):
            fl = brush(fl_pts, 16, lambda t: 1 - t, n=10)
            hg.add(fl, vgrad((0, mane), (1, mane_tip)), ink, q.sw * 0.7)
        for i in range(3):
            p0 = (166 + i * 6, -60 + i * 6)
            hg.add(brush([p0, (p0[0] + 18, p0[1] - 8), (p0[0] + 32, p0[1] + 2)], 5 - i, "taper", n=8), "#f0e8f0", opacity=0.5)
    else:
        for i in range(4):
            x = 124 + i * 5
            hg.add(smooth([(x, -15), (x + 4, -15), (x + 2, -7, "s")], True), "#f4ecd8", ink, 0.6)
    head.extend(hg.mapped(T))
    layers = {"eyes": {}}
    for st in ("open", "half", "closed", "wide", "happy"):
        eg = Group()
        stt = {"half": "open", "wide": "open", "happy": "closed"}.get(st, st)
        animal_eye(eg, ec, 24, 15 * (0.6 if st == "half" else 1), state=stt, glow=glow, ang=-0.35, ink=ink, lashes=False)
        if glow and stt == "open":
            eg.add(ellipse(ec, 26, 18, -0.35), glow, opacity=0.22)
            eg.add(brush([(ec[0] - 16, ec[1] - 6), (ec[0], ec[1] - 12), (ec[0] + 14, ec[1] - 20)], 4.5, "taper"), ink)
        layers["eyes"][st] = eg.mapped(T)
    ch.set_layers(layers)
    return ch


@character("kesi")
def kesi():
    return build_equine("kesi", "Keśī (horse demon)", 1.55, "horse", coat="#5a4a64", coat_sh="#3e3248",
                        mane="#1a0e14", mane_tip="#ff6a2a")


@character("dhenuka")
def dhenuka():
    return build_equine("dhenuka", "Dhenukāsura (donkey demon)", 1.3, "donkey", coat="#7a6e72", coat_sh="#5a5054",
                        mane="#2a2224", mane_tip="#2a2224", belly="#c8beb8", ink="#2a1e22")


# ----------------------------------------------------------------- elephant
@character("kuvalayapida")
def kuvalayapida():
    from kit import scales, fur, tube as _tube
    S = 1.0
    coat, sh, ink = "#7e7a8c", "#5e5a70", "#22202c"
    steel, steel_sh = "#8a9ab0", "#5a6a84"
    q = Quad("kuvalayapida", "Kuvalayāpīḍa", S, coat, sh, ink=ink, hoof=coat, ember="#ff7a3a")
    ch = q.ch
    ch.precision = 0
    body = ch.part("body", "", (0, 0), 0)
    bp = smooth([(150, -330), (80, -396), (-40, -404), (-150, -374), (-210, -300), (-214, -220), (-180, -170),
                 (-60, -150), (60, -156), (140, -190), (170, -260)], True)
    _fill(body, bp, coat, sh, ellipse_region((0, -60), 260, 150, n=40), ink=ink, sw=3.2)
    dress(body, bp, coat, sh, ink, 1.6, demon="#ff7a3a", seed=13, sw=3.2, fur_n=20)
    # war caparison + scale-mail armour + gold trims and bells
    cp = smooth([(118, -368), (-130, -380), (-168, -250), (-20, -222), (118, -246)], True)
    body.add(cp, vgrad((0, "#c02a3e"), (1, "#7a1a2a")))
    arm = smooth([(100, -360), (-110, -370), (-140, -280), (-20, -262), (100, -276)], True)
    body.add(arm, vgrad((0, light(steel, 0.25)), (0.5, steel), (1, steel_sh)))
    scales(body, arm, "#3a4a64", size=22, op=0.55, w=1.8, hi="#e8f0ff")
    body.ink(arm, 2.4, ink)
    for pts in ([(100, -360), (-110, -370)], [(-140, -280), (-20, -262), (100, -276)]):
        body.add(brush(pts, 9, "flat"), GOLD, GOLD_INK, 0.8)
    body.add(brush([(-168, -250), (-20, -222), (118, -246)], 12, "flat"), GOLD, GOLD_INK, 0.9)
    for i in range(10):
        x = -156 + i * 29
        y = -238 + abs(x + 20) * 0.08
        body.add(brush([(x, y), (x, y + 16)], 2, "flat", n=3), GOLD_SH)
        body.add(circle((x, y + 20), 5), GOLD, GOLD_INK, 0.7)
    for i in range(4):
        c = (-70 + i * 50, -316)
        body.add(circle(c, 11), GOLD, GOLD_INK, 0.8)
        body.add(circle(c, 5), RUBY)
    body.ink(cp, 3.0, ink)
    for nm, pts, z, far in (("leg_fb", [(70, -200), (74, -90), (76, -2)], -2, True), ("leg_bb", [(-130, -200), (-126, -90), (-124, -2)], -2, True),
                            ("leg_ff", [(110, -200), (112, -90), (114, -2)], -1, False), ("leg_bf", [(-170, -200), (-164, -90), (-162, -2)], -1, False)):
        lg = q.leg(nm, pts, [44, 38, 36], z, far=far, foot="pad", top_ink_from=0)
        x = pts[1][0]
        mc = steel if not far else q.back(steel)
        # greave plate + gold anklet with bells
        gp = smooth([(x - 32, -150), (x + 32, -150), (x + 30, -80), (x, -66, "s"), (x - 30, -80)], True)
        lg.add(gp, vgrad((0, light(mc, 0.2)), (1, shade(mc, 0.8))), ink, 2.2)
        lg.add(brush([(x - 32, -148), (x + 32, -148)], 6, "flat"), GOLD, GOLD_INK, 0.6)
        lg.add(circle((x, -112), 6), GOLD, GOLD_INK, 0.6)
        lg.add(brush([(x - 38, -34), (x + 38, -30)], 8, "flat"), GOLD, GOLD_INK, 0.7)
        for j in range(5):
            lg.add(circle((x - 28 + j * 14, -20), 4), GOLD, GOLD_INK, 0.6)
    q.tail([(-208, -300), (-226, -250), (-228, -200)], 6, z=-1)
    pv = (150, -290)
    head = ch.part("head", "body", pv, 2)
    T = frame(pv, 1.0)
    hg = Group()
    hp = smooth([(-40, -100), (30, -146), (100, -118), (136, -60), (140, 10), (110, 60), (60, 70), (10, 56), (-40, 30)], True)
    hg.add(hp, vgrad((0, light(coat, 0.12)), (1, coat)))
    shade_in(hg, hp, halfplane((150, 200), (120, -200)), sh)
    fur(hg, hp, mix(sh, ink, 0.3), n=12, length=16, w=1.6, ang=2.0, seed=2, op=0.55)
    hg.rim(hp, 6, "#c8c4d8", 0.6)
    hg.ink(hp, 3.2, ink)
    # trunk
    tr = _tube([(112, 10), (134, 100), (142, 190), (150, 252), (180, 276), (198, 256)], [44, 34, 26, 18, 12, 7])
    hg.add(tr["path"], vgrad((0, coat), (1, sh)))
    shade_in(hg, tr["path"], halfplane((150, -50), (170, 300)), sh)
    for i in range(3, len(tr["left"]) - 4, 2):
        hg.add(brush([tr["left"][i], tr["center"][i], tr["right"][i]], 1.8, "taper", n=5), mix(sh, ink, 0.4), opacity=0.7)
    hg.rim(tr["path"], 5, "#c8c4d8", 0.5)
    hg.ink(tr["path"], 3.0, ink)
    for t_ in (0.35, 0.55):
        i = int(len(tr["center"]) * t_)
        band(hg, tr["left"][i], tr["right"][i], 8, GOLD, sag=0.15)
    # tusk with gold rings and a steel blade cap
    tk = brush([(80, 50), (130, 96), (190, 96), (222, 62)], 18, lambda t: 1 - 0.75 * t, n=18)
    hg.add(tk, vgrad((0, "#fffaee"), (1, "#d8ccb0")), ink, 2.6)
    for p_ in ((128, 94), (160, 100)):
        hg.add(ellipse(p_, 6, 11, 0.3), GOLD, GOLD_INK, 0.8)
    hg.add(smooth([(204, 80), (232, 52), (240, 30, "s"), (216, 64)], True), "#d8e0ec", ink, 2)
    # ear
    ear = smooth([(10, -96), (-60, -118), (-110, -50), (-96, 60), (-44, 86), (12, 40)], True)
    hg.add(ear, vgrad((0, coat), (1, sh)))
    shade_in(hg, ear, ellipse_region((-50, 0), 40, 60), "#b08a9a")
    hg.ink(ear, 3.0, ink)
    hg.add(brush([(-104, -48), (-92, 58), (-44, 84)], 6, "flat", n=12), GOLD, GOLD_INK, 0.6)
    hg.add(brush([(-20, -80), (-70, -40), (-60, 30)], 2.4, "taper"), mix(sh, ink, 0.4), opacity=0.7)
    # armoured head plate with spike and plume
    pl = smooth([(20, -140), (100, -116), (132, -62), (138, 20), (126, 70), (112, 20), (96, -50), (40, -96)], True)
    hg.add(pl, vgrad((0, light(steel, 0.3)), (0.5, steel), (1, steel_sh)))
    hg.ink(pl, 2.6, ink)
    hg.add(brush([(20, -140), (100, -116), (132, -62), (138, 20), (126, 70)], 7, "flat", n=20), GOLD, GOLD_INK, 0.7)
    for p_ in ((60, -110), (100, -80), (118, -30), (124, 20)):
        hg.add(circle(p_, 5), GOLD, GOLD_INK, 0.6)
    hg.add(ellipse((96, -70), 12, 15), RUBY, GOLD_INK, 0.8)
    sp = smooth([(36, -136), (52, -140), (40, -200, "s")], True)
    hg.add(sp, "#d8e0ec", ink, 2)
    for tip in ((-10, -230), (10, -240), (-30, -210)):
        hg.add(lock((40, -150), tip, 18, 0.2, curl=0.4), vgrad((0, "#e04a3a"), (1, "#8a1a2a")), ink, 1.6)
    head.extend(hg.mapped(T))
    layers = {"eyes": {}}
    for st in ("open", "half", "closed", "wide", "happy"):
        eg = Group()
        stt = {"half": "open", "wide": "open", "happy": "closed"}.get(st, st)
        animal_eye(eg, (70, -30), 20, 11 * (0.6 if st == "half" else 1), state=stt, glow="#e8402a", ink=ink, lashes=False)
        if stt == "open":
            eg.add(ellipse((70, -30), 26, 18), "#ff5a2a", opacity=0.2)
            eg.add(brush([(50, -46), (72, -40), (92, -50)], 5, "taper"), ink)
        layers["eyes"][st] = eg.mapped(T)
    ch.set_layers(layers)
    return ch


# ----------------------------------------------------------------- creatures
@character("peacock")
def peacock():
    ch = Character("peacock", "Peacock", "creature")
    ink = "#1e2a3a"
    blue, blue_sh = "#2a5ab8", "#1e3e8a"
    body = ch.part("body", "", (0, 0), 0)
    bp = smooth([(40, -110), (20, -128), (-20, -120), (-50, -96), (-56, -70), (-30, -56), (10, -58), (36, -76)], True)
    body.add(bp, vgrad((0, "#3a7ad0"), (1, blue)))
    shade_in(body, bp, ellipse_region((10, -40), 60, 30), blue_sh)
    body.ink(bp, 1.8, ink)
    # wing (brown-barred)
    wg = ch.part("wing_f", "body", (10, -100), 1)
    wp = smooth([(14, -104), (-10, -110), (-52, -94), (-70, -76), (-40, -70), (0, -78)], True)
    wg.add(wp, "#c8a870")
    for i in range(4):
        wg.add(brush([(-6 - i * 14, -104 + i * 2), (-14 - i * 14, -76)], 2.2, "taper", n=6), "#5a4a3a", opacity=0.7)
    shade_in(wg, wp, halfplane((-80, -78), (40, -86)), "#a08050")
    wg.ink(wp, 1.6, ink)
    # train (tail) trailing behind on the ground
    tail = ch.part("tail", "body", (-46, -84), -1)
    tr = smooth([(-40, -96), (-120, -90), (-210, -60), (-250, -22), (-236, -6), (-150, -16), (-60, -56)], True)
    tail.add(tr, vgrad((0, "#3a8a5a"), (1, "#2a6a48"), x1=1, y1=0, x2=0, y2=0))
    shade_in(tail, tr, halfplane((-260, -14), (0, -60)), "#245a3e")
    tail.ink(tr, 1.8, ink)
    for i in range(14):
        t = i / 13
        x = -70 - 170 * t + (8 if i % 2 else -6)
        y = -78 + 64 * t - (6 if i % 2 else 0)
        c = (x, y)
        tail.add(ellipse(c, 7, 5.5, 0.4), "#c8a040")
        tail.add(ellipse(c, 5.2, 4.2, 0.4), "#2fae9a")
        tail.add(ellipse(add(c, (0.5, 0)), 3.4, 2.8, 0.4), "#1d4fb0")
        tail.add(ellipse(add(c, (0.8, 0)), 1.8, 1.6, 0.4), "#122a66")
    for i in range(10):
        a = (-50 - i * 18, -86 + i * 5)
        tail.add(brush([a, add(a, (-24, 8))], 1.2, "taper", n=4), "#9bc94a", opacity=0.7)
    # legs
    for nm, x, z, col in (("leg_b", 0, -1, "#8a7a6a"), ("leg_f", 14, 1, "#a8988a")):
        lg = ch.part(nm, "body", (x, -64), z)
        lg.add(brush([(x, -64), (x + 2, -30), (x - 2, -4)], 4, "flat", n=6), col, ink, 1.2)
        lg.add(brush([(x - 2, -3), (x + 12, -2)], 2.4, "flat", n=4), col, ink, 0.9)
        lg.add(brush([(x - 2, -3), (x - 10, -1)], 2, "flat", n=4), col, ink, 0.9)
    # neck + head
    head = ch.part("head", "body", (24, -112), 2)
    nk = smooth([(14, -110), (22, -150), (28, -176), (40, -186), (52, -180), (48, -168), (40, -150), (40, -116)], True)
    head.add(nk, vgrad((0, "#3a7ad0"), (1, blue)))
    shade_in(head, nk, halfplane((40, -200), (46, -100)), blue_sh)
    head.ink(nk, 1.8, ink)
    head.add(smooth([(50, -180), (62, -176, "s"), (50, -172)], True), "#d8c8a8", ink, 1.0)
    head.add(brush([(30, -180), (44, -178)], 1.4, "taper", n=4), "#ffffff")
    for i in range(5):
        base = (36 + i * 2, -184)
        tip = (28 + i * 5, -208)
        head.add(brush([base, tip], 0.9, "flat", n=3), "#2a5ab8")
        head.add(ellipse(tip, 2.2, 1.8), "#2fae9a", ink, 0.5)
    layers = {"eyes": {}}
    for st in ("open", "half", "closed", "wide", "happy"):
        eg = Group()
        if st in ("closed", "happy"):
            eg.add(brush([(38, -178), (44, -176)], 1.4, "taper", n=4), ink)
        else:
            eg.add(circle((41, -178), 2.4 if st != "half" else 1.6), "#1a1414")
            eg.add(circle((40.3, -178.8), 0.8), "#ffffff")
        layers["eyes"][st] = eg
    ch.set_layers(layers)
    return ch


def _scallop_rows(g, path, col, edge, size, rows, y0, dy, x_step=None, op=1.0, ink=None, sw=1.4):
    """Rows of rounded feather tips inside a shape (coverts)."""
    from kit import inside
    poly = path.poly(8)
    xs = [p[0] for p in poly]
    x_step = x_step or size * 1.4
    for r_ in range(rows):
        y = y0 + r_ * dy
        x = min(xs) + (x_step * 0.5 if r_ % 2 else 0)
        while x < max(xs):
            c = (x, y)
            if inside(c, poly) and inside((x - size * 0.7, y), poly) and inside((x + size * 0.7, y), poly):
                arc = [(x - size * 0.7, y - size * 0.2), (x - size * 0.45, y + size * 0.35), (x, y + size * 0.5),
                       (x + size * 0.45, y + size * 0.35), (x + size * 0.7, y - size * 0.2)]
                g.add(brush(arc, sw * 1.2, "taper", n=8), edge, opacity=op)
            x += x_step


@character("bakasura")
def bakasura():
    from kit import fur, lock
    ch = Character("bakasura", "Bakāsura (crane demon)", "creature")
    ch.precision = 0
    ink = "#1e1a22"
    w, wsh = "#ece8f0", "#b4abc4"
    dark = "#2a2632"
    edge = mix(wsh, ink, 0.35)
    body = ch.part("body", "", (0, 0), 0)
    # drooping bustle plumes at the tail
    for i, (tip, wd) in enumerate((((-360, -370), 40), ((-330, -340), 38), ((-290, -330), 34), ((-380, -420), 30))):
        pl = lock((-170, -505), tip, wd, 0.12 + 0.04 * i, curl=0.4)
        body.add(pl, vgrad((0, "#8a8698"), (1, dark)), ink, 2.2)
    bp = smooth([(120, -560), (40, -600), (-100, -590), (-220, -520), (-260, -470), (-160, -440), (-20, -430),
                 (90, -470)], True)
    _fill(body, bp, w, wsh, ellipse_region((-40, -380), 260, 110), ink=ink, sw=3.0)
    _scallop_rows(body, bp, w, edge, 26, 3, -520, 28)
    fur(body, bp, edge, n=14, length=26, w=2.2, ang=2.0, spread=0.3, seed=3, op=0.6)
    body.rim(bp, 10, "#ffffff", 0.8)
    body.ink(bp, 3.0, ink)
    # legs (long, scaly, black talons)
    for nm, x, z, col in (("leg_b", -40, -2, "#7a3434"), ("leg_f", 0, 1, "#b04a42")):
        lg = ch.part(nm, "body", (x, -450), z)
        lg.add(brush([(x, -450), (x + 10, -260), (x - 8, -30)], 15, "flat", n=10), vgrad((0, light(col, 0.15)), (1, col)), ink, 2.4)
        for yy in range(-420, -40, 26):
            xx = x + 10 * (1 - abs(yy + 260) / 190) - 2
            lg.add(brush([(xx - 6, yy), (xx + 6, yy + 3)], 1.6, "taper", n=4), shade(col, 0.6), opacity=0.8)
        lg.add(circle((x + 10, -260), 12), col, ink, 2.2)
        for dx, dy in ((74, 0), (-52, 4), (34, 6)):
            tip = (x - 8 + dx, dy - 6)
            lg.add(brush([(x - 8, -24), tip], 10, "head", n=6), col, ink, 2)
            hook = brush([tip, add(tip, (12 if dx > 0 else -12, 4)), add(tip, (16 if dx > 0 else -16, 14))], 5, "head", n=6)
            lg.add(hook, "#1a1418", ink, 1)
    # wings: coverts + dark-tipped primaries
    for nm, z, col, dx, dy in (("wing_b", -3, mix(w, "#5a5a6a", 0.35), 40, -40), ("wing_f", 2, w, 0, 0)):
        wg = ch.part(nm, "body", (40 + dx, -560 + dy), z)
        P = lambda x, y: (x + dx, y + dy)
        lead = [P(50, -560), P(0, -700), P(-90, -800), P(-230, -850), P(-360, -840)]
        trail = [P(-380, -800), P(-330, -740), P(-300, -680), P(-250, -620), P(-180, -570), P(-90, -520)]
        for i, (fx, fy) in enumerate(trail[:-1]):
            ang = 2.0 + i * 0.12
            c0 = (fx - 10, fy + 14)
            fe = ellipse(c0, 70, 22, ang)
            wg.add(fe, vgrad((0, col), (1, shade(col, 0.85))))
            tipc = add(c0, (math.cos(ang) * 44, math.sin(ang) * 44))
            tp_ = clip(ellipse_pts(tipc, 32, 18, 20, ang), fe.poly(8))
            if len(tp_) > 2:
                wg.add(tp_, dark)
            wg.add(brush([c0, tipc], 1.6, "taper", n=4), edge, opacity=0.8)
            wg.ink(fe, 2.2, ink)
        wp = smooth(lead + trail, True)
        wg.add(wp, vgrad((0, light(col, 0.1)), (1, col)))
        shade_in(wg, wp, halfplane(P(-420, -700), P(80, -520)), shade(col, 0.84))
        _scallop_rows(wg, wp, col, edge, 30, 4, -800 + dy, 40)
        wg.rim(wp, 9, "#ffffff", 0.75)
        wg.ink(wp, 3.0, ink)
    # neck with ruff, head with swept crest, long serrated beak
    head = ch.part("head", "body", (100, -540), 3)
    for i, (r0, t0, wd) in enumerate((((150, -610), (60, -640), 30), ((160, -650), (80, -700), 28), ((170, -690), (100, -760), 26),
                                       ((175, -600), (240, -590), 26), ((180, -640), (250, -650), 24))):
        head.add(lock(r0, t0, wd, 0.1 * (1 if i % 2 else -1), curl=0.3), vgrad((0, w), (1, wsh)), ink, 2.0)
    nk = smooth([(70, -560), (130, -660), (150, -760), (190, -830), (250, -856), (296, -826), (276, -790), (222, -782),
                 (192, -720), (172, -600), (150, -500)], True)
    head.add(nk, vgrad((0, light(w, 0.2)), (1, w)))
    shade_in(head, nk, halfplane((160, -900), (230, -480)), wsh)
    fur(head, nk, edge, n=16, length=20, w=1.8, ang=2.3, spread=0.3, seed=7, op=0.6)
    head.rim(nk, 7, "#ffffff", 0.8)
    head.ink(nk, 3.0, ink)
    for tip in ((120, -930), (100, -890), (140, -960)):
        head.add(lock((240, -846), tip, 14, 0.18, curl=0.5), vgrad((0, w), (1, "#6a6478")), ink, 1.6)
    head.add(ellipse((240, -848), 30, 15, -0.3), "#d8303a", ink, 2.0)
    head.add(brush([(200, -822), (240, -826), (280, -822)], 9, "taper"), dark, opacity=0.85)
    beak = smooth([(268, -836), (420, -824), (512, -812, "s"), (420, -810), (280, -806)], True)
    head.add(beak, vgrad((0, "#f0cc50"), (1, "#b07a18")), ink, 2.4)
    for i in range(7):
        x = 300 + i * 26
        head.add(smooth([(x, -809), (x + 12, -809), (x + 5, -798, "s")], True), "#fbf2d8", ink, 1.2)
    head.add(brush([(440, -820), (512, -812)], 8, "out", n=6), "#5a3a10", opacity=0.8)
    head.add(brush([(290, -830), (420, -822)], 3, "taper", n=6), "#fff3b0", opacity=0.8)
    jaw = ch.part("jaw", "head", (280, -808), 4)
    jw = smooth([(278, -810), (400, -804), (494, -800, "s"), (400, -792), (282, -794)], True)
    jaw.add(jw, vgrad((0, "#d8a838"), (1, "#a8701a")), ink, 2.2)
    for i in range(6):
        x = 312 + i * 26
        jaw.add(smooth([(x, -805), (x + 11, -805), (x + 5, -815, "s")], True), "#fbf2d8", ink, 1.1)
    layers = {"eyes": {}}
    for st in ("open", "half", "closed", "wide", "happy"):
        eg = Group()
        stt = {"half": "open", "wide": "open", "happy": "closed"}.get(st, st)
        animal_eye(eg, (248, -832), 30, 17 * (0.6 if st == "half" else 1), state=stt, glow="#e8402a", ang=0.1, ink=ink,
                   lashes=False)
        if stt == "open":
            eg.add(ellipse((248, -832), 40, 26), "#ff6a3a", opacity=0.18)
            eg.add(brush([(218, -856), (250, -846), (284, -858)], 7, "taper"), ink)
        layers["eyes"][st] = eg
    ch.set_layers(layers)
    return ch


@character("aghasura_head")
def aghasura_head():
    from kit import scales, fur
    ch = Character("aghasura_head", "Aghāsura (python head)", "creature")
    ch.precision = 0
    ink = "#121a10"
    g0, gsh, ghi, belly = "#5a7a3e", "#3a5428", "#9ab868", "#d8c890"
    head = ch.part("head", "", (0, 0), 0)
    # ---- the cave: mouth interior (drawn first, behind both jaws)
    cave = smooth([(-300, -250), (-60, -420), (260, -470), (580, -470), (600, -280), (590, -70), (300, -40), (-100, -60),
                   (-320, -120)], True)
    head.add(cave, rgrad((0, "#050304"), (0.45, "#2a0a10"), (1, "#7a2028"), cx=0.18, cy=0.55, r=0.75))
    for i in range(6):  # palate ridges, like the ribs of a cavern
        x = -120 + i * 110
        head.add(brush([(x, -400 + i * 4), (x + 40, -300), (x + 20, -200)], 10, "taper", n=8), "#4a1218", opacity=0.6)
    head.add(ellipse((-120, -190), 120, 80), "#000000", opacity=0.55)
    # ---- upper head (skull + upper jaw)
    up = smooth([(-470, 0), (-480, -260), (-330, -500), (-60, -640), (240, -660), (470, -600), (640, -540), (690, -500),
                 (660, -462), (560, -468), (300, -456), (40, -420), (-200, -320), (-300, -240), (-340, -80), (-330, 0)], True)
    head.add(up, vgrad((0, light(g0, 0.15)), (0.5, g0), (1, gsh)))
    shade_in(head, up, halfplane((700, -470), (-500, -200)), gsh)
    for (cx, cy, r) in [(-300, -360, 70), (-80, -520, 80), (180, -570, 66), (400, -560, 50), (-380, -160, 56), (60, -470, 40)]:
        pp = clip(ellipse_pts((cx, cy), r, r * 0.6, 18, 0.2), up.poly(8))
        if len(pp) > 2:
            head.add(pp, "#2e4220", opacity=0.75)
            p2 = clip(ellipse_pts((cx, cy), r * 0.55, r * 0.3, 14, 0.2), up.poly(8))
            head.add(p2, "#a8b860", opacity=0.6)
    scales(head, up, mix(g0, "#c8d890", 0.4), size=46, op=0.45, w=2.6)
    # brow ridge + glossy rim along the top
    head.add(brush([(220, -600), (330, -640), (450, -610)], 30, "taper", n=12), gsh, ink, 2)
    head.rim(up, 16, ghi, 0.8)
    head.add(brush([(-300, -470), (-60, -610), (240, -630), (520, -580)], 9, "taper", n=20), "#e8f0c0", opacity=0.5)
    # nostril
    head.add(ellipse((640, -512), 14, 8, -0.3), "#0a0a08")
    head.ink(up, 4.5, ink)
    # upper lip band + stalactite fangs
    head.add(brush([(-200, -320), (40, -420), (300, -456), (560, -468), (660, -462)], 16, lambda t: min(1, t * 5), n=24), belly, ink, 2)
    for x, L_, w in ((600, 150, 34), (470, 120, 28), (340, 90, 22), (220, 70, 18), (110, 55, 14)):
        y0 = -462 + (600 - x) * 0.04
        f = smooth([(x - w, y0), (x + w, y0 - 4), (x + w * 0.2, y0 + L_ * 0.6), (x - w * 0.1, y0 + L_, "s"), (x - w * 0.5, y0 + L_ * 0.5)], True)
        head.add(f, vgrad((0, "#fbf6e6"), (1, "#d8ccb0")), ink, 2.2)
    # ---- lower jaw lying on the ground, tongue like a red path into the cave
    jaw = ch.part("jaw", "head", (-300, -150), 1)
    jp = smooth([(-330, -160), (0, -110), (300, -90), (620, -80), (700, -56), (690, -18), (600, 0), (200, 0), (-200, 0),
                 (-340, -40)], True)
    jaw.add(jp, vgrad((0, g0), (1, gsh)))
    bel = clip(jp.poly(8), halfplane((800, -40), (-400, -40)))
    if len(bel) > 2:
        jaw.add(bel, vgrad((0, belly), (1, shade(belly, 0.8))))
        for x in range(-280, 680, 60):
            jaw.add(brush([(x, -40), (x + 6, 0)], 3, "taper", n=4), shade(belly, 0.65), opacity=0.8)
    jaw.add(brush([(-300, -150), (0, -104), (300, -86), (640, -76)], 14, "taper", n=20), belly, ink, 2)
    tg = smooth([(-120, -110), (200, -100), (520, -96), (700, -70), (760, -40), (720, -56), (740, -20), (690, -46),
                 (500, -70), (200, -76), (-100, -84)], True)
    jaw.add(tg, vgrad((0, "#e04848"), (1, "#a02030")), ink, 2.2)
    jaw.add(brush([(-60, -96), (300, -90), (600, -80)], 5, "taper", n=12), "#f08a8a", opacity=0.7)
    for x, L_, w in ((560, 110, 26), (420, 90, 22), (290, 70, 18)):
        y0 = -84 + (x - 300) * 0.0
        f = smooth([(x - w, y0), (x + w, y0), (x + w * 0.1, y0 - L_, "s")], True)
        jaw.add(f, vgrad((0, "#d8ccb0"), (1, "#fbf6e6")), ink, 2.0)
    jaw.ink(jp, 4.5, ink)
    layers = {"eyes": {}}
    for st in ("open", "half", "closed", "wide", "happy"):
        eg = Group()
        c = (360, -566)
        if st in ("closed", "happy"):
            eg.add(brush([(300, -566), (360, -552), (420, -568)], 12, "taper"), ink)
        else:
            k_ = {"half": 0.55, "wide": 1.2}.get(st, 1.0)
            glow = ellipse(c, 86, 50 * k_)
            eg.add(glow, "#ffd84a", opacity=0.25)
            e = smooth([(290, -566, "s"), (356, -566 - 42 * k_), (430, -572, "s"), (356, -566 + 30 * k_)], True)
            eg.add(e, rgrad((0, "#fff4a0"), (0.6, "#f0b828"), (1, "#c86a10")), ink, 5)
            eg.add(clip(ellipse_pts((360, -566), 9, 34 * k_, 16), e.poly(8)), "#0a0a08")
            eg.add(ellipse((334, -584), 10, 6), "#ffffff", opacity=0.8)
            eg.add(brush([(270, -604), (360, -630), (450, -600)], 18, "taper"), ink)
        layers["eyes"][st] = eg
    ch.set_layers(layers)
    return ch


def _snake_tube(g, pts, radii, col, sh, hi, belly, ink, sw=3.0, scale=30, belly_side=-1, tex=True):
    """Glossy serpent body segment: gradient, belly band, scales, highlight streak."""
    from kit import tube, scales
    t = tube(pts, radii)
    p = t["path"]
    g.add(p, vgrad((0, light(col, 0.18)), (0.45, col), (1, sh)))
    # belly band along one side
    side = t["right"] if belly_side < 0 else t["left"]
    ctr = t["center"]
    band_pts = []
    for a_, b_ in zip(side, ctr):
        band_pts.append(lerp(a_, b_, 0.0))
    inner = [lerp(a_, b_, 0.55) for a_, b_ in zip(side, ctr)]
    bp = polyline(band_pts + inner[::-1], True)
    g.add(bp, vgrad((0, light(belly, 0.15)), (1, shade(belly, 0.85))))
    for i in range(2, len(side) - 1, 2):
        g.add(brush([side[i], inner[i]], 1.4, "taper", n=4), shade(belly, 0.7), opacity=0.8)
    if tex:
        scales(g, p, mix(col, "#7a90d0", 0.45), size=scale, op=0.45, w=1.6)
    # highlight streak along the lit edge
    other = t["left"] if belly_side < 0 else t["right"]
    hl = [lerp(a_, b_, 0.28) for a_, b_ in zip(other, ctr)]
    if len(hl) > 3:
        g.add(brush(hl[1:-1], max(radii) * 0.22, "taper", n=24), hi, opacity=0.75)
        g.add(brush(hl[2:-2], max(radii) * 0.07, "taper", n=20), "#eef2ff", opacity=0.7)
    g.ink(p, sw, ink)
    return t


@character("kaliya")
def kaliya():
    ch = Character("kaliya", "Kāliya", "creature")
    ch.precision = 0
    ink = "#0a0e1c"
    col, sh, hi, belly = "#26386a", "#141e40", "#6c8cd8", "#d8cf9a"
    body = ch.part("body", "", (0, 0), 0)
    coils = [((-10, -60), 230, 46, 42), ((10, -138), 180, 40, 38), ((-6, -208), 130, 32, 34)]
    for (cx, cy), rx, ry, r in coils:
        backarc = [(cx + math.cos(a) * rx, cy + math.sin(a) * ry) for a in [math.pi + i * math.pi / 10 for i in range(11)]]
        _snake_tube(body, backarc, [r * 0.9] * 11, shade(col, 0.8), shade(sh, 0.8), mix(hi, col, 0.4), shade(belly, 0.8),
                    ink, tex=False)
    for (cx, cy), rx, ry, r in coils:
        frontarc = [(cx + math.cos(a) * rx, cy + math.sin(a) * ry) for a in [i * math.pi / 10 for i in range(11)]]
        _snake_tube(body, frontarc, [r] * 11, col, sh, hi, belly, ink, belly_side=1)
    # neck rising from the top coil, S-curved
    _snake_tube(body, [(40, -196), (24, -290), (-34, -380), (-30, -470), (-10, -540)], [36, 36, 34, 32, 30], col, sh, hi,
                belly, ink, belly_side=1)
    # tail rising behind with a curl
    tail = ch.part("tail", "body", (215, -70), -1)
    _snake_tube(tail, [(215, -70), (300, -120), (330, -210), (300, -280), (262, -270), (270, -236)], [32, 26, 20, 14, 9, 5],
                col, sh, hi, belly, ink, belly_side=1, scale=22)
    # hood fan
    head = ch.part("head", "body", (-10, -540), 2)
    hoods = [(-230, -600, 66, -0.55), (230, -606, 66, 0.55), (-160, -650, 76, -0.35), (160, -655, 76, 0.35),
             (-82, -690, 84, -0.16), (82, -694, 84, 0.16), (0, -720, 100, 0.0)]
    gems = ["#e83a4a", "#e83a4a", "#3ac88a", "#3ac88a", "#4a8ae8", "#4a8ae8", "#f0c040"]
    # one great shared hood spreading from the neck behind all the heads
    fan = smooth([(-40, -530), (-150, -545), (-280, -580), (-300, -640), (-200, -700), (0, -770), (200, -705), (300, -646),
                  (282, -586), (150, -548), (30, -530), (16, -505), (-36, -505)], True)
    head.add(fan, vgrad((0, light(col, 0.12)), (1, sh)))
    from kit import scales as _scf
    _scf(head, fan, mix(col, "#7a90d0", 0.45), size=34, op=0.4, w=1.6)
    head.ink(fan, 3.0, ink)
    for (cx, cy, r, a), gem in zip(hoods, gems):
        R_ = lambda p, c=(cx, cy), a=a: rot(p, a, c)
        # neck stalk joining the fan to the main neck
        hp = smooth([(cx, cy - r * 1.05), (cx + r * 0.80, cy - r * 0.55), (cx + r * 0.98, cy + r * 0.05),
                     (cx + r * 0.55, cy + r * 0.80), (cx, cy + r * 1.15), (cx - r * 0.55, cy + r * 0.80),
                     (cx - r * 0.98, cy + r * 0.05), (cx - r * 0.80, cy - r * 0.55)], True).map(R_)
        head.add(hp, vgrad((0, light(col, 0.22)), (0.6, col), (1, sh)))
        from kit import scales as _sc
        _sc(head, hp, mix(col, "#7a90d0", 0.5), size=r * 0.30, op=0.4, w=1.4)
        # pale hood face with banded scales
        inner = smooth([(cx, cy - r * 0.55), (cx + r * 0.45, cy - r * 0.15), (cx + r * 0.30, cy + r * 0.65),
                        (cx, cy + r * 0.95), (cx - r * 0.30, cy + r * 0.65), (cx - r * 0.45, cy - r * 0.15)], True).map(R_)
        head.add(inner, vgrad((0, light(belly, 0.2)), (1, shade(belly, 0.85))))
        for j in range(5):
            yy = cy - r * 0.35 + j * r * 0.24
            ww = r * (0.38 - 0.04 * j)
            head.add(brush([R_((cx - ww, yy)), R_((cx, yy + r * 0.05)), R_((cx + ww, yy))], 1.6, "taper", n=6),
                     shade(belly, 0.7), opacity=0.8)
        # dark 'spectacle' ring and the hood jewel
        head.add(ellipse(R_((cx, cy - r * 0.05)), r * 0.30, r * 0.24, a), sh, opacity=0.85)
        head.add(ellipse(R_((cx, cy - r * 0.05)), r * 0.19, r * 0.15, a), gem, "#5a3a10", 1.4)
        head.add(ellipse(R_((cx - r * 0.06, cy - r * 0.10)), r * 0.06, r * 0.04, a), "#ffffff", opacity=0.85)
        bead_chain(head, [R_((cx - r * 0.34, cy - r * 0.04)), R_((cx, cy + r * 0.20)), R_((cx + r * 0.34, cy - r * 0.04))],
                   r * 0.035, GOLD, ink=GOLD_INK)
        # glossy rim on the lit edge
        head.rim(hp, r * 0.10, hi, 0.75)
        head.ink(hp, 3.0, ink)
        # cobra head on top of the hood
        hc = R_((cx, cy - r * 1.02))
        hd = smooth([add(hc, rot((-r * 0.30, r * 0.10), a)), add(hc, rot((-r * 0.26, -r * 0.16), a)),
                     add(hc, rot((0, -r * 0.26), a)), add(hc, rot((r * 0.26, -r * 0.16), a)),
                     add(hc, rot((r * 0.30, r * 0.10), a)), add(hc, rot((0, r * 0.22), a))], True)
        head.add(hd, vgrad((0, light(col, 0.3)), (1, col)), ink, 2.4)
        head.add(brush([add(hc, rot((-r * 0.14, -r * 0.12), a)), add(hc, rot((r * 0.14, -r * 0.12), a))], r * 0.05, "taper", n=6),
                 hi, opacity=0.8)
        if (cx, cy) != (0, -720):
            for sx_ in (-1, 1):
                e = add(hc, rot((sx_ * r * 0.13, r * 0.0), a))
                head.add(ellipse(e, r * 0.06, r * 0.045, a), "#f8d040", ink, 0.8)
                head.add(ellipse(e, r * 0.015, r * 0.04, a), "#1a0808")
            head.add(brush([add(hc, rot((0, r * 0.22), a)), add(hc, rot((r * 0.04, r * 0.40), a))], r * 0.035, "flat", n=4), "#d8303a")
        # small gold crest crown on each head
        cr = add(hc, rot((0, -r * 0.30), a))
        head.add(smooth([add(cr, rot((-r * 0.14, r * 0.04), a)), add(cr, rot((-r * 0.10, -r * 0.12), a)) + ("s",),
                         add(cr, rot((0, -r * 0.02), a)), add(cr, rot((0, -r * 0.18), a)) + ("s",),
                         add(cr, rot((r * 0.02, -r * 0.02), a)), add(cr, rot((r * 0.10, -r * 0.12), a)) + ("s",),
                         add(cr, rot((r * 0.14, r * 0.04), a))], True), GOLD, GOLD_INK, 1.0)
    # central head: forked tongue
    hc = (0, -720 - 100 * 1.02)
    head.add(brush([(0, hc[1] + 22), (4, hc[1] + 46), (-6, hc[1] + 60)], 3.0, "flat", n=8), "#d8303a")
    head.add(brush([(-6, hc[1] + 60), (-14, hc[1] + 70)], 2.4, "head", n=4), "#d8303a")
    head.add(brush([(-6, hc[1] + 60), (0, hc[1] + 72)], 2.4, "head", n=4), "#d8303a")
    layers = {"eyes": {}}
    for st in ("open", "half", "closed", "wide", "happy"):
        eg = Group()
        for sx_ in (-1, 1):
            e = (sx_ * 13, hc[1])
            if st in ("closed", "happy"):
                eg.add(brush([(e[0] - 7, e[1]), (e[0] + 7, e[1] + 1)], 2.5, "taper", n=5), ink)
            else:
                k_ = {"half": 0.55, "wide": 1.25}.get(st, 1.0)
                eg.add(ellipse(e, 7, 5.5 * k_), "#f8d040", ink, 1.2)
                eg.add(ellipse(e, 1.8, 5 * k_), "#1a0808")
                eg.add(brush([(e[0] - 9 * sx_, e[1] - 9), (e[0] + 6 * sx_, e[1] - 5)], 3, "taper", n=5), ink)
        layers["eyes"][st] = eg
    ch.set_layers(layers)
    return ch
