"""UI pieces (9-slice panels, buttons, frames, ornaments)."""
import math
from lib import *

SLICES = {}


def mirror4(w, h, content):
    """content drawn for the top-left corner -> four corners"""
    return (G(content) + G(content, transform='translate(%s,0) scale(-1,1)' % f(w)) +
            G(content, transform='translate(0,%s) scale(1,-1)' % f(h)) +
            G(content, transform='translate(%s,%s) scale(-1,-1)' % (f(w), f(h))))


def corner_lotus(L=22, at=15):
    return (lotus(at, at, L, 135, sw=1.5) + C(at + L * 1.05, at - 2, 1.9, GOLD, INK, .9) +
            C(at - 2, at + L * 1.05, 1.9, GOLD, INK, .9))


# ------------------------------------------------------------------ panels
def panel_parchment():
    b = []
    b.append(P(rr(3, 3, 186, 186, 11), PARCH))
    b.append(P(rr(9, 9, 174, 174, 8), 'none', PARCH_D, 11, opacity=.5))
    for _ in range(26):
        x, y = R.uniform(8, 184), R.uniform(8, 184)
        b.append(C(x, y, R.uniform(.5, 1.2), INK, opacity=R.uniform(.05, .13)))
    b.append(inkrect(3, 3, 186, 186, 11, sw=3.4))
    b.append(P(rr(13, 13, 166, 166, 6, j=.5), 'none', INK, 1.1, opacity=.65))
    b.append(P(rr(17, 17, 158, 158, 4, j=.5), 'none', GOLD, 1.6))
    b.append(mirror4(192, 192, corner_lotus()))
    SLICES['panel_parchment.svg'] = {'margin': [40, 40, 40, 40], 'content_margin': [26, 24, 26, 24]}
    return doc(192, 192, b)


def gold_corner_inlay():
    d = 'M10,38L10,14Q10,10 14,10L38,10'
    return (P(d, 'none', GOLD, 3.4) + P(d, 'none', GOLD_L, 1.2, opacity=.7) +
            star4(25, 25, 10.5, GOLD, INK_D, 1.2, .3) + C(25, 25, 2.2, VERM, INK_D, .8) +
            C(10, 44, 2, GOLD_L, INK_D, .7) + C(44, 10, 2, GOLD_L, INK_D, .7) +
            P('M16,34Q16,16 34,16', 'none', GOLD_D, 1.2, opacity=.8))


def panel_dark():
    b = []
    b.append(P(rr(3, 3, 186, 186, 11), WOOD))
    for _ in range(14):
        y = R.uniform(36, 156)
        x0 = R.uniform(40, 80)
        b.append(P(hline(x0, y, x0 + R.uniform(50, 110), y + R.uniform(-3, 3), 1.4, 20), 'none', WOOD2, R.uniform(.8, 1.6),
                   opacity=R.uniform(.18, .4)))
    b.append(P(rr(9, 9, 174, 174, 8), 'none', '#2a1d1b', 8, opacity=.55))
    b.append(inkrect(3, 3, 186, 186, 11, stroke=INK_D, sw=3.6, twin=False))
    b.append(P(rr(8, 8, 176, 176, 8, j=.5), 'none', WOOD2, 2.6))
    b.append(P(rr(15, 15, 162, 162, 5, j=.5), 'none', WOOD2, 1.2, opacity=.9))
    b.append(P(rr(5, 5, 182, 182, 9, j=.4), 'none', '#ffffff', .8, opacity=.12))
    b.append(mirror4(192, 192, gold_corner_inlay()))
    SLICES['panel_dark.svg'] = {'margin': [40, 40, 40, 40], 'content_margin': [24, 22, 24, 22]}
    return doc(192, 192, b)


# ------------------------------------------------------------------ dialogue
def band(h):
    """left patterned band, x in 3..86"""
    b = []
    b.append(P(rr(3, 3, 83, h - 6, 8), VERM_D))
    b.append(P(rr(3, 3, 83, h - 6, 8), 'none', VERM, 5, opacity=.5))
    x0, y0, x1, y1 = 14, 14, 76, h - 14
    b.append(P(poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]), TEAL, INK, 2.2))
    b.append(lattice(x0, y0, x1, y1, 15.5, GOLD, 1.3, .85))
    # lattice nodes: little jewels
    cy = h / 2
    for yy in (y0 + 8, y1 - 8):
        for xx in (x0 + 8, x1 - 8):
            b.append(C(xx, yy, 2.3, GOLD_L, INK, .7))
    # central column of motifs
    b.append(C(45, cy, 25, PARCH_D, INK, 2.4))
    b.append(C(45, cy, 21, 'none', GOLD, 1.6))
    b.append(ring_petals(8, 4, 20, 6.5, VERM, INK, 1.1).replace('<path', '<path', 1) if False else
             G(ring_petals(8, 4, 20, 6.5, VERM, INK, 1.1), transform=TR(45, cy)))
    b.append(G(ring_petals(8, 3, 12, 4, GOLD_L, INK, .9, off=22.5), transform=TR(45, cy)))
    b.append(C(45, cy, 3.6, TEAL, INK, 1))
    for sgn in (-1, 1):
        py = cy + sgn * 58
        if 20 < py < h - 20:
            b.append(paisley(45, py + sgn * 12, 26, 0 if sgn > 0 else 180, GOLD, INK, 1.4, VERM))
    b.append(P(poly([(x0 + 3, y0 + 3), (x1 - 3, y0 + 3), (x1 - 3, y1 - 3), (x0 + 3, y1 - 3)]), 'none', GOLD, 1.3, opacity=.9))
    return ''.join(b)


def dialogue_box():
    W, H = 640, 200
    b = []
    b.append(P(rr(3, 3, 634, 194, 9, step=30), PARCH))
    b.append(P(rr(90, 9, 460, 182, 6, step=30), 'none', PARCH_D, 12, opacity=.4))
    for _ in range(40):
        b.append(C(R.uniform(100, 540), R.uniform(10, 190), R.uniform(.5, 1.2), INK, opacity=R.uniform(.04, .12)))
    b.append(G(band(H)))
    b.append(G(band(H), transform='translate(640,0) scale(-1,1)'))
    # border and seams
    b.append(inkrect(3, 3, 634, 194, 9, sw=3.4, step=30))
    for x in (86, 554):
        b.append(P(hline(x, 4, x, 196, .5, 30), 'none', INK, 3))
        b.append(P(hline(x + (5 if x < 300 else -5), 6, x + (5 if x < 300 else -5), 194, .4, 30), 'none', GOLD, 1.6))
    b.append(P(rr(100, 12, 440, 176, 5, step=30, j=.5), 'none', INK, 1.1, opacity=.55))
    b.append(P(rr(104, 16, 432, 168, 4, step=30, j=.5), 'none', GOLD, 1.5, opacity=.9))
    for x in (112, 528):
        for y in (24, 176):
            b.append(star4(x, y, 6, GOLD, INK, .9))
    SLICES['dialogue_box.svg'] = {'margin': [90, 30, 90, 30], 'content_margin': [112, 36, 112, 30]}
    return doc(W, H, b)


def nameplate():
    W, H = 240, 56
    top = [(3, 30), (8, 14), (24, 6), (60, 4), (120, 3), (180, 4), (216, 6), (232, 14), (237, 30)]
    top = [top[0]] + jit(top[1:-1], .5) + [top[-1]]
    side = smooth(top, False)
    b = []
    b.append(P('M3,54L3,30' + side[side.index('C'):] + 'L237,54Z', PARCH_D))
    b.append(P('M3,54L3,30' + side[side.index('C'):] + 'L237,54', 'none', PARCH, 8, opacity=.0))
    b.append(P('M12,54L12,32Q14,18 28,13Q60,10 120,10Q180,10 212,13Q226,18 228,32L228,54', 'none', GOLD, 1.5))
    b.append(P('M3,54L3,30' + side[side.index('C'):] + 'L237,54', 'none', INK, 3.4))
    b.append(P('M5,54L5,31' + side[side.index('C'):].replace('C', 'C', 1) + 'L235,54', 'none', INK, 1.2, opacity=.35,
               transform='translate(0,1.5)'))
    for x in (20, 220):
        b.append(star4(x, 33, 7.5, GOLD, INK, 1, .34))
        b.append(C(x, 33, 1.6, VERM))
    b.append(P('M38,30Q120,26 202,30', 'none', INK, .9, opacity=.0))
    SLICES['nameplate.svg'] = {'margin': [34, 22, 34, 8], 'content_margin': [36, 8, 36, 6]}
    return doc(W, H, b)


# ------------------------------------------------------------------ buttons
def button(state):
    W, H = 192, 64
    b = []
    fills = {'n': PARCH_D, 'h': PARCH_L, 'p': '#c7a88d', 'd': '#d3c2b3'}
    if state == 'h':
        b.append(P(rr(3, 3, 186, 58, 11), 'none', GOLD, 6, opacity=.38))
        b.append(P(rr(3, 3, 186, 58, 11), 'none', LEAF, 3, opacity=.3))
    body = P(rr(3, 3, 186, 58, 11), fills[state])
    b.append(body)
    if state == 'p':
        b.append(P(rr(7, 7, 178, 50, 8), 'none', INK_D, 7, opacity=.16))
        b.append(P(hline(8, 8, 184, 8, .4), 'none', INK_D, 4, opacity=.18))
    elif state == 'd':
        pass
    else:
        b.append(P(hline(10, 9, 182, 9, .4), 'none', '#ffffff', 3, opacity=.35 if state == 'h' else .28))
        b.append(P(hline(10, 55, 182, 55, .4), 'none', INK, 3, opacity=.07))
    stroke_op = .45 if state == 'd' else None
    b.append(P(rr(3, 3, 186, 58, 11), 'none', INK, 3.2, opacity=stroke_op))
    if state != 'd':
        b.append(P(rr(3, 3, 186, 58, 11, j=1.1), 'none', INK, 1.2, opacity=.4))
    inner = {'n': GOLD, 'h': VERM, 'p': GOLD_D, 'd': '#a89484'}[state]
    b.append(P(rr(9, 9, 174, 46, 7, j=.4), 'none', inner, 1.5, opacity=.9 if state != 'd' else .7))
    for x in (16, 176):
        if state == 'd':
            b.append(diamond(x, 32, 4.5, 4.5, '#b5a596', '#8a766a', 1))
        else:
            b.append(diamond(x, 32, 5, 5.5, GOLD if state != 'h' else GOLD_L, INK, 1.1))
            b.append(C(x, 32, 1.3, VERM, None))
    SLICES['button%s.svg' % {'n': '', 'h': '_hover', 'p': '_pressed', 'd': '_disabled'}[state]] = {
        'margin': [24, 20, 24, 20], 'content_margin': [26, 12, 26, 12]}
    return doc(W, H, b)


def choice_row(hover):
    W, H = 480, 56
    b = []
    g = ''
    if hover:
        g = lingrad('hv', 0, 0, 480, 0, [(0, '#d6d98a'), (.35, '#ecdcae'), (1, '#f0dcc0')])
        b.append(P(rr(3, 5, 474, 46, 9, step=24), 'none', LEAF, 6, opacity=.28))
        b.append(P(rr(3, 5, 474, 46, 9, step=24), 'none', GOLD, 3.4, opacity=.55))
        b.append(P(rr(3, 5, 474, 46, 9, step=24), 'url(#hv)'))
        b.append(P(hline(60, 11, 460, 11, .4, 30), 'none', '#ffffff', 3, opacity=.4))
        b.append(P(rr(3, 5, 474, 46, 9, step=24), 'none', INK, 2.6))
        b.append(P(rr(3, 5, 474, 46, 9, step=24, j=1), 'none', INK, 1, opacity=.4))
        b.append(P(hline(52, 8, 52, 48, .4), 'none', GOLD, 1.5, opacity=.9))
        b.append(lotus(28, 38, 24, 0, sw=1.4))
        b.append(C(41, 22, 1.8, GOLD_L, INK, .8))
        b.append(C(15, 22, 1.8, GOLD_L, INK, .8))
    else:
        b.append(P(rr(3, 5, 474, 46, 9, step=24), PINK))
        b.append(P(hline(60, 11, 460, 11, .4, 30), 'none', '#ffffff', 3, opacity=.3))
        b.append(P(hline(60, 46, 460, 46, .4, 30), 'none', INK, 3, opacity=.06))
        b.append(P(rr(3, 5, 474, 46, 9, step=24), 'none', INK, 2.4))
        b.append(P(rr(3, 5, 474, 46, 9, step=24, j=1), 'none', INK, 1, opacity=.35))
        b.append(P(hline(52, 8, 52, 48, .4), 'none', INK, 1, opacity=.35))
        b.append(diamond(28, 28, 6.5, 8, GOLD, INK, 1.4))
        b.append(C(28, 28, 1.7, VERM))
    SLICES['choice_row%s.svg' % ('_hover' if hover else '')] = {'margin': [56, 14, 28, 14], 'content_margin': [64, 8, 24, 8]}
    return doc(W, H, b, g)


# ------------------------------------------------------------------ card frame
def card_corner():
    b = []
    b.append(C(64, 64, 50, PARCH_D, INK, 4))
    b.append(C(64, 64, 43, 'none', GOLD, 2.4))
    b.append(C(64, 64, 40, 'none', INK, .9, opacity=.6))
    b.append(G(ring_dots(24, 36, 1.7, VERM, INK, .5), transform=TR(64, 64)))
    b.append(G(ring_petals(12, 6, 29, 8, TEAL, INK, 1.3), transform=TR(64, 64)))
    b.append(G(ring_petals(12, 5, 22, 6, GOLD_L, INK, 1.1, off=15), transform=TR(64, 64)))
    b.append(G(ring_petals(8, 3, 13, 4.5, VERM, INK, 1.1), transform=TR(64, 64)))
    b.append(C(64, 64, 4, GOLD, INK, 1.2))
    b.append(feather(172, 50, 20, 90, 1.7))
    b.append(feather(50, 172, 20, 180, 1.7))
    b.append(paisley(110, 118, 36, 135, GOLD, INK, 1.8, VERM))
    b.append(paisley(118, 110, 36, -45 + 90 + 0, GOLD, INK, 1.8, TEAL, flip=True) if False else '')
    for p in ((120, 70), (70, 120), (112, 56), (56, 112)):
        b.append(C(p[0], p[1], 2.4, GOLD_L, INK, .9))
    return ''.join(b)


def card_frame():
    W, H = 960, 600
    b = []
    b.append(P(rr(8, 8, 944, 584, 12, step=40), 'none', INK, 3.6))
    b.append(P(rr(8, 8, 944, 584, 12, step=40, j=1.3), 'none', INK, 1.2, opacity=.4))
    b.append(P(rr(16, 16, 928, 568, 8, step=40), 'none', GOLD, 2.2))
    b.append(P(rr(24, 24, 912, 552, 6, step=40, j=.5), 'none', VERM_D, 14))
    b.append(P(rr(24, 24, 912, 552, 6, step=40, j=.5), 'none', VERM, 9, opacity=.7))
    b.append(P(rr(32, 32, 896, 536, 4, step=40), 'none', GOLD, 1.8))
    b.append(P(rr(40, 40, 880, 520, 4, step=40), 'none', INK, 2.4))
    b.append(P(rr(44, 44, 872, 512, 4, step=40, j=.5), 'none', GOLD, 1))
    # dotted band ornaments
    for x in range(150, 811, 26):
        if 380 < x < 580:
            continue
        b.append(star4(x, 24, 5.2, GOLD_L, INK_D, .7, .38))
        b.append(star4(x, 576, 5.2, GOLD_L, INK_D, .7, .38))
    for y in range(150, 451, 26):
        b.append(star4(24, y, 5.2, GOLD_L, INK_D, .7, .38))
        b.append(star4(936, y, 5.2, GOLD_L, INK_D, .7, .38))
    b.append(mirror4(W, H, card_corner()))
    # top cartouche
    hexa = [(392, 28), (424, 6), (536, 6), (568, 28), (536, 50), (424, 50)]
    b.append(P(poly(hexa), PARCH_D, INK, 4))
    inner = [(402, 28), (428, 13), (532, 13), (558, 28), (532, 43), (428, 43)]
    b.append(P(poly(inner), 'none', GOLD, 1.8))
    b.append(diamond(414, 28, 6, 7, VERM, INK, 1.2))
    b.append(diamond(546, 28, 6, 7, VERM, INK, 1.2))
    b.append(lotus(480, 46, 44, 0, sw=1.9))
    b.append(paisley(448, 30, 20, -90, GOLD, INK, 1.2, TEAL))
    b.append(paisley(512, 30, 20, 90, GOLD, INK, 1.2, TEAL, flip=True))
    # bottom small cartouche
    b.append(G(diamond(480, 0, 40, 14, PARCH_D, INK, 3) + diamond(480, 0, 32, 9, 'none', GOLD, 1.4) +
               lotus(480, 6, 12, 180, sw=1.1), transform='translate(0,586)'))
    SLICES['card_frame.svg'] = {'margin': [170, 130, 170, 130], 'content_margin': [90, 90, 90, 90],
                                'note': 'ornate; use as a full-size TextureRect (centre transparent), 9-slice only if stretched'}
    return doc(W, H, b)


# ------------------------------------------------------------------ small ornaments
def divider():
    b = []
    for sgn in (1, -1):
        g = []
        g.append(P('M24,12Q90,8 172,12Q90,16 24,12Z', INK))
        g.append(P(hline(40, 7, 168, 8, .4), 'none', GOLD, 1.4))
        g.append(P(hline(40, 17, 168, 16, .4), 'none', GOLD, 1.4))
        g.append(diamond(180, 12, 5, 5, GOLD, INK, 1.1))
        g.append(C(190 - 2, 12, 0.01, 'none'))
        g.append(C(12, 12, 4, VERM, INK, 1.2))
        g.append(C(12, 12, 1.2, GOLD_L))
        g.append(spiral(28, 12, 5, 1.5, 1.2, GOLD))
        b.append(G(*g, transform='translate(200,0) scale(-1,1)' if sgn < 0 else None))
        b[-1] = b[-1] if sgn < 0 else G(*g, transform='translate(200,0)')
    b = []
    half = []
    half.append(P('M16,12Q80,7 168,12Q80,17 16,12Z', INK))
    half.append(P(hline(34, 6.5, 160, 8, .3), 'none', GOLD, 1.3))
    half.append(P(hline(34, 17.5, 160, 16, .3), 'none', GOLD, 1.3))
    half.append(diamond(176, 12, 5, 5.5, GOLD, INK, 1.1))
    half.append(C(176, 12, 1.4, VERM))
    half.append(C(10, 12, 3.6, VERM, INK, 1.1))
    for x in (60, 96, 132):
        half.append(C(x, 12, 1.8, GOLD_L, INK, .7))
    half = G(*half)
    b.append(G(half, transform='translate(200,0)'))
    b.append(G(half, transform='translate(200,0) scale(-1,1)'))
    b.append(C(200, 12, 12, PARCH, INK, 1.6, opacity=.0))
    b.append(lotus(200, 20, 18, 0, sw=1.3))
    b.append(diamond(200, 3, 3, 3, GOLD, INK, .8))
    return doc(400, 24, b)


def corner():
    b = []
    b.append(P('M6,90L6,18Q6,6 18,6L90,6', 'none', INK, 3.2))
    b.append(P('M13,90L13,22Q13,13 22,13L90,13', 'none', GOLD, 2))
    b.append(spiral(32, 62, 11, 1.7, 1.8, VERM, 90))
    b.append(spiral(62, 32, 11, 1.7, 1.8, VERM, 0, True))
    b.append(paisley(46, 46, 30, 135, GOLD, INK, 1.6, TEAL))
    b.append(lotus(18, 18, 30, 135, sw=1.8))
    b.append(feather(76, 22, 8, 90, 1))
    b.append(feather(22, 76, 8, 180, 1))
    for p in ((60, 24), (24, 60), (74, 12), (12, 74)):
        b.append(C(p[0], p[1], 2, GOLD_L, INK, .8))
    return doc(96, 96, b)


def title_mandala():
    cx = cy = 512
    b = []
    g = []
    # outer rings
    g.append(C(0, 0, 500, 'none', GOLD, 3.5))
    g.append(C(0, 0, 490, 'none', GOLD, 1.2))
    g.append(C(0, 0, 478, 'none', VERM, 2))
    g.append(ring_dots(96, 484, 2.4, GOLD))
    # scalloped temple ring
    g.append(ring_petals(48, 410, 470, 15, VERM, GOLD, 1.6, fill_opacity=.18))
    g.append(ring_petals(48, 440, 466, 5, GOLD, GOLD, 1, fill_opacity=.5, off=3.75))
    g.append(C(0, 0, 408, 'none', GOLD, 2.4))
    g.append(C(0, 0, 400, 'none', TEAL, 1.4))
    g.append(ring_dots(72, 404, 2, GOLD))
    # big outer lotus: 16 petals + 16 offset
    g.append(ring_petals(16, 310, 395, 30, TEAL, TEAL, 1.8, fill_opacity=.15, off=11.25))
    g.append(ring_petals(16, 300, 372, 22, 'none', GOLD, 1.4, off=11.25))
    g.append(ring_petals(16, 300, 398, 40, VERM, VERM, 2.2, fill_opacity=.12))
    g.append(ring_petals(16, 312, 380, 22, 'none', GOLD, 1.5))
    g.append(ring_dots(16, 388, 5, GOLD))
    g.append(ring_dots(16, 388, 2, VERM))
    # paisley ring
    for i in range(24):
        a = i * 15
        g.append(paisley(0, 0, 0.001, 0, 'none', 'none', 0, None) if False else
                 G(paisley(0, -250, 52, 0, 'none', GOLD, 1.8, TEAL), transform='rotate(%s)' % f(a)))
    g.append(C(0, 0, 305, 'none', GOLD, 3))
    g.append(C(0, 0, 296, 'none', VERM, 1.2))
    g.append(ring_dots(48, 300, 1.8, GOLD))
    g.append(C(0, 0, 214, 'none', GOLD, 2))
    g.append(C(0, 0, 208, 'none', VERM, 1.2))
    # jaali dots ring
    g.append(ring_dots(32, 222, 4.2, TEAL, GOLD, 1.2))
    # inner lotus layers
    g.append(ring_petals(8, 90, 205, 46, GOLD, GOLD, 2.4, fill_opacity=.14, off=22.5))
    g.append(ring_petals(8, 96, 190, 34, 'none', VERM, 1.6, off=22.5))
    g.append(ring_petals(8, 80, 200, 52, TEAL, TEAL, 2.4, fill_opacity=.16))
    g.append(ring_petals(8, 86, 180, 28, 'none', GOLD, 1.4))
    g.append(ring_petals(16, 70, 136, 18, VERM, GOLD, 1.5, fill_opacity=.25, off=11.25))
    g.append(ring_petals(8, 40, 126, 28, GOLD, GOLD, 1.6, fill_opacity=.3))
    g.append(C(0, 0, 76, 'none', GOLD, 2.4))
    g.append(ring_dots(16, 66, 3, GOLD_L, VERM, 1))
    g.append(ring_petals(12, 20, 60, 14, TEAL, GOLD, 1.4, fill_opacity=.3, off=7.5))
    g.append(ring_petals(8, 10, 40, 12, VERM, GOLD_L, 1.4, fill_opacity=.5))
    g.append(C(0, 0, 18, GOLD, GOLD_L, 2, fill_opacity=.7))
    g.append(C(0, 0, 9, VERM))
    g.append(C(0, 0, 3.5, GOLD_L))
    # leaf-green leaves between big petals
    g.append(ring_petals(16, 395, 440, 7, LEAF, LEAF_D, 1, fill_opacity=.6, off=11.25))
    # cardinal lotus buds on the outer ring
    for a in (0, 90, 180, 270):
        g.append(G(lotus(0, -455, 36, 0, ('#d8837c', '#eaa59b', '#f7d2c4'), sw=1.8, base=False), transform='rotate(%s)' % a))
    b.append(G(*g, transform=TR(cx, cy)))
    return doc(1024, 1024, b)


def badge():
    b = []
    cx = cy = 48
    for i in range(16):
        a = math.radians(i * 22.5)
        b.append(C(cx + 40 * math.cos(a), cy + 40 * math.sin(a), 7, GOLD, INK, 2))
    b.append(C(cx, cy, 41, GOLD, INK, 2.4))
    b.append(C(cx, cy, 34, GOLD_L, INK, 1.4))
    b.append(C(cx, cy, 31.5, PARCH, INK, 2))
    b.append(C(cx, cy, 28, 'none', TEAL, 2.4))
    b.append(C(cx, cy, 25.5, 'none', GOLD, .9))
    b.append(P(smooth([(cx - 24 * math.cos(math.radians(a)), cy - 24 * math.sin(math.radians(a)))
                       for a in range(20, 160, 14)], False), 'none', '#ffffff', 2, opacity=.45))
    for i in range(16):
        a = math.radians(i * 22.5)
        b.append(C(cx + 40 * math.cos(a), cy + 40 * math.sin(a), 1.6, VERM if i % 2 else PARCH_L))
    return doc(96, 96, b)


def tag():
    b = []
    pts = [(5, 7), (155, 7), (146, 24), (155, 41), (5, 41), (14, 24)]
    b.append(P(poly(pts), VERM, INK, 3.4))
    b.append(P(poly([(7, 9), (153, 9), (145, 14), (15, 14)]), '#ffffff', None, None, opacity=.16))
    b.append(P(poly([(24, 12), (136, 12), (136, 36), (24, 36)]), 'none', GOLD, 1.5))
    b.append(P(poly([(8, 40), (152, 40), (153, 36), (9, 36)]), INK_D, None, None, opacity=.18))
    for x in (17, 143):
        b.append(diamond(x, 24, 3.5, 4.5, GOLD, INK, .9) if x < 80 else diamond(x - 6, 24, 3.5, 4.5, GOLD, INK, .9))
    SLICES['tag.svg'] = {'margin': [30, 12, 30, 12], 'content_margin': [32, 6, 32, 6]}
    return doc(160, 48, b)


# ------------------------------------------------------------------ touch controls
def joystick_base():
    g = radgrad('jb', 128, 128, 124, [(0, '#5a4440', .7), (.7, '#3a2a28', .62), (1, '#241816', .7)])
    b = [C(128, 128, 122, 'url(#jb)', INK_D, 4)]
    b.append(C(128, 128, 114, 'none', GOLD, 3.6, opacity=.85))
    b.append(C(128, 128, 104, 'none', GOLD, 1.3, opacity=.6))
    b.append(C(128, 128, 62, 'none', GOLD, 1.3, opacity=.4))
    b.append(G(ring_petals(8, 14, 62, 17, GOLD, GOLD, 1.3, fill_opacity=.1, opacity=.5), transform=TR(128, 128)))
    b.append(G(ring_petals(8, 14, 50, 10, 'none', GOLD_L, 1, off=22.5, opacity=.4), transform=TR(128, 128)))
    for a in (0, 90, 180, 270):
        b.append(G(P('M0,-96L10,-82L-10,-82Z', GOLD, INK_D, 1.6, opacity=.88), transform=TR(128, 128, a)))
    b.append(G(ring_dots(24, 109, 1.6, GOLD_L, None, None, 7.5, opacity=.7), transform=TR(128, 128)))
    return doc(256, 256, b, g)


def joystick_knob():
    g = radgrad('kn', 50, 46, 70, [(0, '#f0d28e'), (.55, GOLD), (1, '#8d6322')])
    b = [C(64, 64, 58, 'url(#kn)', INK, 4.5)]
    b.append(C(64, 64, 50, 'none', INK, 1.2, opacity=.45))
    b.append(C(64, 64, 46, 'none', GOLD_L, 1.2, opacity=.7))
    b.append(G(ring_petals(8, 6, 32, 11, VERM, INK, 1.4, fill_opacity=.85), transform=TR(64, 64)))
    b.append(G(ring_petals(8, 5, 20, 7, GOLD_L, INK, 1.1, off=22.5), transform=TR(64, 64)))
    b.append(C(64, 64, 5, TEAL, INK, 1.3))
    b.append(P(smooth([(64 + 52 * math.cos(math.radians(a)), 64 + 52 * math.sin(math.radians(a))) for a in range(200, 281, 15)],
                      False), 'none', '#ffffff', 3.5, opacity=.5))
    return doc(128, 128, b, g)


def action_button():
    g = radgrad('ab', 64, 56, 100, [(0, '#d9644a'), (.6, VERM), (1, VERM_D)])
    b = [C(80, 80, 76, 'url(#ab)', INK, 4.5)]
    b.append(C(80, 80, 68, 'none', GOLD, 4))
    b.append(C(80, 80, 63, 'none', INK, 1.2, opacity=.55))
    b.append(G(ring_dots(28, 57, 1.9, GOLD_L, INK, .5), transform=TR(80, 80)))
    b.append(G(ring_petals(8, 10, 44, 13, 'none', GOLD_L, 1.2, opacity=.3), transform=TR(80, 80)))
    b.append(P(smooth([(80 + 70 * math.cos(math.radians(a)), 80 + 70 * math.sin(math.radians(a))) for a in range(205, 281, 12)],
                      False), 'none', '#ffffff', 4, opacity=.4))
    return doc(160, 160, b, g)


def next_arrow():
    b = []
    b.append(P('M12,6Q32,3 52,6Q43,17 32,28Q21,17 12,6Z', VERM, INK, 3.2))
    b.append(P('M20,8Q32,6.5 44,8Q38,15 32,22Q26,15 20,8Z', GOLD, None, None))
    b.append(P('M20,8Q32,6.5 44,8', 'none', '#ffffff', 1.4, opacity=.5))
    return doc(64, 32, b)


def bar_frame():
    b = []
    b.append(P(rr(3, 4, 250, 24, 11, step=30), PARCH_D))
    b.append(P(rr(20, 8, 216, 16, 6, step=30, j=.3), '#4a3330', None, None, opacity=.62))
    b.append(P(hline(24, 9, 232, 9, .3), 'none', INK_D, 2.4, opacity=.45))
    b.append(P(rr(3, 4, 250, 24, 11, step=30), 'none', INK, 3))
    b.append(P(rr(20, 7.5, 216, 17, 6, step=30, j=.3), 'none', INK, 1.6))
    b.append(P(rr(7, 8, 242, 16, 7, step=30, j=.3), 'none', GOLD, 1.2, opacity=.9))
    for x in (13, 243):
        b.append(C(x, 16, 9.5, GOLD, INK, 2.4))
        b.append(star4(x, 16, 6.3, VERM, INK, 1, .4))
        b.append(C(x, 16, 1.5, GOLD_L))
    return doc(256, 32, b)


def bar_fill():
    g = lingrad('bf', 0, 8, 0, 24, [(0, '#b9cf6a'), (.5, LEAF), (1, '#4f6a28')])
    b = [P(rr(20, 8, 216, 16, 6, step=30, j=.3), 'url(#bf)')]
    b.append(P(hline(24, 11.5, 232, 11.5, .3), 'none', '#ffffff', 2.4, opacity=.4))
    for x in range(30, 236, 16):
        b.append(P('M%s,13Q%s,16 %s,19' % (x, x + 3, x), 'none', LEAF_D, 1, opacity=.35))
    return doc(256, 32, b, g)


def paper_grain():
    b = []
    S = 256

    def wrapped(fn, x, y, m=18):
        out = []
        for dx in (-S, 0, S):
            for dy in (-S, 0, S):
                if abs(dx) and not (x < m if dx > 0 else x > S - m):
                    continue
                if abs(dy) and not (y < m if dy > 0 else y > S - m):
                    continue
                out.append(G(fn(), transform='translate(%d,%d)' % (dx, dy)) if (dx or dy) else fn())
        return ''.join(out)
    for _ in range(170):
        x, y = R.uniform(0, S), R.uniform(0, S)
        a = R.uniform(0, 6.28)
        l = R.uniform(5, 16)
        col = INK if R.random() < .6 else '#ffffff'
        op = R.uniform(.03, .08) if col == INK else R.uniform(.07, .16)
        w = R.uniform(.5, .9)

        def fn(x=x, y=y, a=a, l=l, col=col, op=op, w=w):
            c = R.uniform(-.4, .4) * l
            return P('M%s,%sQ%s,%s %s,%s' % (f(x), f(y), f(x + l / 2 * math.cos(a) - c * math.sin(a)),
                                              f(y + l / 2 * math.sin(a) + c * math.cos(a)), f(x + l * math.cos(a)),
                                              f(y + l * math.sin(a))), 'none', col, w, opacity=op)
        b.append(wrapped(fn, x, y))
    for _ in range(90):
        x, y = R.uniform(0, S), R.uniform(0, S)
        col = R.choice([INK, INK, GOLD_D, VERM_D])
        r = R.uniform(.4, 1.3)
        op = R.uniform(.04, .12)
        b.append(wrapped(lambda x=x, y=y, col=col, r=r, op=op: C(x, y, r, col, opacity=op), x, y, 3))
    return doc(256, 256, b)


def build_all():
    out = {}

    def mk(name, fn, *a):
        R.seed(name)
        out[name] = fn(*a)
    mk('panel_parchment.svg', panel_parchment)
    mk('panel_dark.svg', panel_dark)
    mk('dialogue_box.svg', dialogue_box)
    mk('nameplate.svg', nameplate)
    for s in 'nhpd':
        mk('button%s.svg' % {'n': '', 'h': '_hover', 'p': '_pressed', 'd': '_disabled'}[s], button, s)
    mk('choice_row.svg', choice_row, False)
    mk('choice_row_hover.svg', choice_row, True)
    mk('card_frame.svg', card_frame)
    mk('divider.svg', divider)
    mk('corner.svg', corner)
    mk('title_mandala.svg', title_mandala)
    mk('badge.svg', badge)
    mk('tag.svg', tag)
    mk('joystick_base.svg', joystick_base)
    mk('joystick_knob.svg', joystick_knob)
    mk('action_button.svg', action_button)
    mk('next_arrow.svg', next_arrow)
    mk('bar_frame.svg', bar_frame)
    mk('bar_fill.svg', bar_fill)
    mk('paper_grain.svg', paper_grain)
    return out
