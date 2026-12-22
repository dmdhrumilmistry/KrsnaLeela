"""Parametric biped archetypes + outfits -> Character rigs (docs/ART_SPEC.md)."""
import math
from geom import (Group, Aff, frame, clip, polyline as _pl, smooth, polyline, ellipse, circle, add, sub, mul, lerp, rot, norm, perp,
                  dist, length, halfplane, ellipse_pts, curve_pts, normals, simplify, vgrad)
from kit import (brush, tube, open_curve, shade_in, obj, ellipse_region, W_SIL, W_IN, W_FINE, bead_chain, band,
                 pendant_drop, makara_earring, flower, leaf, garland, peacock_feather, lock)
from palette import INK, shade, light, mix, dark, GOLD, GOLD_SH, GOLD_HI, GOLD_INK, PEARL, RUBY, EMERALD, SAPPHIRE
from face import Face, layer_sets
from rig import Character
import hair as H

# --------------------------------------------------------------------------
# archetype skeletons (character space, feet at y=0, facing right)
def _arch():
    A = {}
    A["child"] = dict(
        R=46, face="boy", head_c=(-1, -337), neck=(2, -276), neck_w=10,
        sh_f=(-16, -258), sh_b=(18, -260), el_f=(-31, -209), wr_f=(-25, -162), el_b=(31, -210), wr_b=(43, -164),
        hand=20, r_sh=9.6, r_el=7.0, r_wr=5.0,
        waist=(1, -184), hip_f=(-9, -168), hip_b=(10, -169), knee_f=(-10, -92), knee_b=(12, -93),
        ank_f=(-8, -15), ank_b=(15, -15), r_thigh=18, r_knee=8.4, r_calf=9.0, r_ank=5.2, foot=33,
        chest=(26, -238), belly=(26, -206), waist_f=23, waist_b=-21, back=-22, shb=-24, sh_y=-259,
        hem=-62, female=False, w=1.0)
    A["infant"] = dict(
        R=44, face="infant", head_c=(2, -200), neck=(3, -150), neck_w=8,
        sh_f=(-15, -140), sh_b=(17, -141), el_f=(-26, -108), wr_f=(-21, -80), el_b=(27, -108), wr_b=(35, -82),
        hand=15, r_sh=10.5, r_el=9.0, r_wr=7.0,
        waist=(2, -92), hip_f=(-8, -80), hip_b=(11, -80), knee_f=(-9, -40), knee_b=(14, -40),
        ank_f=(-7, -10), ank_b=(16, -10), r_thigh=16, r_knee=11, r_calf=11.5, r_ank=7.5, foot=24,
        chest=(27, -126), belly=(34, -104), waist_f=29, waist_b=-22, back=-23, shb=-23, sh_y=-140,
        hem=-62, female=False, w=1.0)
    A["youth_f"] = dict(
        R=43, face="girl", head_c=(-1, -378), neck=(2, -312), neck_w=8.5,
        sh_f=(-20, -296), sh_b=(17, -297), el_f=(-31, -232), wr_f=(-27, -178), el_b=(29, -233), wr_b=(39, -180),
        hand=20, r_sh=9.0, r_el=6.4, r_wr=4.8,
        waist=(1, -214), hip_f=(-9, -196), hip_b=(10, -197), knee_f=(-11, -106), knee_b=(12, -107),
        ank_f=(-9, -16), ank_b=(15, -16), r_thigh=15, r_knee=8.0, r_calf=8.6, r_ank=4.8, foot=29,
        chest=(27, -268), belly=(22, -230), waist_f=19, waist_b=-20, back=-21, shb=-24, sh_y=-296,
        hem=-12, female=True, w=0.95)
    A["youth_m"] = dict(
        R=41, face="youth_m", head_c=(-1, -415), neck=(2, -350), neck_w=10.5,
        sh_f=(-26, -330), sh_b=(21, -331), el_f=(-38, -256), wr_f=(-31, -196), el_b=(35, -257), wr_b=(46, -198),
        hand=23, r_sh=12, r_el=8.2, r_wr=6.0,
        waist=(1, -236), hip_f=(-11, -218), hip_b=(12, -219), knee_f=(-13, -118), knee_b=(14, -119),
        ank_f=(-11, -17), ank_b=(17, -17), r_thigh=19, r_knee=9.6, r_calf=10.5, r_ank=5.6, foot=34,
        chest=(34, -300), belly=(29, -262), waist_f=26, waist_b=-25, back=-28, shb=-32, sh_y=-330,
        hem=-120, female=False, w=1.0)
    A["woman"] = dict(
        R=39, face="woman", head_c=(-1, -432), neck=(2, -374), neck_w=9.0,
        sh_f=(-23, -356), sh_b=(19, -357), el_f=(-34, -282), wr_f=(-29, -220), el_b=(31, -283), wr_b=(42, -222),
        hand=22, r_sh=10.5, r_el=7.2, r_wr=5.2,
        waist=(1, -262), hip_f=(-10, -240), hip_b=(11, -241), knee_f=(-12, -130), knee_b=(13, -131),
        ank_f=(-10, -17), ank_b=(16, -17), r_thigh=18, r_knee=9.0, r_calf=9.8, r_ank=5.2, foot=32,
        chest=(32, -322), belly=(25, -280), waist_f=22, waist_b=-23, back=-25, shb=-28, sh_y=-356,
        hem=-12, female=True, w=1.0)
    A["man"] = dict(
        R=40, face="man", head_c=(-1, -459), neck=(2, -396), neck_w=12,
        sh_f=(-29, -374), sh_b=(24, -375), el_f=(-41, -292), wr_f=(-34, -226), el_b=(38, -293), wr_b=(50, -228),
        hand=25, r_sh=13.5, r_el=9.2, r_wr=6.6,
        waist=(1, -270), hip_f=(-12, -250), hip_b=(13, -251), knee_f=(-14, -134), knee_b=(15, -135),
        ank_f=(-12, -18), ank_b=(18, -18), r_thigh=21, r_knee=10.5, r_calf=11.5, r_ank=6.0, foot=37,
        chest=(38, -342), belly=(33, -300), waist_f=29, waist_b=-28, back=-31, shb=-35, sh_y=-374,
        hem=-134, female=False, w=1.0)
    return A


ARCH = _arch()


def scaled_arch(name, s=1.0, wide=1.0, belly=0.0):
    a = dict(ARCH[name])
    keys_pt = [k for k, v in a.items() if isinstance(v, tuple) and len(v) == 2]
    for k in keys_pt:
        x, y = a[k]
        a[k] = (x * s * wide, y * s)
    for k in ("r_sh", "r_el", "r_wr", "r_thigh", "r_knee", "r_calf", "r_ank", "neck_w"):
        a[k] = a[k] * s * wide
    for k in ("hand", "foot", "R"):
        a[k] = a[k] * s
    for k in ("waist_f", "waist_b", "back", "shb"):
        a[k] = a[k] * s * wide
    for k in ("sh_y", "hem"):
        a[k] = a[k] * s
    if belly:
        bx, by = a["belly"]
        a["belly"] = (bx + belly, by)
        a["waist_f"] += belly * 0.6
    return a


# --------------------------------------------------------------------------
class Look:
    """Colours for one character."""

    def __init__(self, skin, skin_sh=None, hair="#1d1a2b", garment="#f7c12d", garment_sh=None, accent="#e0482f",
                 accent_sh=None, ink=INK, metal=GOLD):
        self.skin = skin
        self.skin_sh = skin_sh or shade(skin)
        self.hair = hair
        self.garment = garment
        self.garment_sh = garment_sh or shade(garment)
        self.accent = accent
        self.accent_sh = accent_sh or shade(accent)
        self.ink = ink
        self.metal = metal
        self.skin_hi = mix(skin, "#fff6ea", 0.3)
        self.rim = None          # rim-light colour (Kṛṣṇa's glow)
        self.rim_w = 2.2

    def back(self, c):
        """darker variant for far limbs"""
        if c.lower().startswith("#ff00a"):
            return c
        return mix(c, shade(c, 0.7), 0.35)


def _ink_open(g, pts, sw, ink=INK, out=None):
    if len(pts) >= 2:
        g.ink(open_curve(pts), sw, ink, out=out)


def silk(col, csh=None):
    """Silk sheen: a soft diagonal light band (light from the upper left)."""
    if col.lower().startswith("#ff00a"):
        return col
    csh = csh or shade(col)
    from geom import Grad
    return Grad("linear", [(0, mix(col, csh, 0.25)), (0.28, light(col, 0.32)), (0.55, col), (1, mix(col, csh, 0.35))],
                x1=0, y1=0, x2=1, y2=0.35)


def skin_fill(col, hi=None):
    if col.lower().startswith("#ff00a"):
        return col
    return vgrad((0, mix(col, hi or "#fff6ea", 0.12)), (1, col))


# --------------------------------------------------------------------------
def hand_shape(wr, d, size, pose="relaxed"):
    """Hand at wrist point wr, arm direction d.  Returns (palm path, thumb path, finger lines, grip point)."""
    u = norm(d)
    v = (u[1], -u[0])  # forward (thumb) side for a right-facing figure when the arm hangs down
    if v[0] < 0:
        v = mul(v, -1)
    k = size / 20.0

    def H(a, b):  # a along v (forward), b along u (down the hand)
        return add(wr, add(mul(v, a * k), mul(u, b * k)))

    if pose == "fist":
        palm = smooth([H(-5.8, -1), H(-6.8, 6), H(-5.5, 12.5), H(-1, 15), H(4, 14), H(6.6, 9), H(6.2, 2), H(4.5, -1.5)], True)
        thumb = smooth([H(3.5, 2), H(7.6, 5.5), H(8, 10), H(5, 11.5), H(3.5, 7)], True)
        lines = [[H(-4, 9), H(-1, 10.6), H(2, 10.2)], [H(-3.8, 12.2), H(0, 13.4)]]
        grip = H(0.5, 7.5)
    else:
        palm = smooth([H(-5.4, -1), H(-6.6, 7), H(-6.0, 14), H(-3.2, 19.6), H(0.6, 21), H(3.6, 18.2), H(5.4, 12),
                       H(6.0, 4), H(4.4, -1.2)], True)
        thumb = smooth([H(3.8, 3.0), H(7.8, 7.0), H(8.6, 12.4), H(6.8, 14.4), H(4.6, 11.6), H(3.4, 7.5)], True)
        lines = [[H(-2.2, 12.5), H(-1.5, 16.5), H(-0.2, 19.2)], [H(1.8, 12.5), H(2.4, 15.8)]]
        grip = H(0.8, 10.5)
    return palm, thumb, lines, grip


class Biped:
    """Builds a biped Character from an archetype + outfit description."""

    def __init__(self, cid, name, arch="child", look=None, s=1.0, wide=1.0, belly=0.0, palette_slots=False):
        self.ch = Character(cid, name, "biped", palette_slots)
        self.A = scaled_arch(arch, s, wide, belly)
        self.arch = arch
        self.L = look or Look("#f6d9bd")
        self.sw = W_SIL * (0.9 + 0.1 * s)
        self.face = None
        self.cloth_flare = 1.0
        self.tiger = False
        self.k = self.A["R"] / 46.0  # detail scale
        A = self.A
        ch = self.ch
        # parts in spec order (z from spec)
        ch.part("lower", "", A["waist"], 1)
        ch.part("leg_b", "lower", A["hip_b"], -1)
        ch.part("leg_f", "lower", A["hip_f"], 0)
        ch.part("torso", "lower", A["waist"], 2)
        ch.part("arm_b_up", "torso", A["sh_b"], -2)
        ch.part("arm_b_lo", "arm_b_up", A["el_b"], -3)
        ch.part("head", "torso", A["neck"], 4)
        ch.part("hair_back", "head", A["neck"], -4)
        ch.part("hair_front", "head", A["neck"], 6)
        ch.part("arm_f_up", "torso", A["sh_f"], 7)
        ch.part("arm_f_lo", "arm_f_up", A["el_f"], 8)

    # ------------------------------------------------------------ helpers
    def G(self, name):
        return self.ch.g(name)

    def head_frame(self):
        return frame(self.A["head_c"], 1.0)

    # ------------------------------------------------------------ head
    def head(self, face_kw=None, hair_fn=None, earrings="stud", extra=None):
        A = self.A
        L = self.L
        fk = dict(R=A["R"], style=A["face"], skin=L.skin, skin_sh=L.skin_sh, ink=L.ink)
        fk.update(face_kw or {})
        f = Face(**fk)
        self.face = f
        T = self.head_frame()
        hg = f.head()
        an = f.anchors()
        if earrings:
            self._earrings(hg, an, earrings, f.R)
        if extra:
            extra(hg, f, an)
        self.G("head").extend(hg.mapped(T))
        layers = layer_sets(f)
        self.ch.set_layers({k: {s: g.mapped(T) for s, g in v.items()} for k, v in layers.items()})
        if hair_fn:
            back, front = hair_fn(f.R)
            self.G("hair_back").extend(back.mapped(T))
            self.G("hair_front").extend(front.mapped(T))
        return f

    def _earrings(self, g, an, kind, R):
        e = add(an["ear_low"], (0.02 * R, -0.04 * R))
        k = R / 46
        if kind == "makara":
            g.add(circle(e, 2.0 * k), GOLD, INK, 0.6)
            makara_earring(g, add(e, (0, 1.5 * k)), 11 * k)
        elif kind == "stud":
            g.add(circle(e, 2.4 * k), GOLD, INK, 0.6)
        elif kind == "hoop":
            g.add(brush([add(e, (-3 * k, 0)), add(e, (-4 * k, 7 * k)), add(e, (2 * k, 9 * k)), add(e, (3 * k, 2 * k))], 1.4 * k,
                        "flat", n=14), GOLD, INK, 0.4)
        elif kind == "jhumka":
            g.add(circle(e, 2.2 * k), GOLD, INK, 0.6)
            bell = smooth([add(e, (0, 2 * k)), add(e, (5 * k, 9 * k)), add(e, (4.5 * k, 11 * k)), add(e, (-4.5 * k, 11 * k)),
                           add(e, (-5 * k, 9 * k))], True)
            g.add(bell, GOLD, INK, 0.6)
            shade_in(g, bell, halfplane(add(e, (5, 0)), add(e, (2, 20))), GOLD_SH)
            for i in range(5):
                g.add(circle(add(e, ((-4 + 2 * i) * k, 12.5 * k)), 1.0 * k), PEARL, INK, 0.3)
        elif kind == "pearl":
            g.add(circle(e, 2.0 * k), GOLD, INK, 0.5)
            g.add(circle(add(e, (0, 4.5 * k)), 2.6 * k), PEARL, INK, 0.5)
        elif kind == "ring_big":
            g.add(brush([add(e, (-4 * k, 0)), add(e, (-6 * k, 10 * k)), add(e, (3 * k, 13 * k)), add(e, (5 * k, 3 * k))], 2.4 * k,
                        "flat", n=14), GOLD, INK, 0.5)

    # ------------------------------------------------------------ torso
    def torso_outline(self):
        A = self.A
        nx, ny = A["neck"]
        nw = A["neck_w"]
        cx, cy = A["chest"]
        bx, by = A["belly"]
        wy = A["waist"][1]
        shy = A["sh_y"]
        fem = A["female"]
        pts = [(nx + nw * 0.9, ny - 40), (nx + nw + 1, ny - 14), (nx + nw + 2, ny + 1), (nx + nw + 9, ny + 8),
               (cx - 2, cy - 14 * self.k)]
        if fem:
            pts += [(cx + 2, cy + 2), (cx - 1, cy + 12 * self.k), (cx - 8, cy + 16 * self.k)]
        else:
            pts += [(cx + 1, cy + 2), (cx - 2, cy + 14 * self.k)]
        pts += [(bx, by), (A["waist_f"], wy), (A["waist_f"] - 1, wy + 7 * self.k), (A["waist_b"] + 1, wy + 7 * self.k),
                (A["waist_b"], wy), (A["back"], (by + wy) / 2 - 6), (A["back"] - 1.5, cy),
                (A["shb"], shy + 5), (A["shb"] + 9 * self.k, shy - 7 * self.k), (nx - nw - 2, ny - 2),
                (nx - nw, ny - 14), (nx - nw * 0.9, ny - 40)]
        return smooth(pts, True)

    def torso_skin(self, navel=True, chest_lines=True):
        g = self.G("torso")
        A = self.A
        L = self.L
        T = self.torso_outline()
        g.add(T, skin_fill(L.skin, getattr(L, "skin_hi", None)))
        nx, ny = A["neck"]
        # front-side cel band + neck shadow under the chin
        shade_in(g, T, halfplane((A["chest"][0] - 10 * self.k, ny + 40), (A["belly"][0] - 9 * self.k, A["waist"][1] + 30)),
                 L.skin_sh)
        shade_in(g, T, ellipse_region((nx + 5 * self.k, ny - 12), A["neck_w"] * 2.2, 13 * self.k), L.skin_sh)
        if L.rim:
            g.rim(T, L.rim_w * self.k, L.rim, 0.8)
        g.ink(T, self.sw, L.ink)
        k = self.k
        det = mix(L.skin_sh, L.ink, 0.35)
        cx, cy = A["chest"]
        # collarbones
        g.add(brush([(nx - 9 * k, ny + 5 * k), (nx - 2 * k, ny + 9 * k), (nx + 3 * k, ny + 8 * k)], 1.2 * k, "taper", n=10), det, opacity=0.8)
        g.add(brush([(nx + 7 * k, ny + 8 * k), (nx + 13 * k, ny + 10 * k), (cx - 6 * k, ny + 9 * k)], 1.2 * k, "taper", n=10), det, opacity=0.8)
        g.add(brush([(nx + 3 * k, ny + 4 * k), (nx + 4 * k, ny + 9 * k)], 0.9 * k, "taper", n=6), det, opacity=0.6)
        if chest_lines and not A["female"]:
            g.add(brush([(cx - 22 * k, cy + 4 * k), (cx - 12 * k, cy + 10 * k), (cx - 3 * k, cy + 9 * k)], 1.3 * k, "taper"),
                  det, opacity=0.75)
            g.add(brush([(cx - 4 * k, cy + 22 * k), (cx - 6 * k, cy + 34 * k)], 1.0 * k, "taper", n=6), det, opacity=0.5)
        if navel:
            bx, by = A["belly"]
            g.add(brush([(bx - 9 * k, by + 4 * k), (bx - 8 * k, by + 7.5 * k)], 1.5 * k, "taper", n=6), det, opacity=0.9)
        # soft light on the shoulder / chest
        hl = clip(ellipse_pts((cx - 16 * k, cy - 12 * k), 10 * k, 6 * k, 18), T.poly(8))
        if len(hl) > 2:
            g.add(hl, getattr(L, "skin_hi", mix(L.skin, "#fff6ea", 0.3)), opacity=0.35)
        return T

    # ------------------------------------------------------------ arms
    def arm(self, side="f", sleeve=None, sleeve_len=0.45, armlet=True, bangles=1, bangle_col=None,
            hand_pose="relaxed", skin=None, el=None, wr=None, cuff=None, bare=True):
        A = self.A
        L = self.L
        front = side == "f"
        sk = skin or L.skin
        sk_sh = L.skin_sh
        if not front:
            sk, sk_sh = L.back(sk), L.back(sk_sh)
        sh, elp, wrp = A["sh_" + side], el or A["el_" + side], wr or A["wr_" + side]
        gu = self.G("arm_%s_up" % side)
        gl = self.G("arm_%s_lo" % side)
        r1, r2, r3 = A["r_sh"], A["r_el"], A["r_wr"]
        # ---- upper arm
        mid = add(lerp(sh, elp, 0.5), (-1.2 * self.k, 0))
        tu = tube([sh, mid, elp], [r1, (r1 + r2) / 2 + 0.6 * self.k, r2])
        gu.add(tu["path"], skin_fill(sk))
        shade_in(gu, tu["path"], halfplane(add(sh, (r1 * 0.25, -50)), add(elp, (r2 * 0.25, 30))), sk_sh)
        if L.rim and front:
            gu.rim(tu["path"], L.rim_w * self.k, L.rim, 0.75)
        # ink: outer side + elbow cap (if forearm is in front) + inner side below the armpit
        nI = len(tu["right"])
        inner = tu["right"][int(nI * 0.28):]
        outer = tu["capS"][3:] + tu["left"]
        if front:
            ring = outer + tu["capE"] + inner[::-1]
            _ink_open(gu, ring, self.sw, L.ink, out=mid)
        else:
            _ink_open(gu, outer, self.sw, L.ink, out=mid)
            _ink_open(gu, inner, self.sw, L.ink, out=mid)
        if sleeve:
            self._sleeve(gu, sh, elp, r1, r2, sleeve, sleeve_len, front)
        if armlet:
            col = armlet if isinstance(armlet, str) else L.metal
            p = lerp(sh, elp, 0.38 if not sleeve else min(0.92, sleeve_len + 0.12))
            dd = norm(sub(elp, sh))
            n = perp(dd)
            r = r1 * 0.9 + 0.6
            band(gu, add(p, mul(n, r)), sub(p, mul(n, r)), 2.6 * self.k, col if front else L.back(col), sag=0.12,
                 jewel=RUBY if front else None)
        # ---- forearm
        tl = tube([elp, lerp(elp, wrp, 0.5), wrp], [r2, (r2 + r3) / 2 + 0.4 * self.k, r3])
        gl.add(tl["path"], skin_fill(sk))
        shade_in(gl, tl["path"], halfplane(add(elp, (r2 * 0.3, -30)), add(wrp, (r3 * 0.3, 30))), sk_sh)
        if L.rim and front:
            gl.rim(tl["path"], L.rim_w * self.k, L.rim, 0.75)
        if front:
            _ink_open(gl, tl["left"] + tl["capE"] + tl["right"][::-1], self.sw, L.ink, out=lerp(elp, wrp, 0.5))
        else:
            _ink_open(gl, tl["capS"] + tl["left"] + tl["capE"] + tl["right"][::-1], self.sw, L.ink, out=lerp(elp, wrp, 0.5))
            # elbow joint: upper arm (in front) has no end-cap line; forearm cap carries the silhouette
        if cuff:
            p = lerp(elp, wrp, 0.0)
            self._sleeve(gl, elp, wrp, r2, r3, cuff, 0.55, front, start_cap=False)
        # hand
        d = sub(wrp, elp)
        palm, thumb, lines, grip = hand_shape(wrp, d, A["hand"], hand_pose)
        gl.add(palm, sk)
        shade_in(gl, palm, halfplane(add(wrp, (2, -40)), add(wrp, (6, 40))), sk_sh)
        gl.ink(palm, self.sw * 0.85, L.ink)
        gl.add(thumb, sk)
        gl.ink(thumb, self.sw * 0.75, L.ink)
        for ln in lines:
            gl.add(brush(ln, 1.0 * self.k, "taper", n=8), mix(sk_sh, L.ink, 0.4), opacity=0.9)
        if bangles:
            col = bangle_col or L.metal
            dd = norm(d)
            n = perp(dd)
            for i in range(bangles):
                p = sub(wrp, mul(dd, (2.5 + 3.2 * i) * self.k))
                r = r3 + 1.6
                band(gl, add(p, mul(n, r)), sub(p, mul(n, r)), 2.3 * self.k, col if front else L.back(col), sag=0.12)
        return grip

    def _sleeve(self, g, a, b, r1, r2, col, frac, front, start_cap=True):
        L = self.L
        c = col if front else L.back(col)
        e = lerp(a, b, frac)
        re = r1 + (r2 - r1) * frac
        t = tube([a, e], [r1 + 2.2 * self.k, re + 2.6 * self.k])
        g.add(t["path"], c)
        shade_in(g, t["path"], halfplane(add(a, (r1 * 0.2, -40)), add(e, (re * 0.2, 40))), shade(c))
        pts = (t["capS"][2:] if start_cap else []) + t["left"] + t["capE"] + t["right"][::-1][: -3]
        _ink_open(g, pts, self.sw * 0.9, L.ink, out=lerp(a, e, 0.5))
        # hem border
        n = perp(norm(sub(e, a)))
        band(g, add(e, mul(n, re + 2.6 * self.k)), sub(e, mul(n, re + 2.6 * self.k)), 2.2 * self.k, GOLD if front else L.back(GOLD),
             sag=0.1)

    # ------------------------------------------------------------ legs
    def leg(self, side="f", cloth=None, cloth_sh=None, hem=None, anklet=True, skin=None, cloth_r=None, bare_thigh=False,
            boots=None, foot_col=None, hem_border=None):
        A = self.A
        L = self.L
        front = side == "f"
        g = self.G("leg_" + side)
        sk = skin or L.skin
        sk_sh = L.skin_sh
        hip, knee, ank = A["hip_" + side], A["knee_" + side], A["ank_" + side]
        if not front:
            sk, sk_sh = L.back(sk), L.back(sk_sh)
        k = self.k
        # ---- shin (starts well inside the cloth)
        top = lerp(hip, knee, 0.25 if cloth else 0.0)
        calf = add(lerp(knee, ank, 0.32), (-2.0 * k, 0))
        t = tube([top, knee, calf, ank], [A["r_thigh"] * 0.8, A["r_knee"], A["r_calf"], A["r_ank"]])
        g.add(t["path"], sk)
        shade_in(g, t["path"], halfplane(add(knee, (A["r_knee"] * 0.2, -200)), add(ank, (A["r_ank"] * 0.3, 10))), sk_sh)
        if L.rim and front:
            g.rim(t["path"], L.rim_w * k, L.rim, 0.7)
        _ink_open(g, t["left"] + t["capE"] + t["right"][::-1], self.sw, L.ink, out=lerp(knee, ank, 0.3))
        # ---- foot
        f = A["foot"]
        gx = ank[0]
        sx = f / 30.0
        sy = A["r_ank"] / 5.0
        def F(x, y):
            return (gx + x * sx, y * min(1.25, sy * 0.9 + 0.1))
        foot = smooth([F(-4.0, -19), F(-7.2, -9), F(-7.0, -2.5), F(-3.5, 0.2), F(6, 0.0), F(15, 0.4), F(22, -0.4),
                       F(24.6, -2.6), F(23.0, -5.6), F(17.5, -7.6), F(9.5, -10.8), F(4.2, -16), F(3.6, -19)], True)
        fc = foot_col or sk
        if foot_col and not front:
            fc = L.back(foot_col)
        g.add(foot, skin_fill(fc))
        shade_in(g, foot, halfplane(F(40, -2.4), F(-20, -3.0)), sk_sh if not foot_col else shade(fc))
        g.ink(foot, self.sw * 0.9, L.ink)
        det = mix(sk_sh, L.ink, 0.4)
        for x0 in (17.5, 20.3):
            g.add(brush([F(x0, -6.8), F(x0 + 1.2, -3.6)], 0.8 * k, "taper", n=6), det, opacity=0.9)
        g.add(brush([F(-1.5, -14), F(0.5, -12.5)], 0.8 * k, "taper", n=5), det, opacity=0.6)
        if anklet:
            col = anklet if isinstance(anklet, str) else L.metal
            ay = ank[1] - 1.5 * k
            r = A["r_ank"] + 2.2 * k
            band(g, (ank[0] - r, ay), (ank[0] + r, ay), 2.6 * k, col if front else L.back(col), sag=0.12)
            for i in range(5):
                x = ank[0] - r * 0.8 + i * r * 0.4
                g.add(circle((x, ay + 3.4 * k + (0.6 if i % 2 else 0) * k), 1.25 * k), col if front else L.back(col), INK, 0.4)
        # ---- dhoti cloth tube over the thigh
        if cloth:
            c = cloth if front else L.back(cloth)
            csh = (cloth_sh or shade(cloth)) if front else L.back(cloth_sh or shade(cloth))
            hem_y = hem if hem is not None else A["hem"]
            th = hip[1] - hem_y
            kt = lerp(hip, knee, min(1.0, (hip[1] - hem_y) / (hip[1] - knee[1])))
            bot = (kt[0], hem_y)
            cr = cloth_r or A["r_thigh"]
            fl = self.cloth_flare
            ct = tube([hip, lerp(hip, bot, 0.55), bot], [cr, cr * (1.0 + 0.1 * fl), cr * (0.9 + 0.32 * fl)], cap1=False)
            # wavy hem between the two side ends
            le, re_ = ct["left"][-1], ct["right"][-1]
            hw = [lerp(le, re_, 0.25), lerp(le, re_, 0.5), lerp(le, re_, 0.78)]
            hw = [add(hw[0], (0, cr * 0.16)), add(hw[1], (0, cr * 0.04)), add(hw[2], (0, cr * 0.18))]
            pts = ct["left"] + hw + ct["right"][::-1] + ct["capS"]
            cp = smooth(simplify(pts, 0.15), True, k=0.9)
            g.add(cp, silk(c, csh))
            if self.tiger:
                from kit import fur as _f
                _f(g, cp, "#2a1a12", n=9, length=16 * k, w=4.2 * k, ang=0.35, spread=0.35, seed=21 + len(g.els), op=0.9)
            shade_in(g, cp, halfplane(add(hip, (cr * 0.30, -30)), add(bot, (cr * 0.40, 30))), csh)
            # folds
            for i, fx in enumerate((-0.5, 0.0, 0.45)):
                a = add(lerp(hip, bot, 0.30 + 0.12 * i), (fx * cr * 0.8, 0))
                b = add(lerp(le, re_, 0.5 + fx * 0.85), (0, -1.5 * k))
                g.add(brush([a, add(lerp(a, b, 0.5), (1.5 * k, 0)), b], 1.3 * k, "taper", n=8), mix(csh, L.ink, 0.3), opacity=0.9)
            if hem_border:
                hb = hem_border if front else L.back(hem_border)
                g.add(brush([add(le, (1.2 * k, -2.8 * k))] + [add(p, (0, -2.8 * k)) for p in hw] + [add(re_, (-1.2 * k, -2.8 * k))],
                            3.4 * k, "flat", n=20), hb)
            _ink_open(g, ct["left"] + hw + ct["right"][::-1][:-2], self.sw, L.ink, out=lerp(hip, bot, 0.5))

    # ------------------------------------------------------------ lower garments
    def dhoti(self, col, col_sh=None, border=GOLD, sash=None, sash_col2=None, pleats=True, hem=None, bells=False,
              long=False, tassels=True, sash_ends=True):
        A = self.A
        L = self.L
        g = self.G("lower")
        k = self.k
        csh = col_sh or shade(col)
        wx, wy = A["waist"]
        hf, hb = A["hip_f"], A["hip_b"]
        rt = A["r_thigh"]
        hem_y = hem if hem is not None else A["hem"]
        if long:
            hem_y = -20 * k
        self.leg("b", col, csh, hem_y, hem_border=border)
        self.leg("f", col, csh, hem_y, hem_border=border)
        # hip wrap: soft rounded drape over the hips
        bl = hf[0] - rt - 5 * k
        br = hb[0] + rt + 6 * k
        bot = hf[1] + 24 * k
        wrap = smooth([(A["waist_b"] - 1 * k, wy - 6 * k), (wx, wy - 7 * k), (A["waist_f"] + 3 * k, wy - 7 * k),
                       (br + 3 * k, wy + 13 * k), (br, bot - 5 * k), (br - 9 * k, bot + 2 * k), (wx + 6 * k, bot + 5 * k),
                       (bl + 9 * k, bot + 3 * k), (bl, bot - 4 * k), (bl - 3 * k, wy + 13 * k)], True)
        g.add(wrap, silk(col, csh))
        if self.tiger:
            from kit import fur as _f
            _f(g, wrap, "#2a1a12", n=7, length=16 * k, w=4.2 * k, ang=1.4, spread=0.3, seed=31, op=0.9)
        shade_in(g, wrap, ellipse_region((br + 14 * k, bot + 4 * k), 22 * k, 34 * k), csh)
        poly = wrap.poly(8)
        top_run = [p for p in poly if p[1] < bot - 6 * k]
        # ink the waist + sides; the lower edge is only a soft fold
        cxy = (wx, (wy + bot) / 2)
        i0 = min(range(len(poly)), key=lambda i: dist(poly[i], (bl + 1 * k, bot - 4 * k)))
        i1 = min(range(len(poly)), key=lambda i: dist(poly[i], (br - 1 * k, bot - 5 * k)))
        run = poly[i0:] + poly[:i1 + 1] if i0 > i1 else poly[i0:i1 + 1]
        g.ink(open_curve(run), self.sw, L.ink, out=cxy)
        bottom = poly[i1:i0 + 1] if i0 > i1 else poly[i1:] + poly[:i0 + 1]
        g.add(brush(bottom, 1.4 * k, "taper", n=20), mix(csh, L.ink, 0.35))
        fold = mix(csh, L.ink, 0.25)
        for i, (x0, x1) in enumerate(((0.25, 0.18), (0.48, 0.46), (0.72, 0.80))):
            xa = bl + (br - bl) * x0
            xb = bl + (br - bl) * x1
            g.add(brush([(xa, wy + 2 * k), ((xa + xb) / 2 + 1.5 * k, (wy + bot) / 2), (xb, bot - 1 * k)], 1.2 * k, "taper", n=10),
                  fold, opacity=0.85)
        # front pleats fan
        if pleats:
            mx = A["waist_f"] - 12 * k
            pb = (hem_y + 6 * k) if not long else -30 * k
            top_w = 7 * k
            bot_w = 17 * k
            fan = smooth([(mx - top_w, wy), (mx + top_w, wy), (mx + bot_w * 0.9, (wy + pb) / 2), (mx + bot_w, pb - 2 * k),
                          (mx + bot_w * 0.3, pb + 3 * k), (mx - bot_w * 0.4, pb - 1 * k), (mx - bot_w, pb + 2 * k),
                          (mx - bot_w * 0.8, (wy + pb) / 2)], True)
            g.add(fan, silk(col, csh))
            shade_in(g, fan, halfplane((mx + 3 * k, wy - 20), (mx + 6 * k, pb + 20)), csh)
            for i in range(4):
                fx = -0.65 + 0.43 * i
                g.add(brush([(mx + fx * top_w, wy + 6 * k), (mx + fx * bot_w * 0.95, (wy + pb) / 2),
                             (mx + fx * bot_w, pb - 1 * k)], 1.2 * k, "taper", n=10), mix(csh, L.ink, 0.3), opacity=0.9)
            g.ink(fan, self.sw * 0.85, L.ink)
            if border:
                g.add(brush([(mx - bot_w, pb + 2 * k), (mx - bot_w * 0.4, pb - 1 * k), (mx + bot_w * 0.3, pb + 3 * k),
                             (mx + bot_w, pb - 2 * k)], 2.4 * k, "flat", n=14), border, L.ink, 0.5)
        # waist: sash (patuka) or the dhoti's own rolled waistband -- drawn in the TORSO so it
        # covers the torso's lower edge (torso is above lower in z)
        g = self.G("torso")
        band_col = sash or col
        sp = brush([(A["waist_b"] - 3 * k, wy + 2 * k), (wx + 2, wy + 6 * k), (A["waist_f"] + 3 * k, wy + 1 * k)], 10 * k,
                   "flat", n=18)
        g.add(sp, silk(band_col, shade(band_col)))
        shade_in(g, sp, halfplane((-100, wy + 4 * k), (100, wy + 4 * k)), shade(band_col))
        for i in range(3):
            x = A["waist_b"] + (A["waist_f"] - A["waist_b"]) * (0.2 + 0.3 * i)
            g.add(brush([(x - 2 * k, wy - 2 * k), (x + 2 * k, wy + 8 * k)], 1.0 * k, "taper", n=5), mix(shade(band_col), L.ink, 0.3),
                  opacity=0.8)
        g.ink(sp, self.sw * 0.85, L.ink)
        g.add(brush([(A["waist_b"], wy - 0.5 * k), (wx, wy + 3 * k), (A["waist_f"], wy - 1.5 * k)], 1.3 * k, "taper"),
              light(band_col, 0.5), opacity=0.8)
        if sash and sash_ends:
            kx = A["waist_f"] - 4 * k
            knot = ellipse((kx, wy + 4 * k), 5 * k, 4.5 * k)
            for j, (dx, ln) in enumerate(((-3, 46), (4, 38))):
                e1 = brush([(kx + dx * k, wy + 5 * k), (kx + (dx + 3) * k, wy + ln * 0.5 * k),
                            (kx + (dx + 1) * k, wy + ln * k)], 7 * k, lambda t: 0.75 + 0.25 * t, n=12)
                g.add(e1, sash if j == 0 else shade(sash, 0.85))
                g.add(brush([(kx + (dx + 1.5) * k, wy + 10 * k), (kx + (dx + 2.5) * k, wy + ln * 0.8 * k)], 1.0 * k, "taper", n=6),
                      mix(shade(sash), L.ink, 0.3), opacity=0.7)
                g.ink(e1, self.sw * 0.75, L.ink)
                if tassels:
                    tp = (kx + (dx + 1) * k, wy + (ln + 3) * k)
                    g.add(brush([add(tp, (-3 * k, -3 * k)), add(tp, (0, 5 * k)), add(tp, (3 * k, -3 * k))], 2 * k, "flat",
                                n=8), GOLD, GOLD_INK, 0.4)
            g.add(knot, sash, L.ink, self.sw * 0.75)
        if bells:
            pts = [(A["waist_b"] + 2 * k, wy + 9 * k), (wx, wy + 13 * k), (A["waist_f"] - 2 * k, wy + 7 * k)]
            for p in curve_pts(pts, 9)[1:-1]:
                g.add(brush([p, add(p, (0, 4 * k))], 1.0 * k, "flat", n=3), GOLD_SH)
                g.add(circle(add(p, (0, 5.2 * k)), 2.0 * k), GOLD, GOLD_INK, 0.5)
                g.add(circle(add(p, (-0.6 * k, 4.6 * k)), 0.6 * k), GOLD_HI)

    def skirt(self, col, col_sh=None, border=GOLD, border2=None, hem=None, flare=1.0, motif=None, apron=None, length=None):
        """Lehenga / sari skirt to the ankles; legs are drawn behind it."""
        A = self.A
        L = self.L
        g = self.G("lower")
        k = self.k
        csh = col_sh or shade(col)
        self.leg("b", None)
        self.leg("f", None)
        self.ch.parts["leg_f"]["z"] = 0
        self.ch.parts["leg_b"]["z"] = -1
        wx, wy = A["waist"]
        hy = hem if hem is not None else (A["hem"] if length is None else length)
        hy = hy - 4 * k
        wl = A["waist_b"] - 2 * k
        wr = A["waist_f"] + 3 * k
        fl = 64 * k * flare
        bl = A["hip_f"][0] - fl
        br = A["hip_b"][0] + fl + 10 * k
        sk = smooth([(wl, wy - 6 * k), (wr, wy - 7 * k), (wr + 8 * k, wy + 30 * k), (br - 10 * k, (wy + hy) * 0.55),
                     (br, hy - 4 * k), (lerp((bl, 0), (br, 0), 0.8)[0], hy + 4 * k), (lerp((bl, 0), (br, 0), 0.55)[0], hy - 1 * k),
                     (lerp((bl, 0), (br, 0), 0.3)[0], hy + 4 * k), (bl, hy - 2 * k), (bl + 12 * k, (wy + hy) * 0.55),
                     (wl - 7 * k, wy + 30 * k)], True)
        g.add(sk, silk(col, csh))
        shade_in(g, sk, halfplane((wr - 6 * k, wy - 20), (br - 26 * k, hy + 20)), csh)
        # pleat folds + soft sunlit silk sheen on left pleats
        for i in range(7):
            t = (i + 0.5) / 7
            x0 = lerp((wl + 3, 0), (wr - 3, 0), t)[0]
            x1 = lerp((bl + 6, 0), (br - 6, 0), t)[0]
            if i in (1, 2):
                g.add(brush([(x0 - 2.0 * k, wy + 18 * k), ((x0 + x1) / 2 - 2.5 * k, (wy + hy) / 2), (x1 - 2.0 * k, hy - 16 * k)],
                            2.4 * k, "taper", n=10), light(col, 0.38), opacity=0.45)
            g.add(brush([(x0, wy + 10 * k), ((x0 + x1) / 2 + 1, (wy + hy) / 2), (x1, hy - 6 * k)], 1.6 * k, "taper", n=12),
                  csh, opacity=0.8)
            g.add(brush([(x0 + 1, wy + 16 * k), ((x0 + x1) / 2 + 1.5, (wy + hy) / 2 + 8 * k), (x1 + 1.5, hy - 12 * k)], 1.1 * k,
                        "taper", n=10), L.ink, opacity=0.25)
        if motif:
            rows = 4
            for j in range(rows):
                yy = wy + 34 * k + j * (hy - wy - 64 * k) / (rows - 1)
                f = (yy - wy) / (hy - wy)
                xl = lerp((wl, 0), (bl, 0), f)[0] + 8 * k
                xr = lerp((wr, 0), (br, 0), f)[0] - 8 * k
                n = 4 + j
                for i in range(n):
                    x = xl + (xr - xl) * (i + 0.5 + (0.5 if j % 2 else 0)) / (n + 0.5)
                    for a in range(4):
                        an = a * math.pi / 2 + 0.4
                        g.add(ellipse((x + math.cos(an) * 1.7 * k, yy + math.sin(an) * 1.7 * k), 1.5 * k, 0.9 * k, an), motif,
                              opacity=0.9)
                    g.add(circle((x, yy), 0.8 * k), mix(motif, "#a0402a", 0.5))
        # border band(s)
        if border:
            hemline = [(bl, hy - 2 * k), (lerp((bl, 0), (br, 0), 0.3)[0], hy + 3 * k), (lerp((bl, 0), (br, 0), 0.55)[0], hy - 1 * k),
                       (lerp((bl, 0), (br, 0), 0.8)[0], hy + 3 * k), (br, hy - 4 * k)]
            hl = [(p[0], p[1] - 5 * k) for p in hemline]
            g.add(brush(hl, 8 * k, "flat", n=30), border)
            g.add(brush([(p[0], p[1] - 9 * k) for p in hemline], 1.2 * k, "flat", n=30), L.ink, opacity=0.5)
            if border2:
                g.add(brush([(p[0], p[1] - 5 * k) for p in hemline], 2.4 * k, "flat", n=30), border2)
            g.add(brush([(p[0], p[1] - 13 * k) for p in hemline], 1.6 * k, "flat", n=30), border, opacity=0.9)
        if apron:
            # front pleated panel in another colour
            mx = wr - 14 * k
            ap = smooth([(mx - 7 * k, wy), (mx + 7 * k, wy), (mx + 16 * k, hy - 2 * k), (mx - 16 * k, hy)], True)
            g.add(ap, apron)
            shade_in(g, ap, halfplane((mx + 3 * k, wy), (mx + 6 * k, hy)), shade(apron))
            g.ink(ap, self.sw * 0.8, L.ink)
        g.ink(sk, self.sw, L.ink)
        # waistband
        tg = self.G("torso")
        wb = brush([(wl - 1 * k, wy + 1 * k), (wx, wy + 5 * k), (wr + 1 * k, wy + 0 * k)], 9 * k, "flat", n=14)
        tg.add(wb, silk(col, csh))
        tg.add(brush([(wl, wy + 4.5 * k), (wx, wy + 8.5 * k), (wr, wy + 3.5 * k)], 2.6 * k, "flat", n=14), border or csh)
        tg.ink(wb, self.sw * 0.8, L.ink)

    # ------------------------------------------------------------ upper garments / ornaments
    def choli(self, col, col_sh=None, trim=GOLD):
        """Short blouse over the chest (sleeves are added on the arms)."""
        A = self.A
        L = self.L
        g = self.G("torso")
        k = self.k
        nx, ny = A["neck"]
        cx, cy = A["chest"]
        bot = cy + 20 * k
        c = smooth([(A["shb"] + 1, A["sh_y"] + 2 * k), (A["shb"] + 9 * k, A["sh_y"] - 8 * k), (nx - 4 * k, ny + 2),
                    (nx + 6 * k, ny + 13 * k), (nx + 14 * k, ny + 10 * k), (cx - 2 * k, cy - 14 * k), (cx + 3 * k, cy + 2),
                    (cx, cy + 14 * k), (cx - 8 * k, bot), (A["back"] + 2, bot - 2 * k), (A["back"] - 1.5, cy)], True)
        csh = col_sh or shade(col)
        g.add(c, col)
        shade_in(g, c, halfplane((cx - 12 * k, ny), (cx - 12 * k, bot + 20)), csh)
        shade_in(g, c, halfplane((200, cy + 6 * k), (-200, cy + 10 * k)), csh)
        g.ink(c, self.sw, L.ink)
        g.add(brush([(cx - 8 * k, bot - 1 * k), (A["back"] + 2, bot - 3 * k)], 2.6 * k, "flat"), trim, L.ink, 0.4)
        g.add(brush([(nx - 4 * k, ny + 3), (nx + 6 * k, ny + 13 * k), (nx + 14 * k, ny + 10 * k)], 2.2 * k, "flat"), trim, L.ink, 0.4)

    def drape(self, col, col_sh=None, border=GOLD, kind="diag", over_head=False):
        """Odhni / uttarīya across the chest."""
        A = self.A
        L = self.L
        g = self.G("torso")
        k = self.k
        nx, ny = A["neck"]
        cx, cy = A["chest"]
        wy = A["waist"][1]
        csh = col_sh or shade(col)
        if kind == "diag":
            # from the near shoulder across the chest to the far hip, end tucked at the waist
            pts = [(A["shb"] + 2 * k, A["sh_y"] - 4 * k), (nx - 2 * k, ny + 4 * k), (cx - 6 * k, cy + 4 * k),
                   (A["waist_f"] + 4 * k, wy + 2 * k), (A["waist_f"] - 14 * k, wy + 6 * k), (cx - 26 * k, cy + 18 * k),
                   (A["shb"] + 6 * k, A["sh_y"] + 26 * k)]
        elif kind == "shawl":
            # uttarīya over both shoulders: a soft collar across the chest, the far end falling in front
            pts = [(A["shb"] + 1 * k, A["sh_y"] - 3 * k), (nx - 5 * k, ny + 1 * k), (nx + 8 * k, ny + 5 * k),
                   (cx - 3 * k, ny + 9 * k), (cx + 3 * k, cy - 2 * k), (cx + 1 * k, wy - 14 * k), (cx - 13 * k, wy - 10 * k),
                   (cx - 12 * k, cy + 6 * k), (nx + 3 * k, cy - 4 * k), (A["shb"] + 7 * k, A["sh_y"] + 16 * k)]
        elif kind == "sash":
            pts = [(A["shb"] + 2 * k, A["sh_y"] - 4 * k), (nx - 2 * k, ny + 6 * k), (cx - 4 * k, cy + 10 * k),
                   (A["waist_f"] + 2 * k, wy - 4 * k), (A["waist_f"] - 10 * k, wy + 4 * k), (cx - 20 * k, cy + 18 * k),
                   (A["shb"] + 6 * k, A["sh_y"] + 16 * k)]
        p = smooth(pts, True)
        g.add(p, col)
        shade_in(g, p, halfplane((cx - 14 * k, ny), (A["waist_f"] - 10 * k, wy + 20)), csh)
        for i in range(3):
            a = lerp(pts[1], pts[-1], 0.3 + 0.2 * i)
            b = lerp(pts[3], pts[4], 0.3 + 0.2 * i)
            g.add(brush([a, lerp(a, b, 0.5), b], 1.2 * k, "taper", n=10), L.ink, opacity=0.35)
        if border:
            g.add(brush(pts[0:4], 2.6 * k, "flat", n=20), border, L.ink, 0.4)
        g.ink(p, self.sw * 0.95, L.ink)
        return pts

    def armor(self, col="#5a5a6a", trim=GOLD, emblem=RUBY, top_off=10):
        """Breastplate over the chest/abdomen."""
        A = self.A
        L = self.L
        g = self.G("torso")
        k = self.k
        nx, ny = A["neck"]
        wy = A["waist"][1]
        T = self.torso_outline().poly(8)
        y0 = ny + top_off * k
        reg = halfplane((nx + 300, y0 + 4 * k), (nx - 300, y0 - 2 * k))
        pl = clip(clip(T, reg), halfplane((nx - 300, wy + 2 * k), (nx + 300, wy + 2 * k)))
        if len(pl) < 3:
            return
        p = polyline(pl, True)
        g.add(p, vgrad((0, light(col, 0.25)), (0.5, col), (1, shade(col, 0.8))))
        shade_in(g, p, halfplane((A["chest"][0] - 12 * k, ny), (A["belly"][0] - 12 * k, wy + 20)), shade(col, 0.75))
        for i in range(3):
            yy = y0 + (wy - y0) * (0.45 + 0.17 * i)
            seg = clip(T, halfplane((nx - 300, yy), (nx + 300, yy)))
            g.add(brush([(A["back"] + 2, yy), ((A["back"] + A["belly"][0]) / 2, yy + 3 * k), (A["belly"][0] - 2, yy)], 1.2 * k,
                        "taper"), mix(shade(col, 0.6), L.ink, 0.3), opacity=0.8)
        g.ink(p, self.sw * 0.9, L.ink)
        top = [q for q in pl if abs(q[1] - y0) < 8 * k]
        g.add(brush([(A["shb"] + 4, y0 + 1 * k), (nx + 4 * k, y0 + 5 * k), (A["chest"][0] - 2, y0 + 1 * k)], 3.0 * k, "flat"),
              trim, GOLD_INK, 0.5)
        g.add(brush([(A["back"] + 1, wy - 4 * k), (A["belly"][0] - 1, wy - 4 * k)], 3.0 * k, "flat"), trim, GOLD_INK, 0.5)
        ec = ((A["back"] + A["chest"][0]) / 2 + 6 * k, (y0 + wy) / 2 - 6 * k)
        g.add(circle(ec, 6 * k), trim, GOLD_INK, 0.6)
        g.add(circle(ec, 3.4 * k), emblem, GOLD_INK, 0.4)
        g.add(circle(add(ec, (-1 * k, -1 * k)), 1.0 * k), "#ffffff", opacity=0.8)

    def patches(self, col="#a89070"):
        """Mended patches on the dhoti (poor brāhmaṇa)."""
        k = self.k
        for part, c, w, h, a in (("lower", self.A["waist"], 9, 8, 0.2), ("leg_f", self.A["knee_f"], 8, 7, -0.3)):
            g = self.G(part)
            cc = add(c, (-4 * k, 8 * k if part == "lower" else -14 * k))
            pts = [add(cc, rot((x * w * k, y * h * k), a)) for x, y in ((-1, -1), (1, -0.9), (0.95, 1), (-1, 0.9))]
            g.add(polyline(pts, True), col, self.L.ink, 0.6)
            for i in range(4):
                p0 = lerp(pts[0], pts[1], (i + 0.5) / 4)
                g.add(brush([p0, add(p0, (0, -2 * k))], 0.6 * k, "flat", n=2), self.L.ink, opacity=0.6)

    def necklace(self, kind="gold", col=None, drop=1.0):
        A = self.A
        g = self.G("torso")
        k = self.k
        nx, ny = A["neck"]
        cx, cy = A["chest"]
        a = (nx - 8 * k, ny + 3 * k)
        b = (nx + 15 * k, ny + 10 * k)
        lo = ((a[0] + b[0]) / 2 + 2 * k, ny + 18 * k * drop)
        if kind in ("gold", "both"):
            bead_chain(g, [a, lo, b], 1.6 * k, GOLD)
            pendant_drop(g, add(lo, (0, 1.5 * k)), 5 * k, GOLD, RUBY)
        if kind in ("pearl", "both"):
            lo2 = (lo[0] + 1 * k, lo[1] + 9 * k * drop)
            bead_chain(g, [(a[0] - 2 * k, a[1] + 2 * k), lo2, (b[0] + 2 * k, b[1] + 3 * k)], 1.5 * k, PEARL, hi=False)
        if kind == "serpent":
            sc_, sh_ = "#3a8a6a", "#24604a"
            pts = [(nx - 12 * k, ny + 30 * k), (nx - 13 * k, ny + 8 * k), (nx - 6 * k, ny + 1 * k), (nx + 8 * k, ny + 4 * k),
                   (nx + 18 * k, ny + 12 * k), (nx + 12 * k, ny + 22 * k), (nx + 2 * k, ny + 20 * k), (nx + 20 * k, ny + 34 * k),
                   (nx + 30 * k, ny + 20 * k), (nx + 30 * k, ny + 4 * k)]
            body_ = brush(pts, 5.5 * k, lambda t: 0.5 + 0.5 * math.sin(math.pi * min(1, t * 1.2)), n=30)
            g.add(body_, vgrad((0, light(sc_, 0.2)), (1, sh_)), INK, 0.7)
            for p_ in curve_pts(pts, 14)[1:-2]:
                g.add(circle(p_, 0.9 * k), "#e8e0a0", opacity=0.8)
            hd = pts[-1]
            g.add(ellipse(add(hd, (0, -3 * k)), 6 * k, 8 * k, 0.4), sc_, INK, 0.7)
            g.add(ellipse(add(hd, (0, -1 * k)), 3.5 * k, 5 * k, 0.4), "#e8e0a0", opacity=0.9)
            g.add(circle(add(hd, (2 * k, -7 * k)), 1.1 * k), "#1a0a0a")
            g.add(brush([add(hd, (3 * k, -10 * k)), add(hd, (7 * k, -14 * k))], 0.8 * k, "flat", n=3), "#d8303a")
        if kind == "tulasi":
            bead_chain(g, [a, lo, b], 1.3 * k, "#b98a52", hi=False)
        if kind == "rudraksha":
            bead_chain(g, [a, (lo[0], lo[1] + 14 * k), b], 2.0 * k, "#7a3a22", hi=False)
        if kind == "kaustubha":
            bead_chain(g, [a, lo, b], 1.8 * k, GOLD)
            jw = add(lo, (0, 6 * k))
            g.add(ellipse(jw, 6 * k, 7.5 * k), "#e23a6a", INK, 0.8)
            g.add(ellipse(add(jw, (-1.5 * k, -2 * k)), 2.2 * k, 2.8 * k, -0.4), "#ffd1e0")
            g.add(brush([add(jw, (-6 * k, -5 * k)), add(jw, (0, -9 * k)), add(jw, (6 * k, -5 * k))], 2.2 * k, "flat"), GOLD, INK, 0.4)

    def vanamala(self, length=1.0, s=1.0, flowers=None):
        A = self.A
        g = self.G("torso")
        k = self.k
        nx, ny = A["neck"]
        wy = A["waist"][1]
        bot_y = wy + (A["knee_f"][1] - A["hip_f"][1]) * 1.05 * length
        cx, cy = A["chest"]
        pts = [(nx - 7 * k, ny + 3 * k), (nx - 5 * k, cy + 6 * k), (nx - 1 * k, wy - 2 * k),
               (nx + 4 * k, (wy + bot_y) / 2 + 4 * k), (nx + 11 * k, bot_y), (A["waist_f"] - 6 * k, (wy + bot_y) / 2 - 6 * k),
               (A["waist_f"] - 3 * k, wy - 10 * k), (cx - 7 * k, cy + 2 * k), (nx + 12 * k, ny + 7 * k)]
        kw = {}
        if flowers:
            kw["flowers"] = flowers
        garland(g, pts, s * k, **kw)

    def flower_garland(self, cols=("#ffffff", "#f6a21e"), length=0.6):
        A = self.A
        g = self.G("torso")
        k = self.k
        nx, ny = A["neck"]
        bot = A["chest"][1] + 50 * k * length
        pts = [(nx - 8 * k, ny + 2 * k), (A["shb"] + 18 * k, A["chest"][1]), (A["chest"][0] - 16 * k, bot),
               (A["chest"][0] - 2 * k, A["chest"][1]), (nx + 14 * k, ny + 8 * k)]
        from geom import resample
        c = resample(curve_pts(pts, 60), 5.2 * k)
        for i, p in enumerate(c):
            g.add(circle(p, 3.0 * k), cols[i % len(cols)], INK, 0.5 * k)

    def horn(self, col="#e8dcc0"):
        """Buffalo-horn bugle hanging at the waist (gopas)."""
        A = self.A
        g = self.G("lower")
        k = self.k
        wx, wy = A["waist"]
        a = (A["waist_b"] + 4 * k, wy + 6 * k)
        hp = brush([a, (A["waist_b"] - 4 * k, wy + 24 * k), (A["waist_b"] + 4 * k, wy + 40 * k)], 7 * k,
                   lambda t: 1.0 - 0.75 * t, n=14)
        g.add(hp, col, INK, self.sw * 0.7)
        shade_in(g, hp, halfplane((A["waist_b"] - 2 * k, wy - 10), (A["waist_b"] + 6 * k, wy + 60)), shade(col))
        g.ink(hp, self.sw * 0.7)
        band(g, (A["waist_b"] - 0.5 * k, wy + 12 * k), (A["waist_b"] + 7 * k, wy + 13 * k), 2 * k, GOLD, sag=0.1)

    # ------------------------------------------------------------ props
    def prop(self, kind, grip, **kw):
        ch = self.ch
        g = ch.part("prop", "arm_f_lo", grip, 9)
        k = self.k
        L = self.L
        A = self.A
        d = norm(sub(A["wr_f"], A["el_f"]))
        if kind == "flute":
            ang = math.radians(kw.get("angle", 62))
            u = (math.cos(ang), math.sin(ang))
            Lf = kw.get("length", 96) * k
            a = sub(grip, mul(u, Lf * 0.28))
            b = add(grip, mul(u, Lf * 0.72))
            body = brush([a, b], 4.6 * k, "flat", n=6)
            g.add(body, "#c9934a")
            shade_in(g, body, halfplane(add(a, mul(perp(u), 1.0 * k)), add(b, mul(perp(u), 1.0 * k))), "#9a6a32")
            g.ink(body, self.sw * 0.8, INK)
            g.add(brush([add(a, mul(perp(u), -1.2 * k)), add(b, mul(perp(u), -1.2 * k))], 0.9 * k, "flat", n=4), "#f0cf8e", opacity=0.9)
            for t in (0.47, 0.56, 0.65, 0.74, 0.83):
                g.add(circle(lerp(a, b, t), 0.95 * k), "#3a2416")
            g.add(circle(lerp(a, b, 0.08), 0.95 * k), "#3a2416")
            for t in (0.18, 0.93):
                p = lerp(a, b, t)
                n = perp(u)
                band(g, add(p, mul(n, 2.8 * k)), sub(p, mul(n, 2.8 * k)), 1.8 * k, GOLD, sag=0.0)
            # tassel
            tp = lerp(a, b, 0.93)
            tas = brush([tp, add(tp, (2 * k, 9 * k)), add(tp, (-1 * k, 16 * k))], 3 * k, "head", n=10)
            g.add(tas, "#e0482f", INK, 0.5)
            g.add(circle(add(tp, (1 * k, 4 * k)), 1.6 * k), GOLD, INK, 0.4)
            self._fingers(g, grip, d)
        elif kind == "stick":
            ang = math.radians(kw.get("angle", 80))
            u = (math.cos(ang), math.sin(ang))
            Ls = kw.get("length", 150) * k
            a = sub(grip, mul(u, Ls * 0.45))
            b = add(grip, mul(u, Ls * 0.55))
            col = kw.get("col", "#9a6534")
            st = brush([a, lerp(a, b, 0.5), b], 4.2 * k, lambda t: 1.0 - 0.25 * t, n=8)
            g.add(st, col)
            shade_in(g, st, halfplane(add(a, mul(perp(u), 0.6 * k)), add(b, mul(perp(u), 0.6 * k))), shade(col))
            g.ink(st, self.sw * 0.8)
            band(g, add(a, mul(perp(u), 2.6 * k)), sub(a, mul(perp(u), 2.6 * k)), 2 * k, GOLD, sag=0)
            self._fingers(g, grip, d)
        elif kind == "staff":
            ang = math.radians(kw.get("angle", 86))
            u = (math.cos(ang), math.sin(ang))
            down = abs(grip[1]) * 0.98 / u[1]
            a = sub(grip, mul(u, kw.get("up", 70) * k))
            b = add(grip, mul(u, down))
            col = kw.get("col", "#8a5a30")
            st = brush([a, lerp(a, b, 0.5), b], 5.2 * k, lambda t: 1.0 - 0.15 * t, n=8)
            g.add(st, col)
            shade_in(g, st, halfplane(add(a, mul(perp(u), 0.8 * k)), add(b, mul(perp(u), 0.8 * k))), shade(col))
            g.ink(st, self.sw * 0.8)
            if kw.get("top") == "danda":
                g.add(circle(a, 4 * k), col, INK, 0.7)
            self._fingers(g, grip, d)
        elif kind == "pot":
            # clay pot carried at the hip, held by the hand
            r = kw.get("r", 24) * k
            c = add(grip, (r * 0.75, -r * 0.35))
            pot = smooth([add(c, (-r * 0.45, -r * 0.95)), add(c, (-r * 0.35, -r * 0.7)), add(c, (-r * 1.0, -r * 0.1)),
                          add(c, (-r * 0.85, r * 0.65)), add(c, (0, r * 0.95)), add(c, (r * 0.85, r * 0.65)),
                          add(c, (r * 1.0, -r * 0.1)), add(c, (r * 0.35, -r * 0.7)), add(c, (r * 0.45, -r * 0.95))], True)
            col = kw.get("col", "#c4683e")
            g.add(pot, col)
            shade_in(g, pot, ellipse_region(add(c, (r * 0.75, r * 0.45)), r * 1.15, r * 1.1), shade(col))
            g.add(ellipse(add(c, (-r * 0.45, -r * 0.25)), r * 0.16, r * 0.3, 0.5), light(col, 0.5), opacity=0.8)
            g.ink(pot, self.sw * 0.9)
            g.add(ellipse(add(c, (0, -r * 0.95)), r * 0.47, r * 0.12), shade(col, 0.6), INK, 0.8)
            g.add(brush([add(c, (-r * 0.98, r * 0.0)), add(c, (0, r * 0.18)), add(c, (r * 0.98, r * 0.0))], 3.2 * k, "flat"),
                  "#f2d27a", INK, 0.4)
            for i in range(5):
                g.add(circle(add(c, (-r * 0.6 + i * r * 0.3, r * 0.45)), 1.3 * k), "#f6efe0")
            self._fingers(g, grip, d)
        elif kind == "vina":
            # long-necked vina with gourds, held diagonally
            ang = math.radians(kw.get("angle", -70))
            u = (math.cos(ang), math.sin(ang))
            Ls = kw.get("length", 210) * k
            a = sub(grip, mul(u, Ls * 0.25))
            b = add(grip, mul(u, Ls * 0.75))
            nk = brush([a, b], 6 * k, "flat", n=6)
            g.add(circle(add(a, mul(u, -8 * k)), 16 * k), "#b0602c", INK, self.sw * 0.8)
            g.add(circle(add(a, mul(u, -8 * k)), 6 * k), "#7a3a1a", opacity=0.6)
            g.add(nk, "#8a4a22", INK, self.sw * 0.8)
            for i in range(7):
                p = lerp(a, b, 0.15 + i * 0.11)
                n = perp(u)
                g.add(brush([add(p, mul(n, 3.5 * k)), sub(p, mul(n, 3.5 * k))], 1.2 * k, "flat"), GOLD)
            g.add(circle(add(b, mul(u, -10 * k)), 13 * k), "#c07a3a", INK, self.sw * 0.8)
            g.add(ellipse(add(b, mul(u, -14 * k)), 4 * k, 6 * k), light("#c07a3a", 0.5), opacity=0.7)
            g.add(brush([add(b, mul(u, 2 * k)), add(b, mul(u, 16 * k))], 3 * k, "head"), "#8a4a22", INK, 0.5)
            for s in (-1.2, 0, 1.2):
                g.add(brush([add(a, mul(perp(u), s * k)), add(b, mul(perp(u), s * k))], 0.4 * k, "flat", n=4), "#f4e8c8")
            self._fingers(g, grip, d)
        elif kind == "lotus":
            c = add(grip, (4 * k, -6 * k))
            for i in range(7):
                ang = math.radians(-90 + (i - 3) * 26)
                tip = add(c, (math.cos(ang) * 16 * k, math.sin(ang) * 16 * k))
                pet = smooth([(c[0], c[1], "s"), add(lerp(c, tip, 0.5), rot((5 * k, 0), ang + math.pi / 2)), (tip[0], tip[1], "s"),
                              add(lerp(c, tip, 0.5), rot((-5 * k, 0), ang + math.pi / 2))], True)
                g.add(pet, "#f4a6bd" if i % 2 else "#f8c3d2", INK, 0.6 * k)
                shade_in(g, pet, halfplane(add(c, (50, 2 * k)), add(c, (-50, 6 * k))), "#e07a9a")
                g.ink(pet, 0.6 * k)
            g.add(circle(add(c, (0, -2 * k)), 3.2 * k), "#f6c63a", INK, 0.5)
            g.add(brush([c, add(c, (1 * k, 18 * k)), add(c, (-2 * k, 32 * k))], 2.2 * k, "flat"), "#4f9a45", INK, 0.5)
            self._fingers(g, grip, d)
        elif kind == "trident":
            ang = math.radians(kw.get("angle", -92))
            u = (math.cos(ang), math.sin(ang))
            n_ = perp(u)
            down = kw.get("down", 150) * k
            up = kw.get("up", 150) * k
            a = sub(grip, mul(u, down))
            b = add(grip, mul(u, up))
            g.add(brush([a, b], 4.4 * k, "flat", n=6), vgrad((0, "#d8c8a0"), (1, "#8a6a40")), INK, 0.7)
            # three prongs
            base = b
            for sgn in (-1, 0, 1):
                if sgn == 0:
                    pts = [base, add(base, mul(u, 30 * k))]
                    w_ = 6 * k
                else:
                    pts = [base, add(add(base, mul(n_, sgn * 14 * k)), mul(u, 6 * k)), add(add(base, mul(n_, sgn * 16 * k)), mul(u, 26 * k))]
                    w_ = 5 * k
                g.add(brush(pts, w_, lambda t: 1 - 0.85 * t, n=10), vgrad((0, "#eef2f8"), (1, "#a8b4c8")), INK, 0.7)
            g.add(brush([add(base, mul(n_, -15 * k)), add(base, mul(n_, 15 * k))], 4 * k, "flat"), GOLD, GOLD_INK, 0.6)
            # damaru drum tied below the prongs (Śiva)
            dc = sub(b, mul(u, 22 * k))
            if not kw.get("damaru", True):
                self._fingers(g, grip, d)
                return g
            dr = smooth([add(dc, add(mul(n_, -9 * k), mul(u, 7 * k))), add(dc, add(mul(n_, 9 * k), mul(u, 7 * k))),
                         add(dc, mul(n_, 2.5 * k)), add(dc, add(mul(n_, 9 * k), mul(u, -7 * k))),
                         add(dc, add(mul(n_, -9 * k), mul(u, -7 * k))), add(dc, mul(n_, -2.5 * k))], True)
            g.add(dr, "#c8763a", INK, 0.7)
            g.add(brush([dc, add(dc, (6 * k, 14 * k)), add(dc, (2 * k, 22 * k))], 1.6 * k, "flat", n=6), "#d8303a")
            self._fingers(g, grip, d)
        elif kind == "vajra":
            ang = math.radians(kw.get("angle", -60))
            u = (math.cos(ang), math.sin(ang))
            a = sub(grip, mul(u, 26 * k))
            b = add(grip, mul(u, 26 * k))
            g.add(brush([a, b], 5 * k, "flat"), GOLD, INK, 0.7)
            for end, sgn in ((a, -1), (b, 1)):
                for s in (-1, 0, 1):
                    tip = add(end, add(mul(u, sgn * 16 * k), mul(perp(u), s * 7 * k)))
                    g.add(brush([end, add(lerp(end, tip, 0.5), mul(perp(u), s * 5 * k)), tip], 4.4 * k, "head", n=10), GOLD, INK, 0.6)
                g.add(circle(end, 4.5 * k), GOLD, INK, 0.6)
            g.add(ellipse(grip, 4 * k, 6 * k, ang), SAPPHIRE, INK, 0.5)
            self._fingers(g, grip, d)
        elif kind == "sword":
            ang = math.radians(kw.get("angle", 75))
            u = (math.cos(ang), math.sin(ang))
            a = sub(grip, mul(u, 12 * k))
            b = add(grip, mul(u, kw.get("length", 120) * k))
            blade = brush([add(grip, mul(u, 10 * k)), b], 7 * k, lambda t: 1 - 0.7 * t ** 3, n=10)
            g.add(blade, "#d7dde6", INK, self.sw * 0.8)
            g.add(brush([add(grip, mul(u, 12 * k)), lerp(grip, b, 0.9)], 1.2 * k, "taper"), "#ffffff", opacity=0.8)
            g.add(brush([a, add(grip, mul(u, 8 * k))], 4.5 * k, "flat"), "#5a3020", INK, 0.6)
            g.add(brush([add(add(grip, mul(u, 9 * k)), mul(perp(u), 9 * k)), add(add(grip, mul(u, 9 * k)), mul(perp(u), -9 * k))],
                        3.6 * k, "flat"), GOLD, INK, 0.6)
            self._fingers(g, grip, d)
        elif kind == "bow":
            c = grip
            top = add(c, (6 * k, -110 * k))
            bot = add(c, (6 * k, 110 * k))
            g.add(brush([top, add(c, (-22 * k, 0)), bot], 5.5 * k, lambda t: 0.5 + 0.5 * math.sin(math.pi * t), n=24), "#8a4a22",
                  INK, 0.7)
            g.add(brush([top, bot], 0.8 * k, "flat", n=2), "#f4e8c8")
            band(g, add(c, (-26 * k, -5 * k)), add(c, (-18 * k, -5 * k)), 3 * k, GOLD, sag=0)
            self._fingers(g, grip, d)
        elif kind == "mace":
            ang = math.radians(kw.get("angle", 75))
            u = (math.cos(ang), math.sin(ang))
            a = sub(grip, mul(u, 70 * k))
            b = add(grip, mul(u, 18 * k))
            g.add(brush([a, b], 5 * k, "flat"), "#7a5a3a", INK, 0.7)
            g.add(circle(a, 18 * k), GOLD, INK, self.sw)
            shade_in(g, circle(a, 18 * k), ellipse_region(add(a, (9 * k, 9 * k)), 20 * k, 20 * k), GOLD_SH)
            g.ink(circle(a, 18 * k), self.sw)
            for i in range(8):
                an = i * math.pi / 4
                g.add(circle(add(a, (math.cos(an) * 13 * k, math.sin(an) * 13 * k)), 2.4 * k), GOLD_HI, INK, 0.4)
            self._fingers(g, grip, d)
        elif kind == "spear":
            ang = math.radians(kw.get("angle", 84))
            u = (math.cos(ang), math.sin(ang))
            a = sub(grip, mul(u, 160 * k))
            b = add(grip, mul(u, abs(grip[1]) * 0.95 / u[1]))
            g.add(brush([a, b], 4 * k, "flat"), "#7a5a3a", INK, 0.6)
            tip = smooth([add(a, mul(perp(u), 5 * k)), (sub(a, mul(u, 26 * k))[0], sub(a, mul(u, 26 * k))[1], "s"),
                          sub(a, mul(perp(u), 5 * k)), add(a, mul(u, 4 * k))], True)
            g.add(tip, "#d7dde6", INK, 0.8)
            self._fingers(g, grip, d)
        elif kind == "conch":
            c = add(grip, (2 * k, -2 * k))
            sh = smooth([add(c, (-10 * k, -8 * k)), add(c, (8 * k, -12 * k)), add(c, (16 * k, -2 * k)), (c[0] + 22 * k, c[1] + 8 * k, "s"),
                         add(c, (6 * k, 10 * k)), add(c, (-8 * k, 6 * k))], True)
            g.add(sh, "#fbf4ea", INK, 0.8)
            g.add(brush([add(c, (-4 * k, -4 * k)), add(c, (6 * k, -2 * k)), add(c, (14 * k, 4 * k))], 1.0 * k, "taper"), INK, opacity=0.5)
            self._fingers(g, grip, d)
        return g

    def _fingers(self, g, grip, d):
        """Curled fingers drawn over a held prop."""
        L = self.L
        k = self.k
        u = norm(d)
        v = (u[1], -u[0])
        if v[0] < 0:
            v = mul(v, -1)
        s = self.A["hand"] / 20.0
        c = add(grip, mul(v, -3.6 * s))
        f = smooth([add(c, add(mul(v, -3 * s), mul(u, -6 * s))), add(c, add(mul(v, 3.5 * s), mul(u, -6.5 * s))),
                    add(c, add(mul(v, 5.5 * s), mul(u, 0))), add(c, add(mul(v, 4 * s), mul(u, 6 * s))),
                    add(c, add(mul(v, -2 * s), mul(u, 6.5 * s))), add(c, add(mul(v, -4.2 * s), mul(u, 0)))], True)
        g.add(f, L.skin)
        shade_in(g, f, halfplane(add(c, mul(u, -20)), add(c, add(mul(u, 20), mul(v, 2)))), L.skin_sh)
        g.ink(f, self.sw * 0.75, L.ink)
        for t in (-0.3, 0.3):
            a = add(c, add(mul(v, 4.5 * s), mul(u, t * 9 * s)))
            b = add(c, add(mul(v, 1.0 * s), mul(u, t * 9 * s)))
            g.add(brush([a, b], 1.0 * k, "taper", n=5), L.ink, opacity=0.5)

    def done(self):
        return self.ch
