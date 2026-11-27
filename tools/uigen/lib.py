"""Tiny SVG toolkit for the Krsna Leela UI generator (stdlib only, ThorVG-safe output)."""
import math
import random

INK = '#3b2622'
INK_D = '#1d1311'
PARCH = '#e9d3bf'
PARCH_D = '#d9bca3'
PARCH_L = '#f4e6d4'
PINK = '#e6c6b8'
GOLD = '#c8963e'
GOLD_L = '#e6c274'
GOLD_D = '#9a6d24'
VERM = '#b8452e'
VERM_D = '#8f3523'
TEAL = '#2f6f73'
TEAL_D = '#1f4d52'
LEAF = '#6f8b3a'
LEAF_D = '#4f6a28'
WOOD = '#3a2a28'
WOOD2 = '#5a4440'
CREAM = '#f3e7cf'
LOT_O = '#d8837c'
LOT_M = '#eaa59b'
LOT_I = '#f7d2c4'

R = random.Random(1)


def f(v):
    s = ('%.2f' % v).rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def E(tag, *kids, **a):
    at = ''.join(' %s="%s"' % (k.rstrip('_').replace('_', '-'), f(v) if isinstance(v, (int, float)) else v)
                 for k, v in a.items() if v is not None)
    if kids:
        return '<%s%s>%s</%s>' % (tag, at, ''.join(kids), tag)
    return '<%s%s/>' % (tag, at)


def P(d, fill='none', stroke=None, sw=None, **kw):
    fo = kw.pop('fill_opacity', None)
    if fo is not None:  # ThorVG ignores fill-opacity: split into a faint fill + stroke
        a = E('path', d=d, fill=fill, opacity=fo * kw.get('opacity', 1), **{k: v for k, v in kw.items() if k == 'transform'})
        return a + P(d, 'none', stroke, sw, **kw) if stroke else a
    if stroke:
        kw.setdefault('stroke_linejoin', 'round')
        kw.setdefault('stroke_linecap', 'round')
    return E('path', d=d, fill=fill, stroke=stroke, stroke_width=sw if stroke else None, **kw)


def C(cx, cy, r, fill='none', stroke=None, sw=None, **kw):
    fo = kw.pop('fill_opacity', None)
    if fo is not None:
        return E('circle', cx=cx, cy=cy, r=r, fill=fill, opacity=fo) + C(cx, cy, r, 'none', stroke, sw, **kw)
    return E('circle', cx=cx, cy=cy, r=r, fill=fill, stroke=stroke, stroke_width=sw if stroke else None, **kw)


def EL(cx, cy, rx, ry, fill='none', stroke=None, sw=None, **kw):
    return E('ellipse', cx=cx, cy=cy, rx=rx, ry=ry, fill=fill, stroke=stroke, stroke_width=sw if stroke else None, **kw)


def G(*kids, **kw):
    return E('g', *kids, **kw)


def TR(x=0, y=0, rot=0, s=1, sy=None):
    t = 'translate(%s,%s)' % (f(x), f(y))
    if rot:
        t += ' rotate(%s)' % f(rot)
    if s != 1 or sy is not None:
        t += ' scale(%s,%s)' % (f(s), f(s if sy is None else sy))
    return t


def doc(w, h, body, grads=''):
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">'
            % (w, h, w, h) + grads + ''.join(body) + '</svg>\n')


def lingrad(id_, x1, y1, x2, y2, stops):
    return E('linearGradient', *[E('stop', offset=o, stop_color=c, stop_opacity=op) for o, c, op in
                                 [(s + (1,))[:3] for s in stops]],
             id=id_, x1=x1, y1=y1, x2=x2, y2=y2, gradientUnits='userSpaceOnUse')


def radgrad(id_, cx, cy, r, stops, fx=None, fy=None):
    return E('radialGradient', *[E('stop', offset=o, stop_color=c, stop_opacity=op) for o, c, op in
                                 [(s + (1,))[:3] for s in stops]],
             id=id_, cx=cx, cy=cy, r=r, fx=fx, fy=fy, gradientUnits='userSpaceOnUse')


# ---------------------------------------------------------------- geometry
def smooth(pts, closed=True, t=1.0):
    n = len(pts)

    def p(i):
        return pts[i % n] if closed else pts[max(0, min(n - 1, i))]
    d = 'M%s,%s' % (f(pts[0][0]), f(pts[0][1]))
    for i in range(n if closed else n - 1):
        p0, p1, p2, p3 = p(i - 1), p(i), p(i + 1), p(i + 2)
        k = t / 6.0
        d += 'C%s,%s %s,%s %s,%s' % (f(p1[0] + (p2[0] - p0[0]) * k), f(p1[1] + (p2[1] - p0[1]) * k),
                                     f(p2[0] - (p3[0] - p1[0]) * k), f(p2[1] - (p3[1] - p1[1]) * k),
                                     f(p2[0]), f(p2[1]))
    return d + ('Z' if closed else '')


def poly(pts, closed=True):
    d = 'M' + 'L'.join('%s,%s' % (f(x), f(y)) for x, y in pts)
    return d + ('Z' if closed else '')


def jit(pts, a):
    return [(x + R.uniform(-a, a), y + R.uniform(-a, a)) for x, y in pts]


def subdiv(a, b, step):
    n = max(1, int(round(math.hypot(b[0] - a[0], b[1] - a[1]) / step)))
    return [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]


def rr_pts(x, y, w, h, r, step=16, j=0.7, k=4):
    def arc(cx, cy, a0, a1):
        return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / k)),
                 cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / k))) for i in range(k + 1)]
    pts = []
    pts += arc(x + r, y + r, 180, 270)
    pts += subdiv((x + r, y), (x + w - r, y), step)[1:]
    pts += arc(x + w - r, y + r, 270, 360)
    pts += subdiv((x + w, y + r), (x + w, y + h - r), step)[1:]
    pts += arc(x + w - r, y + h - r, 0, 90)
    pts += subdiv((x + w - r, y + h), (x + r, y + h), step)[1:]
    pts += arc(x + r, y + h - r, 90, 180)
    pts += subdiv((x, y + h - r), (x, y + r), step)[1:]
    return jit(pts, j)


def rr(x, y, w, h, r, step=16, j=0.7):
    """hand-drawn rounded-rect path data"""
    return smooth(rr_pts(x, y, w, h, r, step, j))


def hline(x0, y0, x1, y1, j=0.5, step=18):
    pts = subdiv((x0, y0), (x1, y1), step) + [(x1, y1)]
    pts = [pts[0]] + jit(pts[1:-1], j) + [pts[-1]]
    return smooth(pts, closed=False)


def inkrect(x, y, w, h, r, fill='none', sw=3, stroke=INK, step=16, j=0.7, twin=True, **kw):
    """filled hand-inked rounded rect, with a faint second pen pass."""
    out = [P(rr(x, y, w, h, r, step, j), fill, stroke, sw, **kw)]
    if twin and stroke:
        out.append(P(rr(x, y, w, h, r, step, j + 0.4), 'none', stroke, max(0.8, sw * 0.4), opacity=0.45))
    return ''.join(out)


def clip_line(x0, y0, x1, y1, rx0, ry0, rx1, ry1):
    dx, dy = x1 - x0, y1 - y0
    t0, t1 = 0.0, 1.0
    for p, q in ((-dx, x0 - rx0), (dx, rx1 - x0), (-dy, y0 - ry0), (dy, ry1 - y0)):
        if p == 0:
            if q < 0:
                return None
        else:
            t = q / p
            if p < 0:
                t0 = max(t0, t)
            else:
                t1 = min(t1, t)
    if t0 >= t1:
        return None
    return (x0 + dx * t0, y0 + dy * t0, x0 + dx * t1, y0 + dy * t1)


def lattice(x0, y0, x1, y1, step, stroke, sw, op=None):
    """diamond jaali lattice clipped to a rect"""
    d = ''
    W = x1 - x0
    k = int((W + (y1 - y0)) / step) + 2
    for i in range(-k, k):
        c = i * step
        s1 = clip_line(x0 - 5, y0 + c - 5, x1 + 5, y0 + c + W + 5, x0, y0, x1, y1)
        s2 = clip_line(x0 - 5, y0 + c + W + 5, x1 + 5, y0 + c - 5, x0, y0, x1, y1)
        for s in (s1, s2):
            if s:
                d += 'M%s,%sL%s,%s' % tuple(f(v) for v in s)
    return P(d, 'none', stroke, sw, opacity=op)


# ---------------------------------------------------------------- motifs
def lotus(cx, cy, L, rot=0, cols=None, sw=None, base=True, rib=True):
    cols = cols or (LOT_O, LOT_M, LOT_I)
    sw = sw if sw is not None else max(0.9, L * 0.065)
    out = []

    def pet(ang, l, fill, ribs=False):
        W = l * 0.36
        j = lambda: R.uniform(-.025, .025) * l
        d = ('M0,0C%s,%s %s,%s 0,%sC%s,%s %s,%s 0,0Z' %
             (f(-W * 1.15 + j()), f(-.22 * l), f(-W * .85 + j()), f(-.72 * l), f(-l + j() * .5),
              f(W * .85 + j()), f(-.72 * l), f(W * 1.15 + j()), f(-.22 * l)))
        s = P(d, fill, INK, sw)
        if ribs:
            s += P('M0,%sQ%s,%s 0,%s' % (f(-.14 * l), f(l * .04), f(-.5 * l), f(-.8 * l)), 'none', VERM, sw * .7, opacity=.5)
        return G(s, transform='rotate(%s)' % f(ang))
    out.append(pet(-64, L * .8, cols[0]))
    out.append(pet(64, L * .8, cols[0]))
    out.append(pet(-32, L * .93, cols[1]))
    out.append(pet(32, L * .93, cols[1]))
    out.append(pet(0, L, cols[2], rib))
    if base:
        out.append(EL(0, 0, L * .2, L * .07, LEAF, INK, sw * .8))
    return G(*out, transform=TR(cx, cy, rot))


def eye(cx, cy, rx, ry, sw=1.5):
    return ''.join([
        EL(cx, cy, rx, ry, LEAF, INK, sw),
        EL(cx, cy, rx * .78, ry * .8, GOLD),
        EL(cx, cy, rx * .6, ry * .62, TEAL),
        EL(cx, cy, rx * .38, ry * .4, '#1d4a52'),
        EL(cx, cy + ry * .04, rx * .17, ry * .2, INK),
        EL(cx - rx * .12, cy - ry * .16, rx * .09, ry * .09, GOLD_L),
    ])


def feather(cx, cy, u, rot=0, sw=1.6, stem=2.2):
    """peacock feather; eye centre at (cx,cy), tail pointing +y before rotation, size unit u"""
    out = []
    # stem
    sp = [(0, .6 * u), (u * .05, 1.3 * u), (-u * .03, stem * u)]
    out.append(P(smooth(sp, False), 'none', INK, sw * 2.6))
    out.append(P(smooth(sp, False), 'none', GOLD_L, sw * 1.1))
    # side barbs along the stem
    for i in range(5):
        y = (1.35 + i * .2) * u
        l = u * (.5 - i * .06)
        out.append(P('M0,%sQ%s,%s %s,%s' % (f(y), f(-l * .5), f(y - l * .1), f(-l), f(y - l * .55)), 'none', LEAF_D, sw * .8))
        out.append(P('M0,%sQ%s,%s %s,%s' % (f(y), f(l * .5), f(y - l * .1), f(l), f(y - l * .55)), 'none', LEAF_D, sw * .8))
    vane = [(0, -1.5 * u), (.5 * u, -1.05 * u), (.72 * u, -.2 * u), (.55 * u, .7 * u), (.1 * u, 1.25 * u),
            (-.1 * u, 1.25 * u), (-.55 * u, .7 * u), (-.72 * u, -.2 * u), (-.5 * u, -1.05 * u)]
    out.append(P(smooth(vane), LEAF, INK, sw))
    # barb strokes
    for i in range(7):
        a = i / 6.0
        y = (-.9 + a * 1.9) * u
        w = (.5 + .2 * math.sin(a * 3.14)) * u
        out.append(P('M%s,%sL%s,%s' % (f(-w), f(y + .12 * u), f(-w * .78), f(y)), 'none', LEAF_D, sw * .6, opacity=.7))
        out.append(P('M%s,%sL%s,%s' % (f(w), f(y + .12 * u), f(w * .78), f(y)), 'none', LEAF_D, sw * .6, opacity=.7))
    out.append(eye(0, -.05 * u, .42 * u, .56 * u, sw))
    return G(*out, transform=TR(cx, cy, rot))


def paisley(cx, cy, L, rot=0, fill=GOLD, stroke=INK, sw=1.5, inner=VERM, flip=False):
    """mango / kairi: bulb at origin, tip curling up-right"""
    k = L
    v = [.42, -.45, .42, -.5, -.1, -.3, -.55, -.1, -.95, .25, -1.1, .5, -1.2, .3, -.8, .5, -.5, .5, -.05, .5, .25, .3, .42, 0, .42]
    v = [f(x * k) for x in v]
    d0 = 'M0,%sC%s,%s %s,%s %s,%sC%s,%s %s,%s %s,%sC%s,%s %s,%s %s,%sC%s,%s %s,%s %s,%sZ' % tuple(v)
    out = [P(d0, fill, stroke, sw)]
    if inner:
        out.append(P(d0, 'none', inner, sw * .9, transform='translate(0,%s) scale(.58)' % f(.16 * k)))
        out.append(C(0, .08 * k, .08 * k, inner))
    return G(*out, transform=TR(cx, cy, rot, -1 if flip else 1, 1))


def kadamba(cx, cy, r, sw=1.6, n=46, fill=GOLD_L):
    out = [C(cx, cy, r, fill, INK, sw)]
    for i in range(n):
        rr_ = r * .86 * math.sqrt((i + .5) / n)
        a = i * 2.39996
        x, y = cx + rr_ * math.cos(a), cy + rr_ * math.sin(a)
        out.append(C(x, y, r * .1, '#fff3c4', '#b5802c', max(.5, sw * .35)))
    return ''.join(out)


def star4(cx, cy, r, fill=GOLD, stroke=INK, sw=1.2, k=.32):
    pts = []
    for i in range(8):
        a = math.radians(i * 45 - 90)
        rad = r if i % 2 == 0 else r * k
        pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    return P(poly(pts), fill, stroke, sw)


def diamond(cx, cy, rx, ry, fill=GOLD, stroke=INK, sw=1.2):
    return P(poly([(cx, cy - ry), (cx + rx, cy), (cx, cy + ry), (cx - rx, cy)]), fill, stroke, sw)


def spiral(cx, cy, r0, turns=1.6, sw=1.5, stroke=GOLD, rot=0, flip=False):
    pts = []
    n = int(turns * 12)
    for i in range(n + 1):
        t = i / n
        a = t * turns * 2 * math.pi
        rad = r0 * (1 - t * .85)
        pts.append((rad * math.cos(a), rad * math.sin(a)))
    return P(smooth(pts, False), 'none', stroke, sw, transform=TR(cx, cy, rot, -1 if flip else 1, 1))


def petal_d(r0, r1, w):
    """petal pointing up from radius r0 to r1 (centred on origin)"""
    L = r1 - r0
    return ('M0,%sC%s,%s %s,%s 0,%sC%s,%s %s,%s 0,%sZ' %
            (f(-r0), f(-w * 1.1), f(-r0 - L * .25), f(-w * .75), f(-r0 - L * .8), f(-r1),
             f(w * .75), f(-r0 - L * .8), f(w * 1.1), f(-r0 - L * .25), f(-r0)))


def ring_petals(n, r0, r1, w, fill='none', stroke=GOLD, sw=1.5, off=0, **kw):
    return ''.join(P(petal_d(r0, r1, w), fill, stroke, sw, transform='rotate(%s)' % f(off + i * 360.0 / n), **kw)
                   for i in range(n))


def ring_dots(n, r, dr, fill=GOLD, stroke=None, sw=None, off=0, **kw):
    return ''.join(C(r * math.cos(math.radians(off + i * 360.0 / n)), r * math.sin(math.radians(off + i * 360.0 / n)),
                     dr, fill, stroke, sw, **kw) for i in range(n))


# ---------------------------------------------------------------- icon helpers
def tube(pts, w, fill, sw=3.6, closed=False, t=1.0, straight=False):
    """a stroked line with ink outline"""
    d = poly(pts, closed) if straight else smooth(pts, closed, t)
    return P(d, 'none', INK, w + 2 * sw) + P(d, 'none', fill, w)


def hl(pts, w=3.5, op=.38, col='#ffffff', closed=False):
    return P(smooth(pts, closed), 'none', col, w, opacity=op)


def sh(pts, w=6, op=.16, col=INK_D, closed=False):
    return P(smooth(pts, closed), 'none', col, w, opacity=op)


def symm(left, cx):
    """left half (top->bottom) -> full closed point list, mirrored about x=cx"""
    right = [(2 * cx - x, y) for x, y in reversed(left)]
    return left + right


def blob(pts, fill, sw=4, closed=True, t=1.0):
    return P(smooth(pts, closed, t), fill, INK, sw)


def gloss(cx, cy, rx, ry, op=.4, rot=0):
    return EL(cx, cy, rx, ry, '#ffffff', None, None, opacity=op, transform=TR(0, 0) if not rot else
              'rotate(%s %s %s)' % (f(rot), f(cx), f(cy)))
