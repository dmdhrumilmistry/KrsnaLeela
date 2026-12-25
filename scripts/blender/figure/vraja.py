"""The people of Krsna Leela: what each of them looks like and wears.

Kṛṣṇa, Balarāma and the cowherd boys and girls of Vraja; Nanda and Yaśodā;
the people of Mathurā and Dvārakā; sages, kings, demigods and the demons who
come in human form. The pieces they are made of (dhotis, shawls, saris, hair,
beards, gold) live in cast.py, regalia.py and the rest; this file dresses them.
"""

import numpy as np
from scipy import ndimage
from core import unit, lerp, smooth, srgb, mix, noise
from jewel import GOLD, RUBY, EMERALD, SAPPHIRE, PEARL, matte, petal, frame_of
import regalia as rg
import child
from physique import sculpt
from grace import graceful, makeup
from cast import (both, outline, push, scale_about, heroic, princely, PRINCELY, noble, lovely, MANLY, FAIR, VARMA, tilak, tripundra,
                  sita_marks, long_cap, under_crown, clear_ears, brow_shade, stubble, sheets, mane, combed, plait, jasmine, brows,
                  beard, moustache, topknot, dhoti, shawl, hang, grow, HAIR, MASS, BREAK, THIN, GOLDTHREAD, bear, bare_bear, bear_nose,
                  dress_jambavan, record)
from skin import blob

BAMBOO, HORN = matte('#c9a35c'), matte('#2a221c', 0.15)


# -- the peacock feather -----------------------------------------------------------------

def feather_image(h, w, seed=3, fine=0.5):
    """Painted at `fine` of the size and enlarged: it is small on screen, and
    fine barbs would cost the hair sheet more than all the hair."""
    im = _feather(int(h * fine), int(w * fine), seed)
    return np.clip(ndimage.zoom(im, (h / im.shape[0], w / im.shape[1], 1), order=1), 0, 1)


def _feather(h, w, seed=3):
    """A peacock's tail feather lying along the image (base at the left, the
    eye near the right), as linear RGBA: barbs of bronze-green, finer and
    wispier toward the quill, round the eye of navy, turquoise and copper."""
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:h, 0:w].astype(float)
    X = x / (w - 1)                       # 0 at the quill end, 1 at the tip
    Y = (y - (h - 1) / 2) / (h - 1) * 2   # -1..1 across
    Ya = np.abs(Y)
    xe = 0.78                             # the eye
    half = np.clip(0.36 + 0.62 * smooth(0.10, 0.70, X), 0, 1) * np.sqrt(np.clip(1 - (np.clip(X - xe, 0, 1) / 0.215) ** 2, 0, 1))
    half = half * (1 + 0.10 * noise((h, w), 24, seed, 2, wrap=False))
    edge = smooth(1.0, 0.86, Ya / np.maximum(half, 1e-3))
    # Barbs leave the quill toward the tip at about thirty degrees.
    x0 = X - Ya * (h / w) * 1.6
    k = 0.5 + 0.5 * np.cos(x0 * 2 * np.pi * 34 + 2.5 * noise((h, w), 30, seed + 1, 2, wrap=False))
    barbs = smooth(0.25, 0.75, k)
    # Near the quill the barbs part and hang loose: long gaps between wisps.
    loose = smooth(0.62, 0.30, X)
    wisp = smooth(0.35, 0.9, 0.5 + 0.5 * np.cos(x0 * 2 * np.pi * 14 + 3 * noise((h, w), 20, seed + 2, 2, wrap=False)))
    alpha = edge * (barbs * (1 - loose) + barbs * wisp * loose * 0.9)
    quill = smooth(0.014, 0.005, Ya) * smooth(xe - 0.06, xe - 0.14, X)
    alpha = np.maximum(alpha, quill)
    # The eye: rings round a heart, a little longer than wide.
    ex, ey = (X - xe) / 0.115, Y / 0.66
    d = np.hypot(ex, ey) * (1 + 0.10 * np.cos(np.arctan2(ey, ex) - np.pi))
    green, bronze = srgb('#1f5a2c'), srgb('#6a7428')
    col = mix(green, bronze, np.clip(0.5 + 0.5 * np.sin(x0 * 9 + Ya * 3), 0, 1) * 0.6)
    col = mix(col, srgb('#5a5a24'), loose * 0.5)
    rings = [(1.45, '#3a7a34'), (1.18, '#c9a83a'), (1.00, '#a8612a'), (0.80, '#1aa4a8'), (0.58, '#1662a0'), (0.40, '#0a1446')]
    for r, c in rings:
        col = mix(col, srgb(c), smooth(r + 0.06, r - 0.04, d))
    alpha = np.where(d < 1.25, np.maximum(alpha, edge * smooth(1.25, 1.0, d) * 0.98), alpha)
    sheen = 1 + 0.25 * np.clip(noise((h, w), 12, seed + 4, 2, wrap=False), -1, 1)
    col = col * sheen[..., None]
    col = mix(col, srgb('#e8dca0'), quill * 0.8)
    return np.dstack([np.clip(col, 0, 1), np.clip(alpha, 0, 1)])


def peacock_feather(f, root, up, side, length=0.26, width=0.13, bend=0.05, bone='Head', crop=0.52):
    """One feather standing from `root` along `up`, its face toward `side`
    (and so toward whoever looks at him), painted on the free corner of the
    hair sheet."""
    k = f.hk
    f.hair_sheet[:256 * k, 512 * k:] = feather_image(256 * k, 512 * k)
    up, side = unit(np.asarray(up, float)), unit(np.asarray(side, float))
    across = unit(np.cross(up, side))
    n = 8
    t = np.linspace(0, 1, n + 1)
    C = np.asarray(root) + up[None] * (t * length)[:, None] + side[None] * (-bend * t ** 2)[:, None]
    V = np.concatenate([C - across * width / 2, C + across * width / 2])
    V = np.stack([C - across * width / 2, C + across * width / 2], 1).reshape(-1, 3)
    u = 0.5 + 0.5 * (crop + (1 - crop) * t) * 0.998 + 0.001     # the dense upper part only
    UV = np.stack([np.stack([u, np.full(n + 1, 0.0005)], 1), np.stack([u, np.full(n + 1, 0.2495)], 1)], 1).reshape(-1, 2)
    N = np.tile(side, (len(V), 1))
    F = []
    for j in range(n):
        a = 2 * j
        F += [[a, a + 1, a + 3], [a, a + 3, a + 2]]
    W = np.zeros((len(V), len(f.body.bones)))
    W[:, f.body.bones.index(bone)] = 1
    f.groom.push(V, UV, N, np.array(F), W)


# -- what Kṛṣṇa carries and wears ------------------------------------------------------------

def flute(f, top, length=0.40, r=0.0105, x=0.03, tilt=0.55):
    """The bamboo flute tucked into his sash, slanting across the left of his
    waist: a mesh of its own ('Flute'), for the game to hide when he plays."""
    S, J = f.smith, f.J
    S.group = 'Flute'
    srf = f.surfaces()
    ax = unit(np.array([np.cos(tilt), 0.0, np.sin(tilt)]))       # rising toward his left
    mid = np.array([x, 0.0, top - 0.010])
    pts = []
    for u in np.linspace(-0.5, 0.5, 24):
        p = mid + ax * u * length
        y = f.front(p[0], p[2], srf)
        pts.append([p[0], y - r * 1.25 - 0.002, p[2]])
    P = np.array(pts)
    P[:, 1] = P[:, 1].min()                      # straight, against the foremost fold
    W = np.zeros((len(P), len(f.body.bones)))
    W[:, f.body.bones.index('Hips')] = 1
    S.tube(P, r, 'Hips', seg=12, color=BAMBOO, W=W)
    for e in (P[0], P[-1]):
        S.ball(e, r * 0.98, 'Hips', BAMBOO, rings=4, segs=12, W=W[0])
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    at = lambda s: np.array([np.interp(s * d[-1], d, P[:, k]) for k in range(3)])  # noqa: E731
    T = unit(P[-1] - P[0])
    for s in (0.10, 0.36, 0.64, 0.92):                  # the nodes of the cane, bound with silk
        c = at(s)
        a = np.linspace(0, 2 * np.pi, 17)[:-1]
        Q = c + (frame_of(T)[0][None] * np.cos(a)[:, None] + frame_of(T)[1][None] * np.sin(a)[:, None]) * r * 1.08
        S.tube(Q, 0.0022, 'Hips', seg=5, closed=True, color=matte('#8c1a1a') if s in (0.10, 0.92) else matte('#7a5a2a'), W=np.repeat(W[:1], len(Q), 0))
    out = unit(np.array([0, -1.0, 0.0]) - T * (T @ np.array([0, -1.0, 0])))
    for s in np.r_[0.80, np.linspace(0.30, 0.56, 6)]:  # the mouth hole and six finger holes
        S.ball(at(s) + out * r * 0.93, r * 0.30, 'Hips', matte('#1a120a'), rings=3, segs=8, scale=(1, 1, 0.35), R=frame_of(out), W=W[0])
    # A silk tassel from the lower end.
    e = P[0]
    for k in range(7):
        q = e + np.array([np.sin(k) * 0.004, -0.004, -0.008]) + np.array([0, 0, -1.0]) * np.linspace(0, 0.07, 6)[:, None] + np.array([np.cos(k * 1.7) * 0.006, 0, 0]) * np.linspace(0, 1, 6)[:, None]
        S.tube(q, 0.0016, 'Hips', seg=4, color=matte('#b01a1a'), W=np.repeat(W[:1], 6, 0))
    S.ball(e + np.array([0, -0.004, -0.008]), 0.0045, 'Hips', GOLD, W=W[0])
    S.group = None


def horn_bugle(f, top, side=-1):
    """A buffalo-horn bugle (śṛṅga) hanging at the hip from his sash."""
    S, J = f.smith, f.J
    srf = [f.torso, *f.surfaces()]
    t = np.linspace(0, 1, 16)
    y0 = J['Hips'][1] - 0.01
    z = top - 0.045 - 0.15 * t + 0.03 * t ** 2
    P = np.zeros((16, 3))
    for i, zz in enumerate(z):
        o = np.array([side * 0.6, y0, zz])
        best = None
        for q in srf:
            h = q.ray(o, (-side, 0, 0), 0.6)
            if h and (best is None or h[2] < best):
                best = h[2]
        x = side * 0.6 - side * (best if best is not None else 0.42)
        P[i] = [x + side * (0.016 + 0.020 * t[i]), y0 - 0.035 * np.sin(t[i] * 2.4), zz]
    P[:, 0] = ndimage.gaussian_filter1d(np.maximum.accumulate(P[:, 0] * side) * side, 2, mode='nearest')
    W = np.zeros((len(P), len(f.body.bones)))
    W[:, f.body.bones.index('Hips')] = 1
    for i in range(len(P) - 1):
        S.tube(P[i:i + 2], 0.013 * (1 - 0.8 * t[i]) + 0.002, 'Hips', seg=8, color=HORN, W=W[:2])
    S.tube(np.array([P[0] + [0, 0, 0.004], P[0] - [0, 0, 0.004]]), 0.0155, 'Hips', seg=10, color=GOLD, W=W[:2])


def makara(f, gem=EMERALD, r=0.016, sides=(-1, 1)):
    """Makara-kuṇḍala: earrings shaped as the makara, a leaping sea creature,
    its body a curl of gold with a stone for its eye and a fanned tail."""
    B, S, s = f.body, f.smith, f.body.s
    for sd in sides:
        e = B.ear[sd]
        lobe = e + np.array([sd * 0.002, -0.010, -0.024]) * s
        S.ball(lobe, 0.0042 * s, 'Head', rings=4, segs=8)
        since = len(S.pieces)
        c = lobe + np.array([sd * 0.003, 0, -r * 0.9]) * s
        a = np.linspace(-0.4 * np.pi, 1.25 * np.pi, 24)
        P = c + np.stack([np.full_like(a, sd * 0.003 * s), np.cos(a) * r * s * (1 - 0.25 * (a / a[-1])), -np.sin(a) * r * s * 1.1], 1)
        th = r * s * (0.30 - 0.18 * np.linspace(0, 1, len(a)))
        for i in range(len(a) - 1):
            S.tube(P[i:i + 2], float(th[i]), 'Head', seg=7)
        S.gem(P[1] + np.array([sd * 0.004, 0, 0]) * s, (sd, -0.4, 0.2), 0.0048 * s, 0.006 * s, 'Head', gem)
        S.leaf(P[-1], (sd, -0.5, 0), 0.010 * s, 0.014 * s, 'Head', up=unit(P[-1] - P[-3]), curl=0.2, beads=False, kind='flame')
        S.ball(c + np.array([0, 0, -r * 1.55]) * s, 0.0034 * s, 'Head', PEARL)
        f.dangles(since, 'drop', lobe[2] - 0.002 * s)


def kundala(f, sides=(1, -1), gem=RUBY, r=0.017):
    """Heavy round earrings; Balarāma wears one."""
    B, S, s = f.body, f.smith, f.body.s
    for sd in sides:
        e = B.ear[sd]
        lobe = e + np.array([sd * 0.002, -0.010, -0.024]) * s
        S.ball(lobe, 0.0045 * s, 'Head', rings=4, segs=8)
        since = len(S.pieces)
        a = np.linspace(0, 2 * np.pi, 21)[:-1]
        c = lobe + np.array([sd * 0.002, 0, -r - 0.003]) * [1, 1, s]
        P = c + np.stack([np.zeros(20), np.sin(a) * r * s, np.cos(a) * r * s], 1)
        S.tube(P, r * s * (0.16 + 0.12 * (0.5 - 0.5 * np.cos(a))), 'Head', seg=7, closed=True)
        S.gem(c + np.array([sd * 0.003 * s, 0, -r * s]), (sd, -0.4, 0), 0.0052 * s, 0.0065 * s, 'Head', gem)
        S.ball(c + np.array([0, 0, -r * 1.45 * s]), 0.0036 * s, 'Head', PEARL)
        f.dangles(since, 'drop', lobe[2] - 0.002 * s)


FOREST = ('#f4f0e2', '#e8b21e', '#d0302a', '#f07a1a', '#8a3aa8', '#f4f0e2', '#e05a8a')


def vanamala(f, drop, half=0.10, r=0.0115, surf=None, colors=FOREST, leaves=3):
    """The vanamālā: a garland of forest flowers and tulasī leaves to the knees."""
    since = len(f.smith.pieces)
    P = f.collar(drop, half=half, power=1.20, surf=surf, gap=0.004 + r * 0.8, n=120)
    P = np.concatenate([P, P[:1]])
    W = f.body.weights_at(P)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    n = int(d[-1] / (r * 0.80))
    T = np.gradient(P, axis=0)
    leaf = petal('#2c6a26')
    pal = [petal(c) for c in colors]
    rng = np.random.default_rng(7)
    for i in range(n):
        x = (i + 0.5) / n * d[-1]
        at = lambda A: np.array([np.interp(x, d, A[:, k]) for k in range(A.shape[1])])  # noqa: E731,B023
        p, t, w = at(P), unit(at(T)), at(W)
        if i % (leaves + 1) == leaves:
            # A sprig of tulasī: small pointed leaves round the string.
            for k in range(4):
                a = k * np.pi / 2 + i
                R = frame_of(t)
                o = (R[0] * np.cos(a) + R[1] * np.sin(a))
                f.smith.ball(p + o * r * 0.8, r * 0.55, 'Spine2', leaf, rings=3, segs=6, scale=(0.45, 0.25, 1.0), R=frame_of(unit(o + t * 0.4)), W=np.repeat(np.atleast_2d(w), 1, 0)[0])
        else:
            c = pal[int(rng.integers(0, len(pal)))]
            rg.bloom(f, p, t, r * rng.uniform(0.85, 1.1), c, w, turn=i * 0.9, petals=int(rng.choice([5, 5, 6, 8])))
    e = P[0]
    for k, (c, q) in enumerate(((leaf, 0.9), (pal[2], 1.3), (pal[1], 1.15), (pal[0], 1.0), (leaf, 0.8))):
        rg.bloom(f, e + np.array([0, -0.004, -r * (1.0 + 0.95 * k)]), np.array([0, -0.25, -1.0]), r * q, c, W[0], turn=k)
    f.dangles(since, 'beads', P[:, 2].min() + 0.65 * (P[:, 2].max() - P[:, 2].min()), k=3)


def kaustubha(f, drop=0.11):
    """The Kaustubha jewel on a chain of gold at his breast."""
    rg.garland(f, drop, r=0.0032, half=0.068, pendant=RUBY, surf=f.surfaces(), pend_h=0.030)


def circlet(f, z=0.050, gem=EMERALD, color=GOLD, front=True, tilt=0.08):
    """A band of gold round the head with a jewel at the brow."""
    B = f.body
    ring, c = rg.head_ring(f, z, 48, 0.010 * B.s, tilt)
    f.smith.sweep(ring, [(-0.0015, -0.0045), (0.0030, -0.0040), (0.0020, 0), (0.0030, 0.0040), (-0.0015, 0.0045)], 'Head', color=color)
    for i in range(0, 48, 4):
        o = unit(ring[i] - c)
        f.smith.ball(ring[i] + o * 0.0028, 0.0022 * B.s, 'Head', PEARL if i % 8 else color, rings=3, segs=5)
    if front:
        o = unit(ring[0] - c)
        f.smith.leaf(ring[0] + o * 0.003 + np.array([0, 0, 0.004]), o, 0.018 * B.s, 0.026 * B.s, 'Head', up=(0, 0, 1), gem=gem, curl=0.1)
    return ring, c


def pagri(f, base, gold=GOLDTHREAD, stripe=None, fat=1.0, tail=True):
    """A cowherd's turban: a length of cloth wound round the head, crossing at
    the brow, its loose end tucked at the back."""
    B = f.body
    ear = B.rel(B.ear[1])

    def phi(P):
        r = B.rel(P)
        x = np.abs(r[:, 0])
        clear = (ear[2] + 0.040) * smooth(0.050, 0.064, x) * smooth(0.044, 0.024, np.abs(r[:, 1] - ear[1] - 0.006))
        return (r[:, 2] - np.maximum(0.036 - 0.42 * np.clip(r[:, 1] + 0.02, 0, 1) - 1.2 * x ** 1.5, np.where(clear > 0, clear, -1))) * B.s
    s = f.shell('Turban', phi, off=0.006, px=(384, 256), relax=14, collide=False, base=base, gold=gold, stripes=stripe, rough=0.8)
    r = B.rel(s.V)
    c = np.array([0, 0.055, 0.020])
    d = r - c
    a = np.arctan2(d[:, 0], -d[:, 1])
    e = np.arctan2(d[:, 2], np.hypot(d[:, 0], d[:, 1]))
    edge = smooth(0.0, 0.020, phi(s.V) / B.s)
    k = (e * 5.4 + 0.42 * np.sin(a) * np.sign(np.cos(a * 0.5))) % 1.0
    roll = np.sin(np.pi * k) ** 0.55
    th = (0.013 + 0.016 * smooth(1.35, 0.35, e) * edge) * fat
    s.V = s.V + unit(d * [1, 1, 0.8]) * ((th * (0.55 + 0.62 * roll)) * (0.35 + 0.65 * edge) * B.s)[:, None]
    return s


def head_flowers(f, at, colors=('#f4f0e2', '#e8b21e', '#d0447a'), r=0.010, n=5, axis=(0, 0, 1)):
    """A few flowers tucked in the hair."""
    R = frame_of(axis)
    for i in range(n):
        a = i / n * 2 * np.pi
        p = np.asarray(at) + (R[0] * np.cos(a) + R[1] * np.sin(a)) * r * 1.4 * (i > 0)
        W = np.zeros(len(f.body.bones))
        W[f.body.bones.index('Head')] = 1
        rg.bloom(f, p, unit(np.asarray(axis, float) + (R[0] * np.cos(a) + R[1] * np.sin(a)) * 0.4), r, petal(colors[i % len(colors)]), W, turn=i)


# -- garments ---------------------------------------------------------------------------------

def silk(base, gold=GOLDTHREAD, motif='temple', butti='flower', size=0.020, gap=0.085, dirt=0.0, rough=None):
    look = dict(base=base, gold=gold, bottom=[(0.0, 0.012, 'solid'), (0.018, 0.034, motif), (0.058, 0.006, 'solid')], butti=butti, butti_gap=gap, butti_size=size, dirt=dirt)
    if rough is not None:
        look['rough'] = rough
    return look


def drape_look(base, gold=GOLDTHREAD, motif='paisley', second=None, dirt=0.0, rough=None, butti=None):
    look = dict(base=base, gold=gold, bottom=[(0.004, 0.010, 'solid'), (0.020, 0.040, motif), (0.068, 0.006, 'solid')], top=[(0.004, 0.010, 'solid'), (0.020, 0.040, motif)],
                sides=[(0.0, 0.006, 'solid')], dirt=dirt)
    if second:
        look['second'] = second
    if rough is not None:
        look['rough'] = rough
    if butti:
        look.update(butti=butti, butti_gap=0.07, butti_size=0.016)
    return look


def cowherd(f, cloth, edge, sash, scarf, hem=None, scarf_side=1, scarf_w=0.17, front=None, belt=False, gem=RUBY):
    """A cowherd boy's dress: a dhoti to the knee, a sash, a short shawl."""
    J = f.J
    knee = J['LeftLeg'][2]
    f.log('dhoti')
    top = dhoti(f, cloth, edge, sash, knee - 0.035 if hem is None else hem, fan=0.07, plate=0.052, gem=gem, flare=0.050, belt=belt, front=front)
    if scarf:
        f.log('shawl')
        shawl(f, scarf, width=scarf_w, back=0.42, front=0.40, side=scarf_side, out=0.84)
    return top


def choli(f, base, gold=GOLDTHREAD, sleeve=0.50, low=0.65, butti=True):
    J = f.J
    f.shell('Blouse', f.torso_phi(lerp(J['Spine1'], J['Spine2'], low)[2], neck_r=0.078, neck_drop=0.105, sleeve=sleeve, back_drop=0.12), off=0.0035, px=(512, 192), relax=10,
            base=base, gold=gold, bottom=[(0.0, 0.007, 'solid'), (0.010, 0.012, 'vine')], butti='flower' if butti else None, butti_gap=0.032, butti_size=0.009)


def lehenga(f, base, gold=GOLDTHREAD, border='temple', butti='flower', flare=0.10, second=None, hem=0.020):
    """A full gathered skirt to the ankles, with a broad woven border."""
    J = f.J
    top = J['Hips'][2] + 0.070
    look = dict(base=base, gold=gold, bottom=[(0.006, 0.010, 'solid'), (0.022, 0.050, border), (0.078, 0.006, 'solid'), (0.090, 0.018, 'vine')], butti=butti, butti_gap=0.06, butti_size=0.016)
    if second:
        look['second'] = second
    s = f.skirt('Lehenga', top, hem, ease=0.010, flare=flare, fold=0.024, folds=14, **look)
    s.px = (768, 448)
    s.soft = dict(kind='skirt', cols=8, links=3, spans=[(0.22, 1)])
    f.sash('Waist', top - 0.012, top + 0.022, thick=0.007, base=gold, gold=base, bottom=[(0.003, 0.006, 'solid')], top=[(0.003, 0.006, 'solid')]).px = (640, 64)
    return top


def veil(f, look, width=0.30, tuck=None, head=0.070, fall=0.62, name='Veil', over=0.028):
    """An odhni or a sari's end: tucked at the right of the waist, up across the
    breast to the left shoulder, over the head behind the hairline, and down
    over the right shoulder to hang behind."""
    J, B = f.J, f.body
    N = J['Neck']
    srf = f.surfaces()
    top = J['Hips'][2] + 0.07 if tuck is None else tuck
    sx = J['LeftArm'][0] * 0.78
    pts, nor = [], []
    for t in np.linspace(-0.04, 0.92, 12):          # across the breast
        x = lerp(-0.090, sx, np.clip(t, 0, 1) ** 0.9)
        z = lerp(top - 0.012, N[2] - 0.050, t if t < 0 else t ** 1.12)
        pts.append([x, f.front(x, z, srf) - 0.006, z])
        nor.append([1.6 * x, -1, 0.12])
    c = B.h(0, 0.045 + over, 0.010)                  # the middle of the head
    s0 = B.surface.ray(np.array([sx, N[1], N[2] + 0.3]), (0, 0, -1), 0.6)[0]
    pts.append(s0 + [0, -0.010, 0.010]); nor.append([0.3, -0.3, 1])
    # Up the side of the head behind the ear, over the crown, down the other side.
    for a in np.linspace(-1.0, 1.0, 15):
        an = a * np.pi / 2 * 0.98
        q = B.h(np.sin(-an) * 0.088 * (1 - 0.0 * abs(a)), 0.045 + over, head * np.cos(an) * 1.0 + 0.012)
        p = c + unit(q - c) * 0.30
        h = B.surface.ray(p, unit(c - p), 0.4)
        pts.append(h[0] + unit(p - c) * 0.02 if h else q); nor.append(unit(q - c))
    s1 = B.surface.ray(np.array([-sx, N[1], N[2] + 0.3]), (0, 0, -1), 0.6)[0]
    pts.append(s1 + [0, 0.010, 0.010]); nor.append([-0.3, 0.3, 1])
    for z in np.linspace(N[2] - 0.06, N[2] - fall, 12):   # down the back
        y = f.rear(-sx, z, srf)
        pts.append([-sx, y + 0.008, z]); nor.append([0, 1, 0.1])
    pts = np.array(pts, float)
    s = strip_over(f, name, pts, width, rows=170, cols=52, pleat=0.006, npleat=6, normals=np.array(nor),
                   widths=[0.22, 0.42, 0.56, 0.50, 0.52, 0.64, 0.66, 0.64, 0.62, 0.66, 0.76, 0.90, 1.0], gap=0.006, **look)
    s.px = (192, 1024)
    s.soft = dict(kind='shawl', cols=2, links=4, spans=[(0.74, 1)])
    return s


def strip_over(f, name, path, width, rows=90, cols=40, pleat=0.004, npleat=5, gap=0.008, normals=None, widths=None, blur=4, **look):
    """Figure.strip without its shoulder clamp: the cloth lies over the head
    as well as the shoulders, clear of the hair."""
    import cloth
    P = np.asarray(path, float)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    x = np.linspace(0, d[-1], rows)
    C = np.stack([ndimage.gaussian_filter1d(np.interp(x, d, P[:, k]), rows / 60, mode='nearest') for k in range(3)], 1)
    T = unit(np.gradient(C, axis=0))
    srfs = [f.torso, *f.surfaces()]
    nn = np.asarray(normals, float)
    n = np.stack([ndimage.gaussian_filter1d(np.interp(x, d, nn[:, k]), 2, mode='nearest') for k in range(3)], 1)
    n = unit(n - T * (n * T).sum(1, keepdims=True))
    S = np.cross(n, T)
    u = np.linspace(-0.5, 0.5, cols)
    w = np.full(rows, width) if widths is None else width * np.interp(np.linspace(0, 1, rows), np.linspace(0, 1, len(widths)), widths)
    G = C[:, None] + S[:, None] * u[None, :, None] * w[:, None, None]
    off = pleat * (0.5 + 0.5 * np.cos(u * npleat * 2 * np.pi))[None, :]
    head = f.body.rel(C)[:, 2] > -0.06
    for i in range(rows):
        for j in range(cols):
            o = G[i, j] + n[i] * 0.16
            best = None
            for srf in srfs:
                hh = srf.ray(o, -n[i], 0.30)
                if hh and (best is None or hh[2] < best[2]):
                    best = hh
            if best:
                G[i, j] = best[0] + n[i] * max(gap, 0.026 if head[i] else 0.018)
    dep = ((G - C[:, None]) * n[:, None]).sum(-1)
    dep2 = np.maximum(dep, ndimage.gaussian_filter(ndimage.maximum_filter(dep, (5, 3)), (3.0, 2.0), mode='nearest'))
    G = C[:, None] + S[:, None] * u[None, :, None] * w[:, None, None] + n[:, None] * (dep2 + off)[..., None]
    s = cloth.Sheet(name, G, blur=blur, covers=True)
    s.P = cloth.relax(s.P, False, 0.7)
    s.look = look
    f.sheets.append(s)
    f.as_collider(s)
    return s


def sari(f, base, border, blouse, motif='paisley', second=None, veil_over=True, butti='flower', hem=0.018, dirt=0.3):
    """A sari: a blouse, the wrap to the ankles with its pleats, and its end
    over the head (or over the shoulder and down the back)."""
    J, B = f.J, f.body
    top = J['Hips'][2] + 0.075
    s_ = dict(base=base, gold=border, second=second or (blouse, 0.075), bottom=[(0.006, 0.008, 'solid'), (0.022, 0.036, motif), (0.066, 0.006, 'solid')], butti=butti, butti_gap=0.075, butti_size=0.016, dirt=dirt)
    f.log('blouse')
    choli(f, blouse, border, sleeve=0.52, low=0.65)
    f.log('sari')
    s = f.skirt('Sari', top, hem, ease=0.007, flare=0.045, fold=0.012, folds=9, **s_)
    s.px = (704, 448)
    s.soft = dict(kind='skirt', cols=8, links=3, spans=[(0.22, 1)])
    s = f.pleats('SariPleats', 0.02, top + 0.004, hem + 0.004, 0.085, 0.20, n=8, depth=0.011, rows=90, cols=120, gap=0.006, **{**s_, 'butti': None})
    s.px, s.follow = (320, 448), 'Sari'
    pallu = dict(base=base, gold=border, second=second or (blouse, 0.16), bottom=[(0.006, 0.010, 'solid'), (0.026, 0.050, motif), (0.086, 0.030, 'temple'), (0.13, 0.008, 'solid')],
                 sides=[(0.0, 0.004, 'solid'), (0.007, 0.018, 'vine'), (0.028, 0.003, 'solid')], dirt=dirt * 0.8)
    if veil_over:
        veil(f, pallu, width=0.34, tuck=top, name='Pallu')
    else:
        srf = f.surfaces()            # the pallu over the shoulder and down the back, as Sītā wore it
        N = J['Neck']
        pts, nor = [], []
        sx = J['LeftArm'][0] * 0.80
        for t in np.linspace(-0.04, 0.92, 13):
            x = lerp(-0.095, sx, np.clip(t, 0, 1) ** 0.9)
            z = lerp(top - 0.012, N[2] - 0.045, t if t < 0 else t ** 1.12)
            pts.append([x, f.front(x, z, srf) - 0.006, z]); nor.append([1.6 * x, -1, 0.12])
        s0 = B.surface.ray(np.array([sx, N[1], N[2] + 0.3]), (0, 0, -1), 0.6)[0]
        pts += [s0 + [0, -0.03, 0.004], s0 + [0, 0.0, 0.010], s0 + [0, 0.04, 0.002]]
        nor += [[0, -0.5, 1], [0, 0, 1], [0, 0.5, 1]]
        for z in np.linspace(N[2] - 0.06, N[2] - 0.80, 14):
            pts.append([sx, f.rear(sx, z, srf) + 0.008, z]); nor.append([0, 1, 0.1])
        s = f.strip('Pallu', np.array(pts, float), 0.34, rows=150, cols=52, pleat=0.007, npleat=6, normals=np.array(nor),
                    widths=[0.22, 0.42, 0.56, 0.48, 0.30, 0.27, 0.42, 0.62, 0.76, 0.84], gap=0.006, frames=40, bend=0.12, **pallu)
        s.px = (192, 960)
        s.soft = dict(kind='shawl', cols=2, links=4, spans=[(0.62, 1)])
    return top


def woman_hair(f, root='#0b0705', tip='#22140d', braid=0.58, flowers=True, bun=False, grey=0.0):
    B = f.body
    sheets(f, root, tip, root, tip, grey=grey)
    combed(f, count=900, fine=1100, front=0.0600, arch=True, layer=0.009)
    nape = B.h(0, 0.172, -0.052)
    if bun:
        f.smith.ball(nape + [0, 0.012, 0.010], 0.040 * B.s, 'Head', matte(root), rings=12, segs=20, scale=(1.05, 0.85, 1.0))
        if flowers:
            jasmine(f, nape + [0, 0.012, 0.012], (0, 0.75, -0.35), r=0.044, n=24)
    else:
        plait(f, nape, length=braid, r=0.022, turns=7)
        if flowers:
            jasmine(f, nape + [0, 0.006, 0.0], (0, 0.75, -0.65), r=0.024, n=16)
    brows(f, thick=0.0027, count=190, length=0.0076)


def girl_jewels(f, bangle=RUBY, nose=True, tikka=True, necklace=EMERALD):
    srf = f.surfaces()
    if tikka:
        rg.tikka(f)
    if nose:
        rg.nath(f)
    rg.earrings(f, 'jhumka')
    rg.garland(f, 0.030, r=0.0028, half=0.058, pendant=None, color=PEARL, surf=srf)
    rg.garland(f, 0.090, r=0.0026, half=0.066, pendant=necklace, every=5, alt=PEARL, surf=srf, pend_h=0.022)
    c = matte(bangle, 0.25)
    rg.bangles(f, 6, colors=(GOLD, c, c, GOLD, c, c))
    rg.armlet(f, plate=False, width=0.012)
    rg.anklets(f, t=0.93, r=0.0028)


# -- the dresses -------------------------------------------------------------------------------

def krsna_hair(f, feather=True, crown=False):
    """Black curling locks to the shoulders, the upper hair drawn up and wound
    on the crown, a band of gold, and a peacock feather standing in the knot."""
    B = f.body
    # Black as a bee, not as paint: blue-black at the root, a little lighter
    # and warmer where the ends catch the sun.
    sheets(f, '#08070a', '#2c2430', '#08070a', '#2c2430')
    mane(f, count=1300, length=0.23, zmax=0.030, width=0.0150, wave=(0.010, 0.055), layer=0.018)
    if not crown:
        topknot(f, '#0a090c', '#33282f', flowers=False, wide=1.05)
        circlet(f, z=0.052, gem=EMERALD)
        head_flowers(f, B.h(0.030, 0.060, 0.128), r=0.008, n=4, axis=(0.5, 0.3, 1.0))
    brows(f, thick=0.0036, count=210, length=0.0090)
    if feather:
        k = 1.0 if not crown else 1.15
        peacock_feather(f, B.h(0.022, 0.082, 0.098 if not crown else 0.15), unit(np.array([0.38, 0.30, 1.0])), unit(np.array([0.20, -1.0, 0.10])),
                        length=0.15 * B.s * k, width=0.145 * B.s * k, bend=0.03 * B.s)


def dress_krsna(f):
    """The cowherd boy of Vṛndāvana: a pītāmbara of brilliant yellow silk, the
    flute in his sash, the vanamālā to his knees, makara earrings, gold at his
    arms, wrists and ankles, and a peacock feather in his hair."""
    J = f.J
    knee = J['LeftLeg'][2]
    yellow = dict(base='#f2b412', gold='#c4381a', bottom=[(0.0, 0.012, 'solid'), (0.017, 0.034, 'temple'), (0.056, 0.006, 'solid')], butti='flower', butti_gap=0.070, butti_size=0.018)
    f.log('pitambara')
    top = dhoti(f, yellow, '#c4381a', '#f2b412', lerp(knee, J['LeftFoot'][2], 0.30), fan=0.07, plate=0.050, gem=EMERALD, flare=0.054,
                front=dict(base='#f4bc1c', bottom=[(0.0, 0.012, 'solid'), (0.016, 0.040, 'paisley'), (0.060, 0.008, 'solid')], sides=[(0.0, 0.007, 'solid')]),
                sash_look=dict(gold='#1a6a3a'))
    shawl(f, drape_look('#f6c430', '#c4381a', 'paisley', second=('#1a6a3a', 0.08)), width=0.16, back=0.48, front=0.44, side=1, out=0.84)
    f.log('ornaments')
    flute(f, top)
    srf = f.surfaces()
    makara(f, EMERALD, r=0.015)
    kaustubha(f, 0.085)
    rg.garland(f, 0.045, r=0.0030, half=0.060, pendant=None, color=PEARL, surf=srf)
    vanamala(f, (J['Neck'][2] - knee) * 0.82, half=0.098, r=0.0150 * f.body.s, surf=srf)
    rg.armlet(f, gem=EMERALD, width=0.018, h=0.040)
    rg.cuffs(f, gem=RUBY, width=0.032, t=0.84)
    rg.anklets(f, r=0.0040)
    f.log('hair')
    krsna_hair(f)


def dress_krsna_baby(f):
    """Gopāla: a little yellow wrap, a string of bells at his waist, a tiger-claw
    charm, and his curls tied up in a knot with a peacock feather."""
    J, B = f.J, f.body
    knee, hip = J['LeftLeg'][2], J['Hips'][2]
    f.log('wrap')
    dhoti(f, dict(base='#f2b412', gold='#c4381a', bottom=[(0.0, 0.012, 'solid'), (0.018, 0.030, 'temple'), (0.052, 0.006, 'solid')], butti='flower', butti_gap=0.06, butti_size=0.020),
          '#c4381a', '#f2b412', knee - 0.02, top_up=0.12, fan=0.05, ends=False, belt=False, flare=0.040, back=False)
    f.log('gold')
    srf = f.surfaces()
    # The bells at his waist (kiṅkiṇī).
    P = f.waist_ring(hip + 0.065, 44, 0.008, extra=srf)
    W = np.zeros((len(P), len(B.bones)))
    W[:, B.bones.index('Hips')] = 1
    f.smith.tube(np.concatenate([P, P[:1]]), 0.0035, 'Hips', seg=5, closed=False, W=np.concatenate([W, W[:1]]))
    for i in range(0, len(P), 2):
        f.smith.ball(P[i] + np.array([0, 0, -0.012]), 0.0085, 'Hips', rings=4, segs=8, W=W[i])
    rg.garland(f, 0.15, r=0.0075, half=0.11, color=matte('#7a2c12', 0.05), surf=srf, every=4, alt=GOLD, pendant=RUBY, pend_h=0.035, gap=0.006)
    kundala(f, gem=EMERALD, r=0.011)
    rg.cuffs(f, t=0.80, width=0.018, style='rolled')
    rg.anklets(f, t=0.80, r=0.0060)
    f.log('hair')
    sheets(f, '#060507', '#201c24', '#060507', '#201c24')
    topknot(f, '#08070a', '#24202a', wide=1.75)
    brows(f, thick=0.0030, count=120, length=0.0085, lift=0.004)
    peacock_feather(f, B.h(0.020, 0.078, 0.112), unit(np.array([0.30, 0.30, 1.0])), unit(np.array([0.15, -1.0, 0.05])), length=0.12 * B.s, width=0.115 * B.s, bend=0.02 * B.s)


def dress_balarama(f, crown=False):
    """Balarāma: fair as the moon, in blue (nīlāmbara), one earring, his hair
    wound up in a knot."""
    J = f.J
    knee = J['LeftLeg'][2]
    blue = dict(base='#1d3a86', gold='#e8b44a', bottom=[(0.0, 0.012, 'solid'), (0.018, 0.036, 'temple'), (0.060, 0.006, 'solid')], butti='flower', butti_gap=0.080, butti_size=0.020)
    f.log('dhoti')
    hem = lerp(knee, J['LeftFoot'][2], 0.30 if not crown else 0.65)
    dhoti(f, blue, '#e8b44a', '#2a54b0', hem, fan=0.07, plate=0.060, gem=SAPPHIRE, flare=0.056,
          front=dict(base='#24469a', bottom=[(0.0, 0.012, 'solid'), (0.016, 0.040, 'paisley'), (0.060, 0.008, 'solid')], sides=[(0.0, 0.007, 'solid')]))
    shawl(f, drape_look('#3a66c0', '#f0c060', 'diamond'), width=0.18, back=0.52, front=0.48, side=1, out=0.86)
    f.log('gold')
    srf = f.surfaces()
    kundala(f, sides=(1,), gem=SAPPHIRE, r=0.019)
    rg.garland(f, 0.050, r=0.0034, half=0.066, pendant=SAPPHIRE, color=PEARL, every=5, alt=GOLD, surf=srf, pend_h=0.028)
    rg.flowers(f, 0.32 if not crown else 0.42, half=0.10, surf=srf)
    rg.armlet(f, gem=SAPPHIRE, width=0.022, h=0.046)
    rg.cuffs(f, gem=SAPPHIRE, width=0.040)
    rg.anklets(f)
    f.log('hair')
    sheets(f, '#0a0807', '#2e2219', '#0a0807', '#2e2219')
    if crown:
        rg.crown(f, height=0.85, gems=(SAPPHIRE, PEARL), front=SAPPHIRE, plates=5, plate_h=0.070)
        mane(f, count=950, length=0.22, zmax=0.046, wave=(0.008, 0.08))
    else:
        mane(f, count=900, length=0.17, zmax=0.030, wave=(0.007, 0.08))
        topknot(f, '#0e0b09', '#2a2018', flowers=True, wide=1.0)
        circlet(f, z=0.050, gem=SAPPHIRE)
    brows(f, thick=0.0040, count=220, length=0.0098)


def dress_gopa(cloth, edge, sash, scarf, hair='topknot', turban=None, stripe=None, horn=True, seed_beads='#6a2a12', skin_flowers=True, hem=None):
    """A sakhā of Vraja: dhoti, short shawl, beads, a horn bugle at the hip,
    and a turban or a topknot with flowers."""
    def fn(f):
        B = f.body
        top = cowherd(f, silk(cloth, edge, 'temple', butti='flower', size=0.018), edge, sash, drape_look(scarf, edge, 'diamond') if scarf else None, hem=hem)
        f.log('beads')
        srf = f.surfaces()
        if horn:
            horn_bugle(f, top)
        rg.garland(f, 0.075, r=0.0052, half=0.075, color=matte(seed_beads, 0.05), surf=srf, every=6, alt=GOLD, gap=0.008)
        rg.flowers(f, 0.22, half=0.095, r=0.0105, surf=srf) if skin_flowers else None
        rg.earrings(f, 'kundala', RUBY, r=0.011)
        rg.cuffs(f, width=0.022, style='rolled')
        rg.armlet(f, plate=False, width=0.014)
        rg.anklets(f, r=0.0032)
        f.log('hair')
        sheets(f, '#0a0706', '#2c1e16', '#0a0706', '#2c1e16')
        if turban:
            mane(f, count=700, length=0.13, zmax=0.010, wave=(0.008, 0.07))
            pagri(f, turban, stripe=stripe)
            head_flowers(f, B.h(0.055, 0.035, 0.080), r=0.008, n=3, axis=(1.0, -0.2, 0.4))
        elif hair == 'topknot':
            mane(f, count=620, length=0.15, zmax=0.030, wave=(0.010, 0.06))
            topknot(f, '#0c0907', '#2a1e16', flowers=True, wide=1.0)
        else:
            mane(f, count=700, length=0.16, zmax=0.075, wave=(0.010, 0.06))
            combed(f, count=400, fine=380, front=0.060, length=0.14, gather=(0, 0.20, 0.0))
        brows(f, thick=0.0036, count=190, length=0.0090)
    return fn


def dress_gopi(skirt, border, blouse, odhni, odhni_edge=None, butti='flower', jewel='#b01020', necklace=EMERALD, hair='#0b0705', tip='#22140d'):
    """A gopī: a lehenga to the ankles, a choli, an odhni over her head, her
    hair in a long braid with jasmine, bangles, a nose ring, anklets."""
    def fn(f):
        f.log('choli')
        choli(f, blouse, border, sleeve=0.48, low=0.62)
        f.log('lehenga')
        top = lehenga(f, skirt, border, butti=butti)
        f.log('odhni')
        veil(f, dict(base=odhni, gold=odhni_edge or border, bottom=[(0.006, 0.010, 'solid'), (0.024, 0.040, 'paisley'), (0.070, 0.006, 'solid')],
                     sides=[(0.0, 0.004, 'solid'), (0.007, 0.016, 'vine')], butti='flower', butti_gap=0.05, butti_size=0.012), width=0.32, tuck=top)
        f.log('jewels')
        girl_jewels(f, bangle=jewel, necklace=necklace)
        f.log('hair')
        woman_hair(f, hair, tip, braid=0.55)
        head_flowers(f, f.body.h(-0.062, 0.040, 0.050), r=0.0085, n=3, axis=(-1.0, -0.2, 0.3))
    return fn


def dress_yasoda(f):
    """Mother Yaśodā: a red sari bordered with saffron and gold over her head,
    a saffron blouse, red and gold bangles, a nose ring and vermilion."""
    sari(f, '#a8161a', '#f0b23a', '#e07a14', motif='paisley', second=('#e07a14', 0.08))
    f.log('jewels')
    girl_jewels(f, bangle='#b01020', necklace=RUBY)
    rg.garland(f, 0.15, r=0.0030, half=0.074, pendant=RUBY, color=matte('#1a1210', 0.2), every=5, alt=GOLD, surf=f.surfaces(), pend_h=0.024)
    f.log('hair')
    woman_hair(f, braid=0.50)


def dress_rohini(f):
    sari(f, '#e8d8b8', '#b8202a', '#b8202a', motif='temple', second=('#b8202a', 0.10))
    f.log('jewels')
    girl_jewels(f, bangle='#1a7a4a', necklace=EMERALD, tikka=False)
    woman_hair(f, braid=0.50)


def dress_gopi_elder(f):
    sari(f, '#7a3a20', '#d8a040', '#5a2a18', motif='diamond', second=('#d8a040', 0.06), dirt=0.6)
    f.log('jewels')
    rg.nath(f)
    rg.earrings(f, 'jhumka')
    rg.garland(f, 0.10, r=0.0050, half=0.070, color=matte('#5a2410', 0.05), surf=f.surfaces(), gap=0.010)
    rg.bangles(f, 3, colors=(GOLD, matte('#8a1a1a', 0.2), GOLD))
    woman_hair(f, '#b8b0a4', '#e8e2d6', braid=0.36, flowers=False)


def dress_nanda(f):
    """Nanda, chief of the cowherds: a white turban, white beard, a cream dhoti
    to the ankles and an ochre shawl."""
    J = f.J
    ankle = J['LeftFoot'][2]
    f.log('dhoti')
    dhoti(f, dict(base='#efe6d2', gold='#c8902e', bottom=[(0.0, 0.012, 'solid'), (0.018, 0.034, 'temple'), (0.058, 0.006, 'solid')], rough=0.75), '#c8902e', '#c87a22', ankle + 0.10, fan=0.06, flare=0.060, plate=0.060, gem=RUBY, belt=False)
    shawl(f, drape_look('#c8862a', '#f0c870', 'paisley', second=('#8a3a14', 0.08)), width=0.26, back=0.66, front=0.62)
    f.log('gold')
    srf = f.surfaces()
    pagri(f, '#f4efe4', gold='#d8b060', stripe=('#d8b060', 0.06, 0.004), fat=1.15)
    rg.earrings(f, 'kundala', RUBY, r=0.014)
    rg.garland(f, 0.11, r=0.0060, half=0.082, color=matte('#5a2410', 0.05), surf=srf, every=6, alt=GOLD, gap=0.010)
    rg.garland(f, 0.20, r=0.0045, half=0.092, pendant=RUBY, surf=srf, pend_h=0.034)
    rg.cuffs(f, width=0.030)
    rg.armlet(f, plate=False, width=0.018)
    P, W, c, r = rg.thread(f)
    f.smith.tube(P, r, 'Spine2', seg=5, closed=True, color=c, W=W)
    f.log('hair')
    sheets(f, '#c8c0b4', '#f4f0e8', '#c8c0b4', '#f4f0e8')
    mane(f, count=600, length=0.10, zmax=0.000, wave=(0.006, 0.07))
    beard(f, count=1500, length=0.040, chin=600, long=0.16, point=0.5, wide=1.7)
    moustache(f, reach=0.064, curl=30, count=220, thick=0.0048, droop=-28)
    brows(f, thick=0.0046, count=200, length=0.0120, wild=0.05)


def dress_gopa_elder(f):
    J = f.J
    ankle = J['LeftFoot'][2]
    dhoti(f, dict(base='#e6dcc6', gold='#8a5a2a', bottom=[(0.0, 0.010, 'solid'), (0.016, 0.022, 'diamond')], rough=0.8, dirt=0.4), '#8a5a2a', '#8a6a40', lerp(J['LeftLeg'][2], ankle, 0.55), fan=0.05, belt=False, ends=False)
    shawl(f, drape_look('#7a5a3a', '#c8a060', 'diamond', dirt=0.3, rough=0.85), width=0.24, back=0.56, front=0.52)
    pagri(f, '#c8b89a', gold='#8a5a2a', stripe=('#8a5a2a', 0.06, 0.004))
    rg.garland(f, 0.10, r=0.0055, half=0.08, color=matte('#5a2410', 0.05), surf=f.surfaces(), gap=0.010)
    rg.earrings(f, 'kundala', RUBY, r=0.011)
    sheets(f, '#9a9288', '#e0dad0', '#9a9288', '#e0dad0')
    mane(f, count=500, length=0.09, zmax=0.000, wave=(0.006, 0.07))
    beard(f, count=1200, length=0.026, chin=320, long=0.08, point=0.4, wide=1.5)
    moustache(f, reach=0.054, curl=20, count=180, thick=0.0044, droop=-30)
    brows(f, thick=0.0044, count=190, length=0.0115, wild=0.06)


def royal(f, cloth, edge, cape, gem=RUBY, crown_h=1.0, hem=None, plates=5, wheel=False, beard_=None, mous=None, hair=('#0a0807', '#2e2219'), feather=False,
          flowers=0.0, garland=True, thread=True, brows_=0.0040, wings=False, mane_len=0.24, mane_z=0.046):
    """Kings, princes and devas: silk to the ankles, a shawl, a crown, and gold."""
    J = f.J
    ankle = J['LeftFoot'][2]
    f.log('robes')
    dhoti(f, silk(cloth, edge, 'temple', butti='paisley', size=0.026, gap=0.090), edge, cape, ankle + 0.10 if hem is None else hem, fan=0.06, plate=0.075, gem=gem, flare=0.062)
    shawl(f, drape_look(cape, edge, 'paisley', second=(cloth, 0.08)), back=0.66, front=0.62, width=0.22)
    f.log('regalia')
    srf = f.surfaces()
    if crown_h:
        c, d, up = rg.crown(f, height=crown_h, gems=(gem, PEARL), front=gem, plates=plates, plate_h=0.070, wings=wings)
        if wheel:
            rg.wheel(f, c, d, up)
    rg.earrings(f, 'kundala', gem, r=0.017)
    rg.collar_plate(f, 0.060, width=0.024, gems=(gem, PEARL), leaves=9, leaf_h=0.028)
    if garland:
        rg.garland(f, 0.18, r=0.0050, half=0.090, pendant=gem, color=PEARL, every=6, alt=GOLD, surf=srf, pend_h=0.040)
    if flowers:
        rg.flowers(f, flowers, half=0.10, surf=srf)
    rg.armlet(f, gem=gem, width=0.026, h=0.056)
    rg.cuffs(f, gem=gem, width=0.048)
    rg.anklets(f)
    if thread:
        P, W, c_, r = rg.thread(f)
        f.smith.tube(P, r, 'Spine2', seg=5, closed=True, color=c_, W=W)
    f.log('hair')
    sheets(f, hair[0], hair[1], hair[0], hair[1])
    mane(f, count=950, length=mane_len, zmax=mane_z, wave=(0.008, 0.09))
    if beard_:
        beard(f, **beard_)
    if mous:
        moustache(f, **mous)
    brows(f, thick=brows_, count=200, length=0.0105)


def dress_krsna_prince(f):
    """Kṛṣṇa as the prince of the Yadus: yellow silk, a crown with a peacock
    feather, the Kaustubha and the vanamālā."""
    J = f.J
    ankle = J['LeftFoot'][2]
    f.log('robes')
    top = dhoti(f, silk('#f2b412', '#c4381a', 'temple', butti='flower', size=0.022), '#c4381a', '#f2b412', ankle + 0.09, fan=0.06, plate=0.070, gem=EMERALD, flare=0.062,
                sash_look=dict(gold='#1a6a3a'))
    shawl(f, drape_look('#f6c430', '#c4381a', 'paisley', second=('#1a6a3a', 0.08)), back=0.66, front=0.62, width=0.20)
    f.log('regalia')
    flute(f, top, length=0.46, r=0.012)
    srf = f.surfaces()
    c, d, up = rg.crown(f, height=0.95, gems=(EMERALD, RUBY), front=EMERALD, plates=5, plate_h=0.068)
    makara(f, EMERALD, r=0.018)
    rg.collar_plate(f, 0.055, width=0.022, gems=(EMERALD, RUBY), leaves=9, leaf_h=0.026)
    kaustubha(f, 0.13)
    vanamala(f, (J['Neck'][2] - J['LeftLeg'][2]) * 0.80, half=0.11, r=0.0125, surf=srf)
    rg.armlet(f, gem=EMERALD, width=0.026, h=0.054)
    rg.cuffs(f, gem=RUBY, width=0.046)
    rg.anklets(f)
    f.log('hair')
    sheets(f, '#050406', '#1c1820', '#050406', '#1c1820')
    mane(f, count=1150, length=0.25, zmax=0.046, width=0.0150, wave=(0.013, 0.05), layer=0.018)
    brows(f, thick=0.0038, count=220, length=0.0098)
    B = f.body
    peacock_feather(f, c + up * 0.15 * B.s + np.array([0.02, 0.04, 0]) * B.s, unit(np.array([0.30, 0.25, 1.0])), unit(np.array([0.15, -1.0, 0.05])),
                    length=0.20 * B.s, width=0.165 * B.s, bend=0.03 * B.s)


def dress_kamsa(f):
    royal(f, '#4a0810', '#c8962e', '#151012', gem=RUBY, crown_h=1.15, plates=7, wings=True,
          mous=dict(reach=0.066, curl=95, count=160, thick=0.0042, droop=-18), beard_=dict(count=1300, length=0.010, chin=200, long=0.03), hair=('#060506', '#1a1418'), brows_=0.0048)


def dress_vasudeva(f):
    royal(f, '#efe6d2', '#c8902e', '#7a1a2a', gem=RUBY, crown_h=0.55, plates=3, beard_=dict(count=1500, length=0.012, chin=320, long=0.05), mous=dict(reach=0.048, curl=40, count=140, thick=0.0038))


def dress_devaki(f):
    sari(f, '#b02860', '#e8b44a', '#5a1a6a', motif='paisley', second=('#5a1a6a', 0.08))
    girl_jewels(f, bangle='#b01020', necklace=RUBY)
    woman_hair(f, braid=0.55)


def dress_akrura(f):
    J = f.J
    ankle = J['LeftFoot'][2]
    dhoti(f, dict(base='#f2ecdc', gold='#c8902e', bottom=[(0.0, 0.012, 'solid'), (0.018, 0.030, 'temple'), (0.054, 0.006, 'solid')], rough=0.75), '#c8902e', '#d8a040', ankle + 0.10, fan=0.06, plate=0.060, gem=EMERALD, flare=0.06)
    shawl(f, drape_look('#e08a2c', '#f0c870', 'paisley'), back=0.66, front=0.62, width=0.24)
    srf = f.surfaces()
    pagri(f, '#f2e2b0', gold='#c8902e', stripe=('#c8902e', 0.06, 0.004))
    rg.earrings(f, 'kundala', EMERALD, r=0.014)
    rg.garland(f, 0.12, r=0.0055, half=0.082, color=matte('#3a6a2a', 0.05), surf=srf, gap=0.010)
    rg.flowers(f, 0.30, half=0.10, surf=srf)
    rg.cuffs(f, width=0.030)
    P, W, c, r = rg.thread(f)
    f.smith.tube(P, r, 'Spine2', seg=5, closed=True, color=c, W=W)
    sheets(f, '#5a5450', '#a8a098', '#5a5450', '#a8a098')
    mane(f, count=600, length=0.12, zmax=0.000, wave=(0.006, 0.07))
    beard(f, count=1500, length=0.014, chin=320, long=0.06, point=0.4)
    moustache(f, reach=0.050, curl=30, count=140, thick=0.0040)
    brows(f, thick=0.0042, count=190, length=0.0110)


def dress_uddhava(f):
    """Uddhava, Kṛṣṇa's friend, who came to Vraja wearing his master's garland and yellow cloth."""
    royal(f, '#e8b020', '#1a6a3a', '#1a6a3a', gem=EMERALD, crown_h=0.55, plates=3, flowers=0.36, garland=False,
          mous=dict(reach=0.040, curl=40, count=110, thick=0.0032))


def sage_hair(f, root, tip, beard_=True, knot=True, long_beard=0.15):
    B = f.body
    sheets(f, root, tip, root, tip)
    top = B.h(0, 0.075, 0.118)
    combed(f, count=700, fine=600, front=0.0560, gather=(0, 0.075, 0.125), length=0.16)
    if knot:
        for k, (rr, h) in enumerate(((0.034, 0.0), (0.030, 0.020), (0.022, 0.038))):
            a = np.linspace(0, 2 * np.pi, 30, endpoint=False)
            ring = top + np.stack([np.cos(a) * rr, np.sin(a) * rr, h + 0.004 * np.sin(a + k * 2)], 1) * B.s
            f.smith.tube(ring, 0.0125 * B.s, 'Head', seg=9, closed=True, color=matte(root))
        f.smith.ball(top + np.array([0, 0, 0.044]) * B.s, 0.020 * B.s, 'Head', matte(tip), rings=8, segs=14)
    if beard_:
        beard(f, count=1400, length=0.034, chin=520, long=long_beard, point=0.6, wide=1.6)
        moustache(f, reach=0.046, curl=-70, count=150, thick=0.0040, droop=-40, turn=(0.018, 0.036))
    brows(f, thick=0.0046, count=200, length=0.0125, wild=0.06)


def ascetic(f, cloth='#d8731c', scarf='#e08a2c', beads='#5a2410'):
    J = f.J
    ankle = J['LeftFoot'][2]
    f.log('cloth')
    dhoti(f, dict(base=cloth, gold='#a8481a', bottom=[(0.0, 0.008, 'solid')], rough=0.85, dirt=0.4), '#a8481a', cloth, ankle + 0.10, fan=0.03, flare=0.05, belt=False, ends=False)
    shawl(f, dict(base=scarf, gold='#a8481a', bottom=[(0.004, 0.008, 'solid')], top=[(0.004, 0.008, 'solid')], rough=0.85, dirt=0.3), back=0.70, front=0.66, width=0.26)
    seed_ = matte(beads, 0.05)
    srf = f.surfaces()
    rg.garland(f, 0.12, r=0.0062, half=0.082, color=seed_, surf=srf, gap=0.012)
    rg.garland(f, 0.24, r=0.0070, half=0.094, color=seed_, surf=srf, gap=0.012)
    P, W, c, r = rg.thread(f)
    f.smith.tube(P, r, 'Spine2', seg=5, closed=True, color=c, W=W)


def dress_narada(f):
    """Nārada Muni: saffron, tulasī beads, his hair in a knot, ever young."""
    ascetic(f, '#e0781c', '#f09030', beads='#c8a060')
    rg.flowers(f, 0.30, half=0.095, surf=f.surfaces())
    sage_hair(f, '#0a0807', '#2a1e16', beard_=False)


def dress_garga(f):
    ascetic(f, '#e8dcc0', '#d8731c')
    sage_hair(f, '#b8b0a2', '#f2ede2', long_beard=0.17)


def dress_brahmana(f):
    ascetic(f, '#efe6d2', '#e8dcc0', beads='#3a6a2a')
    sage_hair(f, '#8a8480', '#d0cac2', long_beard=0.08)


def dress_sudama(f):
    """Sudāmā: a thin brāhmaṇa in a worn, mended cloth."""
    J = f.J
    ankle = J['LeftFoot'][2]
    dhoti(f, dict(base='#d8ccb0', gold='#9a8a6a', bottom=[(0.0, 0.006, 'solid')], rough=0.9, dirt=1.0), '#9a8a6a', '#b8aa8a', lerp(J['LeftLeg'][2], ankle, 0.55), fan=0.03, flare=0.04, belt=False, ends=False)
    shawl(f, dict(base='#c8bc9e', gold='#9a8a6a', bottom=[(0.004, 0.006, 'solid')], top=[(0.004, 0.006, 'solid')], rough=0.9, dirt=1.0), back=0.50, front=0.46, width=0.20)
    P, W, c, r = rg.thread(f)
    f.smith.tube(P, r, 'Spine2', seg=5, closed=True, color=c, W=W)
    rg.garland(f, 0.11, r=0.0055, half=0.080, color=matte('#3a6a2a', 0.05), surf=f.surfaces(), gap=0.012)
    B = f.body
    sheets(f, '#1a1410', '#4a3a2c', '#1a1410', '#4a3a2c')
    combed(f, count=400, fine=300, front=0.075, length=0.10, gather=(0, 0.10, 0.12))      # a shaven head, a tuft at the crown
    f.smith.ball(B.h(0, 0.09, 0.118), 0.012 * B.s, 'Head', matte('#1a1410'), rings=6, segs=10)
    beard(f, count=1300, length=0.010, chin=200, long=0.04)
    brows(f, thick=0.0036, count=170, length=0.0100)


def dress_brahma(f):
    """Brahmā, the creator, golden as the lotus he was born from: a radiant
    elder in red and gold with a crown, a white beard, and a lotus garland."""
    royal(f, '#b8201a', '#f0c050', '#f0a020', gem=RUBY, crown_h=1.15, plates=7, wheel=True, flowers=0.42, garland=False,
          beard_=dict(count=1700, length=0.022, chin=620, long=0.16, point=0.6), mous=dict(reach=0.050, curl=-60, count=150, thick=0.0042, droop=-40, turn=(0.018, 0.036)),
          hair=('#d8d2c6', '#f8f4ec'), brows_=0.0046)


def dress_indra(f):
    royal(f, '#f2ecdc', '#e0a830', '#e8c060', gem=SAPPHIRE, crown_h=1.25, plates=7, wheel=True, wings=True, mous=dict(reach=0.044, curl=60, count=120, thick=0.0034))


def dress_demigod(f):
    royal(f, '#e8d8f0', '#e0b040', '#f0c8d8', gem=PEARL, crown_h=1.0, plates=5, flowers=0.36, garland=False)


def dress_king(f):
    """An elder king of the court: no crown but a royal turban of saffron and
    gold, a grey beard, cream silk and a blue shawl, so that he
    is never taken for Śiśupāla."""
    royal(f, '#efe4c8', '#c8902e', '#1a3a7a', gem=SAPPHIRE, crown_h=None, plates=3, hair=('#5a5450', '#b8b2a8'), mane_len=0.10, mane_z=0.0,
          beard_=dict(count=1300, length=0.030, chin=480, long=0.11, point=0.5, wide=1.5), mous=dict(reach=0.060, curl=40, count=170, thick=0.0046, droop=-24))
    pagri(f, '#e08a1a', gold='#f0c040', stripe=('#b8141c', 0.05, 0.005), fat=1.2)


def dress_jarasandha(f):
    royal(f, '#2a1440', '#c8962e', '#121018', gem=SAPPHIRE, crown_h=1.1, plates=7, beard_=dict(count=1700, length=0.016, chin=420, long=0.08, point=0.4),
          mous=dict(reach=0.064, curl=90, count=160, thick=0.0044, droop=-18), hair=('#060506', '#1a1418'), brows_=0.0050)


def dress_sisupala(f):
    royal(f, '#8a1020', '#e0a830', '#1a5a3a', gem=EMERALD, crown_h=1.0, plates=5, mous=dict(reach=0.058, curl=100, count=150, thick=0.0040, droop=-16), brows_=0.0044)


def dress_arjuna(f):
    """Arjuna, the bowman, dark and strong: white silk, a crown, an armlet and bracers."""
    royal(f, '#f2ecdc', '#c8902e', '#2a5aa8', gem=SAPPHIRE, crown_h=0.80, plates=5, hem=lerp(f.J['LeftLeg'][2], f.J['LeftFoot'][2], 0.55),
          mous=dict(reach=0.044, curl=50, count=120, thick=0.0034))


def queen(f, base, border, blouse, gem=RUBY, crown_h=0.46, bangle='#b01020', veil_over=False):
    sari(f, base, border, blouse, motif='paisley', second=(blouse, 0.08), veil_over=veil_over, dirt=0.1)
    f.log('jewels')
    srf = f.surfaces()
    if crown_h:
        rg.crown(f, height=crown_h, gems=(gem, PEARL), front=gem, plates=5, plate_h=0.052)
    rg.nath(f)
    rg.earrings(f, 'jhumka', gem)
    rg.collar_plate(f, 0.040, width=0.018, gems=(gem, PEARL), leaves=9, leaf_h=0.022, half=0.064)
    rg.garland(f, 0.110, r=0.0034, half=0.070, pendant=gem, color=PEARL, every=5, alt=GOLD, surf=srf, pend_h=0.028)
    rg.bangles(f, 6, colors=(GOLD, matte(bangle, 0.25), GOLD, matte(bangle, 0.25), GOLD, matte(bangle, 0.25)))
    rg.armlet(f, plate=False, width=0.016)
    rg.anklets(f, t=0.93, r=0.0030)
    f.log('hair')
    woman_hair(f, braid=0.62)


def dress_rukmini(f):
    queen(f, '#b0141c', '#f0c050', '#d89a1a', gem=RUBY)


def dress_satyabhama(f):
    queen(f, '#14606a', '#f0c050', '#c8327a', gem=EMERALD, bangle='#1a7a4a')


def dress_draupadi(f):
    queen(f, '#5a1a6a', '#f0c050', '#b0141c', gem=RUBY, crown_h=0.40)


def dress_putana(f):
    """Pūtanā as she came to Gokula: a lovely woman in rich silk, flowers in her hair."""
    queen(f, '#c0143a', '#f0c050', '#2a1a5a', gem=RUBY, crown_h=0.0, bangle='#2a1a5a')
    rg.tikka(f)
    rg.flowers(f, 0.26, half=0.090, surf=f.surfaces())


def dress_wrestler(cloth, beardy=False):
    """Kaṁsa's wrestlers: a short wrestler's wrap, oiled skin, a shaven head
    with a tuft, and a heavy moustache."""
    def fn(f):
        J, B = f.J, f.body
        hip, knee = J['Hips'][2], J['LeftLeg'][2]
        f.log('wrap')
        dhoti(f, dict(base=cloth, gold='#e0a830', bottom=[(0.0, 0.012, 'solid'), (0.018, 0.022, 'diamond')], rough=0.6), '#e0a830', '#2a1410', lerp(hip, knee, 0.45), top_up=0.05,
              fan=0.12, flare=0.030, ends=False, belt=True, plate=0.060, gem=RUBY)
        srf = f.surfaces()
        rg.armlet(f, plate=True, gem=RUBY, width=0.030, h=0.050)
        rg.cuffs(f, width=0.050, style='rolled')
        rg.garland(f, 0.10, r=0.0080, half=0.090, color=matte('#5a2410', 0.05), surf=srf, every=4, alt=GOLD, gap=0.010)
        rg.earrings(f, 'kundala', RUBY, r=0.016)
        sheets(f, '#060505', '#1a1412', '#060505', '#1a1412')
        combed(f, count=300, fine=200, front=0.080, length=0.06, gather=(0, 0.09, 0.12))
        f.smith.ball(B.h(0, 0.08, 0.120), 0.014 * B.s, 'Head', matte('#0a0807'), rings=6, segs=10)
        if beardy:
            beard(f, count=1500, length=0.014, chin=300, long=0.05)
        moustache(f, reach=0.070, curl=110, count=170, thick=0.0048, droop=-14)
        brows(f, thick=0.0054, count=220, length=0.0125, wild=0.06)
    return fn


def dress_soldier(f):
    """A soldier of Mathurā: a red wrap, a leather cuirass with brass, a turban."""
    J, B = f.J, f.body
    knee = J['LeftLeg'][2]
    dhoti(f, dict(base='#7a1a14', gold='#c8902e', bottom=[(0.0, 0.012, 'solid'), (0.018, 0.030, 'temple')], dirt=0.4, rough=0.8), '#c8902e', '#3a2414', knee - 0.02, fan=0.10, plate=0.070,
          gem=RUBY, ends=False, back=False, sash_look=dict(leather=True, bottom=(), top=()))
    bottom = lerp(J['Hips'], J['Spine'], 0.9)[2]
    f.shell('Cuirass', f.torso_phi(bottom, neck_r=0.088, neck_drop=0.05, sleeve=0.10, back_drop=0.03), off=0.010, px=(640, 320), relax=16,
            base='#4a2e1c', gold='#b88a48', leather=True, rough=0.42, bottom=[(0.0, 0.012, 'solid'), (0.02, 0.032, 'vine')], stripes=('#2a1a10', 0.085, 0.006), dirt=0.2)
    brass = matte('#c09048', 1.0)
    rg.shoulder_plates(f, brass, trim=brass, stud=brass, layers=2)
    rg.boss(f, np.array([0, 0, lerp(J['Spine2'], J['Neck'], 0.42)[2]]), r=0.055, color=brass, gem=RUBY)
    rg.cuffs(f, width=0.060, style='rolled')
    pagri(f, '#b8201a', gold='#e0a830', stripe=('#e0a830', 0.06, 0.004))
    rg.earrings(f, 'kundala', RUBY, r=0.012)
    sheets(f, '#0a0706', '#2a1c14', '#0a0706', '#2a1c14')
    mane(f, count=600, length=0.11, zmax=0.010, wave=(0.006, 0.07))
    moustache(f, reach=0.056, curl=80, count=150, thick=0.0042, droop=-20)
    brows(f, thick=0.0046, count=200, length=0.0115)


def dress_pralamba(f):
    """Pralamba, the demon who came among the boys as a cowherd: dark, broad,
    in a rough dark wrap, his hair wild."""
    top = cowherd(f, silk('#3a1a12', '#8a6a3a', 'diamond', butti=None, dirt=0.8, rough=0.85), '#8a6a3a', '#2a1410', drape_look('#5a2a14', '#8a6a3a', 'diamond', dirt=0.6, rough=0.85), scarf_w=0.20)
    srf = f.surfaces()
    horn_bugle(f, top)
    rg.garland(f, 0.10, r=0.0075, half=0.085, color=matte('#d8ccb0'), surf=srf, every=4, alt=RUBY, gap=0.010)
    rg.armlet(f, plate=False, width=0.026)
    rg.cuffs(f, width=0.040, style='rolled')
    rg.earrings(f, 'kundala', RUBY, r=0.018)
    sheets(f, '#060505', '#2a1a12', '#060505', '#2a1a12')
    mane(f, count=1000, length=0.26, wave=(0.012, 0.10), zmax=0.075)
    combed(f, count=460, front=0.058, length=0.14, gather=(0, 0.20, -0.02), fine=400)
    beard(f, count=1400, length=0.014, chin=300, long=0.05)
    moustache(f, reach=0.054, curl=-60, count=140, thick=0.0042, droop=-30)
    brows(f, thick=0.0056, count=220, length=0.0125, wild=0.08)


def dress_sankhacuda(f):
    """Śaṅkhacūḍa, a yakṣa of Kuvera's, with the jewel on his head that Kṛṣṇa took."""
    royal(f, '#121a14', '#c8962e', '#3a1a4a', gem=EMERALD, crown_h=None, garland=True, thread=False,
          mous=dict(reach=0.060, curl=100, count=160, thick=0.0044, droop=-18), beard_=dict(count=1500, length=0.014, chin=300, long=0.05), hair=('#060506', '#1a1418'), brows_=0.0052)
    B = f.body
    ring, c = circlet(f, z=0.060, gem=EMERALD, front=False)
    o = unit(ring[0] - c)
    f.smith.leaf(ring[0] + o * 0.003 + np.array([0, 0, 0.004]), o, 0.034 * B.s, 0.050 * B.s, 'Head', up=(0, 0, 1), gem=None, curl=0.12)
    f.smith.gem(ring[0] + o * 0.010 + np.array([0, 0, 0.026 * B.s]), o, 0.020 * B.s, 0.024 * B.s, 'Head', RUBY)


# -- faces ------------------------------------------------------------------------------------

def boyish(B):
    """A boy's softer face: fuller cheeks, a rounder chin, larger eyes."""
    for d in (-1, 1):
        push(B, (d * 0.046, -0.004, -0.060), (0.020, 0.034, 0.022), (d * 0.0020, -0.0020, 0))
        push(B, (d * 0.030, -0.020, -0.100), (0.018, 0.030, 0.016), (d * 0.0010, -0.0006, 0.0010))
    for d in (-1, 1):
        scale_about(B, tuple(B.rel(B.eyes[d][0])), (0.022, 0.050, 0.016), (1.05, 1.02, 1.05))


def ksmile(B):
    """The corners of the mouth lifted in a gentle smile, and lips like the bimba fruit."""
    L = B.rel(B.lips)
    for d in (-1, 1):
        push(B, L + (d * 0.022, 0.006, 0.001), (0.007, 0.020, 0.007), (d * 0.0008, 0.0004, 0.0016))
    scale_about(B, L, (0.028, 0.030, 0.014), (1.0, 1.0, 1.10))


def demonic(B):
    """A cruel set to the face: heavy brows, a hard jaw."""
    for d in (-1, 1):
        push(B, (d * 0.028, -0.030, 0.020), (0.022, 0.026, 0.008), (0, -0.0040, -0.0022))
        push(B, (d * 0.056, 0.020, -0.080), (0.022, 0.035, 0.022), (d * 0.0050, 0, -0.0010))


def dot(color='#0a0808', r=0.005, z=0.026):
    """A single round mark at the brow (the baby's dot of black)."""
    def fn(body, col, rough, rel, N, P):
        d = np.linalg.norm(rel[..., [0, 2]] - np.array([0, z]), axis=-1)
        m = smooth(r, r * 0.8, d) * (N[..., 1] < -0.4) * (rel[..., 1] < 0.03)
        return mix(col, srgb(color), m * 0.95), rough
    return fn


def baby_smile(B):
    """baby_face leaves the mouth a flat line whose ends droop: bend the whole
    mouth, lips and the skin round them, up at the corners into a happy smile,
    and lift the round cheeks over them. The same bend, made again, is his
    smile shape: the grown man's smile folds a mouth this small over itself."""
    L = B.rel(B.lips)
    r = B.rel(B.V)
    x, dz = r[:, 0], r[:, 2] - L[2]
    bend = np.clip(np.abs(x) / 0.026, 0, 1.15) ** 2.5
    fall = np.exp(-(dz / 0.024) ** 2) * smooth(0.075, 0.042, np.abs(x)) * (r[:, 1] < L[1] + 0.06)
    lift = sum(blob(r, L + np.array([d * 0.038, 0.004, 0.016]), (0.016, 0.020, 0.014)) for d in (1, -1))

    def field(k):
        D = np.zeros_like(B.V)
        D[:, 0] = 0.0015 * np.sign(x) * bend * fall
        D[:, 1] = 0.0015 * bend * fall - 0.0022 * lift
        D[:, 2] = 0.0050 * bend * fall + 0.0030 * lift
        return D * B.s * k
    B.V = B.V + field(1.0)
    # The other shapes were made for a grown mouth twice as wide: near the
    # mouth they are kept to a third.
    mouth = np.exp(-(dz / 0.032) ** 2) * smooth(0.085, 0.050, np.abs(x)) * (r[:, 1] < L[1] + 0.07)
    keep = (1 - 0.67 * mouth)[:, None]
    B.shapes = {n: d * keep for n, d in B.shapes.items()}
    # His smile shape only lifts the cheeks: any more and the corners of so
    # small a mouth part. Frowning takes the made smile away.
    above = smooth(0.006, 0.016, dz)     # nothing at the lips themselves, or they part
    B.shapes['mouthSmile'] = (0.0022 * lift * above)[:, None] * np.array([0, -0.6, 1.0]) * B.s
    for n in ('eyeSquintLeft', 'eyeSquintRight'):
        if n in B.shapes:
            B.shapes[n] = B.shapes[n] * smooth(0.010, 0.030, dz)[:, None]
    B.shapes['mouthFrown'] = field(-0.6)
    # A baby has hardly any teeth: drawn small and well back. Neither they nor
    # the tongue move with the face shapes.
    inner = np.setdiff1d(np.unique(np.concatenate([B.tris[m].ravel() for m in ('Teeth', 'Tongue') if m in B.tris])), np.unique(B.tris['Skin']))
    lip = B.lips + np.array([0, 0.012 * B.s, 0])
    B.V[inner] = lip + (B.V[inner] - lip) * np.array([0.75, 0.9, 0.6]) + np.array([0, 0.006 * B.s, 0])
    for d in B.shapes.values():
        d[inner] = 0
    if 'Teeth' in B.tris:
        t = np.setdiff1d(np.unique(B.tris['Teeth'].ravel()), np.unique(B.tris['Skin']))
        B.V[t] = lip + (B.V[t] - lip) * 0.05 + np.array([0, 0.030 * B.s, 0])
    B.refresh()


# -- skins ------------------------------------------------------------------------------------
# Each is the colour the skin scan is regraded to (its lights and pores kept).

def gopa_look(skin='#a8704a', **o):
    look = dict(skin=skin, reds=0.75, contrast=0.85, lips='#8a4a42', lips_w=0.45, warm='#b0603e', blush=0.6, kohl=0.55, shadow=0.3, iris='#5a3418', brow='#0a0706', lash='#070505', lash_w=0.5,
                marks=[brow_shade('#0a0706', 0.0030, 0.6), tilak('#c81a1a', '#f0e0b8')], cap=('#0c0908', long_cap(0.058, arch=True)), rough=0.5)
    look.update(o)
    return look


def gopi_look(skin='#b9805e', **o):
    look = dict(skin=skin, contrast=0.55, reds=0.7, lips='#a8384a', lips_w=0.50, warm='#c8564a', blush=0.9, kohl=0.55, shadow=0.20, iris='#6a3c1a', brow='#0c0705', lash='#080504', lash_w=0.8,
                marks=[makeup(lid='#7a3c38', lip='#a2343e', wing=0.45), brow_shade('#0c0705', 0.0024, 0.62), sita_marks], cap=('#0c0806', long_cap(0.0600, parted=True, arch=True)), rough=0.48)
    look.update(o)
    return look


def elder_look(skin='#a87452', **o):
    look = dict(skin=skin, reds=0.7, lips='#8a5448', lips_w=0.4, warm='#b0604a', blush=0.4, kohl=0.25, iris='#5a3818', brow='#e8e2d4', lash='#3a2a20', brow_w=0.7,
                marks=[tilak('#c81a1a', '#f0e0b8')], cap=('#c4bcae', long_cap(0.056)), rough=0.55)
    look.update(o)
    return look


def man_look(skin='#a06a48', **o):
    look = dict(skin=skin, reds=0.75, lips='#8a4a42', lips_w=0.45, warm='#b0603e', blush=0.5, kohl=0.55, iris='#5a3418', brow='#0a0706', lash='#070505', lash_w=0.4,
                marks=[brow_shade('#0a0706', 0.0032, 0.7), tilak()], cap=('#0c0908', under_crown(0.050)), rough=0.48)
    look.update(o)
    return look


# Kṛṣṇa's colour: the dark blue of a rain cloud, deep but luminous.
# Śyāma: the deep blue-black of a monsoon cloud, with a soft sheen.
# Not paint: the scan's own light and shade are kept (contrast), a little of
# its warmth lives on in the creases (reds), the lips are coral, and the palms
# and soles are rosy as lotus petals. The game gives it a silver-blue sheen and
# a blue light within (src/render/skin.js, told by `syama`).
KRSNA_SKIN = dict(skin='#2a3855', reds=0.42, contrast=0.95, lips='#9c4a5c', lips_w=0.40, lip_gloss=0.05, warm='#7a4a7c', blush=0.40, kohl=0.70, shadow=0.20, iris='#4a2c18', brow='#050406', lash='#040305', lash_w=0.85,
                  rough=0.40, relief=0.6, mottle=0.06, palm='#8e5a72', palm_w=0.40, palm_lift=0.85, flush=0.30, syama=1)

GOPA = both(heroic(0.15, 0.0), sculpt(0.10, 0.01), boyish)
GOPI = both(graceful(0.62, 0.9), lovely, VARMA)
SMILE = {'browInnerUp': 0.18, 'mouthSmile': 0.40, 'eyeSquintLeft': 0.18, 'eyeSquintRight': 0.18}
GENTLE = {'browInnerUp': 0.22, 'mouthSmile': 0.26, 'eyeBlinkLeft': 0.06, 'eyeBlinkRight': 0.06}
STERN = {'browDownLeft': 0.4, 'browDownRight': 0.4, 'mouthSmile': 0.05}
CRUEL = {'browDownLeft': 0.6, 'browDownRight': 0.6, 'noseSneerLeft': 0.2, 'noseSneerRight': 0.2, 'mouthSmile': 0.12}
FIERCE = {'browDownLeft': 0.85, 'browDownRight': 0.85, 'noseSneerLeft': 0.45, 'noseSneerRight': 0.45, 'mouthFrown': 0.3}
MAIN = dict(skin_size=2048, hair_size=2048)
MINOR = dict(skin_size=1024, hair_size=1024, hair_density=0.70)
# Beards follow the face's shapes, and each shape stores them again: fewer, wider.
BEARDED = dict(MINOR, hair_density=0.50)
SAGE = dict(MINOR, hair_density=0.42)    # a long beard, and long hair as well


def gopa_role(dress, skin='#a8704a', expression=SMILE, **o):
    return {**dict(expression=expression, shape=GOPA, dress=dress, look=gopa_look(skin)), **MINOR, **o}


def gopi_role(dress, skin='#b9805e', **o):
    look = o.pop('look', {})
    return {**dict(expression=GENTLE, shape=GOPI, dress=dress, look=gopi_look(skin, **look)), **MINOR, **o}


ROLES = {
    # -- the player
    'player_gopa': gopa_role(dress_gopa('#e0701c', '#f0c040', '#b8201a', '#2a8a4a', turban='#c8201a', stripe=('#f0c040', 0.06, 0.004)), '#a26a46', **MAIN),
    'player_gopi': gopi_role(dress_gopi('#c8327a', '#f0c040', '#1f7a4a', '#f0b020', odhni_edge='#c8327a'), '#b47c5a', **MAIN),
    # Kṛṣṇa, "his body dark like a new cloud, his cloth shining like lightning".
    'krsna': dict(expression={'browInnerUp': 0.20, 'mouthSmile': 0.50, 'eyeSquintLeft': 0.22, 'eyeSquintRight': 0.22, 'eyeBlinkLeft': 0.08, 'eyeBlinkRight': 0.08},
                  shape=both(sculpt(0.12, 0.01), graceful(0.42, 1.0, 0.0), boyish, princely, ksmile), dress=dress_krsna,
                  look=dict(KRSNA_SKIN, marks=[brow_shade('#050406', 0.0030, 0.7), tilak('#d01818', '#f4e4c0')], cap=('#06050a', long_cap(0.058, arch=True))), **MAIN),
    'balarama': dict(expression={'browInnerUp': 0.12, 'mouthSmile': 0.30}, shape=both(heroic(0.5, 0.002), sculpt(0.5, 0.02), boyish, noble), dress=dress_balarama,
                     look=dict(skin='#dcb090', reds=0.85, contrast=0.9, lips='#b0646a', lips_w=0.45, warm='#d88a7a', blush=0.6, kohl=0.55, iris='#4a3018', brow='#0a0706', lash='#070505', lash_w=0.5,
                               marks=[brow_shade('#0a0706', 0.0030, 0.6), tilak('#c81a1a', '#f0e0b8')], cap=('#0c0908', long_cap(0.058, arch=True)), rough=0.47), **MAIN),
    'yasoda': gopi_role(dress_yasoda, '#c48a62', look=dict(marks=[makeup(lid='#7a3c38', lip='#a2343e', wing=0.3), brow_shade('#0c0705', 0.0024, 0.62), sita_marks]), shape=both(graceful(0.5, 0.8), lovely, VARMA), **MAIN),
    'nanda': dict(expression={'browInnerUp': 0.25, 'mouthSmile': 0.28}, shape=both(sculpt(0.12, 0.0)), dress=dress_nanda, look=elder_look('#a87452', brow='#e8e2d4'), **MAIN),
    # -- the village
    'krsna_baby': dict(grow=child.grow, shape=both(child.plump, child.baby_face, baby_smile), dress=dress_krsna_baby, skin_size=2048, hair_size=2048,
                       expression={'browInnerUp': 0.20, 'eyeWideLeft': 0.15, 'eyeWideRight': 0.15, 'mouthSmile': 0.85, 'eyeSquintLeft': 0.15, 'eyeSquintRight': 0.15},
                       look=dict(KRSNA_SKIN, kohl=0.75, blush=0.6, pores=0.15, relief=0.15, marks=[brow_shade('#050406', 0.0022, 0.5), dot('#0a0808', 0.0055, 0.030)], cap=('#06050a', clear_ears(long_cap(0.058, arch=True))), rough=0.5)),
    'rohini': gopi_role(dress_rohini, '#d0a07c', shape=both(graceful(0.5, 0.8), lovely, VARMA)),
    'sridama': gopa_role(dress_gopa('#b8281e', '#f0c040', '#e8a020', '#f0c040'), '#9a6440'),
    'subala': gopa_role(dress_gopa('#2a8a3a', '#f0c040', '#e0701c', '#e8781e', turban='#f2ecdc', stripe=('#2a8a3a', 0.06, 0.004)), '#b07a54'),
    'stoka': gopa_role(dress_gopa('#b02a78', '#f0c040', '#f0b020', '#f0b020', hair='long'), '#a06844'),
    # Gopī A stands for Śrīmatī Rādhārāṇī: golden as molten gold, in blue.
    'gopi_a': gopi_role(dress_gopi('#1a2c78', '#f0c040', '#b0141c', '#2a3aa0', odhni_edge='#f0c040', butti='flower', necklace=RUBY), '#dca070',
                        look=dict(reds=0.85, contrast=0.62, blush=1.1, lips='#b0384a')),
    'gopi_b': gopi_role(dress_gopi('#b81c3a', '#f0c040', '#f0b020', '#e87a1a', jewel='#1a7a4a'), '#b07656'),
    'gopi_c': gopi_role(dress_gopi('#1f7a4a', '#f0c040', '#d84a8a', '#f2c840', odhni_edge='#d84a8a', jewel='#1a7a4a', necklace=RUBY), '#a26a4c'),
    'gopi_elder': dict(expression={'browInnerUp': 0.25, 'mouthSmile': 0.30}, shape=both(graceful(0.3, 0.6)), dress=dress_gopi_elder,
                       look=gopi_look('#a87452', marks=[brow_shade('#c8c0b4', 0.0024, 0.3), sita_marks], brow='#c8c0b4', kohl=0.3, cap=('#b8b0a4', long_cap(0.0600, parted=True, arch=True))), **MINOR),
    'gopa_elder': dict(expression={'browInnerUp': 0.2, 'mouthSmile': 0.3}, shape=both(sculpt(0.3, 0.0)), dress=dress_gopa_elder, look=elder_look('#9a6644'), **MINOR),
    # -- Mathurā, Dvārakā and beyond
    'krsna_prince': dict(expression={'browInnerUp': 0.18, 'mouthSmile': 0.42, 'eyeSquintLeft': 0.2, 'eyeSquintRight': 0.2, 'eyeBlinkLeft': 0.08, 'eyeBlinkRight': 0.08},
                         shape=both(heroic(0.55, 0.002), sculpt(0.35), graceful(0.40, 1.0, 0.0), princely, PRINCELY, ksmile), dress=dress_krsna_prince,
                         look=dict(KRSNA_SKIN, marks=[brow_shade('#050406', 0.0034, 0.75), tilak('#d01818', '#f4e4c0')], cap=('#06050a', under_crown(0.050))), **MAIN),
    'balarama_prince': dict(expression={'browInnerUp': 0.12, 'mouthSmile': 0.25}, shape=both(heroic(0.7, 0.003), sculpt(0.55), noble, MANLY), dress=lambda f: dress_balarama(f, crown=True),
                            look=man_look('#dcb090', reds=0.85, lips='#b0646a', warm='#d88a7a'), **MINOR),
    'kamsa': dict(expression=CRUEL, shape=both(heroic(0.9, 0.006), sculpt(1.0), noble, MANLY, demonic), dress=dress_kamsa,
                  look=man_look('#8a5a3c', reds=0.6, contrast=1.1, kohl=0.9, shadow=0.8, iris='#6a2a10', brow_w=1.6, marks=[brow_shade('#050405', 0.0042, 0.8), tripundra('#e8e2d4', '#8a0a10')], lips='#5a3440'), **MAIN),
    'vasudeva': dict(expression=GENTLE, shape=both(heroic(0.5, 0.0), sculpt(0.6), noble, MANLY), dress=dress_vasudeva, look=man_look('#a87250'), **BEARDED),
    'devaki': gopi_role(dress_devaki, '#c08862', shape=both(graceful(0.6, 0.85), lovely, VARMA)),
    'akrura': dict(expression=GENTLE, shape=both(sculpt(0.4, 0.0), noble), dress=dress_akrura, look=man_look('#a26c4a', cap=('#5a5450', long_cap(0.056))), **BEARDED),
    'uddhava': dict(expression=SMILE, shape=both(heroic(0.5, 0.0), sculpt(0.7), princely, PRINCELY), dress=dress_uddhava, look=man_look('#b07a52'), **BEARDED),
    'narada': dict(expression=SMILE, shape=both(sculpt(0.3, 0.0), princely), dress=dress_narada, look=man_look('#c08a5e', cap=('#0c0908', long_cap(0.056))), **MINOR),
    'garga': dict(expression={'browInnerUp': 0.3, 'mouthSmile': 0.2}, shape=both(sculpt(0.3, 0.0)), dress=dress_garga, look=elder_look('#b07a56', marks=[tripundra()]), **SAGE),
    'brahma': dict(expression={'browInnerUp': 0.2, 'mouthSmile': 0.25}, shape=both(heroic(0.5, 0.0), sculpt(0.6), noble), dress=dress_brahma,
                   look=man_look('#e0a85a', reds=0.5, contrast=0.7, brow='#e8e2d4', cap=('#d8d2c6', under_crown(0.050)), marks=[tilak('#c81a1a', '#f8f0d8')]), **SAGE),
    'indra': dict(expression=STERN, shape=both(heroic(0.8, 0.003), sculpt(1.0), noble, MANLY), dress=dress_indra, look=man_look('#d8a882', reds=0.6), **BEARDED),
    'chanura': dict(expression=FIERCE, shape=both(heroic(1.0, 0.010), sculpt(1.0), noble, MANLY, demonic), dress=dress_wrestler('#8a1a14'),
                    look=man_look('#7a5034', rough=0.36, contrast=1.15, kohl=0.8, shadow=0.9, marks=[brow_shade('#080605', 0.0046, 0.8), stubble(w=0.4)], cap=('#0c0908', long_cap(0.08))), **BEARDED),
    'mustika': dict(expression=FIERCE, shape=both(heroic(1.0, 0.012), sculpt(1.0), noble, MANLY, demonic), dress=dress_wrestler('#2a2a6a', beardy=True),
                    look=man_look('#6a4630', rough=0.36, contrast=1.15, kohl=0.8, shadow=0.9, marks=[brow_shade('#080605', 0.0046, 0.8), stubble(w=0.6)], cap=('#0c0908', long_cap(0.08))), **BEARDED),
    'rukmini': gopi_role(dress_rukmini, '#d8a47a', look=dict(reds=0.6, contrast=0.5)),
    'satyabhama': gopi_role(dress_satyabhama, '#c89068'),
    'jambavan': dict(expression={'browInnerUp': 0.3},
                     shape=both(sculpt(0.6, 0.0), bear, outline((-0.020, -0.0540, 0.020, 0.012), (-0.040, -0.0900, 0.024, 0.013), (-0.056, -0.0880, 0.026, 0.010), (-0.070, -0.0780, 0.028, 0.009), (-0.084, -0.0600, 0.028, 0.010), (-0.100, -0.0360, 0.030, 0.012))),
                     dress=dress_jambavan, skin_size=1024, hair_density=0.38,
                     look=dict(skin='#6a4c39', reds=0.5, lips='#241814', lips_w=0.7, warm='#5a3020', blush=0.2, kohl=0.8, iris='#8a4a14', sclera=0.35, brow='#8a7a68', lash='#0a0806', brow_w=0.4,
                               fur=dict(color='#523a29', light='#8c6a4e', bare=bare_bear, depth=0.34, grey=0.62), marks=[bear_nose], rough=0.6)),
    'sudama': dict(expression={'browInnerUp': 0.35, 'mouthSmile': 0.3}, shape=both(sculpt(0.2, 0.0)), dress=dress_sudama, look=man_look('#9a6644', cap=('#1a1410', long_cap(0.075)), marks=[tilak()]), **BEARDED),
    'arjuna': dict(expression=STERN, shape=both(heroic(0.85, 0.004), sculpt(1.0), princely, PRINCELY), dress=dress_arjuna, look=man_look('#8a5c3e'), **BEARDED),
    'draupadi': gopi_role(dress_draupadi, '#8e5c40', look=dict(reds=0.75, lips='#8a2a3a')),
    'jarasandha': dict(expression=CRUEL, shape=both(heroic(1.0, 0.008), sculpt(1.0), noble, MANLY, demonic), dress=dress_jarasandha,
                       look=man_look('#7a5038', kohl=0.9, shadow=0.8, marks=[brow_shade('#050405', 0.0046, 0.8), tripundra()]), **BEARDED),
    'sisupala': dict(expression=CRUEL, shape=both(heroic(0.8, 0.003), sculpt(0.9), noble, MANLY), dress=dress_sisupala, look=man_look('#a87250'), **BEARDED),
    'king': dict(expression=STERN, shape=both(heroic(0.4, 0.002), sculpt(0.25), noble), dress=dress_king, look=man_look('#a06a48'), **BEARDED),
    'brahmana': dict(expression={'browInnerUp': 0.3, 'mouthSmile': 0.25}, shape=both(sculpt(0.3, 0.0)), dress=dress_brahmana, look=elder_look('#a87452', marks=[tilak()]), **SAGE),
    'soldier': dict(expression=STERN, shape=both(heroic(0.9, 0.005), sculpt(1.0), noble, MANLY), dress=dress_soldier,
                    look=man_look('#94694c', marks=[brow_shade('#0c0806', 0.0034, 0.7), stubble(w=0.35)], cap=('#0c0908', long_cap(0.060))), **BEARDED),
    'demigod': dict(expression=GENTLE, shape=both(heroic(0.6, 0.002), sculpt(0.8), princely, PRINCELY), dress=dress_demigod, look=man_look('#dcae86', reds=0.6), **MINOR),
    'putana': gopi_role(dress_putana, '#d0a07a', look=dict(marks=[makeup(lid='#5a1a3a', lip='#b01830', wing=0.9), brow_shade('#0c0705', 0.0026, 0.65), sita_marks], lips='#b01830')),
    'pralamba': dict(expression=FIERCE, shape=both(heroic(0.9, 0.006), sculpt(1.0), noble, MANLY, demonic), dress=dress_pralamba,
                     look=man_look('#4e3426', contrast=1.15, kohl=0.9, shadow=0.9, iris='#8a3a10', marks=[brow_shade('#050404', 0.0046, 0.8), stubble(w=0.5)], cap=('#0c0908', long_cap(0.060))), **BEARDED),
    'sankhacuda': dict(expression=CRUEL, shape=both(heroic(0.9, 0.006), sculpt(1.0), noble, MANLY, demonic), dress=dress_sankhacuda,
                       look=man_look('#5a4a52', kohl=0.9, shadow=0.8, iris='#c8a020', marks=[brow_shade('#050405', 0.0046, 0.8)]), **MINOR),
}
