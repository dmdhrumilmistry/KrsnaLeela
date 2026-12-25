"""Elephants: Kuvalayapida, Kamsa's colossal war elephant in armour and gold,
and Airavata, Indra's white elephant with four tusks."""

import numpy as np

from kit import PI, unit, lerp, smooth, srgb, mix, Clay, spline, sweep_mesh, noise3, cells
from forge import Beast, RX, RY, RZ
from motion import curve
from quadkit import Quad, LEGS, merge, body_pose, pivot_about, neck_pose, tail_pose
from quads import Pt, scaled, both, eye_shell, eye_colour, kind_mask

BODY = [(-1.42, 0, 1.75, .18, .30), (-1.32, 0, 1.74, .42, .54), (-1.00, 0, 1.79, .60, .73), (-.50, 0, 1.83, .72, .84), (.05, 0, 1.83, .76, .88),
        (.50, 0, 1.80, .67, .79), (.85, 0, 1.86, .50, .62), (1.10, 0, 1.94, .36, .44)]
TRUNK = [(1.55, 0, 2.18, .30, .30), (1.80, 0, 1.98, .235, .225), (1.95, 0, 1.70, .185, .175), (2.01, 0, 1.38, .15, .14), (2.02, 0, 1.05, .125, .115),
         (2.00, 0, .72, .10, .092), (2.03, 0, .44, .078, .072), (2.13, 0, .27, .064, .058), (2.22, 0, .22, .052, .042)]
TUSK = [(1.70, .20, 1.82, .055), (1.92, .25, 1.62, .052), (2.16, .28, 1.52, .043), (2.38, .26, 1.56, .028), (2.50, .23, 1.64, .004)]
TAIL = [(-1.40, 2.05), (-1.50, 1.85), (-1.53, 1.45), (-1.53, 1.08), (-1.53, .80)]
FJ = [(0.62, .36, 1.75), (0.56, .42, 1.12), (0.64, .42, 0.55), (0.63, .42, 0.2), (0.66, .42, 0.0)]
HJ = [(-0.92, .36, 1.75), (-0.82, .42, 1.1), (-0.94, .42, 0.5), (-0.93, .42, 0.2), (-0.9, .42, 0.0)]


def ear_mesh(s, S):
    """A fan hung from its front edge, folded over at the top (from the
    world's elephant)."""
    rim = spline([(1.40, 2.38), (1.22, 2.60), (.92, 2.62), (.62, 2.44), (.52, 2.12), (.66, 1.78), (.88, 1.50), (1.04, 1.40), (1.14, 1.58), (1.30, 1.86), (1.38, 2.10)], 40)
    n = len(rim)

    def out(f_, z_):
        return .40 + np.clip(1.36 - f_, 0, 1) * .42 + .05 * np.sin((1.4 - f_) * 9 + z_ * 3)
    V, F = [], []
    for k, q in enumerate((0, .25, .5, .75, 1)):
        r = np.array([1.24, 2.14]) * (1 - q) + rim * q
        th = .03 * (1 - q * .7)
        fold = .07 * smooth(2.45, 2.62, r[:, 1])
        x = out(r[:, 0], r[:, 1]) - fold
        for sg in (1, -1):
            V.append(np.c_[s * (x + sg * th), -r[:, 0], r[:, 1]])
    V = np.concatenate(V) * S

    def idx(k, sg, i):
        return (k * 2 + sg) * n + i % n
    for k in range(4):
        for i in range(n):
            for sg in (0, 1):
                A, B, C, D = idx(k, sg, i), idx(k, sg, i + 1), idx(k + 1, sg, i + 1), idx(k + 1, sg, i)
                F += [[A, B, C], [A, C, D]] if (sg == 0) == (s < 0) else [[A, C, B], [A, D, C]]
    for i in range(n):
        A, B, C, D = idx(4, 0, i), idx(4, 0, i + 1), idx(4, 1, i + 1), idx(4, 1, i)
        F += [[A, B, C], [A, C, D]] if s < 0 else [[A, C, B], [A, D, C]]
    return V, np.array(F)


def plate(C, hw, hd, cup, S, side=(1, 0, 0)):
    """A curved plate along a centre line, its edges bent back by cup."""
    C = np.asarray(C, float)
    V, F = sweep_mesh(C, hw, hd, side, 24)
    n = len(C)
    k = np.repeat(np.arange(n), 24)
    G = V[:n * 24]
    lat = (G - C[k])[:, 0]
    G = G + np.array([0, 1.0, 0]) * (cup * S * (lat / np.maximum(np.asarray(hw)[k], 1e-3)) ** 2)[:, None]
    return np.concatenate([G, V[n * 24:]]), F


def elephant(name, S, skin, tusks=1, armour=False, white=False):
    b = Beast(name)
    b.size = 2048
    b.sizes = dict(normal=2048, orm=1024, emit=512)
    b.ao_reach = 0.6 * S
    c = Clay()
    c.loft(scaled(BODY, S), 60, 36, square=2.3)
    c.ball(Pt(1.42, 0, 2.20, S), np.array((.42, .46, .50)) * S)
    both(lambda sd: c.ball(Pt(1.40, sd * .19, 2.56, S), np.array((.24, .29, .22)) * S))
    both(lambda sd: c.ball(Pt(1.52, sd * .24, 1.98, S), np.array((.20, .30, .28)) * S))
    both(lambda sd: c.ball(Pt(1.68, sd * .245, 2.22, S), np.array((.10, .12, .11)) * S))
    c.loft(scaled([(1.45, 0, 1.74, .16, .14), (1.62, 0, 1.62, .11, .10), (1.76, 0, 1.55, .045, .05)], S), 14, 14)
    c.loft(scaled(TRUNK, S), 60, 22)

    def leg(sd, f0, top, wide):
        c.loft(scaled([(f0 - .02, sd * .36, top, .20, wide), (f0, sd * .42, 1.30, .225, wide * .86), (f0 + .02, sd * .42, 1.0, .195, wide * .66), (f0 + .02, sd * .42, .72, .175, .21),
                       (f0, sd * .42, .45, .165, .185), (f0, sd * .42, .20, .175, .195), (f0 + .015, sd * .42, .05, .195, .22), (f0 + .015, sd * .42, .0, .19, .215)], S), 44, 22)
    both(lambda sd: leg(sd, .62, 1.75, .36))
    both(lambda sd: leg(sd, -.92, 1.75, .44))
    V, F = c.melt(0.02 * S, 4, faces=40000)
    b.add(V, F, 'skin')
    for sd, side in ((1, 'L'), (-1, 'R')):
        Ve, Fe = ear_mesh(sd, S)
        b.add(Ve, Fe, 'ear', bone=f'ear_{side}')
        Mx = np.stack([[sd, 0, 0], [0, -1, 0], [0, 0, 1]], 1).astype(float)
        eye_shell(b, Pt(1.70, sd * .325, 2.20, S), np.array([0.6, 0.9, 0.75]) * 0.042 * S, Mx)
    # Tusks: one pair, or two (Airavata).
    tc = Clay()
    for sd in (1, -1):
        tc.loft(scaled([(k[0], sd * k[1], k[2], k[3], k[3]) for k in TUSK], S), 24, 12)
        if tusks > 1:
            tc.loft(scaled([(k[0] - 0.02, sd * (k[1] + 0.07), k[2] + 0.22 + 0.05 * i, k[3] * 0.8, k[3] * 0.8) for i, k in enumerate(TUSK[:-1])] +
                           [(2.32, sd * 0.36, 1.98, 0.004, 0.004)], S), 24, 12)
    b.add(*tc.mesh(), 'tusk', bone='head')
    # Tail with a tuft.
    T = np.asarray(TAIL, float)
    pts = np.c_[0 * T[:, 0], -T[:, 0], T[:, 1]] * S
    tl = Clay()
    tl.add(*sweep_mesh(spline(pts, 20), np.linspace(0.055, 0.022, 20) * S, np.linspace(0.055, 0.022, 20) * S, (1, 0, 0), 10))
    for j in range(8):
        a = np.random.default_rng(j).uniform(-1, 1, 2)
        q0 = pts[-1] + np.array([0, 0, 0.1 * S])
        tl.add(*sweep_mesh(spline(np.array([q0, q0 + np.array([a[0] * .03, a[1] * .03, -0.12]) * S, q0 + np.array([a[0] * .05, a[1] * .05, -0.25]) * S]), 8),
                           np.linspace(0.03, 0.006, 8) * S, np.linspace(0.03, 0.006, 8) * S, (1, 0, 0), 6))
    b.add(*tl.mesh(), 'hair')
    # Gold: the forehead plate, bands on the tusks, anklets.
    gc = Clay()
    prof = [(1.66, 2.70), (1.80, 2.48), (1.89, 2.24), (2.0, 1.98), (2.08, 1.72), (2.1, 1.56)] if armour else [(1.72, 2.52), (1.85, 2.30), (1.92, 2.12), (1.97, 1.98)]
    hw = (np.array([0.30, 0.34, 0.3, 0.22, 0.17, 0.13]) if armour else np.array([0.12, 0.2, 0.16, 0.08]))
    gV, gF = plate([Pt(f, 0, z, S) for f, z in prof], hw * S, 0.018 * S, 0.3, S)
    b.add(gV, gF, 'gold')
    for sd in (1, -1):
        for u in ((0.35, 0.6) if armour else (0.5,)):
            i = int(u * (len(TUSK) - 1))
            p = lerp(np.array(TUSK[i][:3]), np.array(TUSK[i + 1][:3]), u * (len(TUSK) - 1) - i)
            d = unit(np.array(TUSK[i + 1][:3]) - np.array(TUSK[i][:3]))
            a = np.linspace(0, 2 * PI, 25)[:-1]
            e1 = unit(np.cross(d, [0, 0, 1]))
            e2 = np.cross(d, e1)
            r = TUSK[i][3] * 1.05
            ring = np.array([p + r * (np.cos(t) * e1 + np.sin(t) * e2) for t in a])
            ring = np.c_[sd * ring[:, 1], -ring[:, 0], ring[:, 2]] * S
            gc.add(*sweep_mesh(np.vstack([ring, ring[:2]]), 0.012 * S, 0.02 * S, (0, 0, 1), 8, caps=False))
    b.add(*gc.mesh(), 'gold', bone='head')
    ank = Clay()
    for k, (f0, sd) in enumerate([(.62, 1), (.62, -1), (-.92, 1), (-.92, -1)]):
        for z0 in (0.12, 0.2):
            a = np.linspace(0, 2 * PI, 33)[:-1]
            ring = np.c_[sd * .42 + np.cos(a) * (.2), -(f0 + 0.015) + np.sin(a) * .22, 0 * a + z0] * S
            ank.add(*sweep_mesh(np.vstack([ring, ring[:2]]), 0.025 * S, 0.018 * S, (0, 0, 1), 8, caps=False))
    b.add(*ank.mesh(), 'gold')
    if armour:
        # A war blanket of red cloth and gold over the back, quilted.
        fs = np.linspace(-0.9, 0.7, 34)
        ths = np.linspace(-1.45, 1.45, 34)
        Vs = []
        for f in fs:
            k = np.interp(f, [x[0] for x in BODY], range(len(BODY)))
            i = min(int(k), len(BODY) - 2)
            u = k - i
            z0 = lerp(BODY[i][2], BODY[i + 1][2], u)
            hw_ = lerp(BODY[i][3], BODY[i + 1][3], u) + 0.1
            hd_ = lerp(BODY[i][4], BODY[i + 1][4], u) + 0.09
            for th in ths:
                Vs.append([np.sin(th) * hw_ * 1.02, -f, z0 + np.cos(th) * hd_])
        Vs = np.array(Vs) * S
        nf, nt = len(fs), len(ths)
        Fs = []
        for i in range(nf - 1):
            for j in range(nt - 1):
                a0, a1, a2, a3 = i * nt + j, i * nt + j + 1, (i + 1) * nt + j + 1, (i + 1) * nt + j
                Fs += [[a0, a2, a1], [a0, a3, a2]]
        Fs = np.array(Fs)
        q = Vs[Fs] - Vs.mean(0)
        if (np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]) * (Vs[Fs].mean(1) - np.array([0, Vs[:, 1].mean(), (BODY[3][2]) * S]))).sum() < 0:
            Fs = Fs[:, ::-1]
        b.add(Vs, Fs, 'cloth')
        b.double = True
        # Bells on a chain under the neck.
        bl = Clay()
        for j in range(9):
            t = (j - 4) / 4
            p = Pt(1.12 + 0.02 * abs(t), t * 0.5, 1.15 + 0.25 * t * t, S)
            bl.ball(p, np.array((0.07, 0.07, 0.085)) * S, sub=2)
        b.add(*bl.mesh(), 'gold')

    q = Quad(b, {'fl': [Pt(*j, S) for j in FJ], 'fr': [Pt(j[0], -j[1], j[2], S) for j in FJ],
                 'hl': [Pt(*j, S) for j in HJ], 'hr': [Pt(j[0], -j[1], j[2], S) for j in HJ]},
             [Pt(-0.95, 0, 1.85, S), Pt(-0.2, 0, 1.88, S), Pt(0.6, 0, 1.95, S)],
             [Pt(0.95, 0, 2.0, S), Pt(1.25, 0, 2.15, S)], (Pt(1.25, 0, 2.15, S), Pt(1.62, 0, 2.2, S)),
             [Pt(f, 0, z, S) for f, z in TAIL],
             ears=[(Pt(1.28, .42, 2.3, S), Pt(0.95, .75, 1.9, S)), (Pt(1.28, -.42, 2.3, S), Pt(0.95, -.75, 1.9, S))])
    tr = [Pt(f, 0, z, S) for f, _, z, _, _ in TRUNK[1:]]
    tr = [Pt(1.62, 0, 2.12, S)] + tr
    b.trunk = b.rig.chain('trunk', tr, 'head', allow={10})

    def label0(V):
        f, x, z = -V[:, 1] / S, V[:, 0] / S, V[:, 2] / S
        return (f > 1.72) & (z < 2.05) | (f > 1.9)
    base_label = q.labeller(lambda f: np.full_like(f, 1.05 * S), -1.42 * S, head_f=1.08 * S)

    def label(V):
        L = base_label(V)
        L[label0(V) & (L == 6)] = 10
        L[label0(V) & (L == 0)] = 10
        return L
    b.label = label
    b.quad = q
    b.S = S

    def paint(tx):
        P = tx.P
        f, x, z = -P[:, 1] / S, P[:, 0] / S, P[:, 2] / S
        k_ear, k_eye, k_tusk, k_gold, k_cloth, k_hair = (kind_mask(tx, b, n) for n in ('ear', 'eye', 'tusk', 'gold', 'cloth', 'hair'))
        e1, d1, i1 = cells(P / S, 0.06, 3)
        e2, _, _ = cells(P / S, 0.018, 8)
        wr = 1 - smooth(0.0, 0.2, e1)
        fine = 1 - smooth(0.0, 0.25, e2)
        trunk = smooth(1.7, 1.85, f) * (z < 2.1)
        rings = trunk * (0.5 + 0.5 * np.sin(z * 90 + 3 * noise3(P / S, 3, 1, 1))) ** 3
        h = -0.004 * S * wr - 0.0015 * S * fine - 0.003 * S * rings + 0.001 * S * noise3(P / S, 9, 2, 2)
        h = np.where(k_ear, h * 0.7 + 0.002 * S * np.sin(np.arctan2(z - 2.1, f - 1.2) * 40) * 0.5, h)
        tz = noise3(P / S * [1, 1, 6], 20, 5, 2)
        h = np.where(k_tusk, 0.0006 * S * tz, h)
        quilt = smooth(0.06, 0.0, np.abs(((f * 6) % 1) - 0.5) - 0.44) + smooth(0.06, 0.0, np.abs(((np.arctan2(x, z - 1.8) * 4) % 1) - 0.5) - 0.44)
        h = np.where(k_cloth, 0.004 * S * (1 - np.clip(quilt, 0, 1)), h)
        orn = smooth(0.5, 0.9, np.sin(z * 60 + 2 * np.sin(x * 40))) * smooth(0.02, 0.05, np.abs(x))
        h = np.where(k_gold, 0.0015 * S * orn, h)
        h = np.where(k_eye, 0.0, h)
        if tx.need == 'height':
            return dict(height=h)
        col = skin(f, x, z, P / S)
        col = col * (1 - 0.35 * wr - 0.2 * fine)[:, None]
        col = mix(col, col * 0.55, trunk * rings * 0.6)
        if not white:
            pink = np.clip(smooth(1.65, 2.0, f) * smooth(-0.1, 0.5, noise3(P / S, 9, 12)) * .6 + k_ear * smooth(0.95, 0.6, np.abs(x)) * 0.5 * smooth(0, 0.6, noise3(P / S, 10, 3)), 0, 1)
            col = mix(col, srgb('#b48c7c'), pink)
        col = mix(col, srgb('#8a6a4a') * 0.6, smooth(0.6, 0.0, z) * 0.35 * (not white))
        tcol = mix(srgb('#d9c7a2'), srgb('#f6ecd6'), smooth(1.85, 2.4, f)) * (0.9 + 0.1 * tz)[:, None]
        col = np.where(k_tusk[:, None], tcol, col)
        gold = srgb('#e9b44c') * (0.85 + 0.15 * noise3(P / S, 30, 2, 1))[:, None]
        # Red gems set in the forehead plate.
        gem = k_gold * smooth(0.05, 0.03, np.hypot(np.abs(x) - 0.18 * (z > 2.2), z - np.where(z > 2.2, 2.45, 2.05)))
        col = np.where(k_gold[:, None], mix(gold, srgb('#c01020'), gem), col)
        th = np.abs(np.arctan2(x, z - 1.8)) / 1.45
        border = smooth(0.07, 0.04, np.minimum(np.abs(f + 0.9), np.abs(f - 0.7))) + smooth(0.88, 0.93, th) * smooth(1.0, 0.97, th)
        band = smooth(0.05, 0.03, np.abs(th - 0.82))
        motif = band + (th < 0.78) * smooth(0.75, 0.9, np.sin(f * 24) * np.sin(np.arctan2(x, z - 1.8) * 18)) * 0.5
        cloth = mix(srgb('#7a0e12') * (0.75 + 0.25 * (1 - np.clip(quilt, 0, 1)))[:, None], srgb('#d8a038'), np.clip(border + 0.35 * motif, 0, 1))
        col = np.where(k_cloth[:, None], cloth, col)
        col = np.where(k_hair[:, None], mix(col, srgb('#1a1612'), smooth(1.0, 0.85, z / 1.0)), col)
        ec, ee = eye_colour(tx, b.eye_iris, b.eye_glow)
        col = np.where(k_eye[:, None], ec, col)
        emit = np.where(k_eye[:, None], ee, 0.0) + np.where(k_gold[:, None], srgb('#ff2030') * gem[:, None] * 0.6, 0.0)
        if white:
            emit = emit + np.where((k_eye | k_gold)[:, None], 0.0, col * 0.06)
        rough = np.where(k_tusk, 0.35, np.where(k_gold, 0.24, np.where(k_cloth, 0.8, 0.78 + 0.1 * wr)))
        rough = np.where(k_eye, 0.05, rough)
        metal = np.where(k_gold, 1.0 - gem, 0.0)
        ao = lerp(0.3, 1.0, tx.ao)
        col = col * np.where(k_eye, 1.0, ao)[:, None]
        return dict(color=col, height=h, rough=rough, metal=metal, emit=emit)
    b.paint = paint
    b.eye_iris = srgb('#3a2412')
    b.eye_glow = 0.0
    return b, q


def trunk_pose(b, raise_=0.0, curl=0.0, swing=0.0, t=0.0, wave=0.06):
    n = len(b.trunk)
    p = {}
    for j, k in enumerate(b.trunk):
        u = j / (n - 1)
        p[k] = RX(-raise_ / n * (1.4 - u) + curl * (u ** 1.5) * 0.5 + wave * np.sin(t * 1.6 - j * 0.6)) @ RY(swing / n + 0.4 * wave * np.sin(t * 1.1 - j * 0.5))
    return p


def ears(t, flap=0.25, speed=1.0, spread=0.0):
    a = spread + flap * (0.5 + 0.5 * np.sin(t * speed * 2 * PI / 2.2))
    return {'ear_L': RZ(-a), 'ear_R': RZ(a)}


def elephant_clips(cl, b, q, H, war):
    S = b.S
    c = q.centre

    def idle(t):
        T = 6.0
        w = 2 * PI * t / T
        d = np.array([0, 0, -0.004 * H * (1 + np.sin(2 * w))])
        R_h = RY(0.015 * np.sin(w))
        p = merge(body_pose(q, R_h, np.eye(3), d), q.stand(None, d, R_h), neck_pose(q, pitch=0.03 * np.sin(w), yaw=0.08 * np.sin(w)),
                  tail_pose(q, t, 0.25, 0.0, 1.0), trunk_pose(b, 0.1 + 0.15 * np.sin(w), 0.3 * np.sin(w + 1), 0.3 * np.sin(w * 2), t * 2 * PI / T * 3), ears(t, 0.22, 2.2 / 3.0))
        return p
    cl.clip('idle', 6.0, idle)
    Pw = 1.7 * np.sqrt(S)

    def walk(t):
        w = 2 * PI * t / Pw
        d = np.array([0, 0, -0.008 * H * (1 - np.cos(2 * w))])
        R_h = RY(0.02 * np.sin(w)) @ RZ(0.02 * np.sin(w))
        p = merge(body_pose(q, R_h, np.eye(3), d), q.gait(t, Pw, 0.42 * H, 0.08 * H, {'hl': 0.0, 'fl': 0.25, 'hr': 0.5, 'fr': 0.75}, 0.7, R_h, np.eye(3), d, 0.5),
                  neck_pose(q, pitch=0.03 * np.sin(2 * w), yaw=0.04 * np.sin(w)), tail_pose(q, t, 0.2, 0.0, 1.0 / Pw),
                  trunk_pose(b, 0.0, 0.1, 0.4 * np.sin(w), t * 4, 0.05), ears(t, 0.18, 2.2 / Pw))
        return p
    cl.clip('walk', Pw, walk)
    if not war:
        return
    Pc = 0.95 * np.sqrt(S)

    def charge(t):
        w = 2 * PI * t / Pc
        d = np.array([0, 0, 0.015 * H * np.sin(2 * w)])
        R_h = RX(0.03 * np.sin(2 * w))
        p = merge(body_pose(q, R_h, np.eye(3), d), q.gait(t, Pc, 0.75 * H, 0.14 * H, {'hl': 0.0, 'fl': 0.2, 'hr': 0.5, 'fr': 0.7}, 0.5, R_h, np.eye(3), d, 0.8),
                  neck_pose(q, pitch=-0.12 + 0.04 * np.sin(2 * w), head_pitch=-0.1), tail_pose(q, t, 0.15, 0.5, 2),
                  trunk_pose(b, 1.6, -0.5, 0.0, t * 6, 0.08), ears(t, 0.1, 4, 0.55))
        return p
    cl.clip('charge', Pc, charge)

    def attack(t):
        """The trunk lashes out, the head tosses, a forefoot stamps."""
        k = curve(t, [(0, 0), (0.6, 1), (0.85, 1), (1.05, -1), (1.5, -0.6), (2.2, 0)])
        up = max(k, 0)
        dn = max(-k, 0)
        stamp = curve(t, [(0, 0), (0.5, 1), (0.95, 1), (1.1, 0), (2.2, 0)])
        R_b = RX(-0.08 * up + 0.05 * dn)
        feet_h = (q.legs['hl'][4] + q.legs['hr'][4]) / 2
        d = pivot_about(R_b, feet_h, c) + np.array([0, -0.08 * H * dn, 0])
        feet = {'fl': q.legs['fl'][4] + np.array([0, -0.12 * H * stamp, 0.35 * H * stamp * (1 - dn)])}
        p = merge(body_pose(q, np.eye(3), np.eye(3), d, R_b), q.stand(R_b, d, feet=feet, flex={'fl': 0.6 * stamp}),
                  neck_pose(q, pitch=-0.15 * up + 0.25 * dn, yaw=0.15 * dn, head_pitch=-0.15 * up + 0.2 * dn),
                  tail_pose(q, t, 0.3, 0.3, 3), trunk_pose(b, 2.0 * up - 0.4 * dn, -0.6 * up + 0.5 * dn, 0.9 * dn, t * 5, 0.05), ears(t, 0.1, 4, 0.6 * (up + dn)))
        return p
    cl.clip('attack', 2.2, attack, loop=False)

    def defeated(t):
        k1 = curve(t, [(0, 0), (0.5, 0), (1.5, 1), (3.5, 1)])
        k2 = curve(t, [(0, 0), (1.3, 0), (2.6, 1), (3.5, 1)])
        roll = 1.25 * k2
        R_b = RY(roll) @ RX(0.15 * k1 * (1 - k2))
        hw = 0.76 * S
        d = np.array([-0.3 * S * k2, 0, -(c[2] - hw * 1.2) * k1 * 0.4 - (c[2] * 0.6 - hw * 0.5) * k2])
        p = merge(body_pose(q, np.eye(3), np.eye(3), d, R_b), neck_pose(q, pitch=0.2 * k1, yaw=0.2 * k2, head_pitch=0.15 * k1),
                  tail_pose(q, t, 0.1 * (1 - k2), 0.0, 1.0), trunk_pose(b, -0.2 * k2, 0.8 * k1 - 0.4 * k2, 0.6 * k2, t, 0.02 * (1 - k2)), ears(t, 0.02, 1, -0.1 * k2))
        for k in LEGS:
            p.update(q.limp(k, 0.6 * k1 * (1 - 0.6 * k2) + 0.1 * k2))
        return p
    cl.clip('defeated', 3.5, defeated, loop=False)


def kuvalayapida():
    S = 1.85

    def skin(f, x, z, P):
        n = noise3(P, 3, 3)
        c = mix(srgb('#4c4642'), srgb('#6a625a'), smooth(-0.5, 0.5, n))
        return c * (0.85 + 0.25 * smooth(-0.6, 0.6, noise3(P, 12, 6, 2)))[:, None]
    b, q = elephant('kuvalayapida', S, skin, 1, armour=True)
    b.eye_iris = srgb('#ff3a10')
    b.eye_glow = 0.9
    b.extras = dict(kind='elephant', shoulder=round(2.7 * S, 2))
    b.anim = lambda cl, beast: elephant_clips(cl, b, q, 2.6 * S, True)
    return b


def airavata():
    S = 1.7

    def skin(f, x, z, P):
        n = noise3(P, 3, 5)
        c = mix(srgb('#dcd6cc'), srgb('#f4f0e8'), smooth(-0.5, 0.6, n + 0.3 * (z - 1.5)))
        c = mix(c, srgb('#e8c8bc'), 0.35 * smooth(1.8, 2.1, f) * smooth(-0.2, 0.5, noise3(P, 8, 9)))
        return c
    b, q = elephant('airavata', S, skin, 2, armour=False, white=True)
    b.eye_iris = srgb('#4a3018')
    b.extras = dict(kind='elephant', shoulder=round(2.7 * S, 2), tusks=4, divine=True)
    b.anim = lambda cl, beast: elephant_clips(cl, b, q, 2.6 * S, False)
    return b
