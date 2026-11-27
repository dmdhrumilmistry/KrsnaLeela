"""Hair, veils, turbans and crowns.  Head-local coordinates (cranium centre,
scaled by R).  Each style returns (back_group, front_group)."""
import math
from geom import Group, polyline, vgrad, smooth, ellipse, circle, add, sub, mul, lerp, rot, norm, perp, dist, halfplane, ellipse_pts
from kit import brush, lock, shade_in, W_SIL, W_IN, peacock_feather, flower, bead_chain, band, leaf
from palette import INK, shade, light, mix, GOLD, GOLD_SH, GOLD_HI, PEARL, RUBY, EMERALD


class HairKit:
    def __init__(self, R, color, ink=INK, sw=None):
        self.R = R
        self.col = color
        self.sh = shade(color, 0.72)
        self.hi = light(color, 0.38) if color not in ("#ff00a7",) else "#ff00a7"
        from palette import hex2rgb
        r, g_, b = hex2rgb(color) if not color.startswith("#ff00a") else (0.5, 0.5, 0.5)
        lum = 0.3 * r + 0.59 * g_ + 0.11 * b
        self.ink = mix(color, "#000000", 0.35) if lum < 0.2 else ink
        self.sw = sw or W_SIL * R / 46

    def r(self, x, y):
        return (x * self.R, y * self.R)

    def P(self, pts):
        out = []
        for p in pts:
            q = self.r(p[0], p[1])
            out.append(q + tuple(p[2:]))
        return out

    def mass(self, pts):
        return smooth(self.P(pts), True)

    def wl(self, pts, w, curl=0.0, w_root=1.0):
        """Wavy lock through several points (R units)."""
        P = [self.r(*p) for p in pts]
        if curl:
            from geom import norm as _n, rot as _r
            d = _n(sub(P[-1], P[-2]))
            L = sum(dist(a, b) for a, b in zip(P, P[1:]))
            P.append(add(P[-1], mul(_r(d, curl), L * 0.10)))
            d2 = _r(d, curl * 1.5)
            P.append(add(P[-1], mul(d2, L * 0.045)))

        def prof(t):
            return max(0.0, 1 - t ** 1.5) * min(1.0, 0.8 + t * 2)

        return brush(P, w * self.R, prof, n=26)

    def lk(self, root, tip, w, bend=0.0, curl=0.0):
        return lock(self.r(*root), self.r(*tip), w * self.R, bend, curl=curl)

    def draw(self, g, shapes, fill=None, sh=None, light_dir=True, union=True, shade_region=None, grad=None):
        """Union-outline: ink all shapes thick first, then fill them (soft per-lock
        gradient for hair), then optional flat cel shade."""
        fill = fill or self.col
        sh = sh or self.sh
        if grad is None:
            grad = union
        ink = self.ink
        if union:
            for s in shapes:
                g.ink(s, self.sw * 1.35, ink)
        if grad and isinstance(fill, str) and not fill.startswith("#ff00a"):
            fill = vgrad((0, mix(fill, self.hi, 0.35)), (0.5, fill), (1, mix(fill, sh, 0.85)))
        elif grad:
            fill = vgrad((0, fill), (0.55, fill), (1, sh))
        for s in shapes:
            g.add(s, fill)
        if shade_region is not None or not grad:
            reg = shade_region or halfplane(self.r(2.0, -0.35), self.r(-2.0, 0.55))
            for s in shapes:
                shade_in(g, s, reg, sh)
        if not union:
            for s in shapes:
                g.ink(s, self.sw, ink)

    def ring(self, g, c=(0.0, -0.08), rad=0.80, a0=198, a1=300, n=7, w=0.12, col=None, op=0.8, zig=0.07):
        """Anime 'angel ring' highlight: a band along the skull with zig-zag lower edge."""
        col = col or mix(self.col, "#8a8cc0", 0.55)
        cc = self.r(*c)
        R = self.R
        outer, inner = [], []
        m = n * 4
        for j in range(m + 1):
            t = j / m
            a = math.radians(a0 + (a1 - a0) * t)
            tp = math.sin(math.pi * t) ** 0.6
            ro = (rad + w * 0.5 * tp) * R
            outer.append(add(cc, (math.cos(a) * ro, math.sin(a) * ro)))
        for i in range(2 * n + 1):
            t = i / (2 * n)
            a = math.radians(a0 + (a1 - a0) * t)
            tp = math.sin(math.pi * t) ** 0.6
            ri = (rad - w * 0.5 * tp - (zig * tp if i % 2 else 0)) * R
            inner.append(add(cc, (math.cos(a) * ri, math.sin(a) * ri)))
        g.add(polyline(outer + inner[::-1], True), col, opacity=op)

    def strands(self, g, lines, w=0.025, op=0.55, col=None):
        for pts in lines:
            g.add(brush(self.P(pts), w * self.R, "taper", n=12), col or self.ink, opacity=op)


# -------------------------------------------------------------------- styles
def _gloss(k, front, c=(0.0, -0.06), rad=0.80, a0=200, a1=298):
    """Extra glossy sheen: brighter ring, inner sheen line and a few sparkles."""
    k.ring(front, c=c, rad=rad, a0=a0, a1=a1, n=7, op=0.95, w=0.15, col=mix(k.col, "#a8b4f0", 0.6))
    k.ring(front, c=c, rad=rad - 0.02, a0=a0 + 12, a1=a1 - 14, n=6, op=0.9, w=0.05, zig=0.03, col="#dfe6ff")
    for (x, y, a) in ((-0.62, -0.62, 0.7), (0.32, -0.92, 1.4), (-0.20, -0.90, 1.2)):
        p = k.r(x, y)
        front.add(brush([p, add(p, (math.cos(a) * 0.10 * k.R, math.sin(a) * 0.10 * k.R))], 0.025 * k.R, "taper", n=5),
                  "#ffffff", opacity=0.8)


def curly(R, color, feather=False, length=1.0, ink=INK, extra_front=None, side_lock=True, band_col=None, gloss=False,
          flowers=None, band=True):
    """Kṛṣṇa's soft curly locks: flowing clumps around the face and onto the shoulders."""
    k = HairKit(R, color, ink)
    back, front = Group(), Group()
    L = length
    # ---- back: mass + flowing clumps over the nape and shoulders
    bshapes = [k.mass([(-1.08, 0.30), (-1.14, -0.35), (-0.85, -0.92), (-0.15, -1.18), (0.55, -1.05), (0.98, -0.62),
                       (1.10, -0.05), (1.06, 0.45), (0.80, 0.58), (0.2, 0.60), (-0.5, 0.80), (-0.95, 0.78)])]
    y = lambda v: 0.55 + (v - 0.55) * L
    clumps = [([(-1.02, 0.05), (-1.22, 0.45), (-1.14, y(0.95)), (-1.30, y(1.35))], 0.46, 1.6),
              ([(-0.82, 0.30), (-0.98, 0.70), (-0.86, y(1.10)), (-1.02, y(1.50))], 0.44, 1.7),
              ([(-0.56, 0.45), (-0.70, 0.85), (-0.58, y(1.20)), (-0.72, y(1.55))], 0.40, 1.6),
              ([(-0.30, 0.50), (-0.40, 0.85), (-0.30, y(1.15)), (-0.42, y(1.38))], 0.32, 1.5),
              ([(0.96, 0.05), (1.12, 0.40), (1.04, y(0.78)), (1.18, y(1.02))], 0.34, -1.6),
              ([(0.76, 0.30), (0.88, 0.62), (0.80, y(0.95)), (0.94, y(1.16))], 0.28, -1.5)]
    for pts, w, curl in clumps:
        bshapes.append(k.wl(pts, w, curl))
    k.draw(back, bshapes)
    k.strands(back, [[(-1.0, 0.45), (-1.08, 0.8), (-1.06, 1.05)], [(-0.80, 0.70), (-0.86, 1.0), (-0.84, 1.25)],
                     [(-0.5, 0.85), (-0.55, 1.1)], [(1.0, 0.45), (1.04, 0.72)]], op=0.9, col=k.sh, w=0.03)
    # ---- front: cap, bangs in soft curving clumps, locks framing the face
    cap = k.mass([(-0.98, 0.40), (-1.10, -0.30), (-0.85, -0.92), (-0.15, -1.20), (0.58, -1.06), (1.0, -0.62),
                  (1.06, -0.12), (0.92, 0.05), (0.55, -0.42), (0.10, -0.52), (-0.35, -0.45), (-0.55, -0.20),
                  (-0.70, 0.12), (-0.82, 0.38)])
    fr = [cap]
    bangs = [([(0.62, -0.96), (0.86, -0.62), (0.98, -0.30), (1.04, -0.10)], 0.48, -0.45),
             ([(0.34, -1.02), (0.52, -0.66), (0.60, -0.38), (0.68, -0.20)], 0.48, -0.5),
             ([(0.04, -1.04), (0.16, -0.70), (0.24, -0.42), (0.26, -0.24)], 0.46, -0.4),
             ([(-0.26, -1.00), (-0.18, -0.66), (-0.12, -0.42), (-0.16, -0.26)], 0.44, 0.45),
             ([(-0.54, -0.90), (-0.52, -0.56), (-0.50, -0.34), (-0.56, -0.18)], 0.42, 0.5),
             ([(-0.80, -0.62), (-0.84, -0.30), (-0.80, -0.06), (-0.86, 0.10)], 0.32, 0.6)]
    if side_lock:
        bangs.append(([(0.90, -0.50), (1.02, -0.10), (0.98, 0.30), (1.04, 0.62)], 0.24, -1.2))
    for pts, w, curl in bangs:
        fr.append(k.wl(pts, w, curl))
    # long lock behind the ear, falling to the shoulder (frames the face)
    fr.append(k.wl([(-0.92, -0.05), (-1.02, 0.35), (-0.94, 0.80), (-1.02, 1.15)], 0.26, 1.5))
    if extra_front:
        fr.extend(extra_front(k))
    k.draw(front, fr)
    if gloss:
        _gloss(k, front)
    else:
        k.ring(front, c=(0.0, -0.06), rad=0.80, a0=200, a1=298, n=7, op=0.7, w=0.13)
    k.strands(front, [[(0.66, -0.66), (0.84, -0.40), (0.92, -0.18)], [(0.36, -0.70), (0.48, -0.46), (0.56, -0.30)],
                      [(0.08, -0.72), (0.16, -0.48), (0.20, -0.34)], [(-0.2, -0.72), (-0.15, -0.50), (-0.15, -0.36)],
                      [(-0.5, -0.66), (-0.48, -0.44), (-0.52, -0.30)], [(-0.96, 0.4), (-0.98, 0.8)]], op=0.9, w=0.026,
              col=k.sh)
    if flowers:
        for (x, y, r), col in zip(((-0.78, -0.50, 0.15), (-0.62, -0.72, 0.12), (-0.90, -0.30, 0.11)), flowers * 3):
            flower(front, k.r(x, y), r * R, col, "#f7d23a", sw=0.5 * R / 46)
        front.add(leaf(k.r(-0.98, -0.52), math.radians(200), 0.22 * R, 0.09 * R), "#5a9a4a", "#2a4a2a", 0.5)
    if not band:
        if feather:
            _feather_tie(front, k, (-0.36, -0.90), (-0.62, -2.05))
        return back, front
    # gold head band across the hair with a central jewel and pearl drops
    bc = band_col or GOLD
    bpts = k.P([(0.98, -0.52), (0.62, -0.76), (0.10, -0.86), (-0.42, -0.80), (-0.80, -0.56), (-0.98, -0.30)])
    front.add(brush(bpts, 0.07 * R, lambda t: 0.55 + 0.45 * math.sin(math.pi * t), n=30), bc, "#8a5a1e", 0.5 * R / 46)
    front.add(brush([add(p, (0, -0.02 * R)) for p in bpts[1:5]], 0.025 * R, "taper", n=20), GOLD_HI, opacity=0.85)
    for x, yy in ((0.62, -0.76), (-0.42, -0.80)):
        front.add(circle(k.r(x, yy), 0.035 * R), PEARL, "#8a5a1e", 0.4 * R / 46)
    jc = k.r(0.10, -0.86)
    front.add(ellipse(jc, 0.075 * R, 0.09 * R), RUBY, "#8a5a1e", 0.6 * R / 46)
    front.add(circle(add(jc, (-0.02 * R, -0.03 * R)), 0.025 * R), "#ffffff", opacity=0.85)
    if feather:
        _feather_tie(front, k, (-0.36, -0.90), (-0.62, -2.05))
    return back, front


def _feather_tie(g, k, base, tip):
    R = k.R
    b = k.r(*base)
    t = k.r(*tip)
    peacock_feather(g, b, t, s=R / 46 * 1.15)
    # little gold clasp + flower at the base
    g.add(ellipse(add(b, (0, 0.02 * R)), 0.10 * R, 0.07 * R, -0.4), GOLD, "#8a5a1e", 0.6 * R / 46)
    g.add(circle(add(b, (0, 0.02 * R)), 0.035 * R), RUBY)


def topknot(R, color, ink=INK, pearls=True, feather=False, small=False, locks=True, gloss=False):
    """Hair gathered into a bun on top (Balarāma, baby Kṛṣṇa, some gopas)."""
    k = HairKit(R, color, ink)
    back, front = Group(), Group()
    bsh = [k.mass([(-1.08, 0.10), (-1.06, -0.55), (-0.60, -1.06), (0.10, -1.13), (0.70, -0.90), (1.0, -0.40),
                   (1.0, 0.10), (0.6, 0.30), (-0.30, 0.50), (-0.80, 0.62)])]
    if locks:
        bsh += [k.lk((-0.92, 0.25), (-1.10, 0.95), 0.30, 0.10, -0.8), k.lk((-0.62, 0.38), (-0.78, 1.05), 0.28, 0.12, -0.7)]
    k.draw(back, bsh)
    # bun
    bun_c = (-0.20, -1.18) if not small else (-0.05, -1.10)
    br = 0.40 if not small else 0.30
    bun = k.mass([(bun_c[0] - br, bun_c[1] + 0.12), (bun_c[0] - br * 0.9, bun_c[1] - br * 0.6), (bun_c[0], bun_c[1] - br),
                  (bun_c[0] + br * 0.9, bun_c[1] - br * 0.55), (bun_c[0] + br, bun_c[1] + 0.12)])
    cap = k.mass([(-1.08, 0.12), (-1.06, -0.52), (-0.62, -1.06), (0.10, -1.14), (0.72, -0.92), (1.0, -0.42),
                  (1.0, -0.12), (0.62, -0.46), (0.10, -0.55), (-0.40, -0.42), (-0.62, -0.12), (-0.80, 0.28), (-0.95, 0.42)])
    shapes = [bun, cap]
    fr = [((0.80, -0.66), (1.0, -0.08), 0.28, -0.10, 0.5), ((0.52, -0.74), (0.70, -0.20), 0.28, -0.08, 0.4),
          ((0.22, -0.82), (0.30, -0.30), 0.28, 0.02, -0.2), ((-0.08, -0.84), (-0.10, -0.30), 0.28, 0.08, -0.4),
          ((-0.38, -0.74), (-0.46, -0.18), 0.28, 0.10, -0.5), ((-0.62, -0.10), (-0.50, 0.40), 0.18, -0.05, 0.5)]
    if small:
        fr = [((0.6, -0.7), (0.82, -0.25), 0.26, -0.1, 0.6), ((0.25, -0.82), (0.36, -0.36), 0.26, 0.0, -0.3),
              ((-0.12, -0.84), (-0.14, -0.38), 0.26, 0.08, -0.5), ((-0.5, -0.7), (-0.6, -0.25), 0.26, 0.1, -0.5)]
    for root, tip, w, bend, curl in fr:
        shapes.append(k.lk(root, tip, w, bend, curl))
    k.draw(front, shapes)
    if gloss:
        _gloss(k, front, c=(-0.04, -0.02), rad=0.84, a0=205, a1=290)
    else:
        k.ring(front, c=(-0.04, -0.02), rad=0.86, a0=200, a1=290, n=5)
    k.ring(front, c=bun_c, rad=br * 0.62, a0=200, a1=300, n=3, w=0.06, op=0.9 if gloss else 0.8)
    # binding band around the bun base
    bc = k.r(*bun_c)
    if pearls:
        bead_chain(front, [add(bc, (-br * R * 0.95, br * R * 0.3)), add(bc, (0, br * R * 0.5)), add(bc, (br * R * 0.95, br * R * 0.3))],
                   0.045 * R, PEARL, hi=False)
    else:
        band(front, add(bc, (-br * R * 0.9, br * R * 0.2)), add(bc, (br * R * 0.9, br * R * 0.2)), 0.08 * R, GOLD, sag=0.15)
    if feather:
        _feather_tie(front, k, (bun_c[0] - 0.05, bun_c[1] - br * 0.5), (bun_c[0] - 0.45, bun_c[1] - br * 0.5 - 0.95))
    return back, front


def turban(R, hair, cloth, ink=INK, tail=True, crest=None, wrap_col=None, hair_locks=True, white=False):
    """Cowherd turban (pagri).  crest: None | 'feather' | 'flower' | 'jewel'"""
    k = HairKit(R, hair, ink)
    back, front = Group(), Group()
    # hair visible below the turban at the back of the neck
    bsh = [k.mass([(-1.05, -0.10), (-0.98, -0.6), (0.0, -0.95), (0.95, -0.5), (0.98, 0.05), (0.40, 0.25), (-0.40, 0.45), (-0.85, 0.55)])]
    if hair_locks:
        bsh += [k.lk((-0.85, 0.20), (-0.98, 0.75), 0.26, 0.10, -0.7), k.lk((-0.60, 0.30), (-0.68, 0.80), 0.24, 0.10, -0.6)]
    k.draw(back, bsh)
    if tail:
        ck = HairKit(R, cloth, ink)
        t = smooth(ck.P([(-0.90, -0.62), (-1.20, -0.20), (-1.32, 0.40), (-1.18, 0.95, "s"), (-1.02, 0.42), (-0.82, -0.10)]), True)
        ck.draw(back, [t], union=False)
        for i in range(3):
            back.add(brush(ck.P([(-1.0 - 0.05 * i, -0.3 + 0.1 * i), (-1.12 - 0.04 * i, 0.3 + 0.12 * i)]), 0.03 * R, "taper"),
                     INK, opacity=0.4)
    # side hair under the turban + small fringe
    fsh = [k.mass([(-1.02, -0.12), (-0.6, -0.42), (0.10, -0.50), (0.62, -0.42), (0.98, -0.18), (1.0, 0.05),
                   (0.70, -0.20), (0.30, -0.22), (-0.30, -0.18), (-0.62, 0.02), (-0.78, 0.32), (-0.98, 0.40)])]
    fsh += [k.lk((0.75, -0.32), (0.92, 0.05), 0.22, -0.1, 0.5), k.lk((0.40, -0.40), (0.52, -0.10), 0.22, -0.05, 0.3),
            k.lk((0.05, -0.42), (0.10, -0.14), 0.22, 0.05, -0.3), k.lk((-0.62, -0.10), (-0.52, 0.40), 0.18, -0.05, 0.5)]
    k.draw(front, fsh)
    # turban dome with wrap bands
    ck = HairKit(R, cloth, ink)
    dome = ck.mass([(-1.12, -0.06), (-1.20, -0.62), (-0.80, -1.18), (0.0, -1.38), (0.72, -1.20), (1.12, -0.70),
                    (1.12, -0.25), (0.90, -0.30), (0.40, -0.42), (-0.20, -0.40), (-0.70, -0.25)])
    ck.draw(front, [dome], union=False, shade_region=halfplane(ck.r(2, -1.0), ck.r(-2, 0.2)))
    wc = wrap_col or shade(cloth, 0.88, hue=0.0)
    for i, (a, b, c) in enumerate([((-1.12, -0.45), (0.0, -0.30), (1.10, -0.48)),
                                    ((-1.10, -0.82), (0.0, -0.62), (1.04, -0.86)),
                                    ((-0.85, -1.10), (0.05, -0.92), (0.80, -1.12))]):
        front.add(brush(ck.P([a, b, c]), 0.12 * R, "taper", n=18), wc, opacity=0.9)
        front.add(brush(ck.P([(a[0] + 0.05, a[1] - 0.06), (b[0], b[1] - 0.07), (c[0] - 0.05, c[1] - 0.06)]), 0.035 * R, "taper"),
                  INK, opacity=0.55)
    front.add(brush(ck.P([(-0.6, -1.05), (-0.2, -1.22), (0.3, -1.22)]), 0.08 * R, "taper"), light(cloth, 0.5), opacity=0.8)
    # border band along the lower edge
    front.add(brush(ck.P([(-1.10, -0.10), (-0.70, -0.27), (-0.20, -0.42), (0.40, -0.42), (0.90, -0.30), (1.12, -0.26)]),
                    0.07 * R, "flat", n=24), GOLD if not white else "#e8dcc0", INK, 0.6 * R / 46)
    if crest == "feather":
        _feather_tie(front, k, (0.10, -1.30), (-0.25, -2.25))
    elif crest == "flower":
        flower(front, k.r(0.70, -1.05), 0.16 * R, "#ffffff", "#f7d23a", sw=0.6 * R / 46)
        flower(front, k.r(0.88, -0.86), 0.12 * R, "#e8384f", "#f7d23a", sw=0.6 * R / 46)
    elif crest == "jewel":
        front.add(ellipse(k.r(0.88, -0.62), 0.12 * R, 0.16 * R), RUBY, INK, 0.7 * R / 46)
        front.add(circle(k.r(0.84, -0.68), 0.04 * R), "#ffffff", opacity=0.8)
        pendant = [k.r(0.88, -0.78), k.r(0.70, -1.20), k.r(0.55, -1.55)]
        front.add(brush(pendant, 0.09 * R, "head"), "#f3efe4", INK, 0.5)
    return back, front


def braid(R, color, flowers_col=("#ffffff", "#e8384f"), ink=INK, length=1.0, part_side=True, accessory=None):
    """Gopī hair: side-swept bangs, long braid hanging behind with flowers."""
    k = HairKit(R, color, ink)
    back, front = Group(), Group()
    bsh = [k.mass([(-1.12, 0.10), (-1.10, -0.55), (-0.62, -1.08), (0.10, -1.16), (0.72, -0.92), (1.04, -0.40),
                   (1.06, 0.25), (0.96, 0.90), (0.70, 0.60), (0.0, 0.70), (-0.80, 0.90), (-1.08, 0.70)])]
    # long braid: chain of interlocking lobes from the nape down
    top = (-0.70, 0.70)
    n = int(7 * length) + 2
    lobes = []
    for i in range(n):
        t = i / (n - 1)
        cx = top[0] - 0.18 * math.sin(t * 2.2) - 0.05
        cy = top[1] + 0.12 + i * 0.30
        w = 0.24 * (1 - 0.45 * t)
        side = 1 if i % 2 else -1
        lobes.append(k.mass([(cx - w, cy - 0.12), (cx + side * 0.05, cy - 0.22), (cx + w, cy - 0.10),
                             (cx + w * 0.8, cy + 0.12), (cx - side * 0.05, cy + 0.20), (cx - w * 0.8, cy + 0.12)]))
    end_y = top[1] + 0.12 + (n - 1) * 0.30
    end_x = top[0] - 0.18 * math.sin(2.2) - 0.05
    tassel = k.mass([(end_x - 0.08, end_y + 0.10), (end_x + 0.10, end_y + 0.10), (end_x + 0.16, end_y + 0.55, "s"),
                     (end_x, end_y + 0.42), (end_x - 0.16, end_y + 0.55, "s")])
    k.draw(back, bsh + lobes + [tassel])
    # tassel tie
    band(back, k.r(end_x - 0.12, end_y + 0.08), k.r(end_x + 0.12, end_y + 0.08), 0.07 * R, "#d8304a", sag=0.1)
    # flowers woven into the braid
    for i in range(0, n, 2):
        cx = top[0] - 0.18 * math.sin(i / (n - 1) * 2.2) - 0.05
        cy = top[1] + 0.12 + i * 0.30
        flower(back, k.r(cx + 0.18, cy), 0.11 * R, flowers_col[(i // 2) % len(flowers_col)], "#f7d23a", sw=0.5 * R / 46)
    k.strands(back, [[(-0.9, -0.2), (-0.98, 0.3), (-0.9, 0.7)]], op=0.4)
    # front: centre-ish part, bangs swept toward the face, locks before the ear
    cap = k.mass([(-1.10, 0.15), (-1.08, -0.52), (-0.62, -1.10), (0.12, -1.19), (0.74, -0.94), (1.04, -0.40),
                  (1.02, 0.0), (0.70, -0.40), (0.20, -0.52), (-0.30, -0.42), (-0.55, -0.15), (-0.78, 0.30), (-0.98, 0.48)])
    fr = [cap,
          k.lk((0.78, -0.70), (1.02, 0.30), 0.30, -0.10, 0.25),
          k.lk((0.92, -0.30), (1.04, 0.80), 0.22, -0.06, 0.2),
          k.lk((0.52, -0.80), (0.74, -0.10), 0.30, -0.12, 0.3),
          k.lk((0.22, -0.88), (0.40, -0.22), 0.30, -0.10, 0.2),
          k.lk((-0.10, -0.86), (0.02, -0.26), 0.28, -0.04, 0.1),
          k.lk((-0.40, -0.76), (-0.40, -0.18), 0.28, 0.06, -0.2),
          k.lk((-0.62, -0.20), (-0.48, 0.70), 0.20, -0.06, 0.3)]
    k.draw(front, fr)
    k.ring(front, c=(-0.04, -0.02), rad=0.86, a0=200, a1=292, n=6)
    k.strands(front, [[(0.55, -0.92), (0.70, -0.55), (0.85, -0.1)], [(0.1, -0.98), (0.22, -0.6), (0.3, -0.32)],
                      [(-0.52, -0.92), (-0.55, -0.55), (-0.52, -0.25)]], op=0.45)
    # hair flowers behind the ear
    flower(front, k.r(-0.82, -0.42), 0.15 * R, flowers_col[0], "#f7d23a", sw=0.6 * R / 46)
    flower(front, k.r(-0.68, -0.62), 0.11 * R, flowers_col[-1], "#f7d23a", sw=0.6 * R / 46)
    front.add(leaf(k.r(-0.90, -0.25), math.radians(140), 0.22 * R, 0.09 * R), "#4f9a45", INK, 0.5)
    if accessory == "maang":
        bead_chain(front, [k.r(0.22, -1.05), k.r(0.28, -0.75), k.r(0.32, -0.55)], 0.028 * R, GOLD, hi=False)
        front.add(circle(k.r(0.32, -0.50), 0.06 * R), RUBY, INK, 0.5)
    return back, front


def veil(R, hair, cloth, border=GOLD, ink=INK, bun=True, white_hair=False, sindura=True, back_len=2.6):
    """Married woman: middle-parted hair, cloth veil over the back of the head."""
    k = HairKit(R, hair, ink)
    ck = HairKit(R, cloth, ink)
    back, front = Group(), Group()
    # veil hanging behind (to the waist) + hair mass
    hb = k.mass([(-1.08, 0.05), (-1.05, -0.55), (-0.60, -1.05), (0.10, -1.12), (0.70, -0.90), (1.0, -0.40),
                 (1.0, 0.15), (0.40, 0.40), (-0.40, 0.55), (-0.90, 0.55)])
    k.draw(back, [hb])
    vb = ck.mass([(-0.20, -1.25), (-0.85, -1.05), (-1.30, -0.40), (-1.45, 0.60), (-1.55, 1.70), (-1.50, back_len, "s"),
                  (-0.55, back_len - 0.1, "s"), (-0.55, 1.4), (-0.35, 0.5), (0.20, 0.30), (0.60, 0.60), (0.96, 1.10, "s"),
                  (1.12, 0.40), (1.06, -0.50), (0.60, -1.10)])
    ck.draw(back, [vb], union=False, shade_region=halfplane(ck.r(-0.5, -1.5), ck.r(-2.5, 3.0)))
    for i in range(3):
        x = -1.15 + i * 0.18
        back.add(brush(ck.P([(x + 0.1, 0.0), (x, 1.0), (x - 0.05, back_len - 0.2)]), 0.03 * R, "taper"), INK, opacity=0.35)
    back.add(brush(ck.P([(-1.48, back_len - 0.08), (-1.0, back_len - 0.02), (-0.56, back_len - 0.12)]), 0.10 * R, "flat"),
             border, INK, 0.5)
    # hair front: middle part, smooth sides covering the top of ears
    hf = k.mass([(-1.0, 0.25), (-1.0, -0.45), (-0.55, -0.92), (0.15, -0.98), (0.78, -0.75), (1.00, -0.30),
                 (0.98, 0.05), (0.62, -0.30), (0.20, -0.52), (0.14, -0.40), (-0.30, -0.30), (-0.55, -0.02), (-0.75, 0.32)])
    lk = [k.lk((0.82, -0.40), (0.98, 0.45), 0.20, -0.05, 0.2), k.lk((-0.58, -0.05), (-0.46, 0.55), 0.16, -0.05, 0.3)]
    k.draw(front, [hf] + lk)
    k.ring(front, c=(-0.04, 0.0), rad=0.70, a0=215, a1=300, n=4, w=0.06)
    if sindura:
        front.add(brush(k.P([(0.15, -0.98), (0.18, -0.55)]), 0.05 * R, "taper"), "#d8202a")
    # veil front: covers the crown, border band along the edge framing the face
    vf = ck.mass([(-1.25, 0.55), (-1.25, -0.45), (-0.85, -1.08), (-0.05, -1.32), (0.62, -1.18), (0.95, -0.85),
                  (0.62, -0.88), (0.05, -0.80), (-0.45, -0.55), (-0.78, -0.10), (-0.92, 0.55)])
    ck.draw(front, [vf], union=False, shade_region=halfplane(ck.r(1.0, -1.6), ck.r(-2.0, 0.6)))
    front.add(brush(ck.P([(0.95, -0.85), (0.62, -0.88), (0.05, -0.80), (-0.45, -0.55), (-0.78, -0.10), (-0.92, 0.55)]),
                    0.10 * R, "flat", n=26), border, INK, 0.5 * R / 46)
    for i in range(3):
        front.add(brush(ck.P([(-0.6 - 0.15 * i, -0.95 + 0.1 * i), (-1.0 - 0.06 * i, -0.2 + 0.1 * i), (-1.1 - 0.03 * i, 0.4)]), 0.03 * R, "taper"),
                  INK, opacity=0.35)
    return back, front


def crown(R, hair, ink=INK, feather=True, gem=RUBY, tall=1.0, locks=True, gold=GOLD, gloss=False):
    """Royal mukuṭa over long locks (Kṛṣṇa as prince, kings, Indra)."""
    if locks:
        back, front = curly(R, hair, False, 1.1, ink, gloss=gloss)
    else:
        back, front = short(R, hair, ink)
    k = HairKit(R, gold, ink)
    T = tall
    gi = "#8a5a1e"
    # crown body: tapering dome with lotus-petal points
    cr = k.mass([(-0.80, -0.62), (-0.82, -0.95), (-0.62, -1.10), (-0.50, -1.10 - 0.22 * T, "s"), (-0.32, -1.16),
                 (-0.16, -1.30 - 0.18 * T), (0.04, -1.42 - 0.55 * T, "s"), (0.22, -1.30 - 0.18 * T), (0.40, -1.16),
                 (0.56, -1.10 - 0.22 * T, "s"), (0.70, -1.08), (0.88, -0.92), (0.86, -0.60)])
    front.add(cr, vgrad((0, GOLD_HI), (0.25, gold), (1, mix(gold, GOLD_SH, 0.5))))
    shade_in(front, cr, halfplane(k.r(0.30, -3.0), k.r(0.42, 1.0)), GOLD_SH)
    front.ink(cr, k.sw * 0.9, gi)
    # tiers, petals and jewels
    for y in (-0.98, -1.16):
        front.add(brush(k.P([(-0.62, y + 0.02), (0.04, y - 0.06), (0.70, y)]), 0.03 * R, "taper", n=16), gi, opacity=0.6)
    for x in (-0.48, -0.20, 0.30, 0.58):
        front.add(brush(k.P([(x, -0.86), (x + 0.02, -1.02)]), 0.05 * R, "taper", n=6), GOLD_HI, opacity=0.8)
    lot = k.r(0.04, -1.16 - 0.22 * T)
    for i in range(5):
        an = math.radians(-90 + (i - 2) * 32)
        tip = add(lot, (math.cos(an) * 0.20 * R, math.sin(an) * 0.20 * R))
        front.add(smooth([(lot[0], lot[1], "s"), add(lerp(lot, tip, 0.5), (0.04 * R * math.cos(an + 1.57), 0.04 * R * math.sin(an + 1.57))),
                          (tip[0], tip[1], "s"), add(lerp(lot, tip, 0.5), (-0.04 * R * math.cos(an + 1.57), -0.04 * R * math.sin(an + 1.57)))], True),
                  GOLD_HI, gi, 0.4 * R / 46)
    front.add(ellipse(lot, 0.09 * R, 0.11 * R), gem, gi, 0.5 * R / 46)
    front.add(circle(add(lot, (-0.025 * R, -0.035 * R)), 0.03 * R), "#ffffff", opacity=0.85)
    for x, c in ((-0.50, EMERALD), (0.58, EMERALD), (-0.20, PEARL), (0.30, PEARL)):
        front.add(circle(k.r(x, -1.04), 0.05 * R), c, gi, 0.4 * R / 46)
    # broad band across the forehead with pearls
    bp = k.P([(-0.98, -0.30), (-0.70, -0.60), (-0.20, -0.76), (0.40, -0.76), (0.86, -0.58), (1.0, -0.36)])
    front.add(brush(bp, 0.14 * R, lambda t: 0.6 + 0.4 * math.sin(math.pi * t), n=30), vgrad((0, GOLD_HI), (0.5, gold), (1, GOLD_SH)),
              gi, 0.5 * R / 46)
    bead_chain(front, [add(p, (0, 0.05 * R)) for p in bp[1:5]], 0.025 * R, PEARL, hi=False, ink="#9a8a7a")
    front.add(ellipse(k.r(0.12, -0.74), 0.07 * R, 0.09 * R), gem, gi, 0.4 * R / 46)
    if feather:
        _feather_tie(front, k, (0.36, -1.12 - 0.2 * T), (0.30, -2.25 - 0.4 * T))
    return back, front


def short(R, color, ink=INK, spiky=False, headband=None):
    k = HairKit(R, color, ink)
    back, front = Group(), Group()
    k.draw(back, [k.mass([(-1.08, 0.15), (-1.06, -0.55), (-0.60, -1.06), (0.10, -1.13), (0.70, -0.90), (1.0, -0.40),
                          (1.0, 0.05), (0.5, 0.2), (-0.4, 0.42), (-0.85, 0.55)])])
    cap = k.mass([(-1.08, 0.15), (-1.06, -0.52), (-0.62, -1.06), (0.10, -1.14), (0.72, -0.92), (1.0, -0.42),
                  (1.0, -0.12), (0.62, -0.46), (0.10, -0.55), (-0.40, -0.42), (-0.62, -0.12), (-0.80, 0.28), (-0.95, 0.42)])
    fr = [cap] + [k.lk(a, b, 0.24, bd, c) for a, b, bd, c in [((0.75, -0.7), (0.98, -0.18), -0.1, 0.3),
                                                             ((0.45, -0.8), (0.60, -0.30), -0.05, 0.2),
                                                             ((0.12, -0.84), (0.18, -0.36), 0.04, -0.2),
                                                             ((-0.22, -0.8), (-0.30, -0.30), 0.08, -0.3),
                                                             ((-0.62, -0.1), (-0.52, 0.32), -0.05, 0.4)]]
    k.draw(front, fr)
    k.ring(front, n=5)
    if headband:
        ck = HairKit(R, headband, ink)
        bp = ck.P([(1.0, -0.40), (0.55, -0.66), (0.0, -0.74), (-0.55, -0.62), (-1.02, -0.32)])
        front.add(brush(bp, 0.13 * R, "flat", n=24), headband, ck.ink, 0.6 * R / 46)
        front.add(brush([add(p, (0, -0.03 * R)) for p in bp[1:4]], 0.03 * R, "taper", n=12), light(headband, 0.5), opacity=0.8)
        kn = ck.r(-1.0, -0.30)
        for tip in ((-1.32, 0.10), (-1.22, 0.30)):
            t = brush([kn, lerp(kn, ck.r(*tip), 0.5), ck.r(*tip)], 0.10 * R, lambda u: 1 - 0.5 * u, n=10)
            back.add(t, headband, ck.ink, 0.6 * R / 46)
    return back, front


def bald(R, skin, tuft=None, ink=INK, fringe_col=None):
    """Shaved head with a śikhā tuft (brāhmaṇa)."""
    k = HairKit(R, skin, ink)
    back, front = Group(), Group()
    if fringe_col:
        hk = HairKit(R, fringe_col, ink)
        hk.draw(back, [hk.mass([(-1.06, 0.30), (-1.02, -0.2), (-0.70, 0.0), (-0.40, 0.50), (-0.85, 0.62)])])
    if tuft:
        hk = HairKit(R, tuft, ink)
        hk.draw(front, [hk.lk((-0.35, -1.0), (-0.85, -0.65), 0.22, 0.25, -0.9)])
    return back, front


def jata(R, color, ink=INK, beads=True, white=False):
    """Sage's matted locks piled on the head (Nārada / Garga / sages)."""
    k = HairKit(R, color, ink)
    back, front = Group(), Group()
    bsh = [k.mass([(-1.10, 0.05), (-1.08, -0.55), (-0.60, -1.06), (0.10, -1.13), (0.70, -0.90), (1.0, -0.40),
                   (1.0, 0.10), (0.5, 0.35), (-0.40, 0.60), (-0.90, 0.80)])]
    bsh += [k.lk((-0.95, 0.20), (-1.20, 1.50), 0.30, 0.08, -0.4), k.lk((-0.70, 0.35), (-0.85, 1.65), 0.30, 0.10, -0.3),
            k.lk((-0.45, 0.40), (-0.50, 1.40), 0.24, 0.10, -0.2)]
    k.draw(back, bsh)
    bun = k.mass([(-0.62, -0.95), (-0.70, -1.45), (-0.35, -1.85), (0.10, -1.88), (0.42, -1.55), (0.45, -1.0)])
    cap = k.mass([(-1.08, 0.15), (-1.06, -0.52), (-0.62, -1.06), (0.10, -1.14), (0.72, -0.92), (1.0, -0.42),
                  (0.98, -0.18), (0.62, -0.50), (0.10, -0.62), (-0.40, -0.50), (-0.62, -0.15), (-0.80, 0.28), (-0.95, 0.42)])
    k.draw(front, [bun, cap])
    for y in (-1.15, -1.45):
        front.add(brush(k.P([(-0.62, y + 0.05), (-0.1, y + 0.12), (0.42, y + 0.02)]), 0.035 * R, "taper"), INK, opacity=0.5)
    if beads:
        bead_chain(front, k.P([(-0.66, -1.05), (-0.1, -0.95), (0.45, -1.05)]), 0.05 * R, "#8a4b2a", hi=False)
    k.ring(front, n=4, op=0.6)
    return back, front


def demon(R, color, crown_col=GOLD, horns=True, ink=INK, horn_col="#e8dcc4"):
    """Wild spiky hair with a horned crown (asuras)."""
    k = HairKit(R, color, ink)
    back, front = Group(), Group()
    bsh = [k.mass([(-1.12, 0.30), (-1.16, -0.40), (-0.85, -0.95), (-0.15, -1.20), (0.55, -1.08), (0.98, -0.62),
                   (1.10, 0.0), (1.0, 0.45), (0.5, 0.55), (-0.5, 0.85), (-0.95, 0.85)])]
    for i in range(7):
        a = math.radians(150 + i * 22)
        root = (math.cos(a) * 0.8, math.sin(a) * 0.8 - 0.05)
        tip = (math.cos(a) * 1.55, math.sin(a) * 1.45 + 0.25)
        bsh.append(k.lk(root, tip, 0.42, 0.12 * (1 if i % 2 else -1), 0.3))
    bsh += [k.lk((-0.9, 0.4), (-1.35, 1.4), 0.40, 0.15, 0.6), k.lk((-0.6, 0.55), (-0.85, 1.55), 0.36, 0.12, 0.5)]
    k.draw(back, bsh)
    cap = k.mass([(-1.0, 0.35), (-1.10, -0.30), (-0.85, -0.92), (-0.15, -1.18), (0.58, -1.05), (1.0, -0.62),
                  (1.05, -0.12), (0.9, 0.0), (0.55, -0.40), (0.10, -0.48), (-0.35, -0.42), (-0.6, -0.15), (-0.8, 0.35)])
    fr = [cap] + [k.lk(a, b, 0.36, bd, c) for a, b, bd, c in [((0.7, -0.8), (1.10, -0.10), -0.1, -0.4),
                                                             ((0.40, -0.9), (0.62, -0.18), -0.1, -0.5),
                                                             ((0.05, -0.95), (0.18, -0.22), -0.05, -0.4),
                                                             ((-0.3, -0.9), (-0.3, -0.18), 0.05, 0.4),
                                                             ((-0.62, -0.7), (-0.80, 0.05), 0.1, 0.5)]]
    k.draw(front, fr)
    k.ring(front, op=0.4)
    g = HairKit(R, crown_col, ink)
    crn = g.mass([(-0.98, -0.40), (-0.92, -0.80), (-0.55, -0.98), (-0.30, -1.30, "s"), (-0.10, -1.02), (0.10, -1.38, "s"),
                  (0.32, -1.02), (0.55, -1.28, "s"), (0.72, -0.92), (1.0, -0.62), (0.98, -0.36), (0.3, -0.56), (-0.4, -0.56)])
    g.draw(front, [crn], union=False, sh=GOLD_SH, shade_region=halfplane(g.r(0.25, -3.0), g.r(0.25, 1.0)))
    front.add(brush(g.P([(-0.96, -0.46), (-0.3, -0.62), (0.4, -0.62), (0.98, -0.42)]), 0.09 * R, "flat", n=20), crown_col,
              "#8a5a1e", 0.5 * R / 46)
    front.add(ellipse(g.r(0.10, -0.80), 0.09 * R, 0.12 * R), "#7a1a2a", "#8a5a1e", 0.5 * R / 46)
    if horns:
        hk = HairKit(R, horn_col, ink)
        for base, mid, tip, w in (((-0.62, -0.92), (-1.05, -1.30), (-0.85, -1.85), 0.26), ((0.62, -0.95), (0.98, -1.35), (0.90, -1.88), 0.22)):
            hn = brush(hk.P([base, mid, tip]), w * R, lambda t: 1 - 0.92 * t, n=16)
            front.add(hn, vgrad((0, horn_col), (1, "#8a7a68")), mix(horn_col, "#2a1a1a", 0.7), 0.9 * R / 46)
            for t in (0.2, 0.4, 0.6):
                p = lerp(hk.r(*base), hk.r(*mid), t * 1.4) if t < 0.7 else hk.r(*mid)
                front.add(circle(p, 0.02 * R), mix(horn_col, "#000", 0.4), opacity=0.4)
    return back, front


def bear(R, fur, ink=INK, crown=True):
    """Jāmbavān: shaggy fur ruff, round ears, small crown."""
    k = HairKit(R, fur, ink)
    back, front = Group(), Group()
    sh = [k.mass([(-1.25, 0.6), (-1.25, -0.4), (-0.9, -1.0), (0.0, -1.22), (0.8, -1.0), (1.15, -0.4), (1.2, 0.5),
                  (0.9, 1.4), (0.0, 1.7), (-0.9, 1.4)])]
    for i in range(12):
        a = math.radians(100 + i * 25)
        sh.append(k.lk((math.cos(a) * 1.0, math.sin(a) * 1.0 + 0.3), (math.cos(a) * 1.45, math.sin(a) * 1.4 + 0.35), 0.4, 0.1, 0.2))
    k.draw(back, sh, grad=False)
    from kit import fur as _fur
    _fur(back, sh[0], mix(fur, "#000000", 0.35), n=40, length=0.22 * R, w=0.035 * R, ang=1.9, spread=0.8, seed=3, op=0.6)
    _fur(back, sh[0], mix(fur, "#ffffff", 0.3), n=24, length=0.18 * R, w=0.03 * R, ang=1.9, spread=0.8, seed=5, op=0.5)
    ears = [k.mass([(-0.80, -0.70), (-1.05, -1.05), (-0.75, -1.30), (-0.45, -1.05)]),
            k.mass([(0.45, -0.95), (0.62, -1.30), (0.95, -1.15), (0.85, -0.80)])]
    k.draw(front, ears, grad=False)
    for e in ((-0.76, -1.04), (0.72, -1.06)):
        front.add(ellipse(k.r(*e), 0.10 * R, 0.08 * R), mix(fur, "#e8b0a0", 0.5))
    # forehead fur tuft
    k.draw(front, [k.lk((-0.4, -0.95), (-0.10, -0.35), 0.4, 0.1, 0.4), k.lk((0.1, -1.0), (0.35, -0.40), 0.4, -0.05, -0.4),
                   k.lk((0.5, -0.9), (0.85, -0.30), 0.32, -0.1, -0.4)], grad=False)
    if crown:
        g = HairKit(R, GOLD, ink)
        crn = g.mass([(-0.55, -0.95), (-0.45, -1.35, "s"), (-0.2, -1.12), (0.05, -1.45, "s"), (0.25, -1.12), (0.5, -1.35, "s"),
                      (0.62, -0.98), (0.0, -0.88)])
        g.draw(front, [crn], union=False, sh=GOLD_SH, shade_region=halfplane(g.r(0.1, -3.0), g.r(0.1, 1.0)))
        front.add(circle(g.r(0.05, -1.05), 0.07 * R), RUBY, "#8a5a1e", 0.5)
    return back, front
