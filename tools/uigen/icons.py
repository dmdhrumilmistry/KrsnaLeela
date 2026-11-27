"""128x128 ink-outlined flat icons."""
import math
from lib import *

SW = 4.2
CLAY = '#c4693f'
CLAY_D = '#a3532f'
WOODC = '#a9763f'
BAMBOO = '#d4b24e'
SKIN = '#e0a878'
STONE = '#8a7d74'
HORN = '#efe2c4'
BRASS = '#d9a640'


def pot(cx, top, w, h, fill=CLAY, rim=True, band=False):
    pts = [(cx - .27 * w, top), (cx + .27 * w, top), (cx + .38 * w, top + .2 * h), (cx + .5 * w, top + .55 * h),
           (cx + .4 * w, top + .86 * h), (cx + .22 * w, top + h), (cx - .22 * w, top + h), (cx - .4 * w, top + .86 * h),
           (cx - .5 * w, top + .55 * h), (cx - .38 * w, top + .2 * h)]
    o = [blob(pts, fill, SW)]
    o.append(sh([(cx + .38 * w, top + .3 * h), (cx + .44 * w, top + .58 * h), (cx + .34 * w, top + .84 * h)], 6))
    o.append(hl([(cx - .36 * w, top + .3 * h), (cx - .42 * w, top + .55 * h), (cx - .34 * w, top + .75 * h)], 4))
    if band:
        o.append(P(smooth([(cx - .46 * w, top + .5 * h), (cx, top + .6 * h), (cx + .46 * w, top + .5 * h)], False), 'none', GOLD, 4.5))
        for i in range(5):
            x = cx - .36 * w + i * .18 * w
            o.append(C(x, top + .58 * h + (1 - abs(i - 2) / 2.) * 0, 1.8, VERM))
    if rim:
        o.append(EL(cx, top, .33 * w, .075 * h + 1, fill, INK, SW * .9))
        o.append(EL(cx, top + 1, .24 * w, .04 * h + 1, INK_D, None, None, opacity=.7))
    return ''.join(o)


def bell(cx, cy, s):
    pts = [(cx - .1 * s, cy - .5 * s), (cx + .1 * s, cy - .5 * s), (cx + .32 * s, cy - .2 * s), (cx + .5 * s, cy + .35 * s),
           (cx + .6 * s, cy + .45 * s), (cx - .6 * s, cy + .45 * s), (cx - .5 * s, cy + .35 * s), (cx - .32 * s, cy - .2 * s)]
    o = [blob(pts, BRASS, SW * .8 * min(1, s / 50)), C(cx, cy + .55 * s, .14 * s, GOLD_D, INK, SW * .6),
         hl([(cx - .22 * s, cy - .2 * s), (cx - .34 * s, cy + .2 * s)], 3 * s / 50),
         P(smooth([(cx - .55 * s, cy + .33 * s), (cx, cy + .38 * s), (cx + .55 * s, cy + .33 * s)], False), 'none', GOLD_D, 2.5 * s / 50),
         C(cx, cy - .55 * s, .1 * s, 'none', INK, SW * .6)]
    return ''.join(o)


def horn(cx=64, cy=64, s=1.0, rot=0):
    pts = [(-46, -20), (-30, -14), (-4, 6), (24, 26), (46, 18), (52, 40), (30, 52), (-4, 44), (-34, 20), (-52, -2)]
    o = [blob(pts, HORN, SW)]
    o.append(P(smooth([(-44, -14), (-12, 4), (20, 24), (48, 30)], False), 'none', '#ffffff', 3.5, opacity=.5))
    o.append(sh([(-30, 18), (-2, 38), (28, 46)], 5, .2))
    o.append(P('M-28,-6L-22,8', 'none', GOLD, 5))
    o.append(P('M-6,12L2,28', 'none', GOLD, 5))
    o.append(P('M-33,-17L-46,-22L-52,-4L-40,0Z', GOLD, INK, SW * .8))
    o.append(EL(46, 29, 6, 11, INK_D, None, None, opacity=.8, transform='rotate(-20 46 29)'))
    return G(*o, transform=TR(cx, cy, rot, s))


def flutebody(pts, w=11):
    o = [tube(pts, w, BAMBOO, 3.8, straight=True)]
    (x0, y0), (x1, y1) = pts[0], pts[-1]
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    nx, ny = -uy, ux
    for t in (.12, .88):
        px, py = x0 + dx * t, y0 + dy * t
        o.append(P('M%s,%sL%s,%s' % (f(px + nx * w * .6), f(py + ny * w * .6), f(px - nx * w * .6), f(py - ny * w * .6)), 'none', VERM, 3.4))
    for i in range(5):
        t = .38 + i * .09
        px, py = x0 + dx * t, y0 + dy * t
        o.append(EL(px, py, 2.6, 2.6, INK_D))
    o.append(P('M%s,%sL%s,%s' % (f(x0 + dx * .04 + nx * 2), f(y0 + dy * .04 + ny * 2), f(x1 - dx * .06 + nx * 2), f(y1 - dy * .06 + ny * 2)),
               'none', '#ffffff', 2, opacity=.4))
    return ''.join(o)


def lamp_flame(cx, cy, s):
    d = 'M%s,%sC%s,%s %s,%s %s,%sC%s,%s %s,%s %s,%sC%s,%s %s,%s %s,%sZ' % tuple(f(v) for v in (
        cx, cy - 1.0 * s, cx + .1 * s, cy - .6 * s, cx + .45 * s, cy - .35 * s, cx + .45 * s, cy,
        cx + .45 * s, cy + .35 * s, cx - .45 * s, cy + .35 * s, cx - .45 * s, cy,
        cx - .45 * s, cy - .3 * s, cx - .08 * s, cy - .5 * s, cx, cy - 1.0 * s))
    return (P(d, '#e8892f', INK, SW * .85) + P(d, '#f6d364', None, None, transform='translate(%s,%s) scale(.55) translate(%s,%s)' % (f(cx * .45), f(cy * .45 + .3 * s), '0', '0')) if False else
            P(d, '#e8892f', INK, SW * .85) + EL(cx, cy + .08 * s, .22 * s, .3 * s, '#f9e08a'))


# ------------------------------------------------------------ affinities
def aff_sakha():
    o = [tube([(20, 22), (108, 108)], 8, WOODC, 3.6, straight=True), C(20, 22, 7, WOODC, INK, 3.4),
         tube([(108, 22), (20, 108)], 8, '#8c5e2f', 3.6, straight=True), C(108, 22, 7, '#8c5e2f', INK, 3.4)]
    o.append(horn(64, 66, .78, -6))
    return doc(128, 128, o)


def aff_gopi():
    o = [pot(64, 62, 66, 56, CLAY, True, band=True)]
    o.append(P('M64,62L64,34', 'none', INK, 9))
    o.append(P('M64,62L64,34', 'none', LEAF, 4))
    o.append(P('M64,48Q44,50 38,38Q54,34 64,48Z', LEAF, INK, 3))
    o.append(P('M64,48Q84,50 90,38Q74,34 64,48Z', LEAF, INK, 3))
    o.append(lotus(64, 56, 40, 0, sw=3))
    return doc(128, 128, o)


def aff_elders():
    o = []
    o.append(tube([(64, 8), (64, 78)], 7, WOODC, 3.4, straight=True))
    o.append(tube([(46, 14), (82, 14)], 6, WOODC, 3.2, straight=True))
    o.append(pot(64, 50, 70, 70, '#d8c4a4', True))
    o.append(P(smooth([(34, 90), (64, 98), (94, 90)], False), 'none', CLAY, 5))
    o.append(P(smooth([(33, 76), (64, 84), (95, 76)], False), 'none', CLAY, 3))
    o.append(P(smooth([(40, 52), (46, 44), (62, 40), (80, 42), (88, 52)]), CREAM, INK, 3.4))
    o.append(tube([(64, 40), (64, 70)], 7, WOODC, 3.4, straight=True))
    o.append(C(64, 40, 5, WOODC, INK, 3))
    o.append(C(100, 28, 6, CREAM, INK, 3) + C(26, 36, 4, CREAM, INK, 3))
    return doc(128, 128, o)


def aff_cows():
    o = []
    o.append(P('M30,40L10,34Q4,46 20,56Q28,56 36,50Z', PINK, INK, SW))
    o.append(P('M98,40L118,34Q124,46 108,56Q100,56 92,50Z', PINK, INK, SW))
    o.append(P('M44,34Q40,16 52,10Q52,22 54,30Z', HORN, INK, SW))
    o.append(P('M84,34Q88,16 76,10Q76,22 74,30Z', HORN, INK, SW))
    left = [(64, 28), (46, 32), (34, 48), (36, 72), (44, 94), (52, 106)]
    o.append(blob(symm(left, 64), CREAM, SW))
    o.append(P(smooth([(64, 30), (46, 32), (36, 46), (44, 52), (56, 44), (64, 50)]), '#b86a3c', None, None, opacity=.9) if False else
             P(smooth([(52, 32), (40, 40), (38, 56), (50, 54), (58, 44)]), '#a8603a', None, None))
    o.append(blob(symm([(64, 76), (48, 78), (40, 92), (46, 108), (56, 114)], 64), PINK, SW))
    o.append(EL(55, 96, 3.4, 5, INK_D) + EL(73, 96, 3.4, 5, INK_D))
    o.append(EL(48, 62, 4.2, 5.2, INK_D) + EL(80, 62, 4.2, 5.2, INK_D))
    o.append(C(49.5, 60, 1.4, '#ffffff') + C(81.5, 60, 1.4, '#ffffff'))
    o.append(P('M44,114Q64,122 84,114', 'none', GOLD_D, 6))
    o.append(bell(64, 120, 14) if False else '')
    return doc(128, 128, o)


def aff_forest():
    o = []
    o.append(P('M60,122Q58,90 66,56', 'none', INK, 8) + P('M60,122Q58,90 66,56', 'none', LEAF_D, 3.6))
    for (x, y, r, fl) in ((60, 100, -50, 1), (62, 100, 50, 1), (59, 82, -45, 1), (63, 82, 45, 1), (62, 66, -38, 1), (64, 66, 38, 1)):
        o.append(G(P('M0,0C-10,-6 -12,-20 0,-30C12,-20 10,-6 0,0Z', LEAF if r < 0 else '#82a043', INK, 3.4) +
                   P('M0,-2L0,-24', 'none', LEAF_D, 1.6), transform=TR(x, y, r, .85)))
    # manjari spike
    o.append(P('M66,58L66,22', 'none', INK, 12) + P('M66,58L66,22', 'none', '#7a5a8a', 7))
    for y in range(26, 58, 8):
        o.append(EL(66, y, 6, 4, '#a07ab0', INK, 2.4))
    o.append(kadamba(98, 92, 18, 3))
    return doc(128, 128, o)


def prema():
    g = radgrad('pg', 64, 64, 60, [(0, '#f6c9b8', .85), (1, '#f6c9b8', 0)])
    o = [C(64, 64, 60, 'url(#pg)'), feather(64, 52, 29, 0, 3.2, 1.9)]
    return doc(128, 128, o, g)


# ------------------------------------------------------------ items
def item_butter():
    o = [pot(64, 62, 78, 52, CLAY, False)]
    o.append(EL(64, 62, 26, 7, CLAY_D, INK, SW))
    o.append(P(smooth([(36, 62), (40, 44), (56, 34), (72, 36), (88, 46), (92, 62), (64, 70)]), '#f9e69b', INK, SW))
    o.append(P(smooth([(48, 50), (64, 44), (78, 50)], False), 'none', '#e0c05a', 3))
    o.append(P(smooth([(54, 40), (66, 34), (74, 40)], False), 'none', '#ffffff', 3, opacity=.6))
    o.append(P('M92,62Q96,74 90,80Q86,72 88,66Z', '#f9e69b', INK, 3))
    o.append(P(smooth([(34, 100), (50, 106), (64, 108)], False), 'none', GOLD, 4))
    return doc(128, 128, o)


def item_flower():
    o = [P('M64,70Q30,76 22,106Q56,108 64,70Z', LEAF, INK, SW), P('M64,70Q98,76 106,106Q72,108 64,70Z', LEAF, INK, SW)]
    cx, cy = 64, 56
    for i in range(12):
        o.append(EL(0, -26, 9.5, 15, '#ee9a24', INK, 3, transform=TR(cx, cy, i * 30)))
    for i in range(10):
        o.append(EL(0, -15, 7.5, 11, '#f5b83a', INK, 2.6, transform=TR(cx, cy, i * 36 + 18)))
    for i in range(7):
        o.append(EL(0, -7, 5.4, 7.6, '#fad25e', INK, 2.2, transform=TR(cx, cy, i * 51.4)))
    o.append(C(cx, cy, 3.6, '#c9701a', INK, 2))
    return doc(128, 128, o)


def seed(cx, cy, rot, s=1.0):
    o = [EL(0, 0, 15, 21, INK_D, INK, 3.4), EL(0, 4.5, 14, 17, '#cc2f26'),
         EL(-5, 0, 3.4, 8, '#ffffff', None, None, opacity=.45, transform='rotate(12)')]
    return G(*o, transform=TR(cx, cy, rot, s))


def item_gunja():
    o = [P(smooth([(10, 82), (30, 108), (64, 114), (98, 106), (118, 78), (96, 92), (64, 96), (30, 94)]), '#7a5a3a', INK, SW)]
    o.append(seed(40, 66, -28))
    o.append(seed(88, 66, 30))
    o.append(seed(64, 52, 4))
    o.append(P('M64,96Q70,112 90,114', 'none', LEAF_D, 4) if False else '')
    return doc(128, 128, o)


# ------------------------------------------------------------ UI
def book():
    o = []
    o.append(P(poly([(30, 22), (108, 22), (108, 110), (30, 110)]), CREAM, INK, SW, ))
    o.append(P(poly([(24, 16), (100, 16), (100, 104), (24, 104)]), VERM, INK, SW))
    o.append(P('M24,16L24,104', 'none', VERM_D, 11) + P('M24,16L24,104', 'none', INK, 3))
    o.append(P(poly([(36, 28), (92, 28), (92, 92), (36, 92)]), 'none', GOLD, 2.6))
    o.append(lotus(64, 78, 36, 0, sw=2.4))
    o.append(star4(64, 40, 6, GOLD, INK, 1.4))
    o.append(P('M80,104L80,124L86,118L92,124L92,104', GOLD, INK, 3))
    o.append(P('M34,18L90,18', 'none', '#ffffff', 2.5, opacity=.3))
    return doc(128, 128, o)


def map_():
    o = []
    o.append(P(poly([(10, 34), (42, 24), (42, 98), (10, 108)]), '#e4cba5', INK, SW))
    o.append(P(poly([(42, 24), (86, 34), (86, 108), (42, 98)]), PARCH, INK, SW))
    o.append(P(poly([(86, 34), (118, 24), (118, 98), (86, 108)]), '#e4cba5', INK, SW))
    o.append(P(smooth([(54, 40), (62, 56), (50, 70), (60, 90)], False), 'none', TEAL, 5))
    o.append(P(smooth([(14, 96), (24, 78), (34, 82)], False), 'none', LEAF, 5))
    o.append(P(smooth([(92, 44), (100, 60), (92, 74), (104, 88)], False), 'none', VERM, 3.4))
    o.append(P('M96,86L108,98M108,86L96,98', 'none', VERM, 4.5))
    o.append(P('M30,56L30,64', 'none', INK, 2))
    o.append(tube([(40, 50), (46, 44)], 2, LEAF, 2) if False else '')
    o.append(star4(26, 52, 8, GOLD, INK, 1.4))
    return doc(128, 128, o)


def settings():
    pts = []
    n = 8
    for i in range(n * 4):
        a = math.radians(i * 360 / (n * 4) - 90 - 360 / (n * 8))
        k = i % 4
        r = 54 if k in (1, 2) else 40
        pts.append((64 + r * math.cos(a), 64 + r * math.sin(a)))
    o = [P(poly(pts), BRASS, INK, SW)]
    o.append(C(64, 64, 34, 'none', GOLD_D, 2.2, opacity=.7))
    o.append(C(64, 64, 18, '#4a3330', INK, SW))
    o.append(star4(64, 64, 13, GOLD, INK, 1.2, .5) if False else '')
    o.append(P(smooth([(34, 40), (40, 34), (52, 28)], False), 'none', '#ffffff', 3.5, opacity=.5))
    return doc(128, 128, o)


def sun():
    o = []
    for i in range(12):
        o.append(P('M0,-42L9,-56L0,-66L-9,-56Z' if i % 2 == 0 else 'M0,-44L6,-54L0,-60L-6,-54Z',
                   VERM if i % 2 == 0 else GOLD, INK, 3.2, transform=TR(64, 64, i * 30)))
    o.append(C(64, 64, 34, GOLD, INK, SW))
    o.append(C(64, 64, 26, GOLD_L, None, None))
    o.append(P(smooth([(44, 52), (52, 42), (64, 38)], False), 'none', '#ffffff', 4, opacity=.6))
    return doc(128, 128, o)


def moon():
    cres = [(78, 12), (50, 20), (30, 44), (30, 78), (50, 106), (80, 116), (104, 108), (84, 100), (70, 80), (68, 52), (76, 28)]
    o = [blob(cres, '#efe6c6', SW)]
    o.append(sh([(46, 96), (70, 112), (96, 108)], 6, .15))
    o.append(P(smooth([(44, 40), (52, 28), (64, 22)], False), 'none', '#ffffff', 3.5, opacity=.6))
    o.append(star4(100, 38, 12, GOLD, INK, 2.4, .36))
    o.append(star4(88, 72, 7, GOLD_L, INK, 2, .36))
    return doc(128, 128, o)


def flute():
    o = [flutebody([(16, 110), (112, 18)], 12)]
    return doc(128, 128, o)


def lotus_icon():
    o = [P(smooth([(8, 96), (34, 88), (64, 92), (94, 88), (120, 96), (100, 116), (64, 122), (28, 116)]), TEAL, INK, SW)]
    o.append(P('M64,92L64,118M64,92L30,106M64,92L98,106', 'none', TEAL_D, 2.4, opacity=.8))
    o.append(lotus(64, 94, 78, 0, sw=3.6))
    return doc(128, 128, o)


def link():
    o = []
    o.append(P('M28,18Q50,12 76,18Q70,30 76,40L76,98Q60,106 28,98Z', PARCH, INK, SW) if False else '')
    o.append(P(poly([(26, 22), (92, 22), (92, 108), (26, 108)]), PARCH, INK, SW))
    o.append(P('M26,22Q14,22 14,32Q14,42 26,42', 'none', INK, SW) + P('M26,108Q14,108 14,98Q14,88 26,88', 'none', INK, SW))
    o.append(EL(26, 32, 10, 10, '#d9bca3', INK, SW) + EL(92, 32, 8, 10, '#d9bca3', INK, SW) if False else '')
    o.append(P('M36,40L82,40M36,56L70,56M36,72L60,72', 'none', INK, 3, opacity=.7))
    o.append(P('M60,98L108,50', 'none', INK, 20) + P('M72,50L108,50L108,86Z', INK, INK, 6))
    o.append(P('M62,96L104,54', 'none', TEAL, 11))
    o.append(P('M76,54L104,54L104,82Z', TEAL, None, None))
    return doc(128, 128, o)


def question():
    o = []
    b = [(64, 10), (96, 18), (112, 42), (106, 70), (84, 88), (78, 112), (60, 94), (30, 88), (14, 64), (18, 34), (38, 16)]
    o.append(blob(b, PARCH, SW))
    o.append(sh([(100, 60), (86, 82), (62, 90)], 6, .12))
    o.append(feather(64, 50, 16, 0, 2.6, 1.7) if False else eye(64, 52, 26, 32, 3.4))
    o.append(P('M46,26Q64,16 82,26', 'none', GOLD, 3, opacity=.9) if False else '')
    return doc(128, 128, o)


def heart():
    pts = [(64, 40), (84, 20), (110, 32), (108, 62), (64, 112), (20, 62), (18, 32), (44, 20)]
    o = [blob(pts, VERM, SW)]
    o.append(hl([(30, 36), (36, 28), (46, 26)], 5, .5))
    o.append(sh([(104, 58), (84, 90), (66, 106)], 7, .2))
    return doc(128, 128, o)


def star():
    pts = []
    for i in range(10):
        a = math.radians(i * 36 - 90)
        r = 56 if i % 2 == 0 else 28
        pts.append((64 + r * math.cos(a), 66 + r * math.sin(a)))
    o = [P(poly(pts), GOLD, INK, SW)]
    o.append(P(poly([(64, 20), (74, 52), (64, 66), (54, 52)]), GOLD_L, None, None, opacity=.8))
    o.append(P(poly(pts), 'none', INK, 0.01))
    return doc(128, 128, o)


def lock():
    o = [P('M38,58L38,40Q38,16 64,16Q90,16 90,40L90,58', 'none', INK, 20) + P('M38,58L38,40Q38,16 64,16Q90,16 90,40L90,58', 'none', '#cfcac2', 9)]
    o.append(blob([(24, 56), (104, 56), (108, 66), (108, 104), (100, 112), (28, 112), (20, 104), (20, 66)], BRASS, SW))
    o.append(P(poly([(28, 64), (100, 64)]), 'none', '#ffffff', 3.5, opacity=.4))
    o.append(C(64, 82, 9, INK_D) + P('M64,84L64,100', 'none', INK_D, 7))
    o.append(star4(64, 82, 3, GOLD_L, None, None) if False else '')
    return doc(128, 128, o)


def check():
    o = [C(64, 64, 54, LEAF, INK, SW)]
    o.append(C(64, 64, 45, 'none', '#ffffff', 2, opacity=.25))
    o.append(P('M34,66L55,88L96,40', 'none', INK, 20) + P('M34,66L55,88L96,40', 'none', PARCH_L, 11))
    return doc(128, 128, o)


def talk():
    o = []
    o.append(blob([(70, 14), (104, 22), (118, 44), (108, 66), (80, 74), (62, 86), (60, 68), (40, 54), (40, 32), (52, 18)], PARCH_D, SW))
    o.append(blob([(40, 48), (66, 54), (80, 70), (74, 90), (52, 100), (34, 120), (34, 100), (14, 88), (10, 66), (22, 52)], PARCH, SW) if False else
             blob([(46, 48), (74, 54), (88, 72), (78, 94), (52, 102), (30, 118), (32, 98), (14, 88), (12, 66), (24, 52)], PARCH, SW))
    for x in (34, 50, 66):
        o.append(C(x, 76, 4.6, VERM, INK, 2.2))
    return doc(128, 128, o)


def hand():
    o = []
    for pts, w in (([(34, 66), (22, 44)], 15), ([(46, 60), (42, 22)], 15), ([(62, 58), (64, 14)], 15), ([(78, 62), (86, 24)], 15), ([(94, 76), (112, 56)], 14)):
        pass
    o.append(tube([(30, 72), (16, 52)], 14, SKIN, 3.8, straight=True))
    o.append(tube([(48, 60), (44, 20)], 15, SKIN, 3.8, straight=True))
    o.append(tube([(66, 58), (68, 12)], 15, SKIN, 3.8, straight=True))
    o.append(tube([(84, 62), (92, 22)], 15, SKIN, 3.8, straight=True))
    o.append(tube([(30, 92), (6, 78)], 15, SKIN, 3.8, straight=True) if False else '')
    o.append(blob([(24, 66), (100, 60), (106, 84), (92, 112), (60, 122), (36, 108), (22, 86)], SKIN, SW))
    o.append(tube([(96, 84), (116, 62)], 15, SKIN, 3.8, straight=True) if False else '')
    o.append(sh([(96, 84), (88, 106), (66, 116)], 6, .16))
    o.append(lotus(64, 98, 22, 0, ('#d8837c', '#eaa59b', '#f7d2c4'), sw=2.2, base=False) if False else star4(62, 86, 11, VERM, INK, 2.2, .4))
    return doc(128, 128, o)


def tri(x, y, s, rot=0, fill=GOLD):
    return P('M%s,%sL%s,%sL%s,%sZ' % (f(-s * .5), f(-s * .6), f(s * .6), 0, f(-s * .5), f(s * .6)), fill, INK, SW, transform=TR(x, y, rot))


def skip():
    o = [tri(34, 64, 56, 0, GOLD), tri(66, 64, 56, 0, GOLD_L)]
    o.append(P(poly([(100, 30), (116, 30), (116, 98), (100, 98)]), TEAL, INK, SW))
    return doc(128, 128, o)


def auto():
    o = []
    arc1 = [(64 + 44 * math.cos(math.radians(a)), 64 + 44 * math.sin(math.radians(a))) for a in range(-160, 10, 20)]
    arc2 = [(64 + 44 * math.cos(math.radians(a)), 64 + 44 * math.sin(math.radians(a))) for a in range(20, 190, 20)]
    for arc in (arc1, arc2):
        d = smooth(arc, False)
        o.append(P(d, 'none', INK, 20) + P(d, 'none', TEAL, 11))
    o.append(P('M96,40L116,60L90,66Z', TEAL, INK, 4.5, transform='rotate(-8 100 56)'))
    o.append(P('M32,88L12,68L38,62Z', TEAL, INK, 4.5, transform='rotate(-8 28 72)'))
    o.append(P('M52,44L52,84L86,64Z', GOLD, INK, 4))
    return doc(128, 128, o)


def back():
    o = [P(poly([(8, 64), (50, 22), (50, 46), (116, 46), (116, 82), (50, 82), (50, 106)]), GOLD, INK, SW)]
    o.append(P('M52,50L112,50', 'none', '#ffffff', 3, opacity=.45))
    return doc(128, 128, o)


def close():
    o = [P('M24,24L104,104M104,24L24,104', 'none', INK, 26) + P('M24,24L104,104M104,24L24,104', 'none', VERM, 15)]
    o.append(P('M26,22L60,56', 'none', '#ffffff', 3, opacity=.35))
    return doc(128, 128, o)


def play():
    o = [P(smooth([(34, 18), (112, 64), (34, 110)], True, .3), TEAL, INK, SW + 1)]
    o.append(P('M44,36L84,60', 'none', '#ffffff', 4, opacity=.4))
    o.append(P(poly([(34, 18), (112, 64), (34, 110)]), 'none', None, None))
    return doc(128, 128, o)


def music():
    o = [P('M46,28L100,16L100,86L46,98Z', GOLD, INK, SW)] if False else []
    o.append(P('M42,94L42,30L100,18L100,82', 'none', INK, 17))
    o.append(P('M42,94L42,30L100,18L100,82', 'none', INK, 3))
    o.append(P('M42,34L100,22L100,40L42,52Z', GOLD, INK, SW))
    o.append(EL(30, 98, 17, 13, TEAL, INK, SW, transform='rotate(-20 30 98)'))
    o.append(EL(88, 86, 17, 13, TEAL, INK, SW, transform='rotate(-20 88 86)'))
    return doc(128, 128, o)


def sound():
    o = [P(poly([(14, 48), (36, 48), (62, 24), (62, 104), (36, 80), (14, 80)]), BRASS, INK, SW)]
    for r in (22, 40, 58):
        a = [(66 + r * math.cos(math.radians(t)), 64 + r * math.sin(math.radians(t))) for t in (-40, -20, 0, 20, 40)]
        d = smooth(a, False)
        o.append(P(d, 'none', INK, 12 if r < 50 else 11) + P(d, 'none', TEAL, 5.4))
    return doc(128, 128, o)


# ------------------------------------------------------------ keepsakes
def keep_feather():
    o = [G(feather(64, 54, 26, 0, 3.2, 2.2), transform='rotate(32 64 64)')]
    o.append(P('M52,120L74,98', 'none', INK, 12) if False else '')
    return doc(128, 128, [G(*o, transform='translate(0,0)')])


def keep_gunja_mala():
    o = []
    pts = [(64 + 50 * math.cos(math.radians(a)), 36 + 62 * math.sin(math.radians(a))) for a in range(-10, 191, 5)]
    pts = [(64 + 52 * math.cos(math.radians(a)), 30 + 70 * math.sin(math.radians(a))) for a in range(0, 181, 1)]
    o.append(P(smooth(pts[::10], False), 'none', INK, 3))
    for i in range(0, 181, 12):
        x, y = 64 + 52 * math.cos(math.radians(i)), 30 + 70 * math.sin(math.radians(i))
        o.append(C(x, y, 8.5, '#cc2f26', INK, 3) + C(x + 1, y + 3, 3, INK_D) + C(x - 2.5, y - 3, 1.8, '#ffffff', None, None, opacity=.7))
    o.append(P('M64,100L64,112', 'none', INK, 4))
    o.append(P('M52,124L64,106L76,124Q64,120 52,124Z', GOLD, INK, 3.4))
    o.append(C(64, 20, 0.01, 'none'))
    return doc(128, 128, [P(smooth([(14, 30), (64, 26), (114, 30)], False), 'none', INK, 0.01)] + o)


def keep_garland():
    o = []
    cols = ['#ee9a24', '#f4d9e0', '#e66a8a', '#f5b83a', '#ffffff', '#cc4a5a']
    pts = [(64 + 52 * math.cos(math.radians(a)), 22 + 76 * math.sin(math.radians(a))) for a in range(0, 181, 15)]
    d = smooth(pts, False)
    o.append(P(d, 'none', INK, 17) + P(d, 'none', LEAF, 11))
    for i, (x, y) in enumerate(pts):
        o.append(G(P('M0,0C-8,-6 -8,-16 0,-22C8,-16 8,-6 0,0Z', LEAF_D, INK, 2.4, transform='rotate(%s) translate(0,6)' % f(i * 15 - 90 + 90)), transform=TR(x, y)))
    for i, (x, y) in enumerate(pts):
        c = cols[i % len(cols)]
        o.append(C(x, y, 9.5, c, INK, 3) + C(x, y, 3.4, GOLD_L if c != '#f5b83a' else '#c9701a', INK, 1.4))
    o.append(P('M60,100L64,116L68,100Z', GOLD, INK, 3))
    return doc(128, 128, o)


def keep_flute():
    o = [flutebody([(14, 112), (104, 22)], 12)]
    o.append(P('M16,110L8,122M16,110L16,124M16,110L24,122', 'none', VERM, 4))
    o.append(feather(106, 22, 14, 135, 2.4, 1.2) if False else '')
    o.append(feather(100, 28, 15, -140, 2.4, 1.6))
    return doc(128, 128, o)


def keep_rope():
    o = []
    for i, cy in enumerate((84, 66, 48)):
        e = EL(60, cy, 44 - i * 4, 22, 'none')
        o.append(EL(60, cy, 44 - i * 2, 22, 'none', INK, 19) + EL(60, cy, 44 - i * 2, 22, 'none', '#d9b878', 11))
    for i, cy in enumerate((84, 66, 48)):
        for k in range(12):
            a = math.radians(k * 30 + 10)
            rx = 44 - i * 2
            x, y = 60 + rx * math.cos(a), cy + 22 * math.sin(a)
            if math.sin(a) > -.2:
                o.append(P('M%s,%sl3,-5' % (f(x - 1.5), f(y + 2)), 'none', '#8c6a38', 2))
    o.append(P(smooth([(100, 70), (116, 92), (108, 112), (92, 118)], False), 'none', INK, 17) + P(smooth([(100, 70), (116, 92), (108, 112), (92, 118)], False), 'none', '#d9b878', 10))
    o.append(P('M88,114L84,126M92,118L94,128', 'none', INK, 3))
    return doc(128, 128, o)


def keep_lotus():
    o = [P('M64,126Q56,100 64,80', 'none', INK, 11) + P('M64,126Q56,100 64,80', 'none', LEAF, 5)]
    o.append(P('M60,112Q30,104 20,114Q40,126 60,112Z', LEAF, INK, 3.4))
    o.append(P('M62,104Q96,92 110,100Q96,118 62,104Z', LEAF, INK, 3.4))
    o.append(lotus(64, 88, 70, 0, (GOLD, GOLD_L, '#f8e7a8'), sw=3.4))
    return doc(128, 128, o)


def keep_conch():
    o = []
    body = [(100, 20), (118, 46), (108, 82), (80, 108), (44, 114), (22, 98), (18, 72), (32, 50), (58, 38), (80, 34)]
    o.append(blob(body, '#f6e6d0', SW))
    o.append(P(smooth([(100, 22), (112, 44), (104, 70), (84, 86)], False), 'none', '#e9a7a0', 5, opacity=.7))
    o.append(P(smooth([(26, 90), (22, 72), (34, 56), (56, 46)], False), 'none', INK, 2.6))
    o.append(P(smooth([(36, 100), (32, 84), (44, 70), (70, 60)], False), 'none', INK, 2.6))
    o.append(P(smooth([(52, 108), (50, 94), (62, 82), (86, 74)], False), 'none', INK, 2.6))
    o.append(P(smooth([(30, 54), (20, 38), (12, 22), (24, 28), (38, 44)]), '#f6e6d0', INK, SW))
    o.append(P('M92,58Q110,72 96,96', 'none', GOLD, 7))
    o.append(P(smooth([(76, 40), (86, 28), (96, 24)], False), 'none', '#ffffff', 3.5, opacity=.6))
    return doc(128, 128, o)


def keep_bell():
    o = [P('M64,8Q64,18 64,22', 'none', INK, 3)]
    o.append(bell(64, 62, 96))
    return doc(128, 128, o)


def keep_ball():
    cx = cy = 64
    r = 52
    o = [C(cx, cy, r, GOLD, INK, SW)]
    o.append(EL(cx, cy, r * .78, r, VERM, INK, 3))
    o.append(EL(cx, cy, r * .5, r, TEAL, INK, 3))
    o.append(EL(cx, cy, r * .2, r, GOLD_L, INK, 3))
    o.append(P('M16,70Q64,98 112,70', 'none', INK, 3, opacity=.5))
    o.append(P(smooth([(30, 36), (40, 24), (54, 18)], False), 'none', '#ffffff', 5, opacity=.55))
    o.append(sh([(96, 78), (84, 98), (62, 108)], 7, .15))
    return doc(128, 128, o)


def keep_horn():
    return doc(128, 128, [horn(64, 62, 1.12, -4)])


def keep_kadamba():
    o = [P('M64,126Q50,100 66,74', 'none', INK, 9) + P('M64,126Q50,100 66,74', 'none', LEAF_D, 4)]
    o.append(P('M56,104Q22,96 14,70Q44,70 56,104Z', LEAF, INK, SW) + P('M56,104Q38,90 22,72', 'none', LEAF_D, 2))
    o.append(P('M62,98Q100,94 116,66Q84,64 62,98Z', '#82a043', INK, SW))
    o.append(kadamba(64, 50, 38, 3.8, 60))
    return doc(128, 128, o)


def keep_lamp():
    o = []
    o.append(lamp_flame(60, 40, 40))
    o.append(blob([(16, 62), (110, 62), (116, 56), (110, 76), (90, 98), (50, 98), (24, 80)], BRASS, SW) if False else
             blob([(14, 66), (60, 60), (100, 62), (118, 50), (110, 78), (90, 98), (50, 100), (26, 84)], BRASS, SW))
    o.append(P(smooth([(30, 74), (60, 80), (96, 72)], False), 'none', GOLD_D, 3))
    o.append(hl([(24, 68), (30, 80)], 3.5))
    o.append(P(poly([(40, 100), (88, 100), (96, 116), (32, 116)]), BRASS, INK, SW))
    o.append(P('M72,56Q80,60 90,58', 'none', INK, 3) if False else '')
    return doc(128, 128, o)


def keep_pot():
    o = [pot(64, 34, 92, 86, CLAY, False, band=True)]
    o.append(P(smooth([(32, 34), (36, 22), (64, 18), (92, 22), (96, 34)]), CLAY, INK, SW))
    o.append(EL(64, 34, 31, 7, CLAY_D, INK, SW))
    o.append(P(smooth([(44, 34), (48, 28), (64, 26), (80, 28), (84, 34)], False), 'none', '#ffffff', 2.5, opacity=.3))
    return doc(128, 128, o)


def keep_jewel():
    o = [P('M64,4L64,22', 'none', INK, 3)]
    o.append(C(64, 10, 7, 'none', GOLD, 5) + C(64, 10, 7, 'none', INK, 0.01))
    outer = [(36, 28), (92, 28), (116, 56), (64, 118), (12, 56)]
    o.append(P(poly(outer), '#c42a3a', INK, SW))
    o.append(P(poly([(36, 28), (50, 56), (78, 56), (92, 28)]), '#e34a58', None, None))
    o.append(P(poly([(12, 56), (116, 56)]), 'none', INK, 3))
    o.append(P('M36,28L50,56L64,118L78,56L92,28M50,56L12,56M78,56L116,56', 'none', INK, 2.6))
    o.append(P('M38,36L46,52', 'none', '#ffffff', 4, opacity=.6))
    o.append(star4(100, 36, 9, GOLD_L, INK, 2, .35))
    o.append(C(64, 10, 7, 'none', GOLD, 5))
    return doc(128, 128, o)


def keep_rice():
    o = []
    o.append(blob([(46, 24), (82, 24), (80, 40), (100, 62), (108, 92), (90, 114), (64, 118), (38, 114), (20, 92), (28, 62), (48, 40)], '#efe3c6', SW))
    o.append(P(smooth([(40, 44), (64, 52), (88, 44)], False), 'none', VERM, 5.5))
    o.append(P('M46,24Q36,8 52,10Q60,14 64,26Q68,14 76,10Q92,8 82,24Z', '#efe3c6', INK, SW))
    o.append(P('M32,74Q64,84 96,74', 'none', GOLD, 2.6) + P('M30,92Q64,102 98,92', 'none', GOLD, 2.6))
    o.append(sh([(98, 70), (100, 94), (84, 110)], 6, .15))
    for (x, y, a) in ((104, 106, 20), (22, 112, -30), (112, 120, 60), (14, 100, 40)):
        o.append(EL(x, y, 6, 3, '#fffaf0', INK, 1.8, transform='rotate(%s %s %s)' % (a, x, y)))
    return doc(128, 128, o)


def keep_stone():
    o = [blob([(26, 70), (34, 40), (62, 26), (92, 34), (110, 62), (106, 94), (80, 108), (46, 108), (24, 94)], STONE, SW)]
    o.append(P('M44,40Q60,32 78,36', 'none', '#c9bdb2', 4, opacity=.7))
    o.append(P(smooth([(40, 80), (52, 70), (60, 80)], False), 'none', INK, 2.4, opacity=.6))
    o.append(P(smooth([(72, 90), (86, 82), (96, 88)], False), 'none', INK, 2.4, opacity=.6))
    o.append(sh([(100, 70), (96, 94), (76, 104)], 7, .2))
    o.append(P('M52,60Q64,50 76,60', 'none', '#f4e6d4', 4) + P('M64,50L64,70', 'none', VERM, 4.5))
    o.append(P('M90,30Q100,16 112,20Q106,34 90,30Z', LEAF, INK, 3))
    return doc(128, 128, o)


def keep_bangle():
    o = []
    o.append(EL(46, 64, 32, 40, 'none', INK, 21) + EL(46, 64, 32, 40, 'none', TEAL, 12))
    o.append(EL(46, 64, 32, 40, 'none', '#ffffff', 2.2, opacity=.35, transform='rotate(0)'))
    o.append(EL(82, 64, 32, 40, 'none', INK, 21) + EL(82, 64, 32, 40, 'none', BRASS, 12))
    o.append(P('M68,38Q76,30 88,28', 'none', INK, 21) if False else '')
    # re-draw part of teal over gold for interlock
    o.append(P(smooth([(46 + 32 * math.cos(math.radians(a)), 64 + 40 * math.sin(math.radians(a))) for a in range(-50, 51, 10)], False), 'none', INK, 21))
    o.append(P(smooth([(46 + 32 * math.cos(math.radians(a)), 64 + 40 * math.sin(math.radians(a))) for a in range(-50, 51, 10)], False), 'none', TEAL, 12))
    for a in range(0, 360, 40):
        o.append(C(82 + 32 * math.cos(math.radians(a)), 64 + 40 * math.sin(math.radians(a)), 2.2, VERM, INK, .8))
    return doc(128, 128, o)


def keep_sweet():
    o = [P(smooth([(10, 96), (40, 112), (88, 112), (118, 96), (88, 104), (40, 104)]), LEAF, INK, SW)]
    o.append(C(64, 64, 40, '#e89a2a', INK, SW))
    for i in range(46):
        a = i * 2.39996
        r = 34 * math.sqrt((i + .5) / 46)
        o.append(C(64 + r * math.cos(a), 64 + r * math.sin(a), 3.4, '#f6c050', '#b8741a', 1))
    o.append(sh([(96, 56), (92, 82), (72, 98)], 7, .2))
    o.append(P(smooth([(44, 42), (54, 32), (68, 28)], False), 'none', '#ffffff', 4, opacity=.45))
    o.append(C(64, 44, 5, LEAF, INK, 2) + C(50, 52, 3.2, LEAF, INK, 1.6) + C(78, 54, 3.2, VERM, INK, 1.6))
    return doc(128, 128, o)


def keep_mirror():
    o = [tube([(64, 84), (64, 116)], 10, BRASS, 3.8, straight=True), C(64, 118, 7, VERM, INK, 3)]
    o.append(C(64, 52, 44, BRASS, INK, SW))
    o.append(C(64, 52, 34, '#c9e0e0', INK, 3))
    o.append(P('M44,36L58,24M42,48L66,26', 'none', '#ffffff', 4.5, opacity=.75))
    o.append(P(smooth([(34, 66), (48, 80), (72, 82)], False), 'none', '#8fb5b8', 4, opacity=.6))
    for i in range(10):
        a = math.radians(i * 36 + 18)
        o.append(C(64 + 39.5 * math.cos(a), 52 + 39.5 * math.sin(a), 0.01, 'none'))
    o.append(G(ring_dots(12, 39, 1.8, VERM, INK, .8), transform=TR(64, 52)))
    return doc(128, 128, o)


ICONS = {
    'aff_sakha': aff_sakha, 'aff_gopi': aff_gopi, 'aff_elders': aff_elders, 'aff_cows': aff_cows, 'aff_forest': aff_forest,
    'prema': prema, 'item_butter': item_butter, 'item_flower': item_flower, 'item_gunja': item_gunja,
    'book': book, 'map': map_, 'settings': settings, 'sun': sun, 'moon': moon, 'flute': flute, 'lotus': lotus_icon,
    'link': link, 'question': question, 'heart': heart, 'star': star, 'lock': lock, 'check': check, 'talk': talk,
    'hand': hand, 'skip': skip, 'auto': auto, 'back': back, 'close': close, 'play': play, 'music': music, 'sound': sound,
    'keep_feather': keep_feather, 'keep_gunja_mala': keep_gunja_mala, 'keep_garland': keep_garland, 'keep_flute': keep_flute,
    'keep_rope': keep_rope, 'keep_lotus': keep_lotus, 'keep_conch': keep_conch, 'keep_bell': keep_bell, 'keep_ball': keep_ball,
    'keep_horn': keep_horn, 'keep_kadamba': keep_kadamba, 'keep_lamp': keep_lamp, 'keep_pot': keep_pot,
    'keep_jewel': keep_jewel, 'keep_rice': keep_rice, 'keep_stone': keep_stone, 'keep_bangle': keep_bangle,
    'keep_sweet': keep_sweet, 'keep_mirror': keep_mirror,
}


def build_all():
    out = {}
    for name, fn in ICONS.items():
        R.seed(name)
        out[name + '.svg'] = fn()
    return out
