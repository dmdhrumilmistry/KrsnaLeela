"""Hand-drawn vector kit for environment illustrations (stdlib only).

Coordinates: SVG space, +y down, 1 unit = 1 px at scale 1.
Light comes from the upper left (same as the character art).

Building blocks
  Doc                 - SVG document with gradients and compact path emission
  smooth_d / poly_d   - Catmull-Rom -> cubic Bezier / polyline path data
  wobble_closed       - periodic hand-drawn wobble along a contour
  brush / stroke      - variable-width ink strokes as filled polygons
  ink_contour         - broken, variable-weight silhouette line (thick on the shadow side)
  edge_band           - cel-shadow / rim-light crescent that hugs a contour
  hatch               - parallel hatch strokes clipped to polygons (analytic, no clipPath)
  scallop             - leaf-cluster blob outline
  leaf / blossom_*    - small motifs
"""
import math
import random

INK = "#3b2622"
INK_SOFT = "#5e3f34"
LIME = "#f6efdc"
LIGHT = (-0.55, -0.835)          # unit vector pointing TOWARD the light
SHADOW_DIR = (0.55, 0.835)

# --------------------------------------------------------------- numbers / vectors


_PREC = [1]


def set_precision(p):
    """Decimals used for coordinates (0 keeps big cards small)."""
    _PREC[0] = p


def fmt(v):
    if _PREC[0] == 0:
        s = "%d" % round(v)
        return "0" if s == "-0" else s
    s = "%.1f" % v
    if s.endswith(".0"):
        s = s[:-2]
    if s == "-0":
        s = "0"
    return s


def P(p):
    return fmt(p[0]) + "," + fmt(p[1])


def add(a, b):
    return (a[0] + b[0], a[1] + b[1])


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1])


def mul(a, k):
    return (a[0] * k, a[1] * k)


def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1]


def cross(a, b):
    return a[0] * b[1] - a[1] * b[0]


def length(a):
    return math.hypot(a[0], a[1])


def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def norm(a):
    l = math.hypot(a[0], a[1]) or 1e-9
    return (a[0] / l, a[1] / l)


def rot(p, ang, c=(0.0, 0.0)):
    ca, sa = math.cos(ang), math.sin(ang)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * ca - y * sa, c[1] + x * sa + y * ca)


def polar(c, r, a):
    return (c[0] + r * math.cos(a), c[1] + r * math.sin(a))


def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def smoothstep(a, b, x):
    t = clamp((x - a) / (b - a)) if b != a else (1.0 if x >= a else 0.0)
    return t * t * (3 - 2 * t)


def translate(pts, d):
    return [(p[0] + d[0], p[1] + d[1]) for p in pts]


def scale_pts(pts, k, c=(0, 0)):
    if not isinstance(k, tuple):
        k = (k, k)
    return [(c[0] + (p[0] - c[0]) * k[0], c[1] + (p[1] - c[1]) * k[1]) for p in pts]


def bbox(pts):
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return (min(xs), min(ys), max(xs), max(ys))


def signed_area(pts):
    a = 0.0
    n = len(pts)
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        a += x1 * y2 - x2 * y1
    return a * 0.5


def centroid(pts):
    return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))

# --------------------------------------------------------------- colour


def hex2rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def rgb2hex(r, g, b):
    c = lambda v: max(0, min(255, int(round(v * 255))))
    return "#%02x%02x%02x" % (c(r), c(g), c(b))


def mix(a, b, t):
    A, B = hex2rgb(a), hex2rgb(b)
    return rgb2hex(*[x + (y - x) * t for x, y in zip(A, B)])


def shade(h, k=0.8, hue=-0.02, sat=1.1):
    import colorsys
    r, g, b = hex2rgb(h)
    H, S, V = colorsys.rgb_to_hsv(r, g, b)
    H = (H + hue) % 1.0
    S = min(1.0, S * sat + 0.03)
    return rgb2hex(*colorsys.hsv_to_rgb(H, S, V * k))


def tint(h, k=0.35, to="#fff6e0"):
    return mix(h, to, k)


def jitter_col(h, rng, amt=0.04):
    r, g, b = hex2rgb(h)
    j = lambda v: v + rng.uniform(-amt, amt)
    return rgb2hex(j(r), j(g), j(b))

# --------------------------------------------------------------- path data


def _q(v):
    """Quantise to the current precision as an integer number of units."""
    return int(round(v * (10 if _PREC[0] else 1)))


def _fq(q):
    if _PREC[0] == 0:
        return str(q)
    s = "%d" % (abs(q) // 10) if q % 10 == 0 or True else ""
    sign = "-" if q < 0 else ""
    a = abs(q)
    if a % 10 == 0:
        return sign + str(a // 10)
    return sign + str(a // 10) + "." + str(a % 10) if a >= 10 else sign + "." + str(a % 10)


def _pair(dx, dy):
    sy = _fq(dy)
    return _fq(dx) + ("" if sy.startswith("-") else ",") + sy


def poly_d(pts, closed=True):
    """Polyline path data with relative coordinates (compact, exact after quantising)."""
    if not pts:
        return ""
    qs = [(_q(p[0]), _q(p[1])) for p in pts]
    out = ["M" + _pair(*qs[0])]
    if len(qs) > 1:
        rel = []
        px, py = qs[0]
        for x, y in qs[1:]:
            if x == px and y == py:
                continue
            rel.append(_pair(x - px, y - py))
            px, py = x, y
        if rel:
            out.append("l" + " ".join(rel))
    if closed:
        out.append("z")
    return "".join(out)


def smooth_d(pts, closed=True, t=1.0):
    n = len(pts)
    if n < 3:
        return poly_d(pts, closed)
    q0 = (_q(pts[0][0]), _q(pts[0][1]))
    out = ["M" + _pair(*q0), "c"]
    cur = q0
    segs = range(n) if closed else range(n - 1)
    parts = []
    for i in segs:
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        if closed:
            p0 = pts[(i - 1) % n]
            p3 = pts[(i + 2) % n]
        else:
            p0 = pts[i - 1] if i > 0 else p1
            p3 = pts[i + 2] if i + 2 < n else p2
        c1 = (p1[0] + (p2[0] - p0[0]) * t / 6, p1[1] + (p2[1] - p0[1]) * t / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) * t / 6, p2[1] - (p3[1] - p1[1]) * t / 6)
        q1 = (_q(c1[0]), _q(c1[1]))
        q2 = (_q(c2[0]), _q(c2[1]))
        q3 = (_q(p2[0]), _q(p2[1]))
        parts.append(_pair(q1[0] - cur[0], q1[1] - cur[1]) + " " + _pair(q2[0] - cur[0], q2[1] - cur[1]) + " "
                     + _pair(q3[0] - cur[0], q3[1] - cur[1]))
        cur = q3
    out.append(" ".join(parts))
    if closed:
        out.append("z")
    return "".join(out)


def circle_d(c, r):
    return "M%s,%sa%s,%s 0 1 0 %s,0a%s,%s 0 1 0 %s,0Z" % (
        fmt(c[0] - r), fmt(c[1]), fmt(r), fmt(r), fmt(2 * r), fmt(r), fmt(r), fmt(-2 * r))


def ellipse_d(c, rx, ry):
    return "M%s,%sa%s,%s 0 1 0 %s,0a%s,%s 0 1 0 %s,0Z" % (
        fmt(c[0] - rx), fmt(c[1]), fmt(rx), fmt(ry), fmt(2 * rx), fmt(rx), fmt(ry), fmt(-2 * rx))


def cr_sample(pts, closed=False, per=8):
    """Dense samples along a Catmull-Rom spline through pts."""
    n = len(pts)
    if n < 2:
        return list(pts)
    out = []
    segs = range(n) if closed else range(n - 1)
    for i in segs:
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        if closed:
            p0 = pts[(i - 1) % n]
            p3 = pts[(i + 2) % n]
        else:
            p0 = pts[i - 1] if i > 0 else lerp(p1, p2, -1)
            p3 = pts[i + 2] if i + 2 < n else lerp(p1, p2, 2)
        for k in range(per):
            t = k / per
            t2, t3 = t * t, t * t * t
            x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2
                       + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
            y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2
                       + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            out.append((x, y))
    if not closed:
        out.append(pts[-1])
    return out


def resample(pts, step, closed=False):
    if len(pts) < 2:
        return list(pts)
    src = pts + [pts[0]] if closed else pts
    cum = [0.0]
    for a, b in zip(src, src[1:]):
        cum.append(cum[-1] + dist(a, b))
    total = cum[-1]
    n = max(3 if closed else 2, int(round(total / step)))
    out = []
    j = 0
    count = n if closed else n + 1
    for i in range(count):
        s = total * i / n
        while j < len(cum) - 2 and cum[j + 1] < s:
            j += 1
        seg = cum[j + 1] - cum[j] or 1e-9
        out.append(lerp(src[j], src[j + 1], (s - cum[j]) / seg))
    return out


def normals_closed(pts):
    """Outward unit normals of a closed contour."""
    n = len(pts)
    sgn = 1.0 if signed_area(pts) > 0 else -1.0
    out = []
    for i in range(n):
        a = pts[(i - 1) % n]
        b = pts[(i + 1) % n]
        d = norm(sub(b, a))
        out.append((d[1] * sgn, -d[0] * sgn))
    return out


def normals_open(pts):
    n = len(pts)
    out = []
    for i in range(n):
        a = pts[max(0, i - 1)]
        b = pts[min(n - 1, i + 1)]
        d = norm(sub(b, a))
        out.append((-d[1], d[0]))
    return out


def wobble_closed(pts, amp, rng, kmin=2, kmax=9):
    """Offset a closed contour along its normals by a periodic noise."""
    n = len(pts)
    ns = normals_closed(pts)
    waves = [(rng.uniform(0.3, 1.0) / (k ** 0.8), k, rng.uniform(0, 6.283)) for k in range(kmin, kmax + 1)]
    tot = sum(w[0] for w in waves) or 1
    out = []
    for i, (p, nn) in enumerate(zip(pts, ns)):
        u = i / n
        o = sum(a * math.sin(6.283185 * k * u + ph) for a, k, ph in waves) / tot * amp
        out.append((p[0] + nn[0] * o, p[1] + nn[1] * o))
    return out


def wobble_open(pts, amp, rng, k=4):
    n = len(pts)
    ns = normals_open(pts)
    waves = [(rng.uniform(0.3, 1.0), kk, rng.uniform(0, 6.283)) for kk in range(1, k + 1)]
    tot = sum(w[0] for w in waves) or 1
    out = []
    for i, (p, nn) in enumerate(zip(pts, ns)):
        u = i / max(1, n - 1)
        o = sum(a * math.sin(3.14159 * kk * u + ph) for a, kk, ph in waves) / tot * amp
        out.append((p[0] + nn[0] * o, p[1] + nn[1] * o))
    return out


def ellipse_pts(c, rx, ry, n=48, a0=0.0):
    return [(c[0] + rx * math.cos(a0 + 6.283185 * i / n), c[1] + ry * math.sin(a0 + 6.283185 * i / n)) for i in range(n)]

# --------------------------------------------------------------- brushes


def profile(kind, t):
    if callable(kind):
        return kind(t)
    if kind == "taper":
        return max(0.0, math.sin(math.pi * t)) ** 0.6
    if kind == "in":        # thick start -> point
        return (1 - t) ** 0.85 * min(1.0, t * 5 + 0.4)
    if kind == "out":
        return t ** 0.85 * min(1.0, (1 - t) * 5 + 0.4)
    if kind == "blade":     # grass blade: wide base, sharp tip
        return (1 - t) ** 1.1
    if kind == "flat":
        return 1.0
    if kind == "soft":      # gentle taper at both ends
        return min(1.0, t * 6 + 0.25) * min(1.0, (1 - t) * 6 + 0.25)
    return 1.0


def brush_poly(c, widths):
    """Polygon around centre line c with per-point full widths."""
    ns = normals_open(c)
    L = []
    R = []
    for p, nn, w in zip(c, ns, widths):
        h = w * 0.5
        L.append((p[0] + nn[0] * h, p[1] + nn[1] * h))
        R.append((p[0] - nn[0] * h, p[1] - nn[1] * h))
    return L + R[::-1]


def stroke(pts, w, kind="taper", per=6, wmin=0.0, dense=False):
    """Tapered brush stroke through control points -> polygon."""
    c = pts if dense else (cr_sample(pts, False, per) if len(pts) > 2 else
                           [lerp(pts[0], pts[1], i / per) for i in range(per + 1)])
    m = len(c)
    ws = [max(wmin, w * profile(kind, i / (m - 1))) for i in range(m)]
    return brush_poly(c, ws)


class Ink:
    """Accumulates many filled ink polygons into one <path>."""

    def __init__(self):
        self.parts = []

    def poly(self, pts):
        if len(pts) >= 3:
            self.parts.append(poly_d(pts))

    def smooth(self, pts):
        if len(pts) >= 3:
            self.parts.append(smooth_d(pts))

    def raw(self, d):
        self.parts.append(d)

    def d(self):
        return "".join(self.parts)

    def __bool__(self):
        return bool(self.parts)


def ink_contour(pts, w, rng, hidden=None, light=LIGHT, runs=(0.22, 0.55), gap_p=0.35,
                thin=0.45, thick=1.0, wn=0.25):
    """Variable-weight broken silhouette line around a closed dense contour.

    Thicker where the contour faces away from the light.  `hidden(i)` may mask
    points that are covered (e.g. inside another shape).  Returns polygons.
    """
    n = len(pts)
    if n < 4:
        return []
    ns = normals_closed(pts)
    per = sum(dist(pts[i], pts[(i + 1) % n]) for i in range(n))
    step = per / n
    # per-point base width
    noise = [(rng.uniform(0, 6.28), rng.uniform(1.5, 4.0)) for _ in range(3)]
    ws = []
    for i in range(n):
        s = clamp(0.5 - 0.5 * dot(ns[i], light))
        s = s ** 1.3
        u = i / n
        nz = sum(math.sin(6.283 * k * u + ph) for ph, k in noise) / 3.0
        ws.append(w * (thin + (thick + 0.5 - thin) * s) * (1 + wn * nz))
    vis = [True] * n if hidden is None else [not hidden(i) for i in range(n)]
    # rotate so we start at a hidden point or a random place
    start = rng.randrange(n)
    for i in range(n):
        if not vis[i]:
            start = i
            break
    order = [(start + i) % n for i in range(n)]
    polys = []
    i = 0
    while i < n:
        if not vis[order[i]]:
            i += 1
            continue
        # run length
        rl = max(4, int(per * rng.uniform(*runs) / step))
        j = i
        while j < n and vis[order[j]] and j - i < rl:
            j += 1
        # overlap a little into next run, unless lit side & lucky -> gap
        idx = order[i:j]
        if j < n and vis[order[j % n]]:
            extra = 2
            idx = idx + [order[(j + k) % n] for k in range(extra) if vis[order[(j + k) % n]]]
        if len(idx) >= 3:
            c = [pts[k] for k in idx]
            m = len(c)
            wl = []
            for q, k in enumerate(idx):
                t = q / (m - 1)
                tap = min(1.0, t * 5 + 0.08) * min(1.0, (1 - t) * 5 + 0.08)
                wl.append(ws[k] * tap)
            polys.append(brush_poly(c, wl))
        lit_here = dot(ns[order[min(j, n - 1)]], light) > 0.3
        gap = int(rng.uniform(1, 3) * (2 if lit_here else 0)) if rng.random() < gap_p else 0
        i = j + gap
    return polys


def ink_open(pts, w, rng, kind="soft", wn=0.2):
    """Variable-width ink along an open dense polyline."""
    m = len(pts)
    if m < 2:
        return []
    ph = rng.uniform(0, 6.28)
    ws = [w * profile(kind, i / (m - 1)) * (1 + wn * math.sin(ph + i * 0.35)) for i in range(m)]
    return [brush_poly(pts, ws)]


def thickness(pts, i, nrm):
    """Distance from contour point i to the far side of the polygon along -normal."""
    o = pts[i]
    d = (-nrm[0], -nrm[1])
    best = 1e9
    n = len(pts)
    for j in range(n):
        if j == i or (j + 1) % n == i:
            continue
        a = pts[j]
        b = pts[(j + 1) % n]
        e = (b[0] - a[0], b[1] - a[1])
        den = d[0] * e[1] - d[1] * e[0]
        if abs(den) < 1e-12:
            continue
        w = (a[0] - o[0], a[1] - o[1])
        t = (w[0] * e[1] - w[1] * e[0]) / den
        u = (w[0] * d[1] - w[1] * d[0]) / den
        if 0 <= u <= 1 and 1e-3 < t < best:
            best = t
    return best


def edge_band(pts, width, dirv=SHADOW_DIR, thresh=0.0, power=1.0, rng=None, wob=0.0, ns=None, max_k=0.55):
    """Crescent band along the part of a closed contour facing `dirv`.

    Returns a list of polygons.  Inner edge = contour offset inward, never more
    than max_k of the local thickness (keeps thin shapes clean)."""
    n = len(pts)
    ns = ns or normals_closed(pts)
    wv = []
    ph = rng.uniform(0, 6.28) if rng else 0
    for i in range(n):
        f = (dot(ns[i], dirv) - thresh) / (1 - thresh)
        f = clamp(f) ** power
        if wob and f > 0:
            f *= 1 + wob * math.sin(ph + 6.283 * 3 * i / n)
        wv.append(width * f)
    if max_k:
        for i in range(n):
            if wv[i] > 2.0:
                wv[i] = min(wv[i], max_k * thickness(pts, i, ns[i]))
        # smooth the clamped widths a little
        wv = [(wv[(i - 1) % n] + 2 * wv[i] + wv[(i + 1) % n]) / 4 for i in range(n)]
    polys = []
    start = None
    for i in range(n):
        if wv[i] <= 0.3:
            start = i
            break
    if start is None:   # whole contour -> inner offset ring
        outer = pts
        inner = [(p[0] - nn[0] * w, p[1] - nn[1] * w) for p, nn, w in zip(pts, ns, wv)]
        return [outer + [outer[0]] + inner[::-1] + [inner[0]]]
    run = []
    for k in range(n + 1):
        i = (start + k) % n
        if wv[i] > 0.3 and k < n:
            run.append(i)
        else:
            if len(run) >= 3:
                idx = [(run[0] - 1) % n] + run + [(run[-1] + 1) % n]
                outer = [pts[q] for q in idx]
                inner = [(pts[q][0] - ns[q][0] * wv[q], pts[q][1] - ns[q][1] * wv[q]) for q in idx]
                polys.append(outer + inner[::-1])
            run = []
    return polys

# --------------------------------------------------------------- polygon queries


def pip(pt, poly):
    x, y = pt
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > y) != (yj > y):
            if x < (xj - xi) * (y - yi) / ((yj - yi) or 1e-12) + xi:
                inside = not inside
        j = i
    return inside


class Region:
    """Union of `inc` polygons minus union of `exc` polygons (even-odd per polygon)."""

    def __init__(self, inc, exc=()):
        self.inc = [p for p in inc if len(p) >= 3]
        self.exc = [p for p in exc if len(p) >= 3]
        self.bbs_i = [bbox(p) for p in self.inc]
        self.bbs_e = [bbox(p) for p in self.exc]

    def bbox(self):
        bs = self.bbs_i
        return (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))

    def contains(self, pt):
        ok = False
        for p, b in zip(self.inc, self.bbs_i):
            if b[0] <= pt[0] <= b[2] and b[1] <= pt[1] <= b[3] and pip(pt, p):
                ok = True
                break
        if not ok:
            return False
        for p, b in zip(self.exc, self.bbs_e):
            if b[0] <= pt[0] <= b[2] and b[1] <= pt[1] <= b[3] and pip(pt, p):
                return False
        return True

    def intervals(self, o, d):
        inc = []
        for p in self.inc:
            inc = _iv_union(inc, _line_poly(o, d, p))
        for p in self.exc:
            inc = _iv_sub(inc, _line_poly(o, d, p))
        return inc


def _line_poly(o, d, poly):
    ts = []
    n = len(poly)
    for i in range(n):
        a = poly[i]
        b = poly[(i + 1) % n]
        e = (b[0] - a[0], b[1] - a[1])
        den = d[0] * e[1] - d[1] * e[0]
        if abs(den) < 1e-12:
            continue
        w = (a[0] - o[0], a[1] - o[1])
        t = (w[0] * e[1] - w[1] * e[0]) / den
        u = (w[0] * d[1] - w[1] * d[0]) / den
        if 0 <= u < 1:
            ts.append(t)
    ts.sort()
    return [(ts[i], ts[i + 1]) for i in range(0, len(ts) - 1, 2)]


def _iv_union(a, b):
    allv = sorted(a + b)
    out = []
    for s, e in allv:
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out


def _iv_sub(a, b):
    out = []
    for s, e in a:
        cur = [(s, e)]
        for bs, be in b:
            nxt = []
            for cs, ce in cur:
                if be <= cs or bs >= ce:
                    nxt.append((cs, ce))
                else:
                    if bs > cs:
                        nxt.append((cs, bs))
                    if be < ce:
                        nxt.append((be, ce))
            cur = nxt
        out.extend(cur)
    return out


def hatch(region, rng, angle=-1.05, spacing=6.0, shrink=0.18, minlen=4.0, jit=0.08, wave=0.0, bb=None):
    """Hatch segments (list of (a, b)) filling a Region."""
    if not region.inc:
        return []
    x0, y0, x1, y1 = bb or region.bbox()
    d = (math.cos(angle), math.sin(angle))
    nrm = (-d[1], d[0])
    c = ((x0 + x1) / 2, (y0 + y1) / 2)
    R = math.hypot(x1 - x0, y1 - y0) / 2 + 2
    segs = []
    s = -R + rng.uniform(0, spacing)
    while s < R:
        a = angle + rng.uniform(-jit, jit)
        dd = (math.cos(a), math.sin(a))
        o = (c[0] + nrm[0] * s - dd[0] * R, c[1] + nrm[1] * s - dd[1] * R)
        for t0, t1 in region.intervals(o, dd):
            L = t1 - t0
            if L < minlen:
                continue
            k0 = t0 + L * rng.uniform(0.02, shrink)
            k1 = t1 - L * rng.uniform(0.02, shrink)
            if k1 - k0 < minlen * 0.7:
                continue
            segs.append(((o[0] + dd[0] * k0, o[1] + dd[1] * k0), (o[0] + dd[0] * k1, o[1] + dd[1] * k1)))
        s += spacing * rng.uniform(0.8, 1.2)
    return segs


def segs_d(segs):
    return "".join("M" + P(a) + "L" + P(b) for a, b in segs)


def stipple(region, rng, n, r=(0.8, 1.6)):
    x0, y0, x1, y1 = region.bbox()
    out = []
    tries = 0
    while len(out) < n and tries < n * 30:
        tries += 1
        p = (rng.uniform(x0, x1), rng.uniform(y0, y1))
        if region.contains(p):
            out.append((p, rng.uniform(*r)))
    return out

# --------------------------------------------------------------- shapes


def scallop(c, rx, ry, n, depth, rng, a0=None, per=7, irregular=0.35, rot_a=0.0):
    """Closed cloud/leaf-cluster contour: n bumps bulging outward, cusps between."""
    a0 = rng.uniform(0, 6.283) if a0 is None else a0
    ws = [1 + rng.uniform(-irregular, irregular) for _ in range(n)]
    tot = sum(ws)
    ws = [w / tot * 6.283185 for w in ws]
    amp = [1 + rng.uniform(-0.25, 0.25) for _ in range(n)]
    pts = []
    a = a0
    for k in range(n):
        for j in range(per):
            u = j / per
            bump = math.sqrt(max(0.0, 1 - (2 * u - 1) ** 2))
            rr = 1 - depth + depth * bump * amp[k]
            ang = a + ws[k] * u
            x = math.cos(ang) * rx * rr
            y = math.sin(ang) * ry * rr
            if rot_a:
                x, y = x * math.cos(rot_a) - y * math.sin(rot_a), x * math.sin(rot_a) + y * math.cos(rot_a)
            pts.append((c[0] + x, c[1] + y))
        a += ws[k]
    return pts


def polar_clamp(pts, c, outer, margin=0.97):
    """Pull points of `pts` inside the star-shaped (around c) contour `outer`."""
    # build angle-sorted radius table of outer
    tab = sorted((math.atan2(p[1] - c[1], p[0] - c[0]), dist(p, c)) for p in outer)
    angs = [t[0] for t in tab]
    import bisect

    def rad(a):
        i = bisect.bisect_left(angs, a)
        a1, r1 = tab[(i - 1) % len(tab)]
        a2, r2 = tab[i % len(tab)]
        span = (a2 - a1) % 6.283185 or 1e-9
        t = ((a - a1) % 6.283185) / span
        return r1 + (r2 - r1) * clamp(t)
    out = []
    for p in pts:
        a = math.atan2(p[1] - c[1], p[0] - c[0])
        r = dist(p, c)
        rm = rad(a) * margin
        if r > rm:
            out.append((c[0] + math.cos(a) * rm, c[1] + math.sin(a) * rm))
        else:
            out.append(p)
    return out


def leaf(base, ang, L, W, bend=0.0, n=6, wide_at=0.4, tip=1.0):
    """Pointed almond leaf polygon from base toward angle."""
    d = (math.cos(ang), math.sin(ang))
    nn = (-d[1], d[0])
    left = []
    right = []
    for i in range(1, n):
        t = i / n
        # width profile
        if t < wide_at:
            f = math.sin(t / wide_at * math.pi / 2) ** 0.8
        else:
            f = math.cos((t - wide_at) / (1 - wide_at) * math.pi / 2) ** (0.7 * tip)
        off = bend * math.sin(t * math.pi) * L
        cpt = (base[0] + d[0] * L * t + nn[0] * off, base[1] + d[1] * L * t + nn[1] * off)
        hw = W * 0.5 * f
        left.append((cpt[0] + nn[0] * hw, cpt[1] + nn[1] * hw))
        right.append((cpt[0] - nn[0] * hw, cpt[1] - nn[1] * hw))
    tipp = (base[0] + d[0] * L + nn[0] * 0, base[1] + d[1] * L)
    return [base] + left + [tipp] + right[::-1]


def leaf_vein(base, ang, L, bend=0.0, frac=0.8):
    d = (math.cos(ang), math.sin(ang))
    nn = (-d[1], d[0])
    pts = []
    for i in range(5):
        t = i / 4 * frac
        off = bend * math.sin(t * math.pi) * L
        pts.append((base[0] + d[0] * L * t + nn[0] * off, base[1] + d[1] * L * t + nn[1] * off))
    return pts


def heart_leaf(base, ang, L, W, tail=0.25):
    """Peepal leaf: broad heart with a long drip tip.  base = stalk point."""
    d = (math.cos(ang), math.sin(ang))
    nn = (-d[1], d[0])
    body = L * (1 - tail)
    side = []
    n = 9
    for i in range(1, n):
        t = i / n
        x = body * t
        hw = W * 0.5 * math.sin(math.pi * (t * 0.85 + 0.15)) ** 0.9
        side.append((x, hw))
    side.append((body + L * tail * 0.35, W * 0.06))
    lobe = (-0.04 * L, W * 0.22)
    full = [(0.02 * L, 0), lobe] + side + [(L, 0)] + [(x, -y) for x, y in reversed(side)] + [(lobe[0], -lobe[1])]
    return [(base[0] + d[0] * x + nn[0] * y, base[1] + d[1] * x + nn[1] * y) for x, y in full]


class Doc:
    def __init__(self, w, h):
        self.w = int(round(w))
        self.h = int(round(h))
        self.body = []
        self.defs = []
        self._gid = 0

    def path(self, d, fill="none", stroke=None, sw=None, op=None, fop=None, sop=None, rule=None,
             cap="round", join="round"):
        if not d:
            return
        a = ['d="%s"' % d, 'fill="%s"' % fill]
        if stroke:
            a.append('stroke="%s"' % stroke)
            a.append('stroke-width="%s"' % fmt(sw or 1))
            a.append('stroke-linecap="%s"' % cap)
            a.append('stroke-linejoin="%s"' % join)
            if sop is not None:
                a.append('stroke-opacity="%s"' % ("%.2f" % sop))
        if op is not None and op < 0.999:
            a.append('opacity="%s"' % ("%.2f" % op))
        if fop is not None:
            a.append('fill-opacity="%s"' % ("%.2f" % fop))
        if rule:
            a.append('fill-rule="%s"' % rule)
        self.body.append("<path %s/>" % " ".join(a))

    def fill(self, pts, col, op=None, smooth=False, rule=None):
        self.path(smooth_d(pts) if smooth else poly_d(pts), col, op=op, rule=rule)

    def polys(self, polys, col, op=None, smooth=False):
        if not polys:
            return
        d = "".join((smooth_d(p) if smooth else poly_d(p)) for p in polys if len(p) >= 3)
        self.path(d, col, op=op)

    def ink(self, polys, col=INK, op=None):
        self.polys(polys, col, op)

    def lines(self, segs, col=INK, sw=1.0, op=None):
        if segs:
            self.path(segs_d(segs), "none", col, sw, op=op)

    def circles(self, cs, col, op=None):
        """cs: list of (center, r)."""
        if cs:
            self.path("".join(circle_d(c, r) for c, r in cs), col, op=op)

    def open_lines(self, plist, col=INK, sw=1.0, op=None, smooth=True):
        if plist:
            d = "".join((smooth_d(p, False) if smooth and len(p) > 2 else poly_d(p, False)) for p in plist)
            self.path(d, "none", col, sw, op=op)

    def raw(self, s):
        self.body.append(s)

    def group(self, op=None):
        self.body.append('<g opacity="%.2f">' % op if op is not None else "<g>")

    def end(self):
        self.body.append("</g>")

    def lin(self, x1, y1, x2, y2, stops):
        self._gid += 1
        gid = "g%d" % self._gid
        st = "".join('<stop offset="%.3f" stop-color="%s" stop-opacity="%.3f"/>' % (o, c, a if a is not None else 1)
                     for o, c, a in [(s + (None,))[:3] for s in stops])
        self.defs.append('<linearGradient id="%s" gradientUnits="userSpaceOnUse" x1="%s" y1="%s" x2="%s" y2="%s">%s</linearGradient>'
                         % (gid, fmt(x1), fmt(y1), fmt(x2), fmt(y2), st))
        return "url(#%s)" % gid

    def rad(self, cx, cy, r, stops, fx=None, fy=None):
        self._gid += 1
        gid = "g%d" % self._gid
        st = "".join('<stop offset="%.3f" stop-color="%s" stop-opacity="%.3f"/>' % (o, c, a if a is not None else 1)
                     for o, c, a in [(s + (None,))[:3] for s in stops])
        f = ""
        if fx is not None:
            f = ' fx="%s" fy="%s"' % (fmt(fx), fmt(fy))
        self.defs.append('<radialGradient id="%s" gradientUnits="userSpaceOnUse" cx="%s" cy="%s" r="%s"%s>%s</radialGradient>'
                         % (gid, fmt(cx), fmt(cy), fmt(r), f, st))
        return "url(#%s)" % gid

    def svg(self):
        head = '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">' % (
            self.w, self.h, self.w, self.h)
        defs = "<defs>%s</defs>" % "".join(self.defs) if self.defs else ""
        return head + defs + "".join(self.body) + "</svg>\n"

# --------------------------------------------------------------- composite helpers


def shaded_shape(doc, pts, col, rng, sh=None, band=0.28, hi=None, hi_band=0.08, ink_w=2.4, hatch_sp=0.0,
                 hatch_angle=-1.05, xhatch=False, outline=True, smooth=False, hidden=None, ink_col=INK,
                 hatch_op=0.38, size=None):
    """Fill + cel shadow crescent (+hatching) + rim light + variable ink.

    pts must be a dense closed contour.  Sizes are relative to the shape's size
    unless absolute (>2)."""
    x0, y0, x1, y1 = bbox(pts)
    sz = size or min(x1 - x0, y1 - y0)
    doc.fill(pts, col, smooth=smooth)
    sh = sh or shade(col)
    ns = normals_closed(pts)
    bw = band * sz if band < 2 else band
    sb = edge_band(pts, bw, SHADOW_DIR, thresh=-0.15, power=0.9, rng=rng, wob=0.25, ns=ns)
    doc.polys(sb, sh)
    if hatch_sp:
        reg = Region(sb)
        segs = hatch(reg, rng, hatch_angle, hatch_sp)
        doc.lines(segs, ink_col, 1.0, op=hatch_op)
        if xhatch:
            sb2 = edge_band(pts, bw * 0.5, SHADOW_DIR, thresh=0.2, power=1.0, ns=ns)
            segs = hatch(Region(sb2), rng, hatch_angle + 1.25, hatch_sp * 1.1)
            doc.lines(segs, ink_col, 0.9, op=hatch_op * 0.9)
    if hi:
        hw = hi_band * sz if hi_band < 2 else hi_band
        hb = edge_band(pts, hw, LIGHT, thresh=0.35, power=1.2, ns=ns)
        doc.polys(hb, hi)
    if outline:
        doc.ink(ink_contour(pts, ink_w, rng, hidden=hidden), ink_col)
    return sb


def wrap_offsets(bb, W, H, wrap_x=True, wrap_y=True):
    """Translations needed to draw an element with bbox bb seamlessly on a W x H torus."""
    xs = [0]
    ys = [0]
    if wrap_x:
        if bb[0] < 0:
            xs.append(W)
        if bb[2] > W:
            xs.append(-W)
    if wrap_y:
        if bb[1] < 0:
            ys.append(H)
        if bb[3] > H:
            ys.append(-H)
    return [(x, y) for x in xs for y in ys]


def tiled(polys, W, H, wrap_x=True, wrap_y=True):
    out = []
    for p in polys:
        if len(p) < 2:
            continue
        for off in wrap_offsets(bbox(p), W, H, wrap_x, wrap_y):
            out.append(translate(p, off) if off != (0, 0) else p)
    return out


def tiled_circles(cs, W, H, wrap_x=True, wrap_y=True):
    out = []
    for c, r in cs:
        for off in wrap_offsets((c[0] - r, c[1] - r, c[0] + r, c[1] + r), W, H, wrap_x, wrap_y):
            out.append(((c[0] + off[0], c[1] + off[1]), r))
    return out


def tiled_segs(segs, W, H, wrap_x=True, wrap_y=True):
    out = []
    for a, b in segs:
        bb = (min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1]))
        for off in wrap_offsets(bb, W, H, wrap_x, wrap_y):
            out.append((add(a, off), add(b, off)))
    return out
