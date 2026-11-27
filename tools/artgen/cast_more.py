"""P2 / P3 human (biped) cast: divine visitors, demons in human form, Mathurā,
Dvārakā and Kurukṣetra characters."""
import math
from body import Biped, Look
from geom import Group, smooth, ellipse, circle, add, halfplane, vgrad
from kit import brush, shade_in, W_SIL, fur
from palette import (INK, SKIN, GOLD, YELLOW_SILK, RUBY, EMERALD, PEARL, SAPPHIRE, shade, light, mix)
from characters import character, EYES_BROWN, EYES_AMBER, EYES_HAZEL, EYES_KRSNA, EYES_DARK, EYES_BLUEGREY
import hair as H

EYES_RED = ("#3a0a10", "#8a1a1a", "#e05a2a")
EYES_GOLD = ("#4a2a0a", "#9a6a1a", "#f0c050")
EYES_VIOLET = ("#2a1430", "#5a3470", "#a080c0")


def _krsna_face(**kw):
    d = dict(iris=EYES_KRSNA, tilak="vaisnava", blush="#d98aa6", blush_op=0.36, lash=1.05, eye_shape="lotus",
             skin_hi="#92b2ea", lips="#c46a86", lash_col="#2a1a24", brow_col="#2a2238", rim="#d6e4ff")
    d.update(kw)
    return d


# ------------------------------------------------------------------ P2: divine visitors
@character("putana")
def putana():
    sk, sk_sh = SKIN["fair"]
    L = Look(sk, sk_sh, hair="#1a1418", ink="#3a2430")
    b = Biped("putana", "Pūtanā (disguised)", "woman", L, s=1.03)
    wine, wine_sh = "#7a1e3e", "#561430"
    b.head(dict(iris=("#2a0e1a", "#6a1a30", "#c0506a"), nose_ring=GOLD, bindi="#7a1020", blush="#e07a8a", blush_op=0.25,
                lips="#a8243e", brow_col="#1a1014", lash=1.35, eye_shape="lotus", eye_scale=0.95),
           lambda R: H.veil(R, L.hair, "#3a1a4a", border=GOLD, sindura=False), earrings="jhumka")
    b.torso_skin()
    b.choli("#3a1a4a", "#2a1238")
    b.drape(wine, wine_sh, border=GOLD, kind="diag")
    b.skirt(wine, wine_sh, border=GOLD, border2="#3a1a4a", motif="#e8c060")
    b.necklace("both", drop=1.1)
    b.arm("b", sleeve="#3a1a4a", sleeve_len=0.42, armlet=GOLD, bangles=4, bangle_col=GOLD)
    b.arm("f", sleeve="#3a1a4a", sleeve_len=0.42, armlet=GOLD, bangles=4, bangle_col=GOLD)
    return b.done()


@character("garga")
def garga():
    sk, sk_sh = SKIN["warm"]
    L = Look(sk, sk_sh, hair="#efece6", ink="#4a2c2a")
    b = Biped("garga", "Garga Muni", "man", L, s=0.98)
    b.head(dict(iris=EYES_BROWN, elder=True, beard=("#f4f1ea", "long"), moustache="#f6f3ee", tilak="ash", blush_op=0.1,
                brow_col="#e8e4dc", lips="#b07a6a"),
           lambda R: H.jata(R, "#efece6", white=True), earrings=None)
    b.torso_skin()
    b.drape("#e8892e", "#c06a20", border=None, kind="sash")
    b.dhoti("#e8892e", "#c06a20", border="#b0502a", sash=None, hem=-26, pleats=True)
    b.necklace("rudraksha")
    b.arm("b", bangles=0, armlet=False)
    grip = b.arm("f", bangles=0, armlet=False, hand_pose="fist")
    b.prop("staff", grip, angle=88, up=90, col="#8a6a3a", top="danda")
    return b.done()


@character("narada")
def narada():
    sk, sk_sh = SKIN["fair"]
    L = Look(sk, sk_sh, hair="#2a2026", ink="#4a2c2a")
    b = Biped("narada", "Nārada Muni", "youth_m", L)
    b.head(dict(iris=EYES_HAZEL, tilak="vaisnava", blush="#f09a98", blush_op=0.3, lips="#c8707a", brow_col="#2a2026"),
           lambda R: H.topknot(R, L.hair, pearls=False, locks=True), earrings="pearl")
    b.torso_skin()
    b.drape("#f6f0e2", "#ddd2bc", border="#e8892e", kind="sash")
    b.dhoti("#f3a640", "#d0822a", border=GOLD, sash="#f6f0e2", hem=-40)
    b.necklace("tulasi")
    b.flower_garland(("#fbf3e6", "#efa3b8"), 0.9)
    b.arm("b", bangles=0, armlet=False)
    grip = b.arm("f", bangles=0, armlet=False, hand_pose="fist")
    b.prop("vina", grip, angle=-72, length=230)
    return b.done()


def _brahma_faces(hg, f, an):
    """Two serene side faces (profiles, eyes closed in meditation) behind the main face."""
    R = f.R
    side = Group()
    for sx, cx, cy in ((-1, -0.86, 0.16), (1, 1.04, 0.14)):
        def P(x, y, s_=None):
            q = (cx * R + sx * -x * R * 0.72, (y * 0.78 + cy) * R)
            return q + ((s_,) if s_ else ())
        pts = [P(0.40, -0.95), P(-0.30, -0.82), P(-0.58, -0.45), P(-0.62, -0.18), P(-0.70, -0.10), P(-0.64, 0.02),
               P(-0.80, 0.28, "s"), P(-0.64, 0.36), P(-0.67, 0.46), P(-0.60, 0.52), P(-0.64, 0.62), P(-0.50, 0.80),
               P(0.10, 0.85), P(0.55, 0.45), P(0.70, -0.10), P(0.62, -0.62)]
        fp = smooth(pts, True)
        side.add(fp, vgrad((0, mix(f.skin, f.skin_hi, 0.3)), (1, mix(f.skin, f.skin_sh, 0.45))))
        shade_in(side, fp, halfplane(P(0.2, -1.2), P(0.2, 1.2)) if sx > 0 else halfplane(P(0.2, 1.2), P(0.2, -1.2)), f.skin_sh)
        side.ink(fp, W_SIL * R / 46 * 0.9, f.ink)
        side.add(brush([P(-0.50, 0.0), P(-0.38, 0.06), P(-0.24, 0.02)], 0.045 * R, "lash", n=10), f.ink)
        side.add(brush([P(-0.50, -0.18), P(-0.36, -0.24), P(-0.22, -0.20)], 0.035 * R, "taper"), "#ece6dc")
        side.add(brush([P(-0.66, 0.44), P(-0.58, 0.46)], 0.03 * R, "taper", n=4), "#b0705a")
        side.add(brush([P(-0.12, -0.36), P(-0.14, -0.16)], 0.05 * R, "taper"), "#d0242f")
        bd = smooth([P(-0.62, 0.40), P(-0.30, 0.55), P(0.20, 0.50), P(0.18, 1.10), P(-0.10, 1.55, "s"), P(-0.48, 1.05),
                     P(-0.66, 0.62)], True)
        side.add(bd, vgrad((0, "#fbf8f2"), (1, "#d8d2c6")), mix("#f4f1ea", f.ink, 0.55), 0.8)
        for k_ in range(3):
            side.add(brush([P(-0.40 + k_ * 0.2, 0.70), P(-0.30 + k_ * 0.18, 1.15)], 0.02 * R, "taper"), "#b8b0a4", opacity=0.8)
    hg.els[0:0] = side.els


@character("brahma")
def brahma():
    sk, sk_sh = SKIN["gold"]
    L = Look(sk, sk_sh, hair="#f2efe8", ink="#5a3a1a")
    b = Biped("brahma", "Lord Brahmā", "man", L, s=1.05, wide=1.06)
    b.head(dict(iris=EYES_BROWN, elder=True, beard=("#f6f3ec", "long"), moustache="#f8f5ef", tilak="red", blush_op=0.15,
                brow_col="#ece6dc", lips="#b0705a"),
           lambda R: H.crown(R, "#f2efe8", feather=False, gem=RUBY, tall=1.2, locks=True),
           earrings="ring_big", extra=_brahma_faces)
    b.torso_skin()
    b.drape("#c8302e", "#9a2224", border=GOLD, kind="shawl")
    b.dhoti("#c8302e", "#9a2224", border=GOLD, sash=GOLD, hem=-26)
    b.necklace("both", drop=1.2)
    b.flower_garland(("#f4a6bd", "#fbf3e6"), 1.0)
    b.arm("b", bangles=2)
    grip = b.arm("f", bangles=2, hand_pose="fist")
    b.prop("lotus", grip)
    return b.done()


@character("indra")
def indra():
    sk, sk_sh = SKIN["fair"]
    L = Look(sk, sk_sh, hair="#3a2a1e", ink="#4a2c2a")
    b = Biped("indra", "Indra", "man", L, s=1.04)
    b.head(dict(iris=EYES_HAZEL, blush_op=0.18, lips="#c0707a", brow_col="#3a2a1e", moustache="#3a2a1e"),
           lambda R: H.crown(R, L.hair, feather=False, gem=SAPPHIRE, tall=1.3), earrings="makara")
    b.torso_skin()
    b.armor("#d9a441", trim="#f0d27a", emblem=SAPPHIRE)
    b.dhoti("#e8b84a", "#c08a2a", border="#3a5ab0", sash="#3a5ab0", hem=-40)
    b.necklace("pearl", drop=1.2)
    b.arm("b", bangles=2)
    grip = b.arm("f", bangles=2, hand_pose="fist")
    b.prop("vajra", grip, angle=-70)
    return b.done()


@character("akrura")
def akrura():
    sk, sk_sh = SKIN["wheat"]
    L = Look(sk, sk_sh, hair="#b8b2a8", ink="#4a2c2a")
    b = Biped("akrura", "Akrūra", "man", L, s=0.99)
    b.head(dict(iris=EYES_BROWN, elder=True, beard=("#cfc9be", "short"), moustache="#d6d0c6", tilak="vaisnava",
                blush_op=0.15, brow_col="#b8b2a8", lips="#b07a6a"),
           lambda R: H.turban(R, "#b8b2a8", "#f2e6c8", crest="jewel", wrap_col="#e0cfa8"), earrings="pearl")
    b.torso_skin()
    b.drape("#3a7a8a", "#2a5a68", border=GOLD, kind="shawl")
    b.dhoti("#f6f0e2", "#ddd2bc", border=GOLD, sash="#3a7a8a", hem=-26)
    b.necklace("tulasi")
    b.arm("b", bangles=1, armlet=GOLD)
    b.arm("f", bangles=1, armlet=GOLD)
    return b.done()


@character("uddhava")
def uddhava():
    sk, sk_sh = ("#7a7aa8", "#5e5e8c")
    L = Look(sk, sk_sh, hair="#1e1a2a", ink="#3a2430")
    b = Biped("uddhava", "Uddhava", "youth_m", L)
    b.head(dict(iris=EYES_BROWN, tilak="vaisnava", blush="#d890a8", blush_op=0.3, lips="#b86a80", brow_col="#1e1a2a",
                skin_hi="#9a9ac8"),
           lambda R: H.curly(R, L.hair, length=0.8), earrings="makara")
    b.torso_skin()
    b.drape(YELLOW_SILK, "#d4943a", border=GOLD, kind="sash")
    b.dhoti(YELLOW_SILK, "#d4943a", border=GOLD, sash="#3a7a5a", hem=-40)
    b.necklace("both")
    b.vanamala(0.9, s=0.85)
    b.arm("b", bangles=2)
    b.arm("f", bangles=2)
    return b.done()


# ------------------------------------------------------------------ P2: demons in human form
def demon(cid, name, skin, hair_col, cloth, cloth_sh, s=1.5, wide=1.15, crown=GOLD, horns=True, eyes=EYES_RED,
          belly=6, prop=None, armor=None, ink="#2a1620"):
    sk, sk_sh = skin
    L = Look(sk, sk_sh, hair=hair_col, ink=ink)
    b = Biped(cid, name, "man", L, s=s, wide=wide, belly=belly)
    b.head(dict(iris=eyes, fierce=True, fangs=True, blush_op=0.0, lips=mix(sk, "#5a1a2a", 0.5), brow_col=hair_col,
                moustache=hair_col, lash=1.1),
           lambda R: H.demon(R, hair_col, crown, horns=horns), earrings="ring_big")
    b.torso_skin()
    if armor:
        b.armor(armor, trim=crown, emblem="#c0202a")
    b.dhoti(cloth, cloth_sh, border=crown, sash="#5a1a2a", hem=-60)
    b.necklace("rudraksha")
    b.arm("b", bangles=2, armlet=crown)
    grip = b.arm("f", bangles=2, armlet=crown, hand_pose="fist")
    if prop:
        b.prop(prop[0], grip, **prop[1])
    return b.done()


@character("pralamba")
def pralamba():
    return demon("pralamba", "Pralambāsura", SKIN["demon"], "#1a141e", "#3a2a3a", "#261a28", s=1.55,
                 prop=("mace", dict(angle=80)))


@character("vyomasura")
def vyomasura():
    return demon("vyomasura", "Vyomāsura", ("#4a5a7a", "#36445e"), "#141a26", "#5a4a2a", "#3e321c", s=1.45,
                 crown="#a8b0c0", horns=True, prop=("sword", dict(angle=70, length=110)))


@character("sankhacuda")
def sankhacuda():
    sk, sk_sh = SKIN["demon_green"]
    L = Look(sk, sk_sh, hair="#1a2418", ink="#1e2a1a")
    b = Biped("sankhacuda", "Śaṅkhacūḍa (yakṣa)", "man", L, s=1.3, wide=1.2, belly=10)

    def jewel(hg, f, an):
        pass

    def hair_fn(R):
        back, front = H.short(R, "#1a2418")
        # crest jewel (the famous gem on his head)
        from geom import ellipse as E
        front.add(E((0.05 * R, -1.28 * R), 0.16 * R, 0.20 * R), "#4ad8e8", "#1a3a4a", 0.8)
        front.add(E((0.0, -1.33 * R), 0.06 * R, 0.08 * R), "#ffffff", opacity=0.85)
        front.add(brush([(-0.35 * R, -1.05 * R), (0.05 * R, -1.10 * R), (0.45 * R, -1.02 * R)], 0.10 * R, "flat"), GOLD,
                  "#8a5a1e", 0.6)
        return back, front

    b.head(dict(iris=EYES_GOLD, fierce=True, fangs=True, blush_op=0.0, lips="#3a4a2a", brow_col="#1a2418",
                moustache="#1a2418"), hair_fn, earrings="ring_big")
    b.torso_skin()
    b.dhoti("#c8a03a", "#9a7428", border="#6a2a6a", sash="#6a2a6a", hem=-60)
    b.necklace("gold")
    b.arm("b", bangles=2, armlet=GOLD)
    grip = b.arm("f", bangles=2, armlet=GOLD, hand_pose="fist")
    b.prop("mace", grip, angle=78)
    return b.done()


# ------------------------------------------------------------------ P3: Mathurā / Dvārakā / Kurukṣetra
@character("krsna_prince")
def krsna_prince():
    sk, sk_sh = SKIN["krsna"]
    L = Look(sk, sk_sh, hair="#1e1a2e", ink="#3a2430")
    L.skin_hi = "#92b2ea"
    L.rim = "#d6e4ff"
    b = Biped("krsna_prince", "Kṛṣṇa (prince)", "youth_m", L)
    b.head(_krsna_face(), lambda R: H.crown(R, L.hair, feather=True, gem=RUBY, tall=1.0, gloss=True), earrings="makara")
    b.torso_skin()
    b.drape(YELLOW_SILK, "#d4943a", border=GOLD, kind="sash")
    b.dhoti(YELLOW_SILK, "#d4943a", border=GOLD, sash="#c8506a", hem=-30)
    b.necklace("kaustubha")
    b.vanamala(1.0, s=0.9)
    b.arm("b", bangles=2)
    grip = b.arm("f", bangles=2)
    b.prop("flute", grip, angle=96, length=110)
    return b.done()


@character("balarama_prince")
def balarama_prince():
    sk, sk_sh = SKIN["moon"]
    L = Look(sk, sk_sh, hair="#2a2030", ink="#4a2c2a")
    b = Biped("balarama_prince", "Balarāma (prince)", "youth_m", L, s=1.04, wide=1.08)
    b.head(dict(iris=EYES_BLUEGREY, tilak="vaisnava", blush="#f09aa8", blush_op=0.3, lips="#d27a86", brow_col="#3a2a2a"),
           lambda R: H.crown(R, L.hair, feather=False, gem=SAPPHIRE, tall=0.9), earrings="makara")
    b.torso_skin()
    b.drape("#4a64b0", "#34488a", border=GOLD, kind="sash")
    b.dhoti("#4a64b0", "#34488a", border=GOLD, sash=GOLD, hem=-30)
    b.necklace("both")
    b.flower_garland(("#fbf3e6", "#eea04a"), 1.0)
    b.arm("b", bangles=2)
    grip = b.arm("f", bangles=2, hand_pose="fist")
    b.prop("mace", grip, angle=80)
    return b.done()


@character("kamsa")
def kamsa():
    sk, sk_sh = SKIN["tan"]
    L = Look(sk, sk_sh, hair="#1a1214", ink="#2a1a1a")
    b = Biped("kamsa", "King Kaṁsa", "man", L, s=1.06, wide=1.08)
    b.head(dict(iris=EYES_RED, fierce=True, blush_op=0.0, lips="#7a3a3a", brow_col="#1a1214", moustache="#1a1214",
                beard=("#1a1214", "fierce")),
           lambda R: H.crown(R, L.hair, feather=False, gem="#7a1020", tall=1.1, gold="#b8892e"), earrings="ring_big")
    b.torso_skin()
    b.armor("#3a3440", trim="#b8892e", emblem="#7a1020")
    b.dhoti("#4a1e2a", "#32141c", border="#b8892e", sash="#1a1214", hem=-30)
    b.arm("b", bangles=2, armlet="#b8892e", sleeve="#3a3440", sleeve_len=0.35)
    grip = b.arm("f", bangles=2, armlet="#b8892e", sleeve="#3a3440", sleeve_len=0.35, hand_pose="fist")
    b.prop("sword", grip, angle=78, length=120)
    return b.done()


@character("vasudeva")
def vasudeva():
    sk, sk_sh = SKIN["wheat"]
    L = Look(sk, sk_sh, hair="#2a1e1a", ink="#4a2c2a")
    b = Biped("vasudeva", "Vasudeva", "man", L)
    b.head(dict(iris=EYES_BROWN, beard=("#2a1e1a", "short"), moustache="#2a1e1a", tilak="vaisnava", blush_op=0.12,
                brow_col="#2a1e1a", lips="#b07a6a"),
           lambda R: H.turban(R, "#2a1e1a", "#f2e6c8", crest="jewel", wrap_col="#e0cfa8"), earrings="pearl")
    b.torso_skin()
    b.drape("#6a8a5a", "#4e6a44", border=GOLD, kind="shawl")
    b.dhoti("#f6f0e2", "#ddd2bc", border=GOLD, sash="#6a8a5a", hem=-26)
    b.necklace("pearl")
    b.arm("b", bangles=1)
    b.arm("f", bangles=1)
    return b.done()


@character("devaki")
def devaki():
    sk, sk_sh = SKIN["fair"]
    L = Look(sk, sk_sh, hair="#2a1c1c", ink="#4a2c2a")
    b = Biped("devaki", "Devakī", "woman", L)
    b.head(dict(iris=EYES_BROWN, bindi="#c8242e", nose_ring=GOLD, blush="#ee9a98", blush_op=0.3, lips="#c86a70",
                brow_col="#3a2620"),
           lambda R: H.veil(R, L.hair, "#f2e6c8", border="#c8302e"), earrings="jhumka")
    b.torso_skin()
    b.choli("#c8302e", "#9a2224")
    b.drape("#f2e6c8", "#d8c8a0", border="#c8302e", kind="diag")
    b.skirt("#f2e6c8", "#d8c8a0", border="#c8302e", border2=GOLD)
    b.necklace("gold")
    b.arm("b", sleeve="#c8302e", sleeve_len=0.42, armlet=False, bangles=3, bangle_col=GOLD)
    b.arm("f", sleeve="#c8302e", sleeve_len=0.42, armlet=False, bangles=3, bangle_col=GOLD)
    return b.done()


def wrestler(cid, name, skin, langot, s, belly, hair="#1a1214", eyes=EYES_DARK):
    sk, sk_sh = skin
    L = Look(sk, sk_sh, hair=hair, ink="#2a1a1a")
    b = Biped(cid, name, "man", L, s=s, wide=1.3, belly=belly)
    b.head(dict(iris=eyes, fierce=True, blush_op=0.0, lips="#7a4a3a", brow_col=hair, moustache=hair),
           lambda R: H.topknot(R, hair, pearls=False, locks=False), earrings="ring_big")
    b.torso_skin()
    b.dhoti(langot, shade(langot), border=None, sash="#2a1a1a", hem=-150 * s, pleats=False)
    b.arm("b", bangles=1, armlet="#8a6a3a")
    b.arm("f", bangles=1, armlet="#8a6a3a", hand_pose="fist")
    return b.done()


@character("chanura")
def chanura():
    return wrestler("chanura", "Cāṇūra", SKIN["brown"], "#7a2a2a", 1.35, 12)


@character("mustika")
def mustika():
    return wrestler("mustika", "Muṣṭika", SKIN["dark"], "#3a4a6a", 1.28, 18, eyes=EYES_AMBER)


@character("rukmini")
def rukmini():
    sk, sk_sh = SKIN["fair"]
    L = Look(sk, sk_sh, hair="#1e1418", ink="#4a2c2a")
    b = Biped("rukmini", "Rukmiṇī", "woman", L, s=1.0)
    b.head(dict(iris=EYES_HAZEL, bindi="#c8242e", nose_ring=GOLD, blush="#f09098", blush_op=0.38, lips="#c8425a",
                brow_col="#1e1418", lash=1.3, eye_shape="lotus", eye_scale=1.06),
           lambda R: H.veil(R, L.hair, "#c8243a", border=GOLD), earrings="jhumka")
    b.torso_skin()
    b.choli(GOLD, "#b8862e")
    b.drape("#c8243a", "#9a1a2e", border=GOLD, kind="diag")
    b.skirt("#c8243a", "#9a1a2e", border=GOLD, border2="#3a8a5a", motif="#f2d27a")
    b.necklace("both", drop=1.1)
    b.flower_garland(("#fbf3e6", "#f2c84a"), 0.8)
    b.arm("b", sleeve=GOLD, sleeve_len=0.42, armlet=GOLD, bangles=4, bangle_col="#d8303a")
    grip = b.arm("f", sleeve=GOLD, sleeve_len=0.42, armlet=GOLD, bangles=4, bangle_col="#d8303a", hand_pose="fist")
    b.prop("lotus", grip)
    return b.done()


@character("satyabhama")
def satyabhama():
    sk, sk_sh = SKIN["wheat"]
    L = Look(sk, sk_sh, hair="#1a1214", ink="#4a2c2a")
    b = Biped("satyabhama", "Satyabhāmā", "woman", L, s=1.0)
    b.head(dict(iris=EYES_AMBER, bindi="#c8242e", nose_ring=GOLD, blush="#f09098", blush_op=0.36, lips="#c0405a",
                brow_col="#1a1214", lash=1.3, eye_shape="lotus"),
           lambda R: H.braid(R, L.hair, ("#fbf3e6", "#f2c84a"), accessory="maang"), earrings="jhumka")
    b.torso_skin()
    b.choli("#2a8a7a", "#1e6a5e")
    b.drape("#7a3aa0", "#5a2a7a", border=GOLD, kind="diag")
    b.skirt("#7a3aa0", "#5a2a7a", border=GOLD, border2="#2a8a7a", motif="#f2d27a")
    b.necklace("both", drop=1.1)
    b.arm("b", sleeve="#2a8a7a", sleeve_len=0.42, armlet=GOLD, bangles=4)
    b.arm("f", sleeve="#2a8a7a", sleeve_len=0.42, armlet=GOLD, bangles=4)
    return b.done()


@character("jambavan")
def jambavan():
    fur, fur_sh = "#5a3e2e", "#402a1e"
    L = Look(fur, fur_sh, hair=fur, ink="#2a1a14")
    b = Biped("jambavan", "Jāmbavān", "man", L, s=1.25, wide=1.3, belly=14)
    b.head(dict(iris=EYES_AMBER, blush_op=0.0, lips="#3a2018", brow_col="#e8e0d4", snout="#9a7a5e", eye_scale=0.8,
                no_ear=True, elder=True),
           lambda R: H.bear(R, fur), earrings=None)
    b.torso_skin(navel=False, chest_lines=False)
    b.dhoti("#c8892e", "#9a6a22", border="#6a2a2a", sash="#6a2a2a", hem=-80)
    b.necklace("gold")
    b.arm("b", bangles=1, armlet=GOLD)
    grip = b.arm("f", bangles=1, armlet=GOLD, hand_pose="fist")
    b.prop("mace", grip, angle=82)
    return b.done()


@character("sudama")
def sudama():
    sk, sk_sh = SKIN["tan"]
    L = Look(sk, sk_sh, hair="#2a1e1a", ink="#4a2c2a")
    b = Biped("sudama", "Sudāmā", "man", L, s=0.97, wide=0.84)
    b.head(dict(iris=EYES_BROWN, tilak="vaisnava", blush_op=0.12, lips="#a8706a", brow_col="#2a1e1a",
                beard=("#3a2e2a", "short")),
           lambda R: H.bald(R, sk, tuft="#2a1e1a"), earrings=None)
    b.torso_skin()
    b.drape("#d8cdb4", "#b8ab90", border=None, kind="sash")
    b.dhoti("#d8cdb4", "#b8ab90", border=None, sash=None, hem=-80, pleats=False)
    b.patches()
    b.necklace("tulasi")
    b.arm("b", bangles=0, armlet=False)
    grip = b.arm("f", bangles=0, armlet=False, hand_pose="fist")
    b.prop("staff", grip, angle=88, up=60, col="#8a6a40")
    return b.done()


@character("arjuna")
def arjuna():
    sk, sk_sh = SKIN["warm"]
    L = Look(sk, sk_sh, hair="#1a1214", ink="#3a2420")
    b = Biped("arjuna", "Arjuna", "man", L, s=1.02)
    b.head(dict(iris=EYES_BROWN, blush_op=0.15, lips="#b0706a", brow_col="#1a1214", moustache="#1a1214"),
           lambda R: H.crown(R, L.hair, feather=False, gem=EMERALD, tall=0.8), earrings="ring_big")
    b.torso_skin()
    b.armor("#7a8aa0", trim=GOLD, emblem=EMERALD)
    b.dhoti("#f6f0e2", "#ddd2bc", border=GOLD, sash="#2a6a4a", hem=-40)
    b.arm("b", bangles=1, armlet=GOLD, sleeve="#7a8aa0", sleeve_len=0.3)
    grip = b.arm("f", bangles=1, armlet=GOLD, sleeve="#7a8aa0", sleeve_len=0.3, hand_pose="fist")
    b.prop("bow", grip)
    return b.done()


@character("draupadi")
def draupadi():
    sk, sk_sh = ("#b8865a", "#9a6a44")
    L = Look(sk, sk_sh, hair="#120c10", ink="#3a2420")
    b = Biped("draupadi", "Draupadī", "woman", L)
    b.head(dict(iris=EYES_DARK, bindi="#c8242e", nose_ring=GOLD, blush="#e08a88", blush_op=0.3, lips="#b0404a",
                brow_col="#120c10", lash=1.35, eye_shape="lotus"),
           lambda R: H.braid(R, L.hair, ("#fbf3e6", "#d84a5a"), length=1.4, accessory="maang"), earrings="jhumka")
    b.torso_skin()
    b.choli("#2a4a8a", "#1e366a")
    b.drape("#d8303a", "#a8222e", border=GOLD, kind="diag")
    b.skirt("#d8303a", "#a8222e", border=GOLD, border2="#2a4a8a", motif="#f2d27a")
    b.necklace("both")
    b.arm("b", sleeve="#2a4a8a", sleeve_len=0.42, armlet=GOLD, bangles=3)
    b.arm("f", sleeve="#2a4a8a", sleeve_len=0.42, armlet=GOLD, bangles=3)
    return b.done()


@character("jarasandha")
def jarasandha():
    sk, sk_sh = SKIN["brown"]
    L = Look(sk, sk_sh, hair="#1a1214", ink="#2a1a1a")
    b = Biped("jarasandha", "Jarāsandha", "man", L, s=1.22, wide=1.25, belly=10)
    b.head(dict(iris=EYES_AMBER, fierce=True, blush_op=0.0, lips="#7a4a3a", brow_col="#1a1214", moustache="#1a1214",
                beard=("#1a1214", "fierce")),
           lambda R: H.crown(R, L.hair, feather=False, gem="#7a1020", tall=0.9, gold="#b8892e"), earrings="ring_big")
    b.torso_skin()
    b.armor("#5a4a3a", trim="#b8892e", emblem="#7a1020")
    b.dhoti("#6a3a1e", "#4a2814", border="#b8892e", sash="#1a1214", hem=-40)
    b.arm("b", bangles=2, armlet="#b8892e")
    grip = b.arm("f", bangles=2, armlet="#b8892e", hand_pose="fist")
    b.prop("mace", grip, angle=80)
    return b.done()


@character("sisupala")
def sisupala():
    sk, sk_sh = SKIN["wheat"]
    L = Look(sk, sk_sh, hair="#1a1214", ink="#2a1a1a")
    b = Biped("sisupala", "Śiśupāla", "man", L, s=1.02)
    b.head(dict(iris=EYES_DARK, fierce=True, blush_op=0.0, lips="#8a4a4a", brow_col="#1a1214", moustache="#1a1214"),
           lambda R: H.crown(R, L.hair, feather=False, gem="#3a1a6a", tall=1.0), earrings="ring_big")
    b.torso_skin()
    b.armor("#4a3a6a", trim=GOLD, emblem="#3a1a6a")
    b.dhoti("#6a2a6a", "#4a1e4a", border=GOLD, sash="#1a1214", hem=-40)
    b.arm("b", bangles=2, armlet=GOLD)
    grip = b.arm("f", bangles=2, armlet=GOLD, hand_pose="fist")
    b.prop("sword", grip, angle=76)
    return b.done()


@character("king")
def king():
    sk, sk_sh = SKIN["warm"]
    L = Look(sk, sk_sh, hair="#2a1e1a", ink="#4a2c2a")
    b = Biped("king", "King", "man", L)
    b.head(dict(iris=EYES_BROWN, blush_op=0.12, lips="#b0706a", brow_col="#2a1e1a", moustache="#2a1e1a",
                beard=("#2a1e1a", "short")),
           lambda R: H.crown(R, L.hair, feather=False, gem=RUBY, tall=0.9), earrings="pearl")
    b.torso_skin()
    b.drape("#7a2a4a", "#5a1e36", border=GOLD, kind="shawl")
    b.dhoti("#f2d27a", "#cfa850", border="#7a2a4a", sash="#7a2a4a", hem=-26)
    b.necklace("both")
    b.arm("b", bangles=2)
    b.arm("f", bangles=2)
    return b.done()


@character("brahmana")
def brahmana():
    sk, sk_sh = SKIN["wheat"]
    L = Look(sk, sk_sh, hair="#3a2e2a", ink="#4a2c2a")
    b = Biped("brahmana", "Brāhmaṇa", "man", L, s=0.98)
    b.head(dict(iris=EYES_BROWN, tilak="vaisnava", blush_op=0.1, lips="#a8706a", brow_col="#3a2e2a",
                beard=("#4a3e38", "short"), elder=True),
           lambda R: H.bald(R, sk, tuft="#3a2e2a"), earrings=None)
    b.torso_skin()
    b.drape("#f0dca0", "#d0bc80", border=None, kind="sash")
    b.dhoti("#f6f0e2", "#ddd2bc", border="#c8892e", sash=None, hem=-26)
    b.necklace("tulasi")
    b.arm("b", bangles=0, armlet=False)
    grip = b.arm("f", bangles=0, armlet=False, hand_pose="fist")
    b.prop("staff", grip, angle=88, up=70, col="#8a6a40", top="danda")
    return b.done()


@character("soldier")
def soldier():
    sk, sk_sh = SKIN["tan"]
    L = Look(sk, sk_sh, hair="#1a1214", ink="#2a1a1a")
    b = Biped("soldier", "Soldier", "man", L)
    b.head(dict(iris=EYES_DARK, blush_op=0.0, lips="#8a5a4a", brow_col="#1a1214", moustache="#1a1214"),
           lambda R: H.turban(R, "#1a1214", "#8a2a2a", crest=None, tail=False), earrings=None)
    b.torso_skin()
    b.armor("#6a6a72", trim="#a8a8b0", emblem="#8a2a2a")
    b.dhoti("#8a2a2a", "#6a1e1e", border="#a8a8b0", sash="#1a1214", hem=-60)
    b.arm("b", bangles=1, armlet=False, sleeve="#6a6a72", sleeve_len=0.3)
    grip = b.arm("f", bangles=1, armlet=False, sleeve="#6a6a72", sleeve_len=0.3, hand_pose="fist")
    b.prop("spear", grip)
    return b.done()


@character("demigod")
def demigod():
    sk, sk_sh = ("#f8e2c8", "#e8c4a0")
    L = Look(sk, sk_sh, hair="#3a2a1e", ink="#5a3a2a")
    b = Biped("demigod", "Demigod", "man", L)
    b.head(dict(iris=EYES_GOLD, blush="#f0a0a0", blush_op=0.25, lips="#c8707a", brow_col="#3a2a1e", eye_shape="lotus"),
           lambda R: H.crown(R, L.hair, feather=False, gem=EMERALD, tall=1.1), earrings="makara")
    b.torso_skin()
    b.drape("#f6f0e2", "#ddd2bc", border=GOLD, kind="sash")
    b.dhoti("#f2c84a", "#d0a030", border=GOLD, sash="#3a8a8a", hem=-30)
    b.necklace("both")
    b.flower_garland(("#fbf3e6", "#f4a6bd"), 1.0)
    b.arm("b", bangles=2)
    grip = b.arm("f", bangles=2, hand_pose="fist")
    b.prop("conch", grip)
    return b.done()
