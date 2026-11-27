"""Character definitions (data on top of the archetypes)."""
from body import Biped, Look
from palette import (INK, SKIN, GOLD, YELLOW_SILK, SAFFRON, VERMILION, LOTUS_PINK, PEACOCK, LEAF, TURMERIC,
                     INDIGO, WHITE_CLOTH, RUBY, EMERALD, PEARL, shade, light, mix)
import hair as H

REGISTRY = {}


def character(cid):
    def deco(fn):
        REGISTRY[cid] = fn
        return fn
    return deco


KRSNA_INK = "#1f1838"
EYES_DARK = ("#1a0f14", "#4a2a2a", "#a0643c")
EYES_KRSNA = ("#3b1f1a", "#6e3c24", "#c07a3a")
EYES_BROWN = ("#22140e", "#5c3622", "#c48a56")
EYES_AMBER = ("#2a160c", "#7a4a1e", "#e0a050")
EYES_HAZEL = ("#1e1a10", "#5a5426", "#b0a04c")


@character("krsna")
def krsna():
    sk, sk_sh = SKIN["krsna"]
    L = Look(sk, sk_sh, hair="#1e1a2e", garment=YELLOW_SILK, accent="#e0482f", ink="#3a2430")
    L.skin_hi = "#92b2ea"
    L.rim = "#d6e4ff"
    b = Biped("krsna", "Kṛṣṇa", "child", L)
    b.head(dict(iris=EYES_KRSNA, tilak="vaisnava", blush="#d98aa6", blush_op=0.42, lash=1.1, eye_w=0.57,
                eye_shape="lotus", skin_hi="#92b2ea", lips="#c46a86", lash_col="#2a1a24", brow_col="#2a2238",
                rim="#d6e4ff"),
           lambda R: H.curly(R, L.hair, feather=True, gloss=True), earrings="makara")
    b.torso_skin()
    b.dhoti(YELLOW_SILK, "#d4943a", border=GOLD, sash="#c8506a", bells=True, hem=-66)
    b.necklace("both")
    b.vanamala(1.0, s=0.8)
    b.arm("b", bangles=2)
    grip = b.arm("f", bangles=2)
    b.prop("flute", grip, angle=96)
    return b.done()


EYES_BLUEGREY = ("#1c2230", "#3a4a64", "#7a94b0")


@character("krsna_baby")
def krsna_baby():
    sk, sk_sh = SKIN["krsna"]
    L = Look(sk, sk_sh, hair="#1e1a2e", ink="#3a2430")
    L.skin_hi = "#92b2ea"
    L.rim = "#d6e4ff"
    b = Biped("krsna_baby", "Bāla-Kṛṣṇa", "infant", L)
    b.head(dict(iris=EYES_KRSNA, tilak="dot", blush="#d98aa6", blush_op=0.5, lips="#c46a86", eye_shape="lotus",
                skin_hi="#92b2ea", lash_col="#2a1a24", brow_col="#2a2238", rim="#d6e4ff"),
           lambda R: H.topknot(R, L.hair, pearls=True, feather=True, small=True, locks=False, gloss=True), earrings="pearl")
    b.torso_skin(chest_lines=False)
    b.dhoti(YELLOW_SILK, "#d4943a", border=GOLD, pleats=False, bells=True, hem=-52)
    b.necklace("pearl", drop=0.7)
    b.arm("b", bangles=1, armlet=False)
    b.arm("f", bangles=1, armlet=False)
    return b.done()


@character("balarama")
def balarama():
    sk, sk_sh = SKIN["moon"]
    L = Look(sk, sk_sh, hair="#2a2030", ink="#4a2c2a")
    b = Biped("balarama", "Balarāma", "child", L, s=1.04, wide=1.07)
    b.head(dict(iris=EYES_BLUEGREY, tilak="vaisnava", blush="#f09aa8", blush_op=0.35, lips="#d27a86",
                brow_col="#3a2a2a"),
           lambda R: H.topknot(R, L.hair, pearls=True), earrings="makara")
    b.torso_skin()
    b.drape("#4a64b0", "#34488a", border=GOLD, kind="sash")
    b.dhoti("#4a64b0", "#34488a", border=GOLD, sash="#e9b43c", hem=-66)
    b.necklace("both")
    b.flower_garland(("#fbf3e6", "#eea04a"), 0.7)
    b.arm("b", bangles=2)
    grip = b.arm("f", bangles=2, hand_pose="fist")
    b.prop("stick", grip, angle=84, length=170, col="#a8763e")
    return b.done()


@character("yasoda")
def yasoda():
    sk, sk_sh = SKIN["wheat"]
    L = Look(sk, sk_sh, hair="#2a1c1c", ink="#4a2c2a")
    b = Biped("yasoda", "Yaśodā", "woman", L)
    red, red_sh = "#c8423a", "#9a2e30"
    b.head(dict(iris=EYES_BROWN, bindi="#c8242e", sindura=False, nose_ring=GOLD, blush="#e8908a", blush_op=0.3,
                lips="#c0565a", brow_col="#3a2620"),
           lambda R: H.veil(R, L.hair, red, border=GOLD), earrings="jhumka")
    b.torso_skin(navel=True)
    b.choli("#f0a83a", "#cf7f2a")
    b.drape(red, red_sh, border=GOLD, kind="diag")
    b.skirt(red, red_sh, border=GOLD, border2="#2f7a5a", motif="#f2d27a")
    b.necklace("gold")
    b.arm("b", sleeve="#f0a83a", sleeve_len=0.42, armlet=False, bangles=3, bangle_col="#d84a5a")
    b.arm("f", sleeve="#f0a83a", sleeve_len=0.42, armlet=False, bangles=3, bangle_col="#d84a5a")
    return b.done()


@character("rohini")
def rohini():
    sk, sk_sh = SKIN["fair"]
    L = Look(sk, sk_sh, hair="#2e2020", ink="#4a2c2a")
    b = Biped("rohini", "Rohiṇī", "woman", L, s=0.99)
    teal, teal_sh = "#2f8a84", "#226660"
    b.head(dict(iris=EYES_HAZEL, bindi="#c8242e", nose_ring=GOLD, blush="#ee9a98", blush_op=0.3, lips="#c86a70",
                brow_col="#3a2620"),
           lambda R: H.veil(R, L.hair, "#e98aa0", border=GOLD), earrings="jhumka")
    b.torso_skin()
    b.choli("#e98aa0", "#c66a82")
    b.drape("#e98aa0", "#c66a82", border=GOLD, kind="diag")
    b.skirt(teal, teal_sh, border=GOLD, motif="#f2e6c0")
    b.necklace("pearl")
    b.arm("b", sleeve="#e98aa0", sleeve_len=0.42, armlet=False, bangles=3, bangle_col=GOLD)
    b.arm("f", sleeve="#e98aa0", sleeve_len=0.42, armlet=False, bangles=3, bangle_col=GOLD)
    return b.done()


@character("nanda")
def nanda():
    sk, sk_sh = SKIN["warm"]
    L = Look(sk, sk_sh, hair="#e8e4dc", ink="#4a2c2a")
    b = Biped("nanda", "Nanda Mahārāja", "man", L)
    b.head(dict(iris=EYES_BROWN, elder=True, beard=("#f2eee6", "long"), moustache="#f4f0e8", tilak="vaisnava",
                blush_op=0.15, brow_col="#d8d2c8", lips="#b87a6a"),
           lambda R: H.turban(R, "#e8e4dc", "#f6f2e8", crest="jewel", wrap_col="#ddd2bc", white=True), earrings="ring_big")
    b.torso_skin()
    b.drape("#d99a3a", "#b0742a", border="#8a3a2a", kind="shawl")
    b.dhoti("#f6f0e2", "#ddd2bc", border="#c8963a", sash="#d99a3a", hem=-30)
    b.necklace("tulasi")
    b.arm("b", bangles=1, armlet=GOLD)
    grip = b.arm("f", bangles=1, hand_pose="fist")
    b.prop("staff", grip, angle=88, up=80)
    return b.done()


def gopa(cid, name, skin, hair_fn, dhoti, dhoti_sh, sash, shawl=None, prop=None, s=1.0, eyes=EYES_BROWN, horn=True,
         look_kw=None, face_kw=None, earrings="stud"):
    sk, sk_sh = skin
    L = Look(sk, sk_sh, hair="#241c22", ink="#4a2c2a", **(look_kw or {}))
    b = Biped(cid, name, "child", L, s=s)
    fk = dict(iris=eyes, blush="#ee9090", blush_op=0.34, brow_col="#2e2224")
    fk.update(face_kw or {})
    b.head(fk, hair_fn, earrings=earrings)
    b.torso_skin()
    b.necklace("tulasi")
    if shawl:
        b.drape(shawl, shade(shawl), border=None, kind="sash")
    b.dhoti(dhoti, dhoti_sh, border=GOLD, sash=sash, hem=-64)
    if horn:
        b.horn()
    b.arm("b", bangles=1, armlet=GOLD)
    grip = b.arm("f", bangles=1, hand_pose="fist" if prop else "relaxed")
    if prop:
        b.prop(*prop[:1], grip, **prop[1])
    return b.done()


@character("sridama")
def sridama():
    return gopa("sridama", "Śrīdāmā", SKIN["warm"], lambda R: H.turban(R, "#241c22", "#f0a03a", crest="feather"),
                "#5a9a5a", "#3f7a48", "#e9b43c", shawl="#f6e7c8", prop=("stick", dict(angle=80, length=160)))


@character("subala")
def subala():
    return gopa("subala", "Subala", SKIN["fair"], lambda R: H.curly(R, "#3a2a24", length=0.75, band=False,
                                                                     flowers=("#fbf3e6", "#efa3b8")),
                "#5aa8c8", "#3e82a2", "#e86a7a", shawl="#fbe7a8", eyes=EYES_HAZEL)


@character("stoka")
def stoka():
    return gopa("stoka", "Stoka-Kṛṣṇa", SKIN["tan"], lambda R: H.short(R, "#1e1820", headband="#2f8a84"),
                "#e8703a", "#c0522a", "#5a9a5a", shawl=None, s=0.95, eyes=EYES_AMBER, earrings="hoop")


def gopi(cid, name, skin, skirt, skirt_sh, choli, odhni, hair_fn, eyes=EYES_BROWN, prop=None, s=1.0, nose_ring=GOLD,
         motif="#f2d27a", earrings="jhumka", bangle_col=None, veil=False, face_kw=None):
    sk, sk_sh = skin
    L = Look(sk, sk_sh, hair="#241a20", ink="#4a2c2a")
    b = Biped(cid, name, "youth_f", L, s=s)
    fk = dict(iris=eyes, nose_ring=nose_ring, blush="#f09098", blush_op=0.4, lips="#d06a7a", brow_col="#2e2024",
              bindi="#c8242e")
    fk.update(face_kw or {})
    b.head(fk, hair_fn, earrings=earrings)
    b.torso_skin()
    b.choli(choli, shade(choli))
    b.drape(odhni, shade(odhni), border=GOLD, kind="diag")
    b.skirt(skirt, skirt_sh, border=GOLD, motif=motif)
    b.necklace("pearl", drop=0.8)
    b.arm("b", sleeve=choli, sleeve_len=0.4, armlet=False, bangles=3, bangle_col=bangle_col)
    grip = b.arm("f", sleeve=choli, sleeve_len=0.4, armlet=False, bangles=3, bangle_col=bangle_col,
                 hand_pose="fist" if prop else "relaxed")
    if prop:
        b.prop(*prop[:1], grip, **prop[1])
    return b.done()


@character("gopi_a")
def gopi_a():
    return gopi("gopi_a", "Gopī (Lalitā-like)", SKIN["fair"], "#e0708e", "#bc5272", "#3aa8a0", "#f6c85a",
                lambda R: H.braid(R, "#241a20", ("#fbf3e6", "#f2a0b4"), accessory="maang"), eyes=("#2a1810", "#6a4024", "#d09050"),
                bangle_col="#d8404a")


@character("gopi_b")
def gopi_b():
    return gopi("gopi_b", "Gopī (Viśākhā-like)", SKIN["wheat"], "#3f8a5a", "#2c6a44", "#f09a3a", "#d84a4a",
                lambda R: H.braid(R, "#1e1618", ("#fbf3e6", "#f6c85a")), eyes=EYES_AMBER, bangle_col="#2f9a6a")


@character("gopi_c")
def gopi_c():
    return gopi("gopi_c", "Gopī with pot", SKIN["warm"], "#4a5aa8", "#34428a", "#f2c14e", "#f08aa6",
                lambda R: H.veil(R, "#241a20", "#f08aa6", border=GOLD, sindura=False, back_len=2.2), eyes=EYES_BROWN,
                prop=("pot", dict(r=22)), earrings="pearl")


@character("gopi_elder")
def gopi_elder():
    sk, sk_sh = SKIN["tan"]
    L = Look(sk, sk_sh, hair="#d8d4cc", ink="#4a2c2a")
    b = Biped("gopi_elder", "Elder gopī", "woman", L, s=0.97, belly=3)
    b.head(dict(iris=EYES_BROWN, elder=True, bindi="#a8242e", nose_ring=GOLD, blush_op=0.12, lips="#a8645a",
                brow_col="#b8b0a8"),
           lambda R: H.veil(R, "#d8d4cc", "#8a3a4a", border="#d9a441", sindura=True), earrings="pearl")
    b.torso_skin()
    b.choli("#8a3a4a", "#6a2a38")
    b.drape("#8a3a4a", "#6a2a38", border=GOLD, kind="diag")
    b.skirt("#7a4a6a", "#5a3450", border=GOLD)
    b.necklace("tulasi")
    b.arm("b", sleeve="#8a3a4a", sleeve_len=0.45, armlet=False, bangles=2, bangle_col="#e8e0d0")
    grip = b.arm("f", sleeve="#8a3a4a", sleeve_len=0.45, armlet=False, bangles=2, bangle_col="#e8e0d0", hand_pose="fist")
    b.prop("staff", grip, angle=86, up=40, col="#8a6a40")
    return b.done()


@character("gopa_elder")
def gopa_elder():
    sk, sk_sh = SKIN["brown"]
    L = Look(sk, sk_sh, hair="#cfc8bc", ink="#4a2c2a")
    b = Biped("gopa_elder", "Elder gopa", "man", L, s=0.98, belly=4)
    b.head(dict(iris=EYES_BROWN, elder=True, beard=("#d8d2c6", "short"), moustache="#e0dacd", blush_op=0.1,
                brow_col="#cfc8bc", lips="#9a5a4a"),
           lambda R: H.turban(R, "#cfc8bc", "#c8743a", crest=None), earrings="ring_big")
    b.torso_skin()
    b.drape("#f0e6cc", "#d6c8a8", border="#a85a3a", kind="shawl")
    b.dhoti("#f0e6cc", "#d6c8a8", border="#a85a3a", sash="#a85a3a", hem=-60)
    b.necklace("rudraksha")
    b.horn()
    b.arm("b", bangles=0, armlet=False)
    grip = b.arm("f", bangles=0, armlet=False, hand_pose="fist")
    b.prop("staff", grip, angle=86, up=70, col="#7a5530")
    return b.done()


@character("player_gopa")
def player_gopa():
    L = Look("#ff00a5", "#ff00a6", hair="#ff00a7", ink="#4a2c2a")
    b = Biped("player_gopa", "Player (gopa)", "child", L, palette_slots=True)
    b.head(dict(iris=EYES_BROWN, blush="#ee9090", blush_op=0.32, lips="#c8707a", brow_col="#2e2224",
                skin_hi="#ff00a5"),
           lambda R: H.curly(R, "#ff00a7", length=0.6, side_lock=False), earrings="stud")
    b.torso_skin()
    b.drape("#ff00a3", "#ff00a4", border=None, kind="sash")
    b.dhoti("#ff00a1", "#ff00a2", border=GOLD, sash="#ff00a3", hem=-64)
    b.necklace("tulasi")
    b.horn()
    b.arm("b", bangles=1, armlet=GOLD)
    grip = b.arm("f", bangles=1, hand_pose="fist")
    b.prop("stick", grip, angle=80, length=160)
    return b.done()


@character("player_gopi")
def player_gopi():
    L = Look("#ff00a5", "#ff00a6", hair="#ff00a7", ink="#4a2c2a")
    b = Biped("player_gopi", "Player (gopī)", "youth_f", L, palette_slots=True)
    b.head(dict(iris=EYES_BROWN, nose_ring=GOLD, blush="#f09098", blush_op=0.38, lips="#d06a7a", brow_col="#2e2024",
                bindi="#c8242e", skin_hi="#ff00a5"),
           lambda R: H.braid(R, "#ff00a7", ("#fbf3e6", "#f2a0b4")), earrings="jhumka")
    b.torso_skin()
    b.choli("#ff00a3", "#ff00a4")
    b.drape("#ff00a3", "#ff00a4", border=GOLD, kind="diag")
    b.skirt("#ff00a1", "#ff00a2", border=GOLD, motif="#f2d27a")
    b.necklace("pearl", drop=0.8)
    b.arm("b", sleeve="#ff00a3", sleeve_len=0.4, armlet=False, bangles=3)
    b.arm("f", sleeve="#ff00a3", sleeve_len=0.4, armlet=False, bangles=3)
    return b.done()
