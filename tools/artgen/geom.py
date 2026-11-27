"""Vector drawing kit: smooth paths, sampling, clipping, SVG emission.

Everything is drawn in *character space* (origin at the ground between the
feet, +y down, 1 unit = 1 px at scale 1).  A Part collects elements and, when
emitted, computes its own canvas from the bounding box so pivots/positions can
be derived from global joint points.
"""
import math

INK = "#4a2c2a"


PREC = [1]


def fmt(v):
    if PREC[0] == 0:
        s = str(int(round(v)))
        return "0" if s == "-0" else s
    s = f"{v:.1f}"
    if s.endswith(".0"):
        s = s[:-2]
    if s == "-0":
        s = "0"
    return s


# ----------------------------------------------------------------- vectors
def add(a, b):
    return (a[0] + b[0], a[1] + b[1])


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1])


def mul(a, k):
    return (a[0] * k, a[1] * k)


def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def length(a):
    return math.hypot(a[0], a[1])


def norm(a):
    l = length(a) or 1e-9
    return (a[0] / l, a[1] / l)


def perp(a):
    return (-a[1], a[0])


def rot(p, ang, c=(0, 0)):
    ca, sa = math.cos(ang), math.sin(ang)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * ca - y * sa, c[1] + x * sa + y * ca)


def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


class Aff:
    """Affine map: x' = a x + b y + e ; y' = c x + d y + f"""

    def __init__(self, a=1, b=0, c=0, d=1, e=0, f=0):
        self.m = (a, b, c, d, e, f)

    def __call__(self, p):
        a, b, c, d, e, f = self.m
        return (a * p[0] + b * p[1] + e, c * p[0] + d * p[1] + f)

    def then(self, o):  # apply self, then o
        a, b, c, d, e, f = self.m
        A, B, C, D, E, F = o.m
        return Aff(A * a + B * c, A * b + B * d, C * a + D * c, C * b + D * d,
                   A * e + B * f + E, C * e + D * f + F)

    @property
    def scale(self):
        a, b, c, d, _, _ = self.m
        return math.sqrt(abs(a * d - b * c))

    @staticmethod
    def T(x, y):
        return Aff(e=x, f=y)

    @staticmethod
    def S(sx, sy=None):
        return Aff(a=sx, d=sx if sy is None else sy)

    @staticmethod
    def R(ang, c=(0, 0)):
        ca, sa = math.cos(ang), math.sin(ang)
        cx, cy = c
        return Aff(ca, -sa, sa, ca, cx - ca * cx + sa * cy, cy - sa * cx - ca * cy)


def frame(origin, scale=1.0, angle=0.0, flip=False):
    """local -> global: scale (mirror x), rotate, translate."""
    s = Aff.S(-scale if flip else scale, scale)
    return s.then(Aff.R(angle)).then(Aff.T(*origin))


# ------------------------------------------------------------------- paths
class Path:
    """Subpaths of absolute segments.  seg = ('L', p) | ('C', c1, c2, p)."""

    def __init__(self):
        self.subs = []  # [start, [segs], closed]

    def M(self, p):
        self.subs.append([tuple(p), [], False])
        return self

    def L(self, p):
        self.subs[-1][1].append(("L", tuple(p)))
        return self

    def C(self, c1, c2, p):
        self.subs[-1][1].append(("C", tuple(c1), tuple(c2), tuple(p)))
        return self

    def Z(self):
        self.subs[-1][2] = True
        return self

    def extend(self, other):
        self.subs.extend([[s[0], list(s[1]), s[2]] for s in other.subs])
        return self

    def points(self):
        for st, segs, _ in self.subs:
            yield st
            for s in segs:
                for p in s[1:]:
                    yield p

    def map(self, fn):
        n = Path()
        for st, segs, cl in self.subs:
            n.subs.append([fn(st), [(s[0],) + tuple(fn(p) for p in s[1:]) for s in segs], cl])
        return n

    def bbox(self):
        xs, ys = [], []
        for p in self.points():
            xs.append(p[0])
            ys.append(p[1])
        if not xs:
            return None
        return (min(xs), min(ys), max(xs), max(ys))

    def d(self, ox=0.0, oy=0.0):
        out = []
        for st, segs, cl in self.subs:
            out.append("M" + fmt(st[0] - ox) + " " + fmt(st[1] - oy))
            last = None
            for s in segs:
                k = s[0]
                pts = " ".join(fmt(p[0] - ox) + " " + fmt(p[1] - oy) for p in s[1:])
                if k == last:
                    out.append(" " + pts)
                else:
                    out.append(k + pts)
                last = k
            if cl:
                out.append("Z")
        return "".join(out)

    def polys(self, n=8):
        """Sample every subpath into a polyline/polygon."""
        res = []
        for st, segs, cl in self.subs:
            pts = [st]
            cur = st
            for s in segs:
                if s[0] == "L":
                    pts.append(s[1])
                    cur = s[1]
                else:
                    c1, c2, p = s[1], s[2], s[3]
                    for i in range(1, n + 1):
                        t = i / n
                        pts.append(bez(cur, c1, c2, p, t))
                    cur = p
            res.append(pts)
        return res

    def poly(self, n=8):
        return self.polys(n)[0]


def bez(p0, p1, p2, p3, t):
    u = 1 - t
    a, b, c, d = u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t
    return (a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
            a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1])


def _pt(p):
    return (p[0], p[1])


def _sharp(p):
    return len(p) > 2 and p[2] == "s"


def smooth(pts, closed=True, k=1.0):
    """Catmull-Rom through pts -> cubic Bezier Path.  A point (x, y, 's') is a corner."""
    pts = list(pts)
    n = len(pts)
    path = Path().M(_pt(pts[0]))
    if n < 2:
        return path
    if n == 2:
        path.L(_pt(pts[1]))
        return path.Z() if closed else path

    def tangent(i):
        if _sharp(pts[i]):
            return (0.0, 0.0)
        if closed:
            a, b = pts[(i - 1) % n], pts[(i + 1) % n]
        else:
            a = pts[max(i - 1, 0)]
            b = pts[min(i + 1, n - 1)]
            if i == 0 or i == n - 1:
                return mul(sub(_pt(b), _pt(a)), k / 3.0)
        return mul(sub(_pt(b), _pt(a)), k / 6.0)

    rng = range(n) if closed else range(n - 1)
    for i in rng:
        j = (i + 1) % n
        p0, p1 = _pt(pts[i]), _pt(pts[j])
        t0, t1 = tangent(i), tangent(j)
        path.C(add(p0, t0), sub(p1, t1), p1)
    if closed:
        path.Z()
    return path


def polyline(pts, closed=True):
    p = Path().M(_pt(pts[0]))
    for q in pts[1:]:
        p.L(_pt(q))
    if closed:
        p.Z()
    return p


def ellipse_pts(c, rx, ry, n=24, ang=0.0, a0=0.0, a1=2 * math.pi):
    out = []
    for i in range(n):
        t = a0 + (a1 - a0) * i / (n if (a1 - a0) >= 2 * math.pi - 1e-6 else n - 1)
        p = (c[0] + rx * math.cos(t), c[1] + ry * math.sin(t))
        out.append(rot(p, ang, c) if ang else p)
    return out


def ellipse(c, rx, ry=None, ang=0.0):
    ry = rx if ry is None else ry
    kk = 0.5522847498
    cx, cy = c
    P = [(cx + rx, cy), (cx, cy + ry), (cx - rx, cy), (cx, cy - ry)]
    Cs = [((cx + rx, cy + ry * kk), (cx + rx * kk, cy + ry)),
          ((cx - rx * kk, cy + ry), (cx - rx, cy + ry * kk)),
          ((cx - rx, cy - ry * kk), (cx - rx * kk, cy - ry)),
          ((cx + rx * kk, cy - ry), (cx + rx, cy - ry * kk))]
    path = Path().M(P[0])
    for i in range(4):
        path.C(Cs[i][0], Cs[i][1], P[(i + 1) % 4])
    path.Z()
    if ang:
        path = path.map(lambda p: rot(p, ang, c))
    return path


def circle(c, r):
    return ellipse(c, r, r)


# -------------------------------------------------------------- polylines
def resample(pts, step):
    """Resample an open polyline at roughly equal arc length."""
    out = [pts[0]]
    acc = 0.0
    for a, b in zip(pts, pts[1:]):
        L = dist(a, b)
        if L == 0:
            continue
        t = step - acc
        while t <= L:
            out.append(lerp(a, b, t / L))
            t += step
        acc = L - (t - step)
    if dist(out[-1], pts[-1]) > step * 0.3:
        out.append(pts[-1])
    else:
        out[-1] = pts[-1]
    return out


def curve_pts(pts, n=24, k=1.0):
    """Dense samples along an open Catmull-Rom curve through pts."""
    p = smooth(pts, closed=False, k=k)
    poly = p.poly(8)
    total = sum(dist(a, b) for a, b in zip(poly, poly[1:]))
    return resample(poly, max(total / n, 0.01))


def normals(pts):
    out = []
    for i in range(len(pts)):
        a = pts[max(i - 1, 0)]
        b = pts[min(i + 1, len(pts) - 1)]
        out.append(perp(norm(sub(b, a))))
    return out


def poly_area(pts):
    s = 0.0
    for i in range(len(pts)):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % len(pts)]
        s += x1 * y2 - x2 * y1
    return s / 2


def clip(subject, clipper):
    """Sutherland-Hodgman: subject (any simple polygon) ∩ convex clipper."""
    if poly_area(clipper) < 0:
        clipper = clipper[::-1]
    out = list(subject)
    n = len(clipper)
    for i in range(n):
        a, b = clipper[i], clipper[(i + 1) % n]
        if not out:
            break
        inp, out = out, []

        def inside(p):
            return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0

        def inter(p, q):
            x1, y1, x2, y2 = p[0], p[1], q[0], q[1]
            x3, y3, x4, y4 = a[0], a[1], b[0], b[1]
            den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
            if abs(den) < 1e-12:
                return q
            t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
            return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))

        s = inp[-1]
        for e in inp:
            if inside(e):
                if not inside(s):
                    out.append(inter(s, e))
                out.append(e)
            elif inside(s):
                out.append(inter(s, e))
            s = e
    return out


def halfplane(a, b, big=4000):
    """Convex polygon for the half plane to the LEFT of the directed line a->b
    (in screen coords, +y down: 'left' = counter-clockwise side)."""
    d = norm(sub(b, a))
    n = (d[1], -d[0])  # left normal in y-down coords
    p0 = sub(a, mul(d, big))
    p1 = add(a, mul(d, big))
    return [p0, p1, add(p1, mul(n, big)), add(p0, mul(n, big))]


def simplify(pts, eps=0.25):
    """Drop nearly collinear points to keep files small."""
    if len(pts) < 4:
        return pts
    out = [pts[0]]
    for i in range(1, len(pts) - 1):
        a, b, c = out[-1], pts[i], pts[i + 1]
        ab = sub(b, a)
        ac = sub(c, a)
        L = length(ac)
        if L < 1e-6:
            continue
        dev = abs(ab[0] * ac[1] - ab[1] * ac[0]) / L
        if dev > eps or dist(a, b) > 40:
            out.append(b)
    out.append(pts[-1])
    return out


# --------------------------------------------------------------- elements
WEIGHT = 0.95
LIGHT_DIR = (0.62, 0.78)  # direction toward the shadow side (light from upper left)


def weight_poly(pts, closed, w, out=None, dirv=None, inward=False, thresh=0.15):
    """Polygons that thicken an outline outward on its shadow side, tapering to 0."""
    n = len(pts)
    if closed:
        A = poly_area(pts)
    res = []
    vals = []
    nors = []
    for i in range(n):
        a = pts[(i - 1) % n] if closed else pts[max(i - 1, 0)]
        b = pts[(i + 1) % n] if closed else pts[min(i + 1, n - 1)]
        d = norm(sub(b, a))
        if closed:
            nn = (d[1], -d[0]) if A > 0 else (-d[1], d[0])
        else:
            nn = (d[1], -d[0])
            if (pts[i][0] - out[0]) * nn[0] + (pts[i][1] - out[1]) * nn[1] < 0:
                nn = (-nn[0], -nn[1])
        dv = dirv or LIGHT_DIR
        f = nn[0] * dv[0] + nn[1] * dv[1]
        f = max(0.0, (f - thresh) / (1 - thresh))
        vals.append(f ** 0.8)
        nors.append(nn)
    # runs of positive weight
    idx = list(range(n))
    if closed:
        # start the scan at a zero so runs don't wrap
        z = next((i for i in range(n) if vals[i] <= 0.02), None)
        if z is None:
            z = 0
        idx = [(z + i) % n for i in range(n)] + [z]
    run = []
    for i in idx + [None]:
        if i is not None and vals[i] > 0.02:
            run.append(i)
            continue
        if len(run) >= 3:
            outer = []
            inner = []
            m = len(run)
            for j, k in enumerate(run):
                t = j / (m - 1)
                taper = min(1.0, t * 4, (1 - t) * 4)
                ww = w * vals[k] * taper
                p = pts[k]
                sg = -1 if inward else 1
                outer.append((p[0] + sg * nors[k][0] * ww, p[1] + sg * nors[k][1] * ww))
                inner.append(p)
            res.append(simplify(outer, 0.08) + simplify(inner, 0.08)[::-1])
        run = []
    return res


class Grad:
    def __init__(self, kind, stops, **kw):
        self.kind = kind  # 'linear' | 'radial'
        self.stops = stops  # [(offset, color, opacity)]
        self.kw = kw

    def svg(self, gid):
        attrs = " ".join(f'{k}="{fmt(v)}"' for k, v in self.kw.items())
        st = "".join(
            f'<stop offset="{fmt(o)}" stop-color="{c}"' + (f' stop-opacity="{fmt(a)}"' if a < 1 else "") + "/>"
            for o, c, a in [(s[0], s[1], s[2] if len(s) > 2 else 1) for s in self.stops])
        tag = "linearGradient" if self.kind == "linear" else "radialGradient"
        return f'<{tag} id="{gid}" {attrs}>{st}</{tag}>'


def vgrad(*stops, x1=0, y1=0, x2=0, y2=1):
    return Grad("linear", list(stops), x1=x1, y1=y1, x2=x2, y2=y2)


def rgrad(*stops, cx=0.5, cy=0.5, r=0.5):
    return Grad("radial", list(stops), cx=cx, cy=cy, r=r)


class El:
    def __init__(self, path, fill="none", stroke=None, sw=0.0, opacity=1.0, cap="round"):
        self.path = path
        self.fill = fill
        self.stroke = stroke
        self.sw = sw
        self.opacity = opacity
        self.cap = cap

    def map(self, fn):
        return El(self.path.map(fn), self.fill, self.stroke, self.sw, self.opacity, self.cap)

    def scaled(self, k):
        self.sw *= k
        return self


class Group:
    """An ordered list of elements (in some coordinate system)."""

    def __init__(self):
        self.els = []

    def add(self, path, fill="none", stroke=None, sw=0.0, opacity=1.0, cap="round"):
        if path is None:
            return None
        if isinstance(path, list):
            path = polyline(path, True) if len(path) > 2 else None
            if path is None:
                return None
        e = El(path, fill, stroke, sw, opacity, cap)
        self.els.append(e)
        return e

    def rim(self, path, w, color, opacity=0.9, out=None, side=None):
        """Soft rim light: an inner band along the lit (upper-left) edge of a shape."""
        closed = path.subs and path.subs[0][2]
        if (not closed and out is None) or len(path.subs) != 1:
            return
        pts = path.poly(6)
        if closed and len(pts) > 2 and dist(pts[0], pts[-1]) < 1e-6:
            pts = pts[:-1]
        dv = side or (-0.62, -0.78)
        for poly in weight_poly(pts, closed, w, out, dirv=dv, inward=True, thresh=0.05):
            self.add(polyline(poly, True), color, opacity=opacity)

    def ink(self, path, sw, color=INK, opacity=1.0, cap="round", weight=None, out=None):
        """Outline.  Closed paths (or open ones with an `out` hint = a point inside
        the shape) get variable weight: a thin base line plus a tapered swell on
        the side away from the light (lower right)."""
        closed = path.subs and path.subs[0][2]
        if weight is None:
            weight = WEIGHT if sw >= 1.0 else 0.0
        if weight <= 0 or (not closed and out is None) or len(path.subs) != 1:
            return self.add(path, "none", color, sw, opacity, cap)
        base = self.add(path, "none", color, sw * 0.72, opacity, cap)
        pts = path.poly(6)
        if closed and len(pts) > 2 and dist(pts[0], pts[-1]) < 1e-6:
            pts = pts[:-1]
        if len(pts) < 3:
            return base
        swell = weight_poly(pts, closed, sw * weight, out)
        for poly in swell:
            self.add(polyline(poly, True), color, opacity=opacity)
        return base

    def extend(self, g):
        self.els.extend(g.els)
        return self

    def mapped(self, aff):
        g = Group()
        k = aff.scale
        for e in self.els:
            ne = e.map(aff)
            ne.sw = e.sw * k
            g.els.append(ne)
        return g

    def bbox(self):
        bb = None
        for e in self.els:
            b = e.path.bbox()
            if b is None:
                continue
            h = (e.sw or 0) / 2
            b = (b[0] - h, b[1] - h, b[2] + h, b[3] + h)
            bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
        return bb


def union_bbox(bbs):
    bbs = [b for b in bbs if b]
    return (min(b[0] for b in bbs), min(b[1] for b in bbs), max(b[2] for b in bbs), max(b[3] for b in bbs))


def emit_svg(group, x0, y0, W, H):
    defs = []
    body = []
    gids = {}
    items = []
    for e in group.els:
        attrs = []
        fill = e.fill
        if isinstance(fill, Grad):
            if id(fill) not in gids:
                gid = "g%d" % len(gids)
                gids[id(fill)] = gid
                defs.append(fill.svg(gid))
            fill = "url(#%s)" % gids[id(fill)]
        attrs.append(f'fill="{fill}"')
        if e.stroke and e.sw > 0:
            attrs.append(f'stroke="{e.stroke}" stroke-width="{fmt(max(e.sw, 0.2))}"')
            attrs.append(f'stroke-linecap="{e.cap}" stroke-linejoin="round"')
        if e.opacity < 0.999:
            attrs.append(f'opacity="{e.opacity:.2f}"')
        items.append((" ".join(attrs), e.path.d(x0, y0), e.opacity < 0.999))
    # merge runs of identically styled paths into one <g> (opacity must stay per path)
    i = 0
    while i < len(items):
        st, d, has_op = items[i]
        j = i
        while j + 1 < len(items) and items[j + 1][0] == st and not has_op:
            j += 1
        if j > i:
            body.append(f'<g {st}>' + "".join(f'<path d="{items[k][1]}"/>' for k in range(i, j + 1)) + '</g>')
        else:
            body.append(f'<path d="{d}" {st}/>')
        i = j + 1
    d = "<defs>" + "".join(defs) + "</defs>" if defs else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
            + d + "".join(body) + "</svg>")
