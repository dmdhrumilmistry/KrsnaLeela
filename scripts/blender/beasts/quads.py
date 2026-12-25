"""Hoofed beasts: Dhenuka the giant ass of Talavana, Keshi the wild horse,
Arishta the bull, Vatsasura in the shape of a calf, and Surabhi the
wish-fulfilling cow. Sculpted in canonical size (metres for a real animal),
then scaled."""

import numpy as np

from kit import PI, unit, lerp, smooth, srgb, mix, Clay, spline, sweep_mesh, noise3, cells, ico_c
from forge import Beast, RX, RY, RZ
from motion import curve
from quadkit import Quad, LEGS, merge, body_pose, pivot_about, neck_pose, tail_pose


def both(fn):
    for s in (1, -1):
        fn(s)


def scaled(K, S):
    """Loft sections (f, x, z, hw, hd) scaled."""
    return [tuple(np.asarray(k, float) * S) for k in K]


def Pt(f, x, z, S=1.0):
    return np.array([x, -f, z], float) * S


# -- shared paint --------------------------------------------------------------------------------

def fur_relief(P, S, flow=(0, 1, 0.35), k=1.0, seed=3):
    """Fine hair: noise stretched along the lie of the coat."""
    fl = unit(flow)
    # Squash the coordinate along the flow so the noise runs in strands.
    Q = P / S
    a = Q @ fl
    Qs = Q - np.outer(a, fl) + np.outer(a * 0.12, fl)
    return 0.6 * noise3(Qs * k, 140, seed, 2) + 0.4 * noise3(Q * k, 28, seed + 1, 2)


def eye_shell(b, c, r, M, bone='head', kind='eye'):
    V, F = ico_c(2)
    Vw = (V * np.asarray(r)) @ M.T + c
    b.add(Vw, F, kind, bone=bone, eu=(Vw - c) @ M[:, 2] / r[2], ef=(Vw - c) @ M[:, 1] / r[1], el=(Vw - c) @ M[:, 0] / r[0])


def eye_colour(tx, iris, glow=0.0, pupil='round'):
    eu, ef, el = tx.attrs['eu'], tx.attrs['ef'], tx.attrs['el']
    # Looking out sideways: the iris is where |el| is greatest.
    rr = np.hypot(eu, ef)
    if pupil == 'slit':
        pup = smooth(0.2, 0.1, np.abs(ef) * 1.5 + 0.0 * eu) * smooth(0.95, 0.6, np.abs(eu))
    elif pupil == 'bar':
        pup = smooth(0.16, 0.08, np.abs(eu)) * smooth(0.6, 0.4, np.abs(ef))
    else:
        pup = smooth(0.32, 0.22, rr)
    ir = smooth(0.85, 0.55, rr)
    c = mix(srgb('#0a0605'), iris, ir * (1 - pup))
    c = mix(c, srgb('#f2efe6') * 0.35, smooth(0.8, 1.0, rr))
    e = iris * (ir * (1 - pup) * glow)[:, None]
    return c, e


def basis_lr(f_dir=(0, -1, 0)):
    return np.eye(3)


def kind_mask(tx, b, name):
    return tx.kind == b.kinds.index(name) if name in b.kinds else np.zeros(len(tx.P), bool)


# -- equines -------------------------------------------------------------------------------------

HORSE = dict(
    body=[(-0.86, 0, 1.30, 0.05, 0.07), (-0.80, 0, 1.31, 0.20, 0.24), (-0.66, 0, 1.31, 0.285, 0.33), (-0.40, 0, 1.26, 0.31, 0.36), (-0.08, 0, 1.22, 0.32, 0.385),
          (0.22, 0, 1.24, 0.30, 0.385), (0.46, 0, 1.31, 0.255, 0.37), (0.62, 0, 1.33, 0.19, 0.30), (0.70, 0, 1.33, 0.10, 0.17)],
    neck=[(0.30, 0, 1.50, 0.15, 0.26), (0.52, 0, 1.62, 0.135, 0.25), (0.72, 0, 1.78, 0.115, 0.205), (0.88, 0, 1.94, 0.098, 0.155), (0.98, 0, 2.06, 0.088, 0.115), (1.03, 0, 2.12, 0.08, 0.08)],
    head=[(0.98, 0, 2.13, 0.09, 0.09), (1.05, 0, 2.08, 0.118, 0.135), (1.13, 0, 1.98, 0.11, 0.125), (1.24, 0, 1.85, 0.082, 0.095), (1.34, 0, 1.73, 0.07, 0.078),
          (1.41, 0, 1.64, 0.068, 0.068), (1.445, 0, 1.595, 0.05, 0.05)],
    fleg=[(0.48, .15, 1.42, .09, .17), (0.42, .19, 1.12, .085, .13), (0.405, .19, 0.98, .07, .095), (0.425, .18, 0.76, .055, .066), (0.44, .17, 0.57, .046, .052),
          (0.445, .168, 0.51, .043, .048), (0.45, .165, 0.32, .031, .036), (0.45, .165, 0.21, .035, .042), (0.47, .165, 0.12, .03, .034), (0.49, .165, 0.055, .045, .05), (0.50, .165, 0.012, .05, .054)],
    hleg=[(-0.56, .15, 1.33, .12, .23), (-0.50, .19, 1.08, .11, .18), (-0.53, .185, 0.90, .075, .12), (-0.64, .165, 0.68, .046, .075), (-0.72, .155, 0.56, .042, .058),
          (-0.71, .152, 0.42, .031, .037), (-0.685, .15, 0.21, .035, .042), (-0.66, .15, 0.11, .03, .034), (-0.64, .15, 0.05, .045, .05), (-0.63, .15, 0.012, .05, .054)],
    FJ=[(0.47, .15, 1.40), (0.40, .19, 1.0), (0.445, .168, 0.53), (0.45, .165, 0.2), (0.50, .165, 0.0)],
    HJ=[(-0.55, .15, 1.30), (-0.46, .19, 0.98), (-0.72, .155, 0.56), (-0.685, .15, 0.2), (-0.63, .15, 0.0)],
    spine=[(-0.55, 1.32), (-0.05, 1.30), (0.45, 1.45)],
    neckJ=[(0.42, 1.52), (0.66, 1.72), (0.86, 1.92), (1.0, 2.1)],
    headJ=[(1.0, 2.1), (1.43, 1.61)],
    tail=[(-0.84, 1.34), (-0.95, 1.18), (-1.0, 0.95), (-1.02, 0.7), (-1.03, 0.45)],
    ear=[(1.0, .058, 2.15), (0.99, .072, 2.24), (0.975, .088, 2.34)], earw=(0.034, 0.03, 0.004),
    eye=(1.15, .112, 2.0, .036), belly=0.84, tail_f=-0.86, head_f=0.97, muzzle=1.36,
    muscles=[(0.43, .16, 1.26, .09, .18, .2), (-0.5, .16, 1.18, .1, .22, .2), (0.62, .07, 1.68, .07, .2, .12)],
)

DONKEY = dict(
    body=[(-0.74, 0, 1.08, 0.05, 0.07), (-0.68, 0, 1.09, 0.17, 0.20), (-0.56, 0, 1.09, 0.235, 0.27), (-0.32, 0, 1.05, 0.26, 0.31), (-0.05, 0, 1.02, 0.27, 0.33),
          (0.20, 0, 1.03, 0.25, 0.33), (0.40, 0, 1.08, 0.21, 0.31), (0.54, 0, 1.10, 0.16, 0.25), (0.60, 0, 1.10, 0.08, 0.14)],
    neck=[(0.28, 0, 1.22, 0.125, 0.22), (0.46, 0, 1.33, 0.118, 0.215), (0.62, 0, 1.46, 0.102, 0.18), (0.74, 0, 1.58, 0.09, 0.14), (0.82, 0, 1.67, 0.082, 0.1), (0.86, 0, 1.71, 0.076, 0.076)],
    head=[(0.82, 0, 1.73, 0.088, 0.088), (0.89, 0, 1.68, 0.11, 0.13), (0.98, 0, 1.58, 0.105, 0.125), (1.10, 0, 1.44, 0.084, 0.10), (1.21, 0, 1.31, 0.076, 0.085),
          (1.28, 0, 1.23, 0.074, 0.074), (1.31, 0, 1.19, 0.052, 0.052)],
    fleg=[(0.40, .13, 1.16, .075, .14), (0.355, .16, 0.92, .07, .105), (0.345, .16, 0.80, .058, .078), (0.36, .15, 0.62, .045, .054), (0.37, .145, 0.46, .038, .043),
          (0.372, .143, 0.42, .036, .04), (0.375, .14, 0.26, .026, .03), (0.375, .14, 0.17, .029, .034), (0.39, .14, 0.10, .026, .029), (0.405, .14, 0.045, .036, .04), (0.41, .14, 0.01, .04, .043)],
    hleg=[(-0.48, .13, 1.10, .10, .19), (-0.42, .16, 0.90, .09, .15), (-0.46, .155, 0.74, .062, .10), (-0.55, .14, 0.56, .038, .062), (-0.61, .13, 0.46, .035, .048),
          (-0.60, .128, 0.34, .026, .031), (-0.58, .126, 0.17, .029, .034), (-0.56, .126, 0.09, .026, .029), (-0.545, .126, 0.04, .036, .04), (-0.54, .126, 0.01, .04, .043)],
    FJ=[(0.40, .13, 1.15), (0.345, .16, 0.80), (0.372, .143, 0.43), (0.375, .14, 0.16), (0.41, .14, 0.0)],
    HJ=[(-0.47, .13, 1.10), (-0.38, .16, 0.82), (-0.61, .13, 0.46), (-0.58, .126, 0.16), (-0.54, .126, 0.0)],
    spine=[(-0.47, 1.10), (-0.05, 1.08), (0.38, 1.2)],
    neckJ=[(0.36, 1.25), (0.56, 1.42), (0.72, 1.58), (0.84, 1.72)],
    headJ=[(0.84, 1.72), (1.30, 1.2)],
    tail=[(-0.72, 1.12), (-0.79, 0.98), (-0.82, 0.8), (-0.83, 0.6)],
    ear=[(0.85, .062, 1.77), (0.82, .09, 1.9), (0.79, .118, 2.0), (0.765, .14, 2.09)], earw=(0.045, 0.062, 0.05, 0.006),
    eye=(0.97, .118, 1.61, .036), belly=0.70, tail_f=-0.74, head_f=0.80, muzzle=1.2,
    muscles=[(0.37, .13, 1.04, .08, .15, .17), (-0.42, .13, 0.98, .09, .2, .17), (0.55, .06, 1.36, .06, .16, .1)],
)


def equine(name, A, S, coat, mane, glow, size=2048):
    """A horse or an ass. coat(f, x, z, P) -> colour; mane: 'vast' | 'brush'."""
    b = Beast(name)
    b.size = size
    b.sizes = dict(normal=2048, orm=1024, emit=512)
    b.ao_reach = 0.5 * S
    c = Clay()
    c.loft(scaled(A['body'], S), 60, 36, square=2.2)
    c.loft(scaled(A['neck'], S), 30, 28)
    c.loft(scaled(A['head'], S), 40, 28, square=2.3)
    hf = A['eye']
    # Cheeks, jaw, brows, nostrils.
    h0 = np.array(A['headJ'][0])
    h1 = np.array(A['headJ'][1])
    hl = np.linalg.norm(h1 - h0)

    def along(u, up=0.0):
        p = h0 + (h1 - h0) * u
        n = unit([-(h1 - h0)[1], (h1 - h0)[0]])
        return p + n * up
    for sd in (1, -1):
        q = along(0.18, -0.03 * hl / 0.7)
        c.ball(Pt(q[0], sd * 0.068 * hl / 0.7, q[1], S), np.array((0.045, 0.085, 0.085)) * S * hl / 0.7)
        q = along(0.4, 0.06 * hl / 0.7)
        c.ball(Pt(q[0], sd * 0.075 * hl / 0.7, q[1], S), np.array((0.03, 0.05, 0.03)) * S * hl / 0.7)
        q = along(0.96, -0.01)
        c.ball(Pt(q[0], sd * 0.04 * hl / 0.7, q[1], S), np.array((0.025, 0.03, 0.03)) * S * hl / 0.7)
    # Ears.
    for sd in (1, -1):
        E = A['ear']
        w = A['earw']
        c.loft(scaled([(e[0], sd * e[1], e[2], w[i] * 0.7, w[i]) for i, e in enumerate(E)], S), 16, 12)
    for m in A.get('muscles', []):
        both(lambda sd: c.ball(Pt(m[0], sd * m[1], m[2], S), np.array(m[3:6]) * S))
    both(lambda sd: c.loft(scaled([(k[0], sd * k[1], k[2], k[3], k[4]) for k in A['fleg']], S), 50, 18))
    both(lambda sd: c.loft(scaled([(k[0], sd * k[1], k[2], k[3], k[4]) for k in A['hleg']], S), 54, 18))
    V, F = c.melt(0.0085 * S, 4, faces=36000)
    b.add(V, F, 'skin')
    M = np.eye(3)
    for sd in (1, -1):
        e = Pt(hf[0], sd * hf[1], hf[2], S)
        Mx = np.stack([[sd, 0, 0], [0, -1, 0], [0, 0, 1]], 1).astype(float)
        eye_shell(b, e, np.array([0.55, 0.85, 0.8]) * hf[3] * S, Mx)

    # Hair: mane, forelock, tail.
    rng = np.random.default_rng(7)
    neck = spline(np.asarray(A['neck'], float), 60)
    if mane == 'vast':
        hairs = Clay()
        n = 120
        for j in range(n):
            u = (j + rng.uniform(0, 0.8)) / n
            k = neck[int(np.clip(u, 0, 0.999) * (len(neck) - 1))]
            f0, z0, hw, hd = k[0], k[2] + k[4] * 0.96, k[3], k[4]
            sd = 1 if j % 3 else -1
            L = (0.8 - 0.2 * u) * rng.uniform(0.75, 1.2)
            th = np.linspace(0, 1, 9)
            pts = []
            amax = rng.uniform(1.7, 2.3)
            for q in th:
                a = q * amax
                if a < PI / 2:
                    px = sd * (hw + 0.03) * np.sin(a) * 1.1
                    pz = (k[2]) + (hd + 0.04) * np.cos(a)
                else:
                    px = sd * (hw + 0.05) * 1.1
                    pz = k[2] - (a - PI / 2) * hd * 0.7
                pts.append([px + sd * 0.04 * q, -(f0 - 0.10 * q - 0.04 * np.sin(q * 5 + j)), pz - L * 0.25 * q ** 2])
            pts = np.array(pts) * S
            r = 0.042 * (1 - 0.85 * th) * S
            V2, F2 = sweep_mesh(spline(pts, 18), np.interp(np.linspace(0, 1, 18), th, r), np.interp(np.linspace(0, 1, 18), th, r * 0.45), (0, 1, 0), 8)
            hairs.add(V2, F2)
        # Forelock.
        for j in range(6):
            p0 = Pt(1.0 + 0.01 * j, (j - 2.5) * 0.02, 2.17, S)
            p1 = Pt(1.08 + 0.01 * j, (j - 2.5) * 0.03, 2.1, S)
            p2 = Pt(1.15, (j - 2.5) * 0.035, 1.98 - 0.02 * (j % 2), S)
            V2, F2 = sweep_mesh(spline(np.array([p0, p1, p2]), 12), np.linspace(0.03, 0.005, 12) * S, np.linspace(0.012, 0.003, 12) * S, (1, 0, 0), 8)
            hairs.add(V2, F2)
        # Tail: a fall of hair.
        for j in range(26):
            a = rng.uniform(-1, 1)
            L = rng.uniform(0.75, 1.0)
            T = np.asarray(A['tail'], float)
            pts = np.array([[a * 0.02, -T[0][0], T[0][1]], [a * 0.05, -(T[1][0] - 0.02), T[1][1]], [a * 0.08, -(T[2][0] - 0.05), T[2][1] - 0.05],
                            [a * 0.11, -(T[3][0] - 0.03 + 0.05 * a), T[3][1] - 0.15 * L], [a * 0.13, -(T[4][0] + 0.04 * rng.uniform(-1, 1)), T[4][1] - 0.3 * L]]) * S
            V2, F2 = sweep_mesh(spline(pts, 20), np.linspace(0.035, 0.008, 20) * S, np.linspace(0.02, 0.004, 20) * S, (1, 0, 0), 8)
            hairs.add(V2, F2)
        V2, F2 = hairs.mesh()
        b.add(V2, F2, 'hair')
    else:
        hairs = Clay()
        for j in range(44):
            u = j / 43
            k = neck[int(u * (len(neck) - 1))]
            f0, z0 = k[0], k[2] + k[4] * 0.93
            L = 0.11 * (1 - 0.3 * abs(u - 0.4))
            pts = np.array([[0, -f0, z0], [0.0, -(f0 - 0.01), z0 + L * 0.6], [0, -(f0 - 0.03), z0 + L]]) * S
            V2, F2 = sweep_mesh(spline(pts, 8), np.linspace(0.02, 0.006, 8) * S, np.linspace(0.06, 0.03, 8) * S, (1, 0, 0), 8)
            hairs.add(V2, F2)
        # A thin tail with a dark tuft.
        T = np.asarray(A['tail'], float)
        pts = np.c_[0 * T[:, 0], -T[:, 0], T[:, 1]] * S
        V2, F2 = sweep_mesh(spline(pts, 20), np.linspace(0.03, 0.018, 20) * S, np.linspace(0.03, 0.018, 20) * S, (1, 0, 0), 10)
        hairs.add(V2, F2)
        for j in range(10):
            a = rng.uniform(-1, 1, 2)
            q = pts[-1] + np.array([0, 0, 0.08 * S])
            V2, F2 = sweep_mesh(spline(np.array([q, q + np.array([a[0] * 0.02, a[1] * 0.02, -0.12]) * S, q + np.array([a[0] * 0.04, a[1] * 0.04, -0.26]) * S]), 10),
                                np.linspace(0.025, 0.006, 10) * S, np.linspace(0.025, 0.006, 10) * S, (1, 0, 0), 8)
            hairs.add(V2, F2)
        V2, F2 = hairs.mesh()
        b.add(V2, F2, 'hair')

    sp = A['spine']
    q = Quad(b, {'fl': [Pt(*j, S) for j in A['FJ']], 'fr': [Pt(j[0], -j[1], j[2], S) for j in A['FJ']],
                 'hl': [Pt(*j, S) for j in A['HJ']], 'hr': [Pt(j[0], -j[1], j[2], S) for j in A['HJ']]},
             [Pt(f, 0, z, S) for f, z in sp], [Pt(f, 0, z, S) for f, z in A['neckJ']], [Pt(f, 0, z, S) for f, z in A['headJ']],
             [Pt(f, 0, z, S) for f, z in A['tail']],
             ears=[(Pt(*A['ear'][0], S), Pt(*A['ear'][-1], S)), (Pt(A['ear'][0][0], -A['ear'][0][1], A['ear'][0][2], S), Pt(A['ear'][-1][0], -A['ear'][-1][1], A['ear'][-1][2], S))])
    e0 = np.array(A['ear'][0])

    def ear_fn(V):
        f, x, z = -V[:, 1] / S, V[:, 0] / S, V[:, 2] / S
        m = (z > e0[2] - 0.01) & (np.abs(f - e0[0] + 0.02) < 0.09) & (np.abs(x) > 0.03)
        return np.where(m, np.where(x > 0, 1, 2), 0)
    b.label = q.labeller(lambda f: np.full_like(f, A['belly'] * S * 1.08), A['tail_f'] * S, ear_fn=ear_fn, head_f=A['head_f'] * S)
    b.quad = q
    b.S = S

    def paint(tx):
        P = tx.P
        f, x, z = -P[:, 1] / S, P[:, 0] / S, P[:, 2] / S
        hair = kind_mask(tx, b, 'hair')
        eye = kind_mask(tx, b, 'eye')
        fr = fur_relief(P, S, (0, 1, 0.25))
        hr = noise3(P / S * np.array([1, 1, 0.12]) + 0 * P, 220, 9, 2)
        h = np.where(hair, 0.0025 * S * hr, 0.0012 * S * fr)
        hoof = smooth(0.075, 0.055, z) * (z < 0.1)
        h = np.where(hoof > 0.5, 0.0008 * S * noise3(P / S * [1, 1, 8], 30, 4, 2), h)
        h = np.where(eye, 0.0, h)
        if tx.need == 'height':
            return dict(height=h)
        col = coat(f, x, z, P / S)
        col = col * (0.88 + 0.12 * fr)[:, None]
        col = mix(col, srgb('#1a1612') * (0.8 + 0.3 * noise3(P / S, 40, 2, 2))[:, None], hoof)
        mc = b.extras_paint.get('mane')
        hc = mc(f, x, z) if mc else srgb('#141010')
        col = np.where(hair[:, None], hc * (0.7 + 0.45 * smooth(-0.6, 0.8, hr))[:, None], col)
        ec, ee = eye_colour(tx, glow[0], glow[1], 'bar')
        col = np.where(eye[:, None], ec, col)
        emit = np.where(eye[:, None], ee, 0.0)
        rough = np.where(hair, 0.55, np.where(hoof > 0.5, 0.45, 0.7 - 0.1 * smooth(0.7, 0.9, z)))
        rough = np.where(eye, 0.05, rough)
        ao = lerp(0.3, 1.0, tx.ao)
        col = col * np.where(eye, 1.0, ao)[:, None]
        return dict(color=col, height=h, rough=rough, metal=0.0, emit=emit)
    b.paint = paint
    b.extras_paint = {}
    return b, q


def stand_clips(cl, b, q, H, kind, stride=1.25):
    """The shared clips of a hoofed beast. H: height at the withers (m)."""
    S = b.S
    big = np.sqrt(S)
    c = q.centre
    fl_top = q.legs['fl'][0]

    def idle(t):
        T = 5.0
        w = 2 * PI * t / T
        d = np.array([0, 0, -0.006 * H * (1 + np.sin(2 * w))])
        R_h = RX(0.01 * np.sin(2 * w))
        look = 0.35 * np.sin(w) * smooth(0.2, 0.5, np.sin(w) ** 2) + 0.05 * np.sin(3 * w)
        p = merge(body_pose(q, R_h, np.eye(3), d), q.stand(None, d, R_h),
                  neck_pose(q, pitch=0.05 * np.sin(w + 1), yaw=look * 0.7, head_pitch=-0.03 * np.sin(w), head_yaw=look * 0.4),
                  tail_pose(q, t, 0.22, 0.0, 1.0))
        p['ear_L'] = RY(0.25 * np.sin(w * 2) * smooth(0.6, 0.9, np.sin(w * 3)))
        p['ear_R'] = RY(-0.2 * np.sin(w * 2 + 1))
        return p
    cl.clip('idle', 5.0, idle)

    Pw = 1.15 * big

    def walk(t):
        w = 2 * PI * t / Pw
        d = np.array([0, 0, -0.012 * H * (1 - np.cos(2 * w))])
        R_h = RZ(0.03 * np.sin(w)) @ RY(0.02 * np.sin(w))
        R_c = RZ(-0.03 * np.sin(w))
        p = merge(body_pose(q, R_h, R_c, d), q.gait(t, Pw, 0.5 * H, 0.1 * H, {'hl': 0.0, 'fl': 0.25, 'hr': 0.5, 'fr': 0.75}, 0.64, R_h, R_c, d, 0.9),
                  neck_pose(q, pitch=0.05 * np.sin(2 * w), yaw=0.04 * np.sin(w), head_pitch=-0.04 * np.sin(2 * w)),
                  tail_pose(q, t, 0.12, 0.05, 1.0 / Pw))
        return p
    cl.clip('walk', Pw, walk)

    Pr = 0.62 * big

    def run(t, head_down=0.0, name='run'):
        w = 2 * PI * t / Pr
        d = np.array([0, 0, 0.03 * H * np.sin(w * 1 + 0.6) - 0.02 * H])
        R_h = RX(0.07 * np.sin(w + 0.3))
        R_c = RX(-0.05 * np.sin(w + 0.3))
        R_c = R_c @ RX(0.05 * head_down)
        p = merge(body_pose(q, R_h, R_c, d), q.gait(t, Pr, stride * H, 0.2 * H, {'hl': 0.0, 'hr': 0.08, 'fl': 0.5, 'fr': 0.6}, 0.38, R_h, R_c, d, 1.3),
                  neck_pose(q, pitch=0.18 * np.sin(w + 1.2) + 0.4 * head_down, yaw=0.0, head_pitch=-0.1 * np.sin(w + 1.6) + 0.3 * head_down),
                  tail_pose(q, t, 0.1, 0.6, 2.0))
        p['ear_L'] = RX(0.4 * head_down + 0.3)
        p['ear_R'] = RX(0.4 * head_down + 0.3)
        return p
    cl.clip('run' if kind == 'horse' else 'charge', Pr, lambda t: run(t, 0.0 if kind == 'horse' else 1.0))

    def defeated(t):
        k1 = curve(t, [(0, 0), (0.5, 0.0), (1.3, 1), (3.2, 1)])
        k2 = curve(t, [(0, 0), (1.1, 0), (2.2, 1), (3.2, 1)])
        sway = 0.06 * np.sin(t * 7) * (1 - k1)
        roll = 1.32 * k2
        R_b = RY(roll) @ RX(0.12 * k1 * (1 - k2)) @ RZ(sway)
        hw = 0.33 * S
        d = np.array([-0.15 * H * k2, 0, -(c[2] - hw * 1.05) * k1 * 0.45 - (c[2] * 0.55 - hw * 0.4) * k2])
        p = merge(body_pose(q, np.eye(3), np.eye(3), d, R_b),
                  neck_pose(q, pitch=0.35 * k1 - 0.55 * k2, yaw=0.25 * k2, head_pitch=0.2 * k1 + 0.25 * k2, roll=-0.2 * k2),
                  tail_pose(q, t, 0.1 * (1 - k2), 0.0, 1.0))
        for k in LEGS:
            p.update(q.limp(k, k1 * (1 - 0.6 * k2) + 0.2 * k2))
        p['ear_L'] = RX(-0.5 * k2)
        p['ear_R'] = RX(-0.5 * k2)
        return p
    cl.clip('defeated', 3.2, defeated, loop=False)

    def kick(t, both_legs=True, name='attack'):
        """Weight on the forelegs, the croup thrown up, hind legs lashing back."""
        k = curve(t, [(0, 0), (0.35, 0.3), (0.55, 1), (0.8, 1), (1.3, 0)])
        lash = curve(t, [(0, 0), (0.35, -0.3), (0.52, 1), (0.75, 0.8), (1.3, 0)])
        R_b = RX(0.32 * k)
        feet_f = (q.legs['fl'][4] + q.legs['fr'][4]) / 2
        d = pivot_about(R_b, feet_f, c)
        p = merge(body_pose(q, np.eye(3), np.eye(3), d, R_b), q.stand(R_b, d, only=('fl', 'fr')),
                  neck_pose(q, pitch=0.45 * k, yaw=0.15 * k, head_pitch=-0.2 * k), tail_pose(q, t, 0.3, -0.8 * k, 3))
        for leg in ('hl', 'hr'):
            a = lash if (both_legs or leg == 'hl') else 0.3 * k
            p[f'{leg}_up'] = RX(0.85 * a)
            p[f'{leg}_lo'] = RX(0.25 * a)
            p[f'{leg}_can'] = RX(-0.3 * a)
            p[f'{leg}_hoof'] = RX(0.4 * a)
        p['ear_L'] = RX(0.6 * k)
        p['ear_R'] = RX(0.6 * k)
        return p
    if kind == 'donkey':
        cl.clip('attack', 1.3, kick, loop=False)

    def rear(t):
        """Up on the hind legs, forelegs pawing the air."""
        k = curve(t, [(0, 0), (0.6, 1), (1.9, 1), (2.6, 0)])
        R_b = RX(-0.85 * k)
        feet_h = (q.legs['hl'][4] + q.legs['hr'][4]) / 2 + np.array([0, -0.05 * S, 0])
        d = pivot_about(R_b, feet_h, c)
        paw = np.sin(t * 2 * PI / 0.55)
        p = merge(body_pose(q, np.eye(3), RX(-0.1 * k), d, R_b), q.stand(R_b, d, only=('hl', 'hr'), flex={'hl': -0.15 * k, 'hr': -0.15 * k}),
                  neck_pose(q, pitch=0.35 * k, yaw=0.1 * np.sin(t * 3) * k, head_pitch=0.1 * k), tail_pose(q, t, 0.2, 0.0, 2))
        for leg, ph in (('fl', 0), ('fr', PI)):
            a = k * (0.55 + 0.35 * np.sin(t * 2 * PI / 0.55 + ph))
            p[f'{leg}_up'] = RX(-0.6 * a)
            p[f'{leg}_lo'] = RX(0.2 * a)
            p[f'{leg}_can'] = RX(1.3 * a)
            p[f'{leg}_hoof'] = RX(0.5 * a)
        p['ear_L'] = RX(0.7 * k)
        p['ear_R'] = RX(0.7 * k)
        return p
    if kind == 'horse':
        cl.clip('rear', 2.6, rear, loop=False)

        def strike(t):
            """A lunge: half rearing, then the forelegs and the bared head
            come down on the foe."""
            k = curve(t, [(0, 0), (0.45, 1), (0.75, -0.3), (1.0, -0.4), (1.6, 0)])
            up = max(k, 0)
            R_b = RX(-0.5 * up + 0.12 * max(-k, 0))
            feet_h = (q.legs['hl'][4] + q.legs['hr'][4]) / 2
            d = pivot_about(R_b, feet_h, c) + np.array([0, -0.35 * H * max(-k, 0), 0])
            p = merge(body_pose(q, np.eye(3), np.eye(3), d, R_b), q.stand(R_b, d, only=('hl', 'hr')),
                      neck_pose(q, pitch=0.2 * up + 0.5 * max(-k, 0), head_pitch=0.3 * max(-k, 0)), tail_pose(q, t, 0.3, 0.3, 3))
            for leg, ph in (('fl', 0.0), ('fr', 0.1)):
                a = curve(t - ph, [(0, 0), (0.45, 1), (0.8, -0.2), (1.6, 0)])
                p[f'{leg}_up'] = RX(-0.9 * a)
                p[f'{leg}_lo'] = RX(-0.1 * a)
                p[f'{leg}_can'] = RX(0.9 * max(a, 0))
                p[f'{leg}_hoof'] = RX(0.3 * a)
            p['ear_L'] = RX(0.8 * abs(k))
            p['ear_R'] = RX(0.8 * abs(k))
            return p
        cl.clip('attack', 1.6, strike, loop=False)
    return dict(idle=idle, walk=walk, run=run, defeated=defeated, kick=kick, rear=rear, _dur=dict(idle=5.0, walk=Pw, run=Pr))


# -- Dhenuka ---------------------------------------------------------------------------------------

def dhenuka():
    S = 2.0
    base, pale, dark = srgb('#3a332d'), srgb('#9a8c78'), srgb('#110e0c')

    def coat(f, x, z, P):
        c = mix(base * 0.8, base * 1.15, smooth(-0.5, 0.5, noise3(P, 6, 2)))
        # The ass's markings: a dark line down the back and across the shoulders.
        stripe = smooth(0.035, 0.015, np.abs(x)) * smooth(1.18, 1.3, z + 0.12 * (f > 0.5))
        cross = smooth(0.05, 0.02, np.abs(f - 0.36 + 0.06 * (1.3 - z))) * smooth(0.95, 1.15, z) * (f < 0.6)
        c = mix(c, dark, 0.85 * np.clip(stripe + cross, 0, 1))
        belly = smooth(0.8, 0.68, z) * smooth(0.12, 0.25, np.abs(x) * 0 + 1) * (f > -0.6) * (f < 0.5)
        muzzle = smooth(1.13, 1.2, f) * (z > 1.0)
        ring = 0
        c = mix(c, pale, np.clip(belly * 0.8 + muzzle, 0, 1))
        c = mix(c, dark * 0.6, smooth(1.27, 1.31, f) * (z > 1.0))
        c = mix(c, dark, smooth(0.42, 0.3, z) * 0.5)
        ears = smooth(1.95, 2.06, z)
        c = mix(c, dark, ears)
        return c
    b, q = equine('dhenuka', DONKEY, S, coat, 'brush', (srgb('#ff3a10'), 1.0))
    b.extras_paint['mane'] = lambda f, x, z: srgb('#1a1612')
    H = 1.35 * S
    b.extras = dict(kind='donkey', withers=round(H, 2))

    def anim(cl, beast):
        stand_clips(cl, b, q, H, 'donkey')
        # walk exists; charge was made by run with the head low.
    b.anim = anim
    return b


# -- Keshi -----------------------------------------------------------------------------------------

def kesi():
    S = 2.15
    base = srgb('#4a2a1c')

    def coat(f, x, z, P):
        c = mix(base * 0.7, base * 1.25, smooth(-0.6, 0.6, noise3(P, 5, 4)))
        # Dapples and a darker cast on the legs and face.
        e, d, i = cells(P, 0.09, 6)
        c = c * (1 + 0.12 * smooth(0.3, 0.9, e) * smooth(0.9, 1.2, z))[:, None]
        c = mix(c, srgb('#0e0b0a'), smooth(0.75, 0.45, z) * 0.75)
        c = mix(c, srgb('#120e0c'), smooth(1.3, 1.4, f) * 0.7)
        # Muscle highlights: shoulder and haunch.
        return c
    b, q = equine('kesi', HORSE, S, coat, 'vast', (srgb('#ff5a12'), 1.1))
    b.extras_paint['mane'] = lambda f, x, z: srgb('#0f0c0b')
    H = 1.6 * S
    b.extras = dict(kind='horse', withers=round(H, 2))

    def anim(cl, beast):
        stand_clips(cl, b, q, H, 'horse')
    b.anim = anim
    return b


# -- bovines ---------------------------------------------------------------------------------------

COW = dict(
    body=[(-.83, 0, 1.13, .07, .09), (-.77, 0, 1.12, .17, .19), (-.62, 0, 1.08, .25, .28), (-.40, 0, 1.03, .275, .32), (-.10, 0, .97, .315, .355), (.18, 0, .97, .30, .36),
          (.42, 0, 1.00, .235, .35), (.60, 0, 1.05, .165, .30), (.74, 0, 1.12, .10, .19)],
    hump=[(.72, 0, 1.27, .03, .03), (.58, 0, 1.33, .070, .07), (.44, 0, 1.40, .098, .115), (.30, 0, 1.425, .098, .135), (.17, 0, 1.36, .085, .10), (.02, 0, 1.28, .06, .05), (-.10, 0, 1.26, .03, .02)],
    neck=[(.40, 0, 1.12, .15, .25), (.62, 0, 1.20, .115, .215), (.80, 0, 1.30, .088, .165), (.97, 0, 1.40, .078, .125), (1.06, 0, 1.44, .07, .09)],
    head=[(1.00, 0, 1.485, .075, .075), (1.06, 0, 1.45, .098, .105), (1.13, 0, 1.40, .100, .118), (1.21, 0, 1.33, .078, .100), (1.30, 0, 1.25, .060, .078), (1.38, 0, 1.18, .062, .070), (1.43, 0, 1.135, .056, .055)],
    jaw=[(1.06, 0, 1.275, .035, .04), (1.22, 0, 1.17, .032, .035), (1.36, 0, 1.095, .038, .026), (1.40, 0, 1.085, .03, .02)],
    dewlap=[(1.06, 0, 1.25, .012, .05), (.96, 0, 1.12, .014, .10), (.86, 0, .97, .017, .13), (.74, 0, .82, .022, .15), (.60, 0, .70, .035, .13), (.44, 0, .63, .05, .07)],
    fleg=[(.44, .13, 1.18, .055, .15), (.47, .175, 1.0, .075, .15), (.46, .175, .82, .068, .11), (.435, .16, .68, .055, .075), (.44, .15, .54, .045, .056), (.45, .148, .42, .044, .050),
          (.445, .147, .36, .034, .040), (.44, .147, .22, .027, .032), (.44, .147, .125, .036, .040), (.455, .147, .075, .032, .036), (.47, .147, .04, .036, .042)],
    hleg=[(-.56, .13, 1.16, .07, .16), (-.57, .165, 1.0, .095, .205), (-.55, .17, .85, .088, .17), (-.56, .16, .71, .065, .115), (-.63, .145, .60, .046, .066), (-.70, .138, .50, .040, .055),
          (-.705, .136, .44, .038, .046), (-.685, .135, .30, .029, .034), (-.665, .135, .135, .037, .040), (-.645, .135, .08, .033, .036), (-.63, .135, .04, .036, .042)],
    FJ=[(.45, .13, 1.12), (.465, .175, .82), (.445, .147, .40), (.44, .147, .125), (.47, .147, 0)],
    HJ=[(-.56, .13, 1.12), (-.55, .17, .85), (-.705, .136, .46), (-.665, .135, .135), (-.63, .135, 0)],
    spine=[(-.58, 1.1), (-.1, 1.02), (.42, 1.18)], neckJ=[(.45, 1.15), (.72, 1.26), (.98, 1.42)], headJ=[(1.0, 1.44), (1.42, 1.14)],
    tail=[(-.80, 1.24), (-.865, 1.0), (-.86, .75), (-.85, .5), (-.84, .32)],
    ear=[(1.035, .08, 1.44, .03, .02), (1.02, .16, 1.385, .055, .011), (1.0, .24, 1.325, .045, .009), (.985, .275, 1.29, .01, .004)],
    eye=(1.125, .094, 1.402, .024), belly=0.74, tail_f=-0.82, head_f=0.99,
)


def bovine(name, S, kind, coat, eye_col, glow, horns=None, size=2048):
    """kind: 'cow' | 'bull' | 'calf'."""
    A = COW
    b = Beast(name)
    b.size = size
    b.sizes = dict(normal=2048, orm=1024, emit=512)
    b.ao_reach = 0.45 * S

    def tf(K, fk=1.0, wk=1.0, zk=None, f0=0.0):
        return [((k[0] - f0) * fk + f0, k[1], k[2] if zk is None else zk(k[2]), k[3] * wk, k[4] * wk) for k in K]
    body, hump, neck, head, jaw, dew = A['body'], A['hump'], A['neck'], A['head'], A['jaw'], A['dewlap']
    hk = 1.0
    if kind == 'bull':
        hump = [(k[0], 0, k[2] + 0.05 * smooth(0.0, 0.11, k[4]), k[3] * 1.5, k[4] * 1.45) for k in hump]
        neck = tf(neck, 1.0, 1.3)
        dew = tf(dew, 1.0, 1.35)
        body = tf(body, 1.0, 1.07)
    elif kind == 'calf':
        body = tf(body, 1.0, 0.88)
        hump = [(k[0], 0, k[2] - 0.085, k[3] * 0.6, k[4] * 0.32) for k in hump]
        neck = tf(neck, 1.0, 0.92)
        dew = [(k[0], 0, k[2], k[3] * 0.4, k[4] * 0.4) for k in dew]
        # A blunt, broad young muzzle with a wet nose pad.
        head = [(k[0], 0, k[2], k[3] * (1.0 + 0.3 * smooth(1.2, 1.4, k[0])), k[4] * (1.0 + 0.12 * smooth(1.2, 1.4, k[0]))) for k in head]
        jaw = [(k[0], 0, k[2], k[3] * 1.25, k[4]) for k in jaw]
        A = dict(A, ear=[(1.035, .08, 1.44, .03, .02), (1.03, .15, 1.395, .05, .012), (1.022, .205, 1.32, .058, .01), (1.012, .225, 1.245, .04, .008), (1.005, .228, 1.205, .012, .004)])
        hk = 1.12
    warp = unwarp = None
    if kind == 'calf':
        # A calf: everything shorter fore and aft, and the head carried low and forward.
        PF, PZ, AB, FK = 0.40, 1.12, 0.12, 0.82

        def bend(f, z, sgn=1.0):
            a = sgn * AB * smooth(0.35, 0.95, f)
            return PF + (f - PF) * np.cos(a) + (z - PZ) * np.sin(a), PZ - (f - PF) * np.sin(a) + (z - PZ) * np.cos(a)

        def warp(V):
            V = np.array(V, float)
            f, z = bend(-V[:, 1] / S, V[:, 2] / S)
            V[:, 1], V[:, 2] = -f * FK * S, z * S
            return V

        def unwarp(V):
            V = np.array(V, float)
            f1, z1 = -V[:, 1] / S / FK, V[:, 2] / S
            f, z = f1.copy(), z1.copy()
            for _ in range(6):          # undo the bend, whose angle depends on f
                a = -AB * smooth(0.35, 0.95, f)
                f = PF + (f1 - PF) * np.cos(a) + (z1 - PZ) * np.sin(a)
                z = PZ - (f1 - PF) * np.sin(a) + (z1 - PZ) * np.cos(a)
            V[:, 1], V[:, 2] = -f * S, z * S
            return V

    def wp(p):
        return warp(np.asarray(p, float)[None])[0] if warp else np.asarray(p, float)
    c = Clay()
    c.loft(scaled(body, S), 60, 36, square=2.25)
    c.loft(scaled(hump, S), 24, 20)
    c.loft(scaled(neck, S), 30, 26)
    hb = np.array([1.0, 0, 1.44])

    mk = 0.72 if kind == 'calf' else 1.0      # a short young muzzle
    wk = 1.12 if kind == 'calf' else 1.0

    def hscale(K):
        return [((k[0] - hb[0]) * hk * mk + hb[0], k[1] * hk * wk, (k[2] - hb[2]) * hk * mk + hb[2], k[3] * hk * wk, k[4] * hk) for k in K]
    c.loft(scaled(hscale(head), S), 40, 26, square=2.5)
    c.loft(scaled(hscale(jaw), S), 16, 14)
    if kind != 'calf':
        c.loft(scaled(dew, S), 26, 14)
    for (f, x, z), r in (((1.10, .075, 1.425), (.035, .045, .03)), ((1.08, .058, 1.33), (.03, .075, .065)), ((1.425, .036, 1.175), (.022, .022, .018)),
                         ((-.60, .165, 1.245), (.05, .07, .045)), ((-.80, .10, 1.17), (.04, .045, .045))):
        if f > 0.9:
            f, x, z = (f - hb[0]) * hk * mk + hb[0], x * hk, (z - hb[2]) * hk * mk + hb[2]
            r = np.array(r) * hk
        both(lambda sd: c.ball(Pt(f, sd * x, z, S), np.array(r) * S * (1.4 if kind == 'bull' and f > 0.9 and f < 1.2 else 1.0)))
    if kind == 'cow':
        c.ball(Pt(-.42, 0, .70, S), np.array((.10, .14, .09)) * S)
        both(lambda sd: [c.ball(Pt(f, sd * .05, .615, S), np.array((.014, .014, .03)) * S) for f in (-.38, -.47)])
    for sd in (1, -1):
        E = hscale(A['ear'])
        c.loft(scaled([(e[0], sd * e[1], e[2], e[3], e[4]) for e in E], S), 16, 12, side=(0, 1, 0))
    calf = kind == 'calf'

    def legk(K):
        if not calf:
            return K
        return [(k[0], k[1] * (0.74 if i < 3 else 0.84), k[2], k[3] * (0.62 if i < 2 else 0.8 if i < 3 else 1.0), k[4] * (0.7 if i < 3 else 1.0)) for i, k in enumerate(K)]
    both(lambda sd: c.loft(scaled([(k[0], sd * k[1], k[2], k[3], k[4]) for k in legk(A['fleg'])], S), 50, 18))
    both(lambda sd: c.loft(scaled([(k[0], sd * k[1], k[2], k[3], k[4]) for k in legk(A['hleg'])], S), 54, 18))
    if warp:
        c.V = [warp(v) for v in c.V]
    V, F = c.melt(0.0075 * S, 4, faces=36000)
    b.add(V, F, 'skin')
    ef, ex, ez, er = A['eye']
    ef, ex, ez, er = (ef - hb[0]) * hk * mk + hb[0], ex * hk, (ez - hb[2]) * hk * mk + hb[2], er * hk * (1.25 if kind == 'calf' else 1.0)
    for sd in (1, -1):
        Mx = np.stack([[sd, 0, 0], [0, -1, 0], [0, 0, 1]], 1).astype(float)
        eye_shell(b, wp(Pt(ef, sd * ex, ez, S)), np.array([0.55, 0.85, 0.8]) * er * S, Mx)
    # Horns.
    if horns:
        hc = Clay()
        for sd in (1, -1):
            K = [(k[0], sd * k[1], k[2], k[3], k[3]) for k in horns]
            hc.loft(scaled(hscale(K) if kind != 'calf' else hscale(K), S), 30, 14)
        Vh, Fh = hc.mesh()
        b.add(warp(Vh) if warp else Vh, Fh, 'horn', bone='head')
    # Tail with a switch.
    T = np.asarray(A['tail'], float)
    tc = Clay()
    pts = np.c_[0 * T[:, 0], -T[:, 0], T[:, 1]] * S
    tc.add(*sweep_mesh(spline(pts, 24), np.linspace(0.03, 0.014, 24) * S, np.linspace(0.03, 0.014, 24) * S, (1, 0, 0), 10))
    rng = np.random.default_rng(3)
    for j in range(9):
        a = rng.uniform(-1, 1, 2)
        q0 = pts[-1] + np.array([0, 0, 0.12 * S])
        tc.add(*sweep_mesh(spline(np.array([q0, q0 + np.array([a[0] * 0.02, a[1] * 0.02, -0.1]) * S, q0 + np.array([a[0] * 0.035, a[1] * 0.035, -0.24]) * S]), 10),
                           np.linspace(0.025, 0.005, 10) * S, np.linspace(0.025, 0.005, 10) * S, (1, 0, 0), 8))
    Vt, Ft = tc.mesh()
    b.add(warp(Vt) if warp else Vt, Ft, 'hair')

    hj = [hb, np.array([1.0 + (1.42 - 1.0) * hk * mk, 0, 1.44 + (1.14 - 1.44) * hk * mk])]
    xk = 0.84 if calf else 1.0
    q = Quad(b, {'fl': [wp(Pt(j[0], xk * j[1], j[2], S)) for j in A['FJ']], 'fr': [wp(Pt(j[0], -xk * j[1], j[2], S)) for j in A['FJ']],
                 'hl': [wp(Pt(j[0], xk * j[1], j[2], S)) for j in A['HJ']], 'hr': [wp(Pt(j[0], -xk * j[1], j[2], S)) for j in A['HJ']]},
             [wp(Pt(f, 0, z, S)) for f, z in A['spine']], [wp(Pt(f, 0, z, S)) for f, z in A['neckJ']], [wp(Pt(p[0], 0, p[2], S)) for p in hj],
             [wp(Pt(f, 0, z, S)) for f, z in A['tail']],
             ears=[(wp(Pt(*hscale([A['ear'][0]])[0][:3], S)), wp(Pt(*hscale([A['ear'][-1]])[0][:3], S))),
                   (wp(Pt(hscale([A['ear'][0]])[0][0], -hscale([A['ear'][0]])[0][1], hscale([A['ear'][0]])[0][2], S)),
                    wp(Pt(hscale([A['ear'][-1]])[0][0], -hscale([A['ear'][-1]])[0][1], hscale([A['ear'][-1]])[0][2], S)))])
    e0 = hscale([A['ear'][0]])[0]

    def ear_fn(V):
        if unwarp:
            V = unwarp(V)
        f, x, z = -V[:, 1] / S, V[:, 0] / S, V[:, 2] / S
        m = (np.abs(x) > e0[1] + 0.01 * hk) & (np.abs(f - 1.01) < 0.08 * hk) & (z > (1.15 if calf else 1.24)) & (z < 1.47)
        return np.where(m, np.where(x > 0, 1, 2), 0)
    tail_f = -wp(Pt(A['tail_f'], 0, 1.0, S))[1]
    head_f = -wp(Pt(A['head_f'], 0, 1.42, S))[1]
    b.label = q.labeller(lambda f: np.full_like(f, A['belly'] * S * 1.08), tail_f, ear_fn=ear_fn, head_f=head_f)
    b.quad = q
    b.S = S

    def paint(tx):
        P = tx.P
        Pc = unwarp(P) if unwarp else P           # canonical (cow) coordinates
        f, x, z = -Pc[:, 1] / S, Pc[:, 0] / S, Pc[:, 2] / S
        hair = kind_mask(tx, b, 'hair')
        eye = kind_mask(tx, b, 'eye')
        horn = kind_mask(tx, b, 'horn')
        fr = fur_relief(P, S, (0, 1, 0.3))
        h = np.where(hair, 0.002 * S * noise3(P / S * [1, 1, 0.15], 200, 9, 2), 0.001 * S * fr)
        hoof = smooth(0.085, 0.065, z) * (z < 0.1)
        hr = noise3(P / S * [1, 1, 4], 40, 6, 2)
        h = np.where(horn, 0.0012 * S * hr, h)
        h = np.where(eye, 0.0, h)
        if tx.need == 'height':
            return dict(height=h)
        col = coat(f, x, z, P / S, tx)
        col = col * (0.9 + 0.1 * fr)[:, None]
        col = mix(col, srgb('#1c1612'), hoof)
        sw = smooth(0.62, 0.5, z)
        col = np.where(hair[:, None], mix(col, b.switch, sw), col)
        hcol = b.horn_col(f, x, z) if hasattr(b, 'horn_col') else srgb('#cdbb98')
        col = np.where(horn[:, None], hcol * (0.85 + 0.15 * hr)[:, None], col)
        ec, ee = eye_colour(tx, eye_col, glow, 'bar')
        col = np.where(eye[:, None], ec, col)
        emit = np.where(eye[:, None], ee, 0.0)
        if hasattr(b, 'aura'):
            emit = emit + np.where(eye[:, None], 0.0, col * b.aura)
        rough = np.where(horn, 0.38, np.where(hoof > 0.5, 0.45, 0.72))
        rough = np.where(eye, 0.05, rough)
        metal = np.zeros(len(P))
        if hasattr(b, 'gilt'):
            g = b.gilt(f, x, z, tx)
            col = mix(col, srgb('#e6b04a') * (0.9 + 0.1 * hr)[:, None], g)
            metal = np.maximum(metal, g)
            rough = np.where(g > 0.5, 0.25, rough)
            emit = mix(emit, 0.0, g)
        ao = lerp(0.3, 1.0, tx.ao)
        col = col * np.where(eye, 1.0, ao)[:, None]
        return dict(color=col, height=h, rough=rough, metal=metal, emit=emit)
    b.paint = paint
    b.switch = srgb('#1a1410')
    return b, q


def bovine_clips(cl, b, q, H, kind, which):
    S = b.S
    big = np.sqrt(S)
    c = q.centre
    base = stand_clips(_Dummy(), b, q, H, 'cow', 0.85)
    for k in ('idle', 'walk'):
        cl.clip(k, base['_dur'][k], base[k])
    if 'charge' in which:
        cl.clip('charge', base['_dur']['run'], lambda t: base['run'](t, 1.0))
    if 'attack' in which:
        if kind == 'bull':
            def gore(t):
                k = curve(t, [(0, 0), (0.5, 1), (0.75, 1), (0.95, -0.6), (1.3, -0.5), (1.9, 0)])
                lower = max(k, 0)
                toss = max(-k, 0)
                d = np.array([0, -0.12 * H * curve(t, [(0, 0), (0.5, 0.2), (0.9, 1), (1.3, 0.8), (1.9, 0)]), -0.04 * H * lower])
                R_h = RX(0.04 * lower)
                R_c = RX(0.08 * lower - 0.06 * toss)
                p = merge(body_pose(q, R_h, R_c, d), q.stand(None, d, R_h, R_c),
                          neck_pose(q, pitch=0.55 * lower - 0.45 * toss, yaw=0.25 * toss, head_pitch=0.35 * lower - 0.35 * toss, roll=0.3 * toss),
                          tail_pose(q, t, 0.4, 0.5 * lower, 3))
                return p
            cl.clip('attack', 1.9, gore, loop=False)
        else:
            cl.clip('attack', 1.3, base['kick'], loop=False)
    if 'defeated' in which:
        cl.clip('defeated', 3.2, base['defeated'], loop=False)


class _Dummy:
    """Collects clip functions without keying them."""

    def __init__(self):
        self.d = {}

    def clip(self, name, dur, fn, loop=True):
        self.d[name] = dur


# -- Arishta ---------------------------------------------------------------------------------------

def arista():
    S = 3.3

    def coat(f, x, z, P, tx):
        n = noise3(P, 5, 7)
        c = mix(srgb('#1e1a17'), srgb('#3a322c'), smooth(-0.6, 0.6, n))
        c = mix(c, srgb('#6a5e52'), 0.55 * smooth(1.3, 1.55, z) * smooth(-0.1, 0.3, f) * smooth(-0.3, 0.4, noise3(P, 14, 3)))  # the hump, grizzled
        c = mix(c, srgb('#4a4036'), 0.4 * smooth(1.0, 1.2, f) * (z > 1.1))
        c = mix(c, srgb('#0a0807'), smooth(1.34, 1.4, f * 1.0))
        c = mix(c, srgb('#0c0a09'), smooth(0.6, 0.35, z) * 0.7)
        return c
    horns = [(1.04, .07, 1.50, .05), (1.02, .17, 1.54, .048), (1.03, .30, 1.60, .042), (1.08, .42, 1.70, .034), (1.16, .47, 1.82, .025), (1.25, .45, 1.92, .014), (1.31, .40, 1.98, .003)]
    b, q = bovine('arista', S, 'bull', coat, srgb('#ff3010'), 1.2, horns)
    b.horn_col = lambda f, x, z: mix(srgb('#d9c9a4'), srgb('#1a1410'), smooth(1.62, 1.95, z))
    H = 1.42 * S
    b.extras = dict(kind='bull', withers=round(1.2 * S, 2))
    b.anim = lambda cl, beast: bovine_clips(cl, b, q, H, 'bull', ('charge', 'attack', 'defeated'))
    return b


# -- Vatsasura -------------------------------------------------------------------------------------

def vatsasura():
    """The demon who slipped in among the calves as a calf (SB 10.11.41): a
    sweet pale zebu calf, betrayed only by the red glint in its eyes."""
    S = 1.2

    def coat(f, x, z, P, tx):
        n = noise3(P, 5, 11)
        c = mix(srgb('#b8946a'), srgb('#d8bf98'), smooth(-0.5, 0.6, n + 0.4 * (0.9 - z)))
        c = mix(c, srgb('#a8957a'), 0.45 * smooth(1.18, 1.34, z) * smooth(0.0, 0.3, f) * (f < 0.75))   # a greyer hump
        c = mix(c, srgb('#efe6d6'), smooth(0.75, 0.5, z) * 0.75)                                           # pale belly and legs
        c = mix(c, srgb('#8a7660'), 0.35 * smooth(1.33, 1.25, z) * (f > 1.02) * smooth(0.06, 0.02, np.abs(x)))
        c = mix(c, srgb('#3a3230'), smooth(1.33, 1.38, f))                                                 # the nose pad
        c = mix(c, srgb('#6a5a4c'), 0.6 * smooth(0.3, 0.12, z))                                            # dusty fetlocks
        return c
    horns = [(1.03, .052, 1.49, .022), (1.03, .058, 1.515, .015), (1.03, .06, 1.53, .003)]
    b, q = bovine('vatsasura', S, 'calf', coat, srgb('#b0180a'), 0.9, horns)
    b.horn_col = lambda f, x, z: srgb('#5a4a3a')
    b.switch = srgb('#7a6650')
    H = 1.15 * S
    b.extras = dict(kind='calf', withers=round(1.05 * S, 2))
    b.anim = lambda cl, beast: bovine_clips(cl, b, q, H, 'calf', ('attack', 'defeated'))
    return b


# -- Surabhi ---------------------------------------------------------------------------------------

def surabhi():
    S = 1.35

    def coat(f, x, z, P, tx):
        n = noise3(P, 5, 2)
        c = mix(srgb('#e9e2d4'), srgb('#fbf8f0'), smooth(-0.5, 0.6, n + (z - 1.0)))
        c = mix(c, srgb('#d6b8a8'), smooth(1.36, 1.41, f) * 0.85)    # the muzzle, pink
        ud = (np.linalg.norm((P - Pt(-.42, 0, .66)) / [.12, .17, .11], axis=1) < 1.05) & (z < .74)
        c = np.where(ud[:, None], srgb('#e8b8a8'), c)
        return c
    horns = [(1.035, .055, 1.50, .027), (1.02, .115, 1.565, .025), (1.00, .16, 1.63, .021), (1.00, .168, 1.69, .015), (1.02, .15, 1.745, .008), (1.03, .14, 1.77, .002)]
    b, q = bovine('surabhi', S, 'cow', coat, srgb('#3a2010'), 0.0, horns)
    b.horn_col = lambda f, x, z: srgb('#e8d8b8')
    b.aura = 0.10

    def gilt(f, x, z, tx):
        horn = kind_mask(tx, b, 'horn')
        caps = horn * smooth(1.62, 1.66, z)
        hoofs = smooth(0.1, 0.09, z) * smooth(0.07, 0.08, z) * (z < 0.12)
        # A gold necklace with a pendant, low on the neck.
        dn = np.abs(np.hypot((f - 0.86) / 0.12, (z - 1.12) / 0.1) - 1.0)
        neck = smooth(0.09, 0.05, np.abs(z - (1.2 - 0.35 * np.cos(np.clip((x / 0.2), -1.5, 1.5)))))
        band = smooth(0.03, 0.015, np.abs((f - 0.8) * 0.8 + (z - 1.16) * 0.6)) * (z > 0.95) * (f > 0.6) * (f < 1.0)
        return np.clip(caps + hoofs * 0.9 + band, 0, 1)
    b.gilt = gilt
    H = 1.2 * S
    b.extras = dict(kind='cow', withers=round(H, 2), divine=True)
    b.anim = lambda cl, beast: bovine_clips(cl, b, q, H, 'cow', ())
    return b
