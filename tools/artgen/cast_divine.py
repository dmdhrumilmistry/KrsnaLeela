"""Divine and Nāga characters + Tṛṇāvarta: durga, garuda, siva, naga_wife, trnavarta."""
import math
from body import Biped, Look, hand_shape, skin_fill, silk
from geom import (Group, smooth, ellipse, circle, add, sub, mul, lerp, rot, norm, perp, halfplane, vgrad, rgrad,
                  ellipse_pts, clip, polyline, frame, curve_pts)
from kit import brush, tube, lock, shade_in, ellipse_region, band, bead_chain, flower, fur, scales, W_SIL
from palette import INK, SKIN, GOLD, GOLD_SH, GOLD_HI, GOLD_INK, RUBY, EMERALD, PEARL, SAPPHIRE, shade, light, mix
from face import Face, layer_sets
from rig import Character
from characters import character, EYES_BROWN, EYES_AMBER, EYES_HAZEL, EYES_DARK
import hair as H

EYES_DIVINE = ("#2a1410", "#6a3420", "#d8903a")
STEEL, STEEL_SH = "#d8e0ec", "#8a9ab0"


# ------------------------------------------------------------------ weapons
def weapon(g, kind, c, ang, k=1.0, ink=INK):
    """Draw a held weapon whose grip is at c, main axis along ang (radians)."""
    u = (math.cos(ang), math.sin(ang))
    n = perp(u)
    if kind == "sword":
        a = sub(c, mul(u, 12 * k))
        b = add(c, mul(u, 90 * k))
        g.add(brush([add(c, mul(u, 8 * k)), b], 7 * k, lambda t: 1 - 0.75 * t ** 3, n=10), vgrad((0, "#ffffff"), (1, STEEL)),
              ink, 0.8)
        g.add(brush([add(c, mul(u, 10 * k)), lerp(c, b, 0.9)], 1.2 * k, "taper"), STEEL_SH, opacity=0.8)
        g.add(brush([a, add(c, mul(u, 6 * k))], 4.5 * k, "flat"), "#7a3a20", ink, 0.6)
        g.add(brush([add(add(c, mul(u, 8 * k)), mul(n, 10 * k)), add(add(c, mul(u, 8 * k)), mul(n, -10 * k))], 4 * k, "flat"),
              GOLD, GOLD_INK, 0.6)
    elif kind == "bow":
        top = add(c, mul(u, 62 * k))
        bot = sub(c, mul(u, 62 * k))
        g.add(brush([top, add(c, mul(n, 18 * k)), bot], 5 * k, lambda t: 0.45 + 0.55 * math.sin(math.pi * t), n=22),
              vgrad((0, "#c8863a"), (1, "#7a4a1a")), ink, 0.7)
        g.add(brush([top, bot], 0.9 * k, "flat", n=2), "#f4e8c8")
        for e in (top, bot):
            g.add(circle(e, 2.6 * k), GOLD, GOLD_INK, 0.5)
    elif kind == "arrows":
        for i, off in enumerate((-6, 0, 6)):
            a = add(sub(c, mul(u, 30 * k)), mul(n, off * k * 0.5))
            b = add(add(c, mul(u, 60 * k)), mul(n, off * k))
            g.add(brush([a, b], 2.0 * k, "flat", n=3), "#c8a060", ink, 0.4)
            tip = smooth([add(b, mul(n, 3 * k)), (add(b, mul(u, 12 * k))[0], add(b, mul(u, 12 * k))[1], "s"), sub(b, mul(n, 3 * k))], True)
            g.add(tip, STEEL, ink, 0.5)
            for s_ in (-1, 1):
                g.add(brush([a, add(add(a, mul(u, 12 * k)), mul(n, s_ * 4 * k))], 2.2 * k, "flat", n=3), "#e8483a")
    elif kind == "conch":
        cc = add(c, mul(u, 12 * k))
        sh = smooth([add(cc, rot((-14 * k, -8 * k), ang)), add(cc, rot((6 * k, -13 * k), ang)), add(cc, rot((18 * k, -3 * k), ang)),
                     (add(cc, rot((28 * k, 6 * k), ang))[0], add(cc, rot((28 * k, 6 * k), ang))[1], "s"),
                     add(cc, rot((8 * k, 11 * k), ang)), add(cc, rot((-10 * k, 8 * k), ang))], True)
        g.add(sh, vgrad((0, "#ffffff"), (1, "#e8dcc8")), ink, 0.8)
        g.add(brush([add(cc, rot((-6 * k, -4 * k), ang)), add(cc, rot((6 * k, -2 * k), ang)), add(cc, rot((16 * k, 4 * k), ang))],
                    1.0 * k, "taper"), "#b8a890")
    elif kind == "disc":
        dc = add(c, mul(u, 26 * k))
        for i in range(12):
            a_ = i * math.pi / 6
            fl = brush([add(dc, (math.cos(a_) * 18 * k, math.sin(a_) * 18 * k)), add(dc, (math.cos(a_ + 0.3) * 30 * k, math.sin(a_ + 0.3) * 30 * k))],
                       6 * k, "head", n=6)
            g.add(fl, "#ffb43a", opacity=0.9)
        g.add(circle(dc, 20 * k), GOLD, GOLD_INK, 0.8)
        g.add(circle(dc, 13 * k), "#fff0b0", GOLD_INK, 0.5)
        for i in range(8):
            a_ = i * math.pi / 4
            g.add(brush([dc, add(dc, (math.cos(a_) * 13 * k, math.sin(a_) * 13 * k))], 1.4 * k, "flat", n=2), GOLD_SH)
        g.add(circle(dc, 4 * k), RUBY, GOLD_INK, 0.5)
    elif kind == "club":
        a = sub(c, mul(u, 14 * k))
        b = add(c, mul(u, 58 * k))
        g.add(brush([a, b], 5 * k, "flat"), "#8a5a2a", ink, 0.6)
        hd = add(b, mul(u, 12 * k))
        g.add(circle(hd, 16 * k), vgrad((0, GOLD_HI), (0.4, GOLD), (1, GOLD_SH)), GOLD_INK, 0.9)
        for i in range(8):
            a_ = i * math.pi / 4
            g.add(circle(add(hd, (math.cos(a_) * 11 * k, math.sin(a_) * 11 * k)), 2.2 * k), GOLD_HI, GOLD_INK, 0.3)
    elif kind == "shield":
        sc = add(c, mul(n, -4 * k))
        g.add(ellipse(sc, 26 * k, 28 * k), vgrad((0, "#c8783a"), (1, "#7a3a1a")), ink, 1.0)
        g.add(ellipse(sc, 20 * k, 22 * k), None if False else "#a85a2a", GOLD_INK, 0.6)
        for i in range(4):
            a_ = i * math.pi / 2 + 0.6
            g.add(circle(add(sc, (math.cos(a_) * 14 * k, math.sin(a_) * 15 * k)), 2.6 * k), GOLD, GOLD_INK, 0.4)
        g.add(circle(sc, 6 * k), GOLD, GOLD_INK, 0.6)
        g.add(ellipse(add(sc, (-8 * k, -10 * k)), 6 * k, 3 * k, -0.6), "#ffffff", opacity=0.3)


def extra_arm(b, name, sh, a_up, a_lo, weapon_kind, w_ang, z=-3):
    """A fixed extra arm (shoulder -> elbow -> fist with a weapon), drawn as one part."""
    A = b.A
    L = b.L
    k = b.k
    g = b.ch.part(name, "torso", sh, z)
    lu, ll = 70 * k, 60 * k
    el = add(sh, (math.cos(a_up) * lu, math.sin(a_up) * lu))
    wr = add(el, (math.cos(a_lo) * ll, math.sin(a_lo) * ll))
    sk = L.back(L.skin)
    t = tube([sh, lerp(sh, el, 0.5), el, lerp(el, wr, 0.5), wr], [A["r_sh"] * 0.85, A["r_sh"] * 0.75, A["r_el"], A["r_el"] * 0.85,
                                                                 A["r_wr"]])
    g.add(t["path"], skin_fill(sk))
    shade_in(g, t["path"], halfplane(add(sh, (2, -80)), add(wr, (2, 80))), L.back(L.skin_sh))
    g.ink(t["path"], b.sw, L.ink)
    i = int(len(t["center"]) * 0.22)
    band(g, t["left"][i], t["right"][i], 2.6 * k, GOLD, sag=0.1, jewel=RUBY)
    j = int(len(t["center"]) * 0.88)
    for o in (0, 3):
        jj = min(len(t["left"]) - 1, j + o)
        band(g, t["left"][jj], t["right"][jj], 2.2 * k, "#d8404a", sag=0.1)
    grip = add(wr, mul(norm(sub(wr, el)), 7 * k))
    weapon(g, weapon_kind, grip, w_ang, k, L.ink)
    palm, thumb, lines, _ = hand_shape(wr, sub(wr, el), A["hand"], "fist")
    g.add(palm, sk)
    g.ink(palm, b.sw * 0.8, L.ink)
    g.add(thumb, sk)
    g.ink(thumb, b.sw * 0.7, L.ink)
    return g


# ------------------------------------------------------------------ Durgā / Yogamāyā
@character("durga")
def durga():
    sk, sk_sh = ("#f0c48a", "#d49a62")
    L = Look(sk, sk_sh, hair="#1a1014", ink="#4a2c2a")
    b = Biped("durga", "Durgā (Yogamāyā)", "woman", L, s=1.08)
    red, red_sh = "#c8243a", "#961a2c"
    b.head(dict(iris=EYES_DIVINE, bindi="#c8242e", nose_ring=GOLD, blush="#f09098", blush_op=0.35, lips="#c0384e",
                brow_col="#1a1014", lash=1.35, eye_shape="lotus", eye_scale=1.05, third_eye=True, skin_hi="#ffe2b8",
                rim="#fff2c8"),
           lambda R: H.crown(R, L.hair, feather=False, gem=RUBY, tall=1.25, gloss=True), earrings="jhumka")
    L.rim = "#fff2c8"
    b.torso_skin()
    b.choli(GOLD, "#b8862e")
    b.drape(red, red_sh, border=GOLD, kind="diag")
    b.skirt(red, red_sh, border=GOLD, border2="#3a8a5a", motif=None)
    b.necklace("both", drop=1.2)
    shf, shb = b.A["sh_f"], b.A["sh_b"]
    # six extra arms fanned like a halo (behind the body)
    for i, (a_up, a_lo, wk, wa) in enumerate(((-165, -205, "sword", -95), (-138, -178, "bow", -100),
                                              (-112, -150, "conch", -80))):
        extra_arm(b, "arm_x_%d" % (i + 1), add(shf, (2, -6 + 4 * i)), math.radians(a_up), math.radians(a_lo), wk,
                  math.radians(wa))
    for i, (a_up, a_lo, wk, wa) in enumerate(((-15, 25 - 70, "club", -80), (-42, -2 - 40, "arrows", -100),
                                              (-68, -28 - 30, "disc", -90))):
        extra_arm(b, "arm_x_%d" % (i + 4), add(shb, (-2, -6 + 4 * i)), math.radians(a_up), math.radians(a_lo), wk,
                  math.radians(wa))
    b.arm("b", sleeve=GOLD, sleeve_len=0.42, armlet=GOLD, bangles=4, bangle_col="#d8303a")
    weapon(b.G("arm_b_lo"), "shield", add(b.A["wr_b"], (4, 10)), math.radians(90), b.k, L.ink)
    grip = b.arm("f", sleeve=GOLD, sleeve_len=0.42, armlet=GOLD, bangles=4, bangle_col="#d8303a", hand_pose="fist")
    b.prop("trident", grip, angle=-92, up=270, down=150, damaru=False)
    return b.done()


# ------------------------------------------------------------------ Garuḍa
def _feather(c0, ang, L_, w_):
    tip = add(c0, (math.cos(ang) * L_, math.sin(ang) * L_))
    n_ = (-math.sin(ang), math.cos(ang))
    m = lerp(c0, tip, 0.45)
    return smooth([add(c0, mul(n_, w_ * 0.5)), add(m, mul(n_, w_ * 0.55)), (tip[0], tip[1], "s"), sub(m, mul(n_, w_ * 0.5)),
                   sub(c0, mul(n_, w_ * 0.5))], True), tip


def _wing(g, root, span, col, tip, z_dark=False, ink=INK, flip=1):
    """Great eagle wing lifted up and outward from root.  flip=1 -> spreads to the left, -1 -> right."""
    from animals import _scallop_rows
    d = -flip
    x0, y0 = root
    W = (x0 + d * span * 0.55, y0 - span * 0.95)   # wrist
    E = (x0 + d * span * 0.30, y0 - span * 0.55)   # elbow
    # primaries fan from the wrist (up and outward)
    prim = []
    for i in range(6):
        a_deg = -100 + i * 15 if d > 0 else -80 - i * 15
        ang = math.radians(a_deg)
        base = lerp(W, E, 0.12 * i)
        prim.append(_feather(base, ang, span * (0.62 - 0.05 * i), span * 0.12))
    # secondaries hang from the trailing edge between the wrist and the root
    sec = []
    for i in range(6):
        t = (i + 1) / 7
        base = add(lerp(W, root, t), (d * span * 0.08, span * 0.05))
        a_deg = (60 - i * 6) if d > 0 else (120 + i * 6)
        sec.append(_feather(base, math.radians(a_deg), span * (0.48 - 0.03 * i), span * 0.12))
    for fe, tp in prim[::-1]:
        g.add(fe, vgrad((0, col), (0.55, mix(col, tip, 0.5)), (1, tip), x1=0, y1=1, x2=0, y2=0), ink, 1.6)
    for fe, tp in sec:
        g.add(fe, vgrad((0, col), (1, tip)), ink, 1.6)
    for fe, tp in prim + sec:
        pp = fe.poly(4)
        g.add(brush([lerp(pp[0], pp[-2], 0.5), tp], 1.1, "taper", n=4), shade(col, 0.6), opacity=0.7)
    # covert area (the arm of the wing)
    cov = smooth([root, add(E, (-d * span * 0.08, -span * 0.05)), add(W, (-d * span * 0.05, -span * 0.06)),
                  add(W, (d * span * 0.12, span * 0.02)), add(lerp(W, root, 0.5), (d * span * 0.22, span * 0.16)),
                  add(root, (d * span * 0.10, span * 0.12))], True)
    g.add(cov, vgrad((0, light(col, 0.35)), (1, col)))
    _scallop_rows(g, cov, col, shade(col, 0.7), span * 0.07, 5, y0 - span * 0.85, span * 0.13, x_step=span * 0.09)
    g.rim(cov, 5, "#fff2c0", 0.8)
    g.ink(cov, 2.4, ink)


@character("garuda")
def garuda():
    sk, sk_sh = ("#e8b868", "#c08a44")
    L = Look(sk, sk_sh, hair="#f4ecd8", ink="#4a2c1a")
    b = Biped("garuda", "Garuḍa", "man", L, s=1.08, wide=1.05)
    # wings first (parts attached to torso at the shoulder blades)
    wb = b.ch.part("wing_b", "torso", add(b.A["sh_b"], (-6, 10)), -5)
    _wing(wb, add(b.A["sh_b"], (-6, 10)), 250, "#d8702a", "#8a2a14", flip=-1)
    wf = b.ch.part("wing_f", "torso", add(b.A["sh_f"], (8, 8)), -3)
    _wing(wf, add(b.A["sh_f"], (8, 8)), 270, "#f0b040", "#c03a24", flip=1)
    b.head(dict(iris=("#3a1a0a", "#8a4a14", "#f0b040"), beak="#f0c040", blush_op=0.0, lips="#a8603a", brow_col="#7a4a20",
                fierce=False, eye_shape="lotus", lash=1.1),
           lambda R: H.crown(R, "#f4ecd8", feather=False, gem=EMERALD, tall=1.1), earrings="makara")
    b.torso_skin()
    b.drape("#2a8a5a", "#1e6a44", border=GOLD, kind="sash")
    b.dhoti("#f2c84a", "#d0a030", border="#2a8a5a", sash="#c8303a", hem=-50)
    b.necklace("both", drop=1.1)
    b.arm("b", bangles=2, armlet=GOLD)
    b.arm("f", bangles=2, armlet=GOLD)
    return b.done()


# ------------------------------------------------------------------ Śiva
def _siva_hair(R):
    back, front = H.jata(R, "#3a2a24", beads=False)
    k = H.HairKit(R, "#3a2a24")
    # matted coils wound around the bun + loose matted strands
    for i, y in enumerate((-1.10, -1.30, -1.52, -1.72)):
        w_ = 0.55 - 0.08 * i
        front.add(brush(k.P([(-w_ - 0.08, y + 0.06), (-0.10, y + 0.14), (w_ - 0.05, y + 0.02)]), 0.05 * R, "taper", n=10), "#1e1410",
                  opacity=0.7)
        front.add(brush(k.P([(-w_, y - 0.02), (-0.10, y + 0.05), (w_ - 0.1, y - 0.05)]), 0.03 * R, "taper", n=10), "#7a5a48",
                  opacity=0.7)
    for x0 in (-0.7, -0.35, 0.05, 0.4, 0.7):
        front.add(brush(k.P([(x0, -0.95), (x0 + 0.05, -0.75), (x0 - 0.02, -0.56)]), 0.03 * R, "taper"), "#1e1410", opacity=0.6)
    # crescent moon glowing in the locks
    mc = k.r(-0.55, -1.42)
    front.add(circle(mc, 0.30 * R), "#fff8d8", opacity=0.35)
    moon = smooth([add(mc, (-0.10 * R, 0.22 * R)), add(mc, (-0.24 * R, 0.0)), add(mc, (-0.08 * R, -0.24 * R)),
                   add(mc, (0.12 * R, -0.24 * R)), add(mc, (-0.06 * R, -0.12 * R)), add(mc, (-0.10 * R, 0.04 * R)),
                   add(mc, (0.04 * R, 0.20 * R))], True)
    front.add(moon, vgrad((0, "#ffffff"), (1, "#f4e8b0")), "#9a8a50", 0.6 * R / 46)
    # Gaṅgā springing from the top of the locks
    src = k.r(0.18, -1.85)
    for i, (dx, op) in enumerate(((0.0, 0.9), (0.08, 0.7), (-0.06, 0.6))):
        pts = [src, add(src, ((0.30 + dx) * R, -0.30 * R)), add(src, ((0.62 + dx) * R, -0.10 * R)), add(src, ((0.80 + dx) * R, 0.30 * R))]
        front.add(brush(pts, (0.10 - 0.025 * i) * R, "taper", n=16), "#7ac8f0" if i == 0 else "#c8ecff", opacity=op)
    front.add(circle(src, 0.07 * R), "#e8f8ff", "#4a8ab0", 0.4)
    # rudraksha strand around the bun
    bead_chain(front, k.P([(-0.62, -1.12), (-0.1, -1.0), (0.42, -1.10)]), 0.045 * R, "#7a3a22", hi=False, ink="#3a1a10")
    return back, front


@character("siva")
def siva():
    sk, sk_sh = ("#c6d2e4", "#9eaec8")
    L = Look(sk, sk_sh, hair="#3a2a24", ink="#3a3044")
    L.rim = "#f4f8ff"
    b = Biped("siva", "Lord Śiva", "man", L, s=1.06)
    b.tiger = True
    b.head(dict(iris=("#1a1a2a", "#3a3a5a", "#8a90b0"), tilak="ash", third_eye=True, blush="#d8a0b0", blush_op=0.2,
                lips="#a0707a", brow_col="#2a2026", moustache=None, skin_hi="#eef2fa", rim="#f4f8ff", eye_shape="lotus",
                calm=True),
           _siva_hair, earrings="ring_big")
    b.torso_skin()
    b.dhoti("#e8a040", "#c07a28", border="#2a1a12", sash="#2a1a12", hem=-90)
    b.necklace("rudraksha")
    b.necklace("serpent")
    b.arm("b", bangles=1, armlet="#7a3a22", bangle_col="#7a3a22")
    grip = b.arm("f", bangles=1, armlet="#7a3a22", bangle_col="#7a3a22", hand_pose="fist")
    b.prop("trident", grip, angle=-92, up=300, down=190)
    return b.done()


# ------------------------------------------------------------------ Nāga-patnī
def _naga_hair(R):
    back, front = H.braid(R, "#1a1418", ("#fbf3e6", "#7ac8a0"), length=0.8, accessory="maang")
    k = H.HairKit(R, "#2a6a6a")
    hood = Group()
    for cx, cy, r, a in ((-1.30, -0.55, 0.55, -0.6), (1.30, -0.55, 0.55, 0.6), (-0.80, -1.25, 0.64, -0.3), (0.80, -1.25, 0.64, 0.3),
                         (0.0, -1.62, 0.74, 0.0)):
        c = k.r(cx, cy)
        rr = r * R
        hp = smooth([add(c, rot((0, -rr * 1.05), a)), add(c, rot((rr * 0.8, -rr * 0.5), a)), add(c, rot((rr * 0.95, rr * 0.2), a)),
                     add(c, rot((rr * 0.4, rr * 1.0), a)), add(c, rot((-rr * 0.4, rr * 1.0), a)), add(c, rot((-rr * 0.95, rr * 0.2), a)),
                     add(c, rot((-rr * 0.8, -rr * 0.5), a))], True)
        hood.add(hp, vgrad((0, "#4aa8a0"), (1, "#1e5a5a")))
        scales(hood, hp, "#8ad8c8", size=rr * 0.32, op=0.45, w=0.04 * R)
        inner = smooth([add(c, rot((0, -rr * 0.5), a)), add(c, rot((rr * 0.4, 0), a)), add(c, rot((0, rr * 0.8), a)),
                        add(c, rot((-rr * 0.4, 0), a))], True)
        hood.add(inner, "#e8dcae", opacity=0.9)
        hood.add(ellipse(add(c, rot((0, -rr * 0.05), a)), rr * 0.18, rr * 0.15, a), "#e83a6a", GOLD_INK, 0.6)
        hood.add(circle(add(c, rot((-rr * 0.05, -rr * 0.1), a)), rr * 0.05), "#ffffff", opacity=0.8)
        hood.rim(hp, 0.06 * R, "#c8fff0", 0.7)
        hood.ink(hp, 2.0 * R / 46, "#1a3a3a")
        hc = add(c, rot((0, -rr * 1.0), a))
        hood.add(ellipse(hc, rr * 0.30, rr * 0.18, a), "#3a8a88", "#1a3a3a", 1.4 * R / 46)
        hood.add(circle(add(hc, rot((-rr * 0.10, 0), a)), rr * 0.04), "#f0d040")
        hood.add(circle(add(hc, rot((rr * 0.10, 0), a)), rr * 0.04), "#f0d040")
    back.els[0:0] = hood.els
    return back, front


@character("naga_wife")
def naga_wife():
    sk, sk_sh = ("#ecdcc8", "#cdb4a0")
    L = Look(sk, sk_sh, hair="#1a1418", ink="#3a2c30")
    b = Biped("naga_wife", "Nāga-patnī", "woman", L)
    b.head(dict(iris=("#1a2a2a", "#2a6a60", "#7ac8b0"), bindi="#2a9a7a", nose_ring=GOLD, blush="#f0a0a8", blush_op=0.35,
                lips="#b8506a", brow_col="#1a1418", lash=1.35, eye_shape="lotus"),
           _naga_hair, earrings="jhumka")
    b.torso_skin()
    b.choli("#2a8a7a", "#1e6a5e")
    b.drape("#e8c870", "#c8a050", border=GOLD, kind="diag")
    b.necklace("both", drop=1.1)
    # serpent lower body instead of legs: the 'lower' part is a coiled tail
    del b.ch.parts["leg_f"], b.ch.parts["leg_b"]
    b.ch.order = [n for n in b.ch.order if n not in ("leg_f", "leg_b")]
    from animals import _snake_tube
    g = b.G("lower")
    wx, wy = b.A["waist"]
    col, shc, hic, belly = "#2a7a72", "#1a5250", "#7ad0c0", "#e8dcae"
    _snake_tube(g, [(wx - 30, -60), (wx - 110, -40), (wx - 120, -14), (wx - 20, -12), (wx + 90, -20), (wx + 130, -48),
                    (wx + 160, -90), (wx + 150, -130), (wx + 128, -118)], [30, 30, 28, 26, 22, 18, 13, 8, 4], col, shc, hic, belly,
                L.ink, scale=18, belly_side=1)
    _snake_tube(g, [(wx, wy + 4), (wx + 6, wy + 60), (wx - 4, wy + 130), (wx - 30, -60)], [26, 34, 36, 32], col, shc, hic,
                belly, L.ink, scale=18, belly_side=1)
    # jewelled girdle where the human waist meets the serpent body
    g.add(brush([(b.A["waist_b"] - 2, wy + 6), (wx, wy + 10), (b.A["waist_f"] + 2, wy + 4)], 9, "flat"), GOLD, GOLD_INK, 0.7)
    for i in range(5):
        x = b.A["waist_b"] + i * (b.A["waist_f"] - b.A["waist_b"]) / 4
        g.add(brush([(x, wy + 10), (x, wy + 22)], 1.4, "flat", n=3), GOLD_SH)
        g.add(circle((x, wy + 24), 3), PEARL, GOLD_INK, 0.4)
    b.arm("b", sleeve="#2a8a7a", sleeve_len=0.42, armlet=GOLD, bangles=4, bangle_col="#2a9a7a")
    b.arm("f", sleeve="#2a8a7a", sleeve_len=0.42, armlet=GOLD, bangles=4, bangle_col="#2a9a7a")
    return b.done()


# ------------------------------------------------------------------ Tṛṇāvarta
@character("trnavarta")
def trnavarta():
    ch = Character("trnavarta", "Tṛṇāvarta (whirlwind)", "creature")
    ch.precision = 0
    ink = "#2a1a10"
    dust, dsh, dhi = "#b08a5a", "#7a5a38", "#e0c898"
    body = ch.part("body", "", (0, 0), 0)
    # funnel of whirling dust, narrow at the ground, wide at the top
    fpts = [(-30, 0), (-70, -110), (-50, -160), (-130, -280), (-110, -330), (-210, -460), (-190, -520), (-280, -620),
            (-230, -700), (-120, -760), (0, -730), (110, -770), (230, -710), (290, -620), (220, -560), (250, -470),
            (150, -330), (170, -280), (70, -150), (80, -100), (30, 0)]
    fn = smooth(fpts, True)
    # dust wisps whipping off the funnel
    for i, (p0, p1, p2) in enumerate((((-260, -640), (-360, -600), (-400, -520)), ((270, -600), (360, -560), (390, -470)),
                                      ((-170, -420), (-260, -380), (-280, -300)), ((200, -420), (290, -390), (300, -320)),
                                      ((-90, -200), (-170, -170), (-190, -110)), ((110, -220), (180, -190), (200, -130)))):
        body.add(brush([p0, p1, p2], 18 - i, "taper", n=12), dust, opacity=0.55)
        body.add(brush([p0, p1, p2], 4, "taper", n=12), dhi, opacity=0.6)
    body.add(fn, vgrad((0, light(dust, 0.15)), (0.6, dust), (1, dsh)))
    shade_in(body, fn, halfplane((150, -800), (50, 40)), dsh)
    # spiral swirl bands
    for i in range(9):
        y = -40 - i * 78
        w = 40 + i * 26
        pts = [(-w, y + 14), (-w * 0.3, y + 30), (w * 0.5, y + 18), (w * 0.95, y - 6)]
        body.add(brush(pts, 9 + i * 0.6, "taper", n=16), dhi if i % 2 else dsh, opacity=0.75)
        body.add(brush([(w * 0.9, y - 14), (w * 0.2, y - 30), (-w * 0.7, y - 22)], 4, "taper", n=12), ink, opacity=0.35)
    fur(body, fn, dsh, n=30, length=40, w=3, ang=-0.2, spread=0.3, seed=4, op=0.5)
    # flying debris: leaves, straw, pebbles
    import random
    rnd = random.Random(7)
    for i in range(22):
        x = rnd.uniform(-300, 300)
        y = rnd.uniform(-720, -60)
        if abs(x) < 40 + (-y) * 0.32:
            continue
        a = rnd.uniform(0, 6.28)
        if i % 3 == 0:
            body.add(ellipse((x, y), 9, 4, a), "#6a9a4a", ink, 0.8)
        elif i % 3 == 1:
            body.add(brush([(x, y), (x + math.cos(a) * 24, y + math.sin(a) * 24)], 3, "taper", n=4), "#d8b860")
        else:
            body.add(circle((x, y), 4), "#8a7a6a", ink, 0.6)
    body.rim(fn, 10, dhi, 0.7)
    body.ink(fn, 3.0, ink)
    # arms emerging from the whirl (behind / in front)
    for nm, sh, el, wr, z, cl in (("arm_b", (150, -540), (250, -600), (320, -680), -1, "#6a4a38"),
                                  ("arm_f", (-160, -540), (-260, -480), (-330, -560), 1, "#8a5e44")):
        g = ch.part(nm, "body", sh, z)
        t = tube([sh, el, wr], [30, 24, 18])
        g.add(t["path"], vgrad((0, light(cl, 0.15)), (1, cl)))
        shade_in(g, t["path"], halfplane(add(sh, (10, 80)), add(wr, (10, -80))), shade(cl, 0.8))
        g.ink(t["path"], 2.8, ink)
        band(g, t["left"][len(t["left"]) // 2], t["right"][len(t["right"]) // 2], 6, GOLD, sag=0.1)
        d = norm(sub(wr, el))
        for j in range(4):
            a_ = math.atan2(d[1], d[0]) + (j - 1.5) * 0.4
            base = add(wr, (math.cos(a_) * 14, math.sin(a_) * 14))
            tip = add(wr, (math.cos(a_) * 52, math.sin(a_) * 52))
            g.add(brush([base, add(lerp(base, tip, 0.5), mul(perp(d), 6)), tip], 13, lambda t_: 1 - 0.8 * t_, n=10), cl, ink, 2)
            g.add(brush([tip, add(tip, (math.cos(a_ + 0.8) * 12, math.sin(a_ + 0.8) * 12))], 5, "head", n=4), "#f0e8d0", ink, 1)
        # dust trailing off the arm
        g.add(brush([sh, lerp(sh, el, 0.5), add(el, (0, 30))], 22, "taper", n=10), dust, opacity=0.6)
    # fierce demon face in the upper whirl
    head = ch.part("head", "body", (0, -560), 2)
    f = Face(R=100, style="man", skin="#9a6a48", skin_sh="#74503a", ink=ink, iris=("#3a0a08", "#c01a10", "#ffd040"),
             fierce=True, fangs=True, blush_op=0.0, lips="#5a2a20", brow_col="#2a1a10", moustache="#3a2618",
             beard=("#5a3a24", "fierce"), eye_scale=0.9)
    T = frame((0, -660), 1.0)
    hg = f.head()
    bh, fh = H.demon(100, "#3a2618", "#c89a3a", horns=True, horn_col="#e8dcc0")
    head.extend(bh.mapped(T))
    head.extend(hg.mapped(T))
    hf = ch.part("hair_front", "head", (0, -560), 6)
    hf.extend(fh.mapped(T))
    ch.set_layers({k_: {s_: g_.mapped(T) for s_, g_ in v.items()} for k_, v in layer_sets(f).items()})
    return ch
