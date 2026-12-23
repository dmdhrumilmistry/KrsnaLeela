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
        sh_c = self.sh if not far else self.back(self.sh)
        if far:
            c = self.back(c)
        t = tube(P, Rr, cap1=False if foot else True)
        g.add(t["path"], vgrad((0, light(c, 0.08) if not far else c), (0.55, c), (1, sh_c)))
        lo = lerp(P[0], P[1], 0.55)
        shade_in(g, t["path"], halfplane(add(lo, (-Rr[1] * 0.2, 0)), add(P[-1], (-Rr[-1] * 0.35, 50))), sh_c)
        # Subtle anatomical tendon & muscle highlight along the front edge
        if not far and len(t["right"]) > 5:
            hi_pts = [lerp(t["right"][i], t["center"][i], 0.26) for i in range(1, len(t["right"]) - 1)]
            g.add(brush(hi_pts, max(1.1 * s, Rr[-1] * 0.16), "taper", n=14), mix(c, "#fff8eb", 0.45), opacity=0.55)
            tend_pts = [lerp(t["left"][i], t["center"][i], 0.30) for i in range(2, len(t["left"]) - 1)]
            g.add(brush(tend_pts, max(0.8 * s, Rr[-1] * 0.12), "taper", n=12), mix(sh_c, self.ink, 0.3), opacity=0.45)
        if self.ember and not far:
            g.rim(t["path"], 4 * s, self.ember, 0.5, side=(0.55, 0.83))
        n = len(t["left"])
        i0 = int(n * top_ink_from)
        g.ink(smooth(t["left"][i0:], False), self.sw, self.ink, out=lerp(P[1], P[-1], 0.5))
        g.ink(smooth(t["right"][i0:], False), self.sw, self.ink, out=lerp(P[1], P[-1], 0.5))
        end = P[-1]
        r = Rr[-1]
        if foot == "hoof":
            # Articulated sloped pastern & sculpted cloven dark hoof
            hc = self.hoof if not far else self.back(self.hoof)
            p0 = add(end, (-r * 1.0, -r * 0.85))
            hp = smooth([
                p0,
                add(end, (r * 0.95, -r * 0.78)),
                add(end, (r * 1.72, r * 0.75)),
                (end[0] + r * 1.62, -0.2, "s"),
                (end[0] - r * 0.85, -0.2, "s"),
            ], True)
            g.add(hp, vgrad((0, light(hc, 0.2)), (0.6, hc), (1, shade(hc, 0.7))))
            g.ink(hp, self.sw * 0.9, self.ink)
            # Cloven cleft & glossy hoof wall band
            g.add(brush([add(end, (r * 0.5, -r * 0.2)), (end[0] + r * 0.75, -1.0 * s)], 0.9 * s, "taper", n=4),
                  mix(hc, "#000", 0.45), opacity=0.85)
            g.add(brush([add(end, (-r * 0.5, -r * 0.1)), add(end, (r * 1.15, -r * 0.25))], 1.5 * s, "taper", n=6),
                  light(hc, 0.48), opacity=0.65)
            # Dewclaw hint at back of fetlock
            g.add(ellipse(add(end, (-r * 0.95, -r * 1.3)), r * 0.32, r * 0.42, 0.4), hc, self.ink, 0.6 * s)
        elif foot == "pad":  # elephant: wide cushioned circular pad + 4 rounded ivory toenails + knee wrinkles
            if len(P) >= 3:
                knee = P[1]
                kr = Rr[1]
                for dy in (-0.35, 0.0, 0.38):
                    g.add(brush([add(knee, (-kr * 0.55, dy * kr * 0.5)), add(knee, (0, dy * kr * 0.5 + 3 * s)), add(knee, (kr * 0.55, dy * kr * 0.5))],
                                1.8 * s, "taper", n=6), mix(sh_c, self.ink, 0.4), opacity=0.65)
            pad = smooth([add(end, (-r * 1.06, -r * 0.35)), add(end, (r * 1.10, -r * 0.35)),
                          (end[0] + r * 1.16, -0.3, "s"), (end[0] - r * 1.08, -0.3, "s")], True)
            g.add(pad, shade(c, 0.88), self.ink, self.sw * 0.85)
            for i in range(4):
                nx = end[0] - r * 0.58 + r * 0.44 * i
                g.add(ellipse((nx, -r * 0.18), r * 0.17, r * 0.14), vgrad((0, "#fbf5ea"), (1, "#cfc3b2")), self.ink, 0.8)
        return g

    # ------------------------------------------------------------- tail
    def tail(self, pts, w, tuft=True, z=-1, col=None, tuft_col=None):
        s = self.s
        P = _P(pts, s)
        g = self.ch.part("tail", "body", P[0], z)
        c = col or self.coat
        tp = brush(P, w * s, lambda t: 1.0 - 0.58 * t, n=22)
        g.add(tp, c)
        shade_in(g, tp, halfplane(add(P[0], (2, -10)), add(P[-1], (2, 10))), shade(c, 0.82))
        g.ink(tp, self.sw * 0.85, self.ink)
        if tuft:
            tc = tuft_col or mix(c, "#2d201c", 0.52)
            e = P[-1]
            d = norm(sub(P[-1], P[-2]))
            pd = perp(d)
            tf = smooth([
                add(e, mul(pd, 5.5 * s)),
                add(add(e, mul(d, 16 * s)), mul(pd, 9.5 * s)),
                add(add(e, mul(d, 30 * s)), mul(pd, 4.5 * s)),
                (add(e, mul(d, 40 * s))[0], add(e, mul(d, 40 * s))[1], "s"),
                add(add(e, mul(d, 28 * s)), mul(pd, -5.5 * s)),
                add(add(e, mul(d, 15 * s)), mul(pd, -8.5 * s)),
                add(e, mul(pd, -5.5 * s)),
            ], True)
            g.add(tf, vgrad((0, light(tc, 0.14)), (0.55, tc), (1, shade(tc, 0.72))))
            g.ink(tf, self.sw * 0.85, self.ink)
            for k in (-3.2, -1.3, 0.6, 2.5):
                g.add(brush([add(e, mul(pd, k * 0.9 * s)),
                             add(add(e, mul(d, 18 * s)), mul(pd, k * 1.6 * s)),
                             add(add(e, mul(d, 33 * s)), mul(pd, k * 0.8 * s))],
                            0.9 * s, "taper", n=6),
                      mix(tc, "#000", 0.32) if k < 0 else mix(tc, "#fff6e6", 0.25), opacity=0.65)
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


# ----------------------------------------------------------------- cows (Gir / Zebu Bos indicus)
def build_cow(cid, name, s=1.0, coat="#f5f0e6", coat_sh=None, patches=None, horns="cow", hump=True, calf=False,
              iris=("#2a1a14", "#5a3624", "#a8703c"), glow=None, ornaments=False, bell=True, muzzle="#e9c6be",
              ink=INK, demon=False):
    q = Quad(cid, name, s, coat, coat_sh, ink=ink, ember="#b84a2c" if demon else None, hoof="#3e302b" if not demon else "#24181e")
    S = s
    ch = q.ch
    hs = 1.18 if calf else 1.0
    # ---------------- body: true Gir/Zebu spine, prominent shoulder hump,
    # curved barrel ribcage, tucked flank, raised hip croup, wavy brisket dewlap
    body = ch.part("body", "", (0, 0), 0)
    if calf:
        bpts = [
            (116, -242), (94, -252), (56, -248), (14, -242), (-44, -240),
            (-104, -248), (-142, -240), (-166, -214), (-174, -182), (-162, -152),
            (-132, -138), (-76, -132), (-8, -128), (58, -134), (104, -148),
            (126, -168), (134, -198),
        ]
    else:
        hy = -322 if horns == "bull" else -294
        hw = 76 if horns == "bull" else 74
        bpts = [
            (126, -242),                     # neck crest front
            (108, hy + 8 if hump else -256), # hump front slope
            (hw, hy if hump else -258),      # hump crown above withers
            (40, -264 if hump else -252),    # hump back slope into withers
            (8, -248),                       # mid-back dip
            (-56, -246),                     # loin
            (-116, -260),                    # raised hip / sacrum ridge
            (-156, -250),                    # sloping croup
            (-180, -224),                    # pinbone / tailhead
            (-192, -186),                    # rump round
            (-176, -146),                    # lower thigh crease
            (-140, -128),                    # tucked rear flank
            (-82, -112),                     # rear belly
            (-10, -104),                     # deep barrel belly
            (58, -112),                      # ribcage underside
            (100, -122),                     # brisket / dewlap base
            (128, -136),                     # wavy front chest
            (142, -168),                     # upper chest
            (142, -206),                     # neck join
        ]
    bp = smooth(_P(bpts, S), True)
    _fill(body, bp, coat, q.sh, ellipse_region((0 * S, -34 * S), 240 * S, 118 * S, n=42), ink=ink, sw=q.sw, grad=True)
    # Soft belly shadow & subtle anatomical muscle shading
    shade_in(body, bp, ellipse_pts((-12 * S, -96 * S), 148 * S, 42 * S, 28), shade(q.sh, 0.90))
    if patches:
        # Natural organic Gir-style mottled coat markings (flowing saddle, hip, flank & shoulder blotches)
        gir_spots = [
            smooth(_P([(-118, -256), (-42, -254), (-14, -224), (-44, -192), (-96, -196), (-128, -218)], S), True),
            smooth(_P([(-184, -234), (-150, -248), (-132, -206), (-156, -174), (-186, -194)], S), True),
            smooth(_P([(18, -258), (66, -246), (82, -212), (48, -188), (16, -210)], S), True),
            smooth(_P([(-36, -168), (8, -174), (24, -144), (-18, -134)], S), True),
        ] if not calf else [
            smooth(_P([(-92, -250), (-30, -246), (-16, -212), (-54, -192), (-102, -212)], S), True),
            smooth(_P([(-166, -224), (-132, -236), (-120, -196), (-148, -180)], S), True),
            smooth(_P([(34, -248), (74, -238), (68, -204), (30, -208)], S), True),
        ]
        for sp in gir_spots:
            pp = clip(sp.poly(10), bp.poly(8))
            if len(pp) > 2:
                body.add(pp, patches, opacity=0.90)
    elif not demon and not calf:
        # Subtle warm cream Gir coat variation
        for (cx, cy, rx, ry, a) in [(-112, -210, 44, 26, 0.2), (62, -226, 38, 28, -0.25)]:
            pp = clip(ellipse_pts((cx * S, cy * S), rx * S, ry * S, 22, a), bp.poly(8))
            if len(pp) > 2:
                body.add(pp, mix(coat, "#dfd0bc", 0.28), opacity=0.45)

    # Flowing pendulous Zebu dewlap hanging between the forelegs
    if not calf:
        dw_depth = 74 if horns == "bull" else 64
        dw = smooth([
            (136, -196), (144, -154), (132, -118), (118, -dw_depth - 20),
            (102, -dw_depth - 14), (92, -112), (88, -152),
        ], True)
        body.add(dw, vgrad((0, coat), (0.6, q.sh), (1, shade(q.sh, 0.88))))
        body.add(brush(_P([(126, -182), (124, -134), (112, -dw_depth - 18)], S), 1.4 * S, "taper"), mix(q.sh, ink, 0.32), opacity=0.65)
        body.add(brush(_P([(110, -172), (108, -126)], S), 1.2 * S, "taper"), mix(q.sh, ink, 0.3), opacity=0.45)
        body.ink(dw, q.sw * 0.9, ink)

    # Delicate cow udder & teats beneath the tucked rear flank (adult female cows only)
    if not calf and horns != "bull" and not demon:
        ud = smooth([(-124, -126), (-106, -104), (-84, -102), (-68, -114), (-64, -128)], True)
        body.add(ud, vgrad((0, "#f5d8d0"), (1, "#e2b8ae")), ink, q.sw * 0.72)
        for tx in (-104, -91, -79):
            body.add(brush(_P([(tx, -106), (tx - 1, -93)], S), 3.4 * S, "taper", n=5), "#dfafa4", ink, 0.65 * S)

    if demon:
        dress(body, bp, coat, q.sh, ink, S, demon=q.ember, seed=5, sw=q.sw, fur_n=44, light_rim=False)
        for pts in ([(72, -280), (42, -220), (50, -156)], [(-118, -248), (-148, -196), (-132, -144)],
                    [(-16, -244), (-26, -190), (-18, -142)], [(102, -296), (92, -246)]):
            body.add(brush(_P(pts, S), 2.5 * S, "taper"), mix(q.sh, ink, 0.45), opacity=0.72)
    else:
        body.rim(bp, 5.5 * S, "#ffffff", 0.68)
        body.ink(bp, q.sw, ink)

    # Anatomical contour lines (scapula shoulder, rib hints, hip crease, back rim)
    det = mix(q.sh, ink, 0.34)
    body.add(brush(_P([(-118, -146), (-56, -130), (22, -126)], S), 1.4 * S, "taper"), det, opacity=0.55)
    body.add(brush(_P([(64, -242), (44, -198), (52, -154)], S), 1.3 * S, "taper"), det, opacity=0.45)
    body.add(brush(_P([(-112, -248), (-138, -214), (-126, -164)], S), 1.2 * S, "taper"), det, opacity=0.42)
    for rx in (-26, -4, 18):
        body.add(brush(_P([(rx, -216), (rx - 4, -166)], S), 1.0 * S, "taper"), det, opacity=0.26)
    if hump and not calf:
        h_top = -310 if horns == "bull" else -282
        body.add(brush(_P([(102, h_top), (74, h_top - 6), (48, -252)], S), 3.4 * S, "taper"),
                 mix(coat, "#ffffff", 0.55), opacity=0.72)

    if ornaments:
        # Royal embroidered silk cloth (jhool) draped smoothly over the back with scalloped fringe
        jp = smooth(_P([(52, -254), (-106, -256), (-122, -182), (-18, -160), (68, -176)], S), True)
        body.add(jp, vgrad((0, "#d43d67"), (1, "#8e2144")))
        body.add(brush(_P([(-122, -182), (-18, -160), (68, -176)], S), 6.5 * S, "flat"), GOLD, GOLD_INK, 0.7)
        # Subtle golden lotus medallions across the silk
        for mx, my in ((-68, -216), (-20, -210), (24, -214)):
            body.add(circle((mx * S, my * S), 10 * S), GOLD, GOLD_INK, 0.6)
            body.add(circle((mx * S, my * S), 4.5 * S), "#ffecec", GOLD_INK, 0.4)
        for i in range(8):
            x = -112 + i * 24
            y = -172 + abs(x + 22) * 0.08
            body.add(circle((x * S, y * S), 3.2 * S), GOLD, GOLD_INK, 0.5)
            body.add(brush([(x * S, (y + 3) * S), (x * S, (y + 15) * S)], 1.5 * S, "taper", n=4), GOLD)
        body.ink(jp, q.sw * 0.9, ink)

    # ---------------- articulated Zebu legs (shoulder -> knee/hock -> cannon -> fetlock -> cloven hoof)
    L = 1.0 if not calf else 0.98
    q.leg("leg_fb", [(74, -166), (82, -110 * L), (80, -68 * L), (84, -24 * L), (88, -9)],
          [21, 13, 8.8, 7.6, 8.2], -2, far=True, top_ink_from=0.0)
    q.leg("leg_bb", [(-112, -180), (-102, -126), (-136, -78 * L), (-126, -32 * L), (-122, -9)],
          [28, 17, 10.2, 7.8, 8.2], -2, far=True, top_ink_from=0.0)
    q.leg("leg_ff", [(98, -168), (104, -110 * L), (100, -68 * L), (106, -24 * L), (110, -9)],
          [23, 14, 9.4, 8.0, 8.6], -1, top_ink_from=0.0)
    q.leg("leg_bf", [(-138, -182), (-124, -126), (-160, -78 * L), (-150, -32 * L), (-146, -9)],
          [30, 18, 10.6, 8.2, 8.6], -1, top_ink_from=0.0)

    # ---------------- graceful curved tail reaching past hock
    q.tail([(-180, -224), (-196, -182), (-198, -134), (-192, -88)], 7.2, z=-1)

    # ---------------- head & neck (domed Gir forehead, pendulous leaf ears, curved lyre horns)
    head = ch.part("head", "body", (128 * S, -216 * S), 2)
    T = frame((128 * S, -216 * S), S * hs)
    hg = Group()
    if calf:
        hp = [(-26, -30), (14, -58), (44, -84), (66, -96), (88, -90), (104, -60), (118, -28),
              (124, -6), (116, 8), (94, 10), (74, 2), (56, 10), (36, 20), (10, 26), (-18, 22), (-30, 12)]
    else:
        hp = [(-34, -40), (12, -70), (44, -96), (68, -110), (90, -106), (108, -80), (124, -46),
              (136, -16), (140, 2), (132, 16), (110, 20), (88, 10), (68, 12), (48, 24),
              (28, 40), (6, 46), (-18, 40), (-34, 24)]
    head_path = smooth(hp, True)
    hg.add(head_path, vgrad((0, light(coat, 0.06)), (0.6, coat), (1, q.sh)))
    shade_in(hg, head_path, ellipse_pts((38, 48), 62, 34, 30), q.sh)
    shade_in(hg, head_path, ellipse_pts((114, 30), 32, 24, 24), q.sh)
    if patches:
        pp = clip(ellipse_pts((74, -90), 26, 18, 22, 0.35), head_path.poly(8))
        if len(pp) > 2:
            hg.add(pp, patches)
    # Soft moist rounded muzzle
    mz = smooth([(112, -28), (128, -32), (142, -8), (136, 16), (110, 20), (102, 0)], True)
    mzp = clip(mz.poly(8), head_path.poly(8))
    hg.add(mzp, muzzle)
    # Visible head contour ink (stops cleanly under the cheek/throat so neck merges into chest)
    poly = head_path.poly(8)
    i0 = min(range(len(poly)), key=lambda i: dist(poly[i], (12, -70) if not calf else (14, -58)))
    i1 = min(range(len(poly)), key=lambda i: dist(poly[i], (28, 40) if not calf else (36, 20)))
    if demon:
        from kit import fur as _fur
        _fur(hg, head_path, mix(q.sh, ink, 0.35), n=16, length=10, w=1.3, ang=2.2, spread=0.4, seed=9, op=0.55)
        hg.rim(head_path, 4, q.ember, 0.35, side=(0.55, 0.83))
        for i in range(3):
            p0 = (138 + i * 7, -4 + i * 4)
            hg.add(brush([p0, (p0[0] + 14, p0[1] - 8), (p0[0] + 24, p0[1] - 2)], 3.4 - i * 0.7, "taper", n=8), "#e6dbe6", opacity=0.42)
    else:
        hg.rim(head_path, 4.5, "#ffffff", 0.65)
    hg.ink(smooth(poly[i0:i1 + 1], False), q.sw, ink, out=(74, -36))
    # Moist dark curved nostril & serene mouth line
    hg.add(smooth([(124, -14), (134, -10), (130, 0), (122, -4)], True), mix(muzzle, ink, 0.75))
    hg.add(brush([(114, 10), (124, 12), (134, 8)], 1.5, "taper", n=6), mix(muzzle, ink, 0.55), opacity=0.85)
    hg.add(brush([(88, -96), (108, -70), (120, -44)], 2.4, "taper"), mix(coat, "#ffffff", 0.6), opacity=0.8)
    # Soft throat dewlap folds
    if not calf:
        hg.add(brush([(48, 18), (34, 34), (18, 42)], 1.3, "taper"), mix(q.sh, ink, 0.28), opacity=0.6)
    # Bovine ears: sweeping leaf-like pendulous Gir ear for adults; perky smaller swept ear for calves
    ear_c = patches if patches else (shade(coat, 0.94) if not demon else coat)
    if calf:
        ear = smooth([(68, -88), (50, -90), (26, -78), (18, -62, "s"), (36, -64), (58, -70), (72, -78)], True)
        ear_in = ellipse_pts((40, -72), 14, 6, 14, 0.15)
    else:
        ear = smooth([(72, -92), (56, -86), (34, -62), (24, -24), (32, -10, "s"), (46, -26), (62, -52), (74, -74)], True)
        ear_in = ellipse_pts((42, -42), 8, 22, 16, 0.55)
    hg.add(ear, ear_c)
    shade_in(hg, ear, ear_in, "#e6b0a6" if not demon else shade(coat, 0.75))
    hg.ink(ear, q.sw * 0.9, ink)
    # Graceful curved horns (Gir lyre-swept / massive bull crescents / cute calf buds)
    hc = "#f0e5cd" if not demon else "#d8cdb6"
    if horns == "cow":
        for base, mid, tip, w in (((64, -104), (44, -124), (42, -158), 9.0), ((82, -106), (92, -126), (104, -154), 7.6)):
            hn = brush([base, mid, tip], w, lambda t: 1.0 - 0.85 * t, n=16)
            hg.add(hn, vgrad((0, "#f8efe0"), (0.55, hc), (1, "#706052")))
            hg.ink(hn, q.sw * 0.85, ink)
    elif horns == "nubs":
        for c in ((64, -92), (82, -94)):
            hg.add(ellipse(c, 5.2, 4.4), hc, ink, 1.0)
    elif horns == "bull":
        for base, mid, tip, w in (((60, -102), (8, -124), (32, -196), 24), ((88, -104), (132, -128), (116, -188), 20)):
            hn = brush([base, mid, tip], w, lambda t: 1.0 - 0.92 * t, n=20)
            hg.add(hn, vgrad((0, "#f6ebd4"), (0.55, hc), (1, "#3d2f2b")))
            for t_ in (0.12, 0.22, 0.34, 0.45):
                p_ = lerp(base, mid, min(t_ * 1.9, 1.0))
                hg.add(brush([add(p_, (-w * 0.42, 0)), add(p_, (w * 0.42, -2))], 1.6, "taper", n=4), "#7d6d5c", opacity=0.85)
            hg.ink(hn, q.sw * 0.95, ink)
    # Forehead tilak / divine Surabhi ornaments
    if ornaments:
        hg.add(brush([(102, -92), (108, -70)], 4.5, "taper"), "#e0303a")
        bead_chain(hg, [(70, -104), (90, -96), (110, -90)], 2.4, GOLD)
        hg.add(circle((90, -96), 4.5), RUBY, GOLD_INK, 0.6)
        for (x, y) in ((43, -156), (103, -152)):
            hg.add(circle((x, y), 4.0), GOLD, GOLD_INK, 0.6)
    elif not demon:
        hg.add(circle((102, -84), 3.4), "#d9323c", ink, 0.5)
    # Brass temple cowbell hanging on braided red cord
    if bell:
        cord = [(28, -56), (40, -12), (48, 24)]
        hg.add(brush(cord, 4.6, "flat", n=10), "#c8303a", ink, 0.6)
        bc = (50, 38)
        bl = smooth([(bc[0] - 4.5, bc[1] - 9), (bc[0] + 4.5, bc[1] - 9), (bc[0] + 9.5, bc[1] + 6), (bc[0] - 9.5, bc[1] + 6)], True)
        hg.add(bl, GOLD, GOLD_INK, 0.9)
        shade_in(hg, bl, halfplane((bc[0] + 2, bc[1] - 20), (bc[0] + 4, bc[1] + 20)), GOLD_SH)
        hg.ink(bl, 0.9, GOLD_INK)
        hg.add(circle((bc[0], bc[1] + 8), 2.8), "#6a4a20", GOLD_INK, 0.5)
        hg.add(brush([(bc[0] - 4, bc[1] - 4), (bc[0] - 5, bc[1] + 3)], 1.5, "taper", n=4), GOLD_HI)
    if ornaments:
        for i, p in enumerate(curve_pts([(14, -44), (28, -6), (40, 26)], 7)):
            flower(hg, p, 5.8, ("#fbf3e6", "#eea04a", "#d9506a")[i % 3], "#f2c84a", sw=0.5, ink=GOLD_INK)
    head.extend(hg.mapped(T))
    # Gentle expressive eye layers
    ec, ew, eh = (94, -68), 30, 18
    if calf:
        ec, ew, eh = (90, -58), 32, 20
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
    return build_cow("cow_brown", "Brown cow", 0.98, coat="#b8764c", coat_sh="#8e5636", patches="#f4ebdc",
                     muzzle="#e4b8a6")


@character("calf")
def calf():
    return build_cow("calf", "Calf", 0.64, coat="#f6efe4", horns="nubs", hump=False, calf=True, patches="#cf9462",
                     bell=True)


@character("surabhi")
def surabhi():
    return build_cow("surabhi", "Surabhi", 1.12, coat="#fbf6ec", coat_sh="#e4d2ba", ornaments=True,
                     iris=("#2a1a24", "#5a3a50", "#c08a9a"))


@character("vatsasura")
def vatsasura():
    return build_cow("vatsasura", "Vatsāsura", 0.68, coat="#5a4a58", coat_sh="#3e3242", horns="nubs", hump=False,
                     calf=True, glow="#e0302a", bell=False, muzzle="#8a6a72", ink="#2a1a22", demon=True)


@character("arista")
def arista():
    return build_cow("arista", "Ariṣṭāsura", 1.48, coat="#3a3040", coat_sh="#241e2d", horns="bull", hump=True,
                     glow="#e8402a", bell=False, muzzle="#6a5258", ink="#1e161c", demon=True)


# ----------------------------------------------------------------- equines (realistic horse & donkey)
def build_equine(cid, name, s=1.0, kind="horse", coat="#4a3a4a", coat_sh=None, mane="#1a1014", mane_tip="#c8302a",
                 glow="#e8402a", belly=None, ink="#1e161c"):
    q = Quad(cid, name, s, coat, coat_sh, ink=ink, hoof="#261f22", ember="#a84a32" if kind == "donkey" else "#c8522e")
    S = s
    ch = q.ch
    body = ch.part("body", "", (0, 0), 0)
    if kind == "horse":
        # High withers, deep athletic barrel chest, tucked flank/loin, powerful high rounded croup
        bpts = [
            (126, -242), (96, -276), (58, -280), (14, -264), (-48, -258),
            (-112, -272), (-154, -258), (-178, -226), (-184, -184), (-156, -152),
            (-110, -142), (-46, -138), (22, -132), (82, -138), (124, -160),
            (148, -194), (146, -226),
        ]
        legs_y = -168
    else:
        bpts = [
            (114, -214), (72, -230), (24, -224), (-40, -218), (-102, -226),
            (-144, -214), (-162, -186), (-158, -150), (-132, -126), (-74, -116),
            (-6, -112), (58, -118), (102, -134), (128, -162), (132, -196),
        ]
        legs_y = -140
    bp = smooth(_P(bpts, S), True)
    _fill(body, bp, coat, q.sh, ellipse_region((0, -36 * S), 240 * S, 118 * S if kind == "horse" else 90 * S, n=42),
          ink=ink, sw=q.sw, grad=True)
    if belly:
        pp = clip(ellipse_pts((-8 * S, (legs_y + 18) * S), 124 * S, 26 * S, 30), bp.poly(8))
        body.add(pp, belly, opacity=0.92)
        body.ink(bp, q.sw, ink)
    # Muscular shoulder, haunch & rib contour lines
    body.add(brush(_P([(88, -262), (62, -208), (74, -162)], S), 1.6 * S, "taper"), mix(q.sh, ink, 0.35), opacity=0.62)
    body.add(brush(_P([(-118, -260), (-152, -220), (-138, -172)], S), 1.6 * S, "taper"), mix(q.sh, ink, 0.35), opacity=0.55)
    for pts in ([(96, -248), (72, -206), (88, -168)], [(-112, -252), (-144, -208), (-124, -168)], [(-28, -248), (-10, -194)]):
        body.add(brush(_P(pts, S), 2.5 * S, "taper"), mix(q.sh, ink, 0.4), opacity=0.68)
    if kind == "donkey":
        # Authentic Indian wild-ass/donkey dorsal & shoulder cross stripe
        body.add(brush(_P([(76, -228), (32, -222), (-74, -220), (-134, -214)], S), 7 * S, "taper"), mane, opacity=0.75)
        body.add(brush(_P([(62, -226), (66, -176)], S), 5.8 * S, "taper"), mane, opacity=0.68)
    dress(body, bp, coat, q.sh, ink, S, demon=q.ember, seed=8, sw=q.sw, fur_n=36, fur_ang=2.8, light_rim=False)

    # Articulated equine legs (forearm -> crisp knee -> cannon -> fetlock -> hoof;
    # hind thigh -> gaskin -> sharp backward hock -> vertical cannon -> pastern)
    ly = 1.0 if kind == "horse" else 0.84
    q.leg("leg_fb", [(82, legs_y + 4), (92, -108 * ly), (86, -66 * ly), (92, -24 * ly), (98, -9)],
          [20, 12.5, 8.2, 7.2, 8.5], -2, far=True, top_ink_from=0)
    q.leg("leg_bb", [(-118, legs_y - 4), (-104, -124 * ly), (-144, -76 * ly), (-130, -28 * ly), (-124, -9)],
          [28, 17, 9.6, 7.4, 8.5], -2, far=True, top_ink_from=0)
    q.leg("leg_ff", [(106, legs_y + 2), (114, -108 * ly), (106, -66 * ly), (112, -24 * ly), (118, -9)],
          [22, 13.5, 8.8, 7.8, 9.0], -1, top_ink_from=0)
    q.leg("leg_bf", [(-142, legs_y - 2), (-124, -124 * ly), (-166, -76 * ly), (-152, -28 * ly), (-146, -9)],
          [30, 18.5, 10.2, 8.0, 9.0], -1, top_ink_from=0)

    # tail: arched flowing fiery warhorse tail / tufted donkey tail
    tp0 = (-170 if kind == "horse" else -154, -234 if kind == "horse" else -198)
    tail = ch.part("tail", "body", (tp0[0] * S, tp0[1] * S), -1)
    if kind == "horse":
        locks = [
            [tp0, (-208, -228), (-244, -182), (-252, -112), (-230, -64)],
            [tp0, (-200, -214), (-220, -152), (-204, -84)],
            [tp0, (-192, -206), (-190, -148), (-176, -94)],
            [tp0, (-214, -238), (-262, -216), (-278, -162)],
            [tp0, (-196, -218), (-230, -158), (-218, -98)],
        ]
        for i, L in enumerate(locks):
            lp = brush(_P(L, S), (20 - i * 1.2) * S, lambda t: (1 - t ** 1.4) * 0.92 + 0.08, n=24)
            tail.add(lp, vgrad((0, mane), (0.52, mane), (1, mane_tip)), ink, q.sw * 0.8)
            tail.add(brush(_P(L[1:-1], S), 2.2 * S, "taper", n=10), mix(mane, "#ffe6b8", 0.3), opacity=0.6)
    else:
        tl = brush(_P([tp0, (-170, -172), (-172, -128)], S), 5.2 * S, "flat", n=12)
        tail.add(tl, coat, ink, q.sw * 0.8)
        tf = smooth(_P([(-176, -134), (-166, -134), (-162, -104), (-172, -88, "s"), (-180, -106)], S), True)
        tail.add(tf, mane, ink, q.sw * 0.8)

    # head + noble arched muscular neck crest
    pv = (118 * S, (-234 if kind == "horse" else -196) * S)
    head = ch.part("head", "body", pv, 2)
    T = frame(pv, S)
    hg = Group()
    if kind == "horse":
        # Classic proud arched warhorse crest & refined chiseled head/jowl
        hp = [
            (-36, -38), (0, -104), (36, -158), (66, -178), (94, -170),
            (116, -134), (144, -96), (162, -72), (160, -52), (142, -46),
            (118, -58), (100, -68), (82, -44), (56, -2), (24, 38), (-18, 36),
        ]
        ears = [[(66, -174), (66, -210), (82, -176)], [(78, -172), (86, -206), (94, -168)]]
        ec = (102, -136)
        mz = [(130, -94), (162, -82), (162, -52), (140, -46), (124, -62)]
    else:
        hp = [
            (-28, -26), (10, -70), (44, -106), (70, -118), (92, -108),
            (116, -78), (140, -48), (150, -30), (144, -14), (124, -10),
            (104, -22), (88, -28), (66, -10), (36, 22), (10, 36), (-22, 26),
        ]
        ears = [[(58, -114), (32, -190), (74, -120)], [(72, -114), (64, -186), (88, -112)]]
        ec = (94, -84)
        mz = [(118, -48), (146, -42), (150, -18), (126, -10), (112, -26)]
    hpath = smooth(hp, True)
    hg.add(hpath, vgrad((0, light(coat, 0.08)), (0.6, coat), (1, q.sh)))
    shade_in(hg, hpath, ellipse_pts((40, 42), 72, 52, 30), q.sh)
    mzp = clip(smooth(mz, True).poly(8), hpath.poly(8))
    hg.add(mzp, belly or mix(coat, "#000", 0.25))
    poly = hpath.poly(8)
    i0 = min(range(len(poly)), key=lambda i: dist(poly[i], hp[1]))
    i1 = min(range(len(poly)), key=lambda i: dist(poly[i], hp[-2]))
    from kit import fur as _fur
    _fur(hg, hpath, mix(q.sh, ink, 0.3), n=16, length=12, w=1.4, ang=2.4, spread=0.4, seed=4, op=0.55)
    hg.rim(hpath, 5, mix(coat, "#fff6e0", 0.55), 0.62)
    hg.rim(hpath, 5, q.ember, 0.5, side=(0.55, 0.83))
    hg.ink(smooth(poly[i0:i1 + 1], False), q.sw, ink, out=(82, -64))
    nost = (mz[1][0] - 7, mz[1][1] + 9)
    hg.add(ellipse(nost, 4.8, 3.0, 0.45), mix(coat, "#000", 0.65))
    hg.add(brush([(mz[3][0] + 4, mz[3][1] - 4), (mz[3][0] - 11, mz[3][1] - 8)], 1.6, "taper"), ink, opacity=0.72)
    for e in ears:
        ep = smooth([(e[0][0], e[0][1]), (e[1][0], e[1][1], "s"), (e[2][0], e[2][1])], True)
        hg.add(ep, coat, ink, q.sw * 0.9)
        hg.add(brush([lerp(e[0], e[2], 0.5), lerp(lerp(e[0], e[2], 0.5), e[1], 0.72)], 3.4, "taper", n=6),
               mix(coat, "#e8a0a0", 0.42))
    # mane
    mane_pts = [(-30, -40), (2, -92), (34, -142), (62, -172)] if kind == "horse" else [(-18, -32), (14, -66), (44, -98), (64, -112)]
    for i, p in enumerate(mane_pts + [lerp(mane_pts[j], mane_pts[j + 1], 0.5) for j in range(len(mane_pts) - 1)]):
        if kind == "horse":
            for jj, (dx_, dy_, ww) in enumerate(((-90, 20, 36), (-60, 56, 28))):
                tip = add(p, (dx_ - 12 * (i % 3), dy_ + 14 * (i % 2)))
                mid = add(lerp(p, tip, 0.5), (10, -20 if jj == 0 else -6))
                tip2 = add(tip, (-16, 18))
                lk = brush([p, mid, tip, tip2], ww, lambda t: (1 - t ** 1.3), n=16)
                hg.add(lk, vgrad((0, mane), (0.5, mane), (1, mane_tip)), ink, q.sw * 0.8)
                hg.add(brush([lerp(p, mid, 0.4), mid, tip], 2.2, "taper", n=8), mix(mane, "#ffdfb0", 0.32), opacity=0.55)
        else:
            tip = add(p, (-14, -20))
            hg.add(brush([p, tip], 9.5, "head", n=6), mane, ink, q.sw * 0.6)
    if kind == "horse":
        for fl_pts in ([(68, -176), (100, -184), (114, -150)], [(72, -174), (108, -174), (112, -134)]):
            fl = brush(fl_pts, 18, lambda t: 1 - t, n=12)
            hg.add(fl, vgrad((0, mane), (1, mane_tip)), ink, q.sw * 0.7)
        for i in range(3):
            p0 = (168 + i * 6, -64 + i * 6)
            hg.add(brush([p0, (p0[0] + 18, p0[1] - 8), (p0[0] + 34, p0[1] + 2)], 5 - i, "taper", n=8), "#f0e8f0", opacity=0.5)
    else:
        for i in range(4):
            x = 126 + i * 5
            hg.add(smooth([(x, -14), (x + 4, -14), (x + 2, -6, "s")], True), "#f4ecd8", ink, 0.6)
    head.extend(hg.mapped(T))
    layers = {"eyes": {}}
    for st in ("open", "half", "closed", "wide", "happy"):
        eg = Group()
        stt = {"half": "open", "wide": "open", "happy": "closed"}.get(st, st)
        animal_eye(eg, ec, 25, 16 * (0.6 if st == "half" else 1), state=stt, glow=glow, ang=-0.35, ink=ink, lashes=False)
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


# ----------------------------------------------------------------- elephant (Asian/Indian Elephas maximus)
@character("kuvalayapida")
def kuvalayapida():
    from kit import scales, fur, tube as _tube
    S = 1.0
    coat, sh, ink = "#7e7a8c", "#59556c", "#22202c"
    steel, steel_sh = "#8a9ab0", "#566782"
    q = Quad("kuvalayapida", "Kuvalayāpīḍa", S, coat, sh, ink=ink, hoof=coat, ember="#ff7a3a")
    ch = q.ch
    ch.precision = 0
    body = ch.part("body", "", (0, 0), 0)
    # Distinct arched convex Asian elephant spine & deep massive barrel
    bp = smooth([
        (154, -338), (94, -408), (-18, -424), (-128, -398), (-196, -332),
        (-218, -238), (-188, -172), (-68, -148), (64, -152), (144, -188), (174, -264),
    ], True)
    _fill(body, bp, coat, sh, ellipse_region((0, -56), 265, 158, n=42), ink=ink, sw=3.2, grad=True)
    # Subtle heavy skin fold creases on flank & shoulder
    for pts in ([(-148, -260), (-154, -196)], [(-124, -252), (-128, -188)], [(110, -258), (118, -194)]):
        body.add(brush(pts, 2.6, "taper", n=6), mix(sh, ink, 0.35), opacity=0.55)
    dress(body, bp, coat, sh, ink, 1.6, demon="#ff7a3a", seed=13, sw=3.2, fur_n=20)
    # war caparison + scale-mail armour + gold trims and bells
    cp = smooth([(122, -378), (-132, -394), (-172, -252), (-20, -222), (122, -248)], True)
    body.add(cp, vgrad((0, "#c82d42"), (1, "#7a1828")))
    arm = smooth([(104, -370), (-112, -382), (-144, -282), (-20, -262), (104, -278)], True)
    body.add(arm, vgrad((0, light(steel, 0.25)), (0.5, steel), (1, steel_sh)))
    scales(body, arm, "#3a4a64", size=22, op=0.55, w=1.8, hi="#e8f0ff")
    body.ink(arm, 2.4, ink)
    for pts in ([(104, -370), (-112, -382)], [(-144, -282), (-20, -262), (104, -278)]):
        body.add(brush(pts, 9, "flat"), GOLD, GOLD_INK, 0.8)
    body.add(brush([(-172, -252), (-20, -222), (122, -248)], 12, "flat"), GOLD, GOLD_INK, 0.9)
    for i in range(10):
        x = -158 + i * 30
        y = -238 + abs(x + 20) * 0.08
        body.add(brush([(x, y), (x, y + 18)], 2.2, "flat", n=3), GOLD_SH)
        body.add(circle((x, y + 22), 5.2), GOLD, GOLD_INK, 0.7)
    for i in range(4):
        c = (-70 + i * 50, -322)
        body.add(circle(c, 11.5), GOLD, GOLD_INK, 0.8)
        body.add(circle(c, 5.2), RUBY)
    body.ink(cp, 3.0, ink)
    for nm, pts, z, far in (("leg_fb", [(70, -206), (76, -102), (78, -2)], -2, True),
                            ("leg_bb", [(-132, -206), (-126, -102), (-124, -2)], -2, True),
                            ("leg_ff", [(110, -206), (114, -102), (116, -2)], -1, False),
                            ("leg_bf", [(-172, -206), (-164, -102), (-162, -2)], -1, False)):
        lg = q.leg(nm, pts, [46, 39, 38], z, far=far, foot="pad", top_ink_from=0)
        x = pts[1][0]
        mc = steel if not far else q.back(steel)
        gp = smooth([(x - 34, -156), (x + 34, -156), (x + 32, -82), (x, -66, "s"), (x - 32, -82)], True)
        lg.add(gp, vgrad((0, light(mc, 0.2)), (1, shade(mc, 0.8))), ink, 2.2)
        lg.add(brush([(x - 34, -154), (x + 34, -154)], 6, "flat"), GOLD, GOLD_INK, 0.6)
        lg.add(circle((x, -114), 6.2), GOLD, GOLD_INK, 0.6)
        lg.add(brush([(x - 40, -36), (x + 40, -32)], 8.5, "flat"), GOLD, GOLD_INK, 0.7)
        for j in range(5):
            lg.add(circle((x - 28 + j * 14, -20), 4.2), GOLD, GOLD_INK, 0.6)
    q.tail([(-214, -310), (-232, -254), (-234, -198)], 6.5, z=-1)
    pv = (154, -296)
    head = ch.part("head", "body", pv, 2)
    T = frame(pv, 1.0)
    hg = Group()
    # Twin-domed crown iconic to Asian elephants
    hp = smooth([
        (-42, -106), (12, -162), (56, -164), (104, -128),
        (140, -64), (144, 12), (112, 64), (62, 74), (10, 58), (-42, 32),
    ], True)
    hg.add(hp, vgrad((0, light(coat, 0.14)), (1, coat)))
    shade_in(hg, hp, halfplane((150, 200), (120, -200)), sh)
    fur(hg, hp, mix(sh, ink, 0.3), n=12, length=16, w=1.6, ang=2.0, seed=2, op=0.55)
    hg.rim(hp, 6.5, "#cbc6dc", 0.65)
    hg.ink(hp, 3.2, ink)
    # Graceful deeply wrinkled S-curved prehensile trunk with finger-tip curl
    tr = _tube([(112, 8), (138, 92), (144, 178), (154, 246), (188, 276), (214, 250)], [46, 35, 27, 19, 13, 7.5])
    hg.add(tr["path"], vgrad((0, coat), (1, sh)))
    shade_in(hg, tr["path"], halfplane((150, -50), (170, 300)), sh)
    for i in range(2, len(tr["left"]) - 3, 2):
        hg.add(brush([tr["left"][i], tr["center"][i], tr["right"][i]], 2.1, "taper", n=5), mix(sh, ink, 0.45), opacity=0.75)
    hg.rim(tr["path"], 5, "#cbc6dc", 0.52)
    hg.ink(tr["path"], 3.0, ink)
    for t_ in (0.35, 0.55):
        i = int(len(tr["center"]) * t_)
        band(hg, tr["left"][i], tr["right"][i], 8.5, GOLD, sag=0.15)
    # Ivory tusk with gold bands and steel battle cap
    tk = brush([(80, 50), (132, 98), (196, 98), (232, 58)], 19, lambda t: 1 - 0.76 * t, n=20)
    hg.add(tk, vgrad((0, "#fffaee"), (1, "#d6c8ac")), ink, 2.6)
    for p_ in ((128, 96), (164, 102)):
        hg.add(ellipse(p_, 6.5, 11.5, 0.3), GOLD, GOLD_INK, 0.8)
    hg.add(smooth([(210, 78), (242, 46), (248, 24, "s"), (224, 62)], True), "#d8e0ec", ink, 2)
    # Larger scalloped Asian elephant fan ear with authentic subtle depigmentation speckles
    ear = smooth([(12, -104), (-64, -128), (-124, -56), (-106, 68), (-46, 98), (14, 44)], True)
    hg.add(ear, vgrad((0, coat), (1, sh)))
    shade_in(hg, ear, ellipse_region((-54, 4), 46, 68), "#b68e9c")
    for sx, sy, sr in ((-92, -32, 7), (-98, 20, 8.5), (-82, 56, 6.5), (-66, 78, 5.5)):
        hg.add(ellipse((sx, sy), sr, sr * 0.7, 0.3), "#d4b0ac", opacity=0.45)
    hg.ink(ear, 3.0, ink)
    hg.add(brush([(-116, -52), (-100, 64), (-46, 94)], 6.5, "flat", n=14), GOLD, GOLD_INK, 0.6)
    hg.add(brush([(-22, -84), (-76, -42), (-64, 34)], 2.6, "taper"), mix(sh, ink, 0.4), opacity=0.72)
    # Armoured forehead plate (nethipattam) with spike and crimson plume
    pl = smooth([(20, -152), (104, -124), (136, -64), (140, 22), (126, 72), (112, 22), (96, -52), (40, -102)], True)
    hg.add(pl, vgrad((0, light(steel, 0.3)), (0.5, steel), (1, steel_sh)))
    hg.ink(pl, 2.6, ink)
    hg.add(brush([(20, -152), (104, -124), (136, -64), (140, 22), (126, 72)], 7.5, "flat", n=20), GOLD, GOLD_INK, 0.7)
    for p_ in ((60, -118), (102, -84), (120, -32), (124, 22)):
        hg.add(circle(p_, 5.2), GOLD, GOLD_INK, 0.6)
    hg.add(ellipse((96, -74), 12.5, 15.5), RUBY, GOLD_INK, 0.8)
    sp = smooth([(36, -152), (54, -156), (40, -216, "s")], True)
    hg.add(sp, "#d8e0ec", ink, 2)
    for tip in ((-12, -242), (12, -256), (-34, -222)):
        hg.add(lock((40, -162), tip, 20, 0.2, curl=0.4), vgrad((0, "#e04a3a"), (1, "#8a1a2a")), ink, 1.6)
    head.extend(hg.mapped(T))
    layers = {"eyes": {}}
    for st in ("open", "half", "closed", "wide", "happy"):
        eg = Group()
        stt = {"half": "open", "wide": "open", "happy": "closed"}.get(st, st)
        animal_eye(eg, (70, -30), 21, 12 * (0.6 if st == "half" else 1), state=stt, glow="#e8402a", ink=ink, lashes=False)
        if stt == "open":
            eg.add(ellipse((70, -30), 26, 18), "#ff5a2a", opacity=0.2)
            eg.add(brush([(50, -46), (72, -40), (92, -50)], 5, "taper"), ink)
        layers["eyes"][st] = eg.mapped(T)
    ch.set_layers(layers)
    return ch


# ----------------------------------------------------------------- creatures (Indian Peafowl Pavo cristatus)
@character("peacock")
def peacock():
    ch = Character("peacock", "Peacock", "creature")
    ink = "#162436"
    blue, blue_hi, blue_sh = "#1f56b8", "#3a88e0", "#133578"
    emerald, em_hi, em_sh = "#1f7d58", "#48b87a", "#144d38"

    # Plump sculpted breast flowing cleanly into lower saddle back
    body = ch.part("body", "", (0, 0), 0)
    bp = smooth([
        (46, -126), (26, -142), (-14, -130), (-48, -104),
        (-62, -74), (-38, -56), (12, -56), (42, -78), (50, -104),
    ], True)
    body.add(bp, vgrad((0, blue_hi), (0.55, blue), (1, blue_sh)))
    shade_in(body, bp, ellipse_region((12, -38), 64, 34), blue_sh)
    # Overlapping iridescent feather sheen arcs on chest
    for ry, rx0 in ((-108, 18), (-92, 12), (-76, 6)):
        for k in range(3):
            cx = rx0 - k * 14
            body.add(brush([(cx - 5, ry), (cx, ry + 5), (cx + 5, ry)], 1.2, "taper", n=4), "#6cb8ff", opacity=0.45)
    body.rim(bp, 3.2, "#78b8ff", 0.55)
    body.ink(bp, 1.9, ink)

    # Lush layered cascading train of iridescent covert plumes with bronze/teal/sapphire ocelli
    tail = ch.part("tail", "body", (-46, -86), -1)
    tr = smooth([
        (-36, -102), (-118, -98), (-206, -74), (-276, -34),
        (-284, -8), (-254, -2), (-188, -10), (-114, -30), (-50, -64),
    ], True)
    tail.add(tr, vgrad((0, em_hi), (0.45, emerald), (1, em_sh), x1=1, y1=0, x2=0, y2=0))
    shade_in(tail, tr, halfplane((-290, -10), (0, -68)), em_sh)
    # Individual flowing feathery plumes & lacy green filaments
    for i in range(18):
        t = i / 17.0
        bx = -50 - i * 4
        by = -94 + (i % 3) * 6
        tx = -102 - 178 * t + (8 if i % 2 else -6)
        ty = -84 + 78 * t + (6 if i % 3 == 0 else -5)
        tail.add(brush([(bx, by), (lerp((bx, by), (tx, ty), 0.5)[0], by + 16), (tx, ty)],
                       1.5, "taper", n=8), "#9ad458" if i % 2 == 0 else "#4ea87a", opacity=0.72)
    # Multi-ringed shimmering ocelli eyespots arranged in organic cascading rows
    spots = [
        (-86, -84), (-112, -78), (-136, -70), (-162, -62), (-186, -54), (-212, -44), (-238, -32), (-264, -18),
        (-104, -60), (-130, -52), (-158, -42), (-186, -32), (-214, -24), (-244, -14),
        (-126, -38), (-154, -28), (-182, -18), (-212, -12),
    ]
    for idx, (x, y) in enumerate(spots):
        sc = 0.92 + 0.16 * (idx % 3)
        c = (x, y)
        tail.add(ellipse(c, 8.2 * sc, 6.2 * sc, 0.32), "#d6a43e")
        tail.add(ellipse(c, 6.2 * sc, 4.8 * sc, 0.32), "#22b89a")
        tail.add(ellipse(add(c, (0.6, 0)), 4.0 * sc, 3.2 * sc, 0.32), "#1f4ec8")
        tail.add(ellipse(add(c, (1.0, 0)), 2.1 * sc, 1.8 * sc, 0.32), "#0f2050")
    tail.ink(tr, 1.8, ink)

    # Barred cinnamon & cream scalloped folded wing
    wg = ch.part("wing_f", "body", (12, -104), 1)
    wp = smooth([(20, -110), (-10, -116), (-56, -96), (-78, -74), (-44, -66), (4, -76)], True)
    wg.add(wp, vgrad((0, "#e2c48c"), (1, "#b48a54")))
    for i in range(6):
        wx = -4 - i * 11
        wg.add(brush([(wx, -108 + i * 2), (wx - 10, -74)], 2.3, "taper", n=6), "#4f3b2b", opacity=0.72)
    shade_in(wg, wp, halfplane((-84, -78), (40, -88)), "#967042")
    wg.ink(wp, 1.7, ink)

    # Articulated avian legs with reversed ankle bend, tarsal spur & 3+1 gripping toes
    for nm, x, z, col in (("leg_b", -4, -1, "#857364"), ("leg_f", 14, 1, "#a69280")):
        lg = ch.part(nm, "body", (x, -64), z)
        lg.add(brush([(x, -64), (x - 5, -34), (x + 2, -4)], 4.4, "flat", n=8), col, ink, 1.2)
        # Tarsal spur on back of leg
        lg.add(brush([(x - 2, -18), (x - 9, -15)], 2.0, "taper", n=4), "#d8ccb8", ink, 0.6)
        # Gripping toes
        for tx, ty in ((14, -1), (9, -3), (-11, -1)):
            lg.add(brush([(x + 2, -3), (x + tx, ty)], 2.4, "flat", n=4), col, ink, 0.9)

    # Graceful S-curved royal blue neck, authentic white cheek eye-patch & 11-feather crest fan
    head = ch.part("head", "body", (24, -118), 2)
    nk = smooth([
        (12, -116), (22, -148), (18, -172), (28, -196),
        (46, -200), (58, -190), (50, -174), (42, -148), (44, -118),
    ], True)
    head.add(nk, vgrad((0, blue_hi), (0.5, blue), (1, blue_sh)))
    shade_in(head, nk, halfplane((40, -210), (48, -100)), blue_sh)
    head.ink(nk, 1.8, ink)
    # Delicate slightly curved horn beak
    head.add(smooth([(55, -192), (72, -186, "s"), (54, -180)], True), vgrad((0, "#e6d8ba"), (1, "#b8a484")), ink, 1.0)
    # Signature white facial cheek patch flanking the eye (real Indian peafowl)
    head.add(ellipse((43, -188), 9.0, 5.2, -0.15), "#fbf7ef", ink, 0.6)
    head.add(brush([(36, -195), (48, -193)], 1.2, "taper", n=4), "#162436", opacity=0.7)
    # Fan of 11 delicate spatula-tipped royal crest feathers
    for i in range(11):
        ang = math.radians(-58 + i * 11.5)
        bx = 36 + i * 0.9
        by = -197
        flen = 28 + 4 * math.sin(i * 0.9)
        tip = (bx + math.sin(ang) * flen, by - math.cos(ang) * flen)
        head.add(brush([(bx, by), tip], 0.9, "flat", n=4), "#2a64c8")
        head.add(ellipse(tip, 2.3, 2.8, ang), "#22b89a", ink, 0.55)
        head.add(circle(tip, 0.9), "#162436")

    layers = {"eyes": {}}
    for st in ("open", "half", "closed", "wide", "happy"):
        eg = Group()
        if st in ("closed", "happy"):
            eg.add(brush([(39, -188), (46, -187)], 1.4, "taper", n=4), ink)
        else:
            eg.add(circle((43, -188), 2.6 if st != "half" else 1.7), "#161214")
            eg.add(circle((42.2, -189.0), 0.9), "#ffffff")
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
            ang = 2.05 + i * 0.11
            c0 = (fx - 12, fy + 16)
            fe = ellipse(c0, 74, 18, ang)
            wg.add(fe, vgrad((0, col), (0.55, shade(col, 0.86)), (1, dark)))
            tipc = add(c0, (math.cos(ang) * 40, math.sin(ang) * 40))
            tp_ = clip(ellipse_pts(tipc, 36, 15, 20, ang), fe.poly(8))
            if len(tp_) > 2:
                wg.add(tp_, dark, opacity=0.92)
            wg.add(brush([c0, add(c0, (math.cos(ang) * 58, math.sin(ang) * 58))], 1.6, "taper", n=4), edge, opacity=0.75)
            wg.ink(fe, 2.0, ink)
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
