"""Trinavarta, the demon who came as a whirlwind and carried the infant
Krishna up into the sky (SB 10.7): a towering column of dust, nested shells
that spin at their own speeds with helical streaks, a skirt of dust on the
ground, straw and leaves and stones whirling in it, and, half seen in the
dust, a demonic face with ember eyes.

The material is transparent (its name ends in _dust): the engine should not
write depth for it.
"""

import numpy as np

from kit import PI, unit, lerp, smooth, srgb, mix, noise3, ico_c, sweep_mesh
from forge import Beast, RX, RY, RZ
from motion import curve

H = 22.0
LAYERS = [  # radius scale, height scale, turns per loop, alpha
    (0.55, 0.9, 3, 0.75),
    (0.78, 0.96, 2, 0.5),
    (1.0, 1.0, -1, 0.38),
    (1.18, 0.92, 1, 0.24),
]


def radius(z):
    u = np.clip(z / H, 0, 1)
    return 1.4 + 6.6 * u ** 1.5 + 0.6 * np.sin(u * 7.0) * u


def shell(k, rs, hs, n_th=56, n_z=44):
    zs = np.linspace(0.0, H * hs, n_z)
    th = np.linspace(0, 2 * PI, n_th, endpoint=False)
    Z, T = np.meshgrid(zs, th, indexing='ij')
    R = radius(Z) * rs * (1 + 0.05 * np.sin(3 * T + Z * 0.3 + k))
    # A slight S in the column.
    cx = 0.8 * np.sin(Z / H * 3.0 + k * 0.4) * (Z / H)
    cy = 0.5 * np.cos(Z / H * 2.2) * (Z / H)
    V = np.stack([cx + R * np.cos(T), cy + R * np.sin(T), Z], -1).reshape(-1, 3)
    F = []
    for i in range(n_z - 1):
        for j in range(n_th):
            a, b, c, d = i * n_th + j, i * n_th + (j + 1) % n_th, (i + 1) * n_th + (j + 1) % n_th, (i + 1) * n_th + j
            F += [[a, b, c], [a, c, d]]
    return V, np.array(F)


def skirt(n_th=56, n_r=14):
    """A low doughnut of dust rolling out over the ground."""
    th = np.linspace(0, 2 * PI, n_th, endpoint=False)
    ph = np.linspace(0, 2 * PI, n_r, endpoint=False)
    T, Ph = np.meshgrid(th, ph, indexing='ij')
    Rm = 3.6 + 0.3 * np.sin(5 * T)
    r = 1.6 + 0.25 * np.sin(3 * T + 1)
    V = np.stack([(Rm + r * np.cos(Ph)) * np.cos(T), (Rm + r * np.cos(Ph)) * np.sin(T), 0.9 + 0.75 * r * np.sin(Ph)], -1).reshape(-1, 3)
    V[:, 2] = np.maximum(V[:, 2], 0.02)
    F = []
    for i in range(n_th):
        for j in range(n_r):
            a, b, c, d = i * n_r + j, i * n_r + (j + 1) % n_r, ((i + 1) % n_th) * n_r + (j + 1) % n_r, ((i + 1) % n_th) * n_r + j
            F += [[a, c, b], [a, d, c]]
    return V, np.array(F)


def face_patch():
    """A curved sheet in front of the column (facing -Y) where the face shows."""
    zs = np.linspace(8.5, 17.5, 30)
    ph = np.linspace(-0.85, 0.85, 34)
    Z, Ph = np.meshgrid(zs, ph, indexing='ij')
    R = radius(Z) * 1.06 + 0.4
    V = np.stack([R * np.sin(Ph), -R * np.cos(Ph), Z], -1).reshape(-1, 3)
    n = len(ph)
    F = []
    for i in range(len(zs) - 1):
        for j in range(n - 1):
            a, b, c, d = i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j
            F += [[a, c, b], [a, d, c]]
    return V, np.array(F), np.stack([Ph.ravel(), Z.ravel()], 1)


def trinavarta():
    b = Beast('trinavarta')
    b.size = 2048
    b.sizes = dict(normal=1024, orm=512, emit=1024)
    b.transparent = True
    b.ao_reach = 3.0
    b.margin = 0.004
    rng = np.random.default_rng(5)
    for k, (rs, hs, turns, al) in enumerate(LAYERS):
        V, F = shell(k, rs, hs)
        b.add(V, F, 'dust', bone=f'spin{k}', layer=float(k), fz=0.0, fx=0.0)
    V, F = skirt()
    b.add(V, F, 'dust', bone='spin4', layer=4.0)
    Vf, Ff, uv = face_patch()
    b.add(Vf, Ff, 'face', bone='face', fx=uv[:, 0], fz=uv[:, 1])
    # Debris caught in the wind: straw, leaves, twigs, stones.
    for j in range(70):
        k = j % 4
        z = rng.uniform(0.8, H * 0.85)
        r = radius(z) * LAYERS[k][0] * rng.uniform(0.7, 1.05)
        a = rng.uniform(0, 2 * PI)
        c = np.array([r * np.cos(a), r * np.sin(a), z])
        typ = j % 3
        if typ == 0:            # straw or twig
            d = unit(rng.normal(size=3))
            L = rng.uniform(0.6, 1.6)
            V, F = sweep_mesh(np.array([c - d * L / 2, c, c + d * L / 2]), np.array([0.04, 0.05, 0.03]), np.array([0.04, 0.05, 0.03]), (0, 0, 1) if abs(d[2]) < 0.9 else (1, 0, 0), 6)
            kind = 'straw'
        elif typ == 1:          # leaf
            d = unit(rng.normal(size=3))
            nrm = unit(np.cross(d, rng.normal(size=3)))
            L = rng.uniform(0.35, 0.7)
            t = np.linspace(0, 1, 6)
            V, F = sweep_mesh(c[None] + d[None] * (L * (t - 0.5))[:, None], L * 0.35 * np.sin(PI * t) + 0.01, np.full(6, 0.01), np.cross(nrm, d), 6)
            kind = 'leaf'
        else:                   # stone
            V, F = ico_c(1)
            V = V * rng.uniform(0.08, 0.22) * np.array([1, 0.8, 0.7]) + c
            kind = 'stone'
        b.add(V, F, kind, bone=f'spin{k}')

    rg = b.rig
    rg.add('root', (0, 0, 0), (0, -1, 0), deform=False)
    rg.add('body', (0, 0, 0), (0, 0, 2.0), 'root', deform=False)
    for k in range(5):
        rg.add(f'spin{k}', (0, 0, 0), (0, 0, H * 0.5), 'body', roll_to=(0, -1, 0))
    rg.add('face', (0, 0, 12.0), (0, -1.0, 12.0), 'body', roll_to=(0, 0, 1))
    b.scaled = [f'spin{k}' for k in range(5)] + ['face']
    b.extras = dict(kind='whirlwind', dust=True, top_radius=round(radius(H) * LAYERS[3][0], 1))

    def paint(tx):
        P = tx.P
        n = len(P)
        kind = tx.kind
        k_dust, k_face, k_straw, k_leaf, k_stone = ((kind == b.kinds.index(x)) for x in ('dust', 'face', 'straw', 'leaf', 'stone'))
        layer = np.round(tx.attrs['layer']).astype(int)
        z = P[:, 2]
        th = np.arctan2(P[:, 1], P[:, 0])
        u = np.clip(z / H, 0, 1)
        # Helical streaks: noise on a periodic, twisted coordinate.
        tw = th + z * 0.22 + layer * 1.3
        Q = np.stack([np.cos(tw) * 3, np.sin(tw) * 3, z * 0.12 + layer * 7.0], 1)
        n1 = noise3(Q, 1.0, 3, 3)
        n2 = noise3(Q * [1, 1, 4], 2.0, 8, 2)
        streak = smooth(-0.35, 0.45, n1 + 0.35 * n2)
        h = 0.08 * streak
        h = np.where(k_dust | k_face, h, 0.0)
        if tx.need == 'height':
            return dict(height=h)
        base_a = np.array([L[3] for L in LAYERS] + [0.55])[np.clip(layer, 0, 4)]
        a = base_a * (0.25 + 0.95 * streak)
        a = a * smooth(0.0, 0.04, u) * smooth(1.0, 0.86, u / np.array([L[1] for L in LAYERS] + [1.0])[np.clip(layer, 0, 4)])
        a = np.where(layer == 4, 0.36 * (0.25 + 0.9 * streak) * smooth(2.3, 0.4, z), a)
        dust = mix(srgb('#6a5236'), srgb('#c4a676'), smooth(0.0, 1.0, u * 0.6 + 0.5 * streak))
        dust = mix(dust * 0.55, dust, smooth(0, 3, layer))          # darker toward the core
        c = dust
        emit = np.zeros((n, 3))
        # The face: brows, ember eyes, a gaping mouth, all in the dust.
        fx, fz = tx.attrs['fx'], tx.attrs['fz']
        X, Y = fx / 0.85, (fz - 13.0) / 4.5                         # -1..1 across the patch
        edge = smooth(1.0, 0.6, np.abs(X)) * smooth(1.0, 0.6, np.abs(Y))
        eyes = 0.0
        for sd in (-1, 1):
            ex, ey = X - sd * 0.33, Y - 0.22
            ex2 = ex * np.cos(sd * 0.35) - ey * np.sin(sd * 0.35)
            ey2 = ex * np.sin(sd * 0.35) + ey * np.cos(sd * 0.35)
            eyes = np.maximum(eyes, smooth(1.0, 0.55, np.hypot(ex2 / 0.17, ey2 / 0.06)))
        brow = 0.0
        for sd in (-1, 1):
            bx = X - sd * 0.33
            brow = np.maximum(brow, smooth(0.07, 0.02, np.abs(Y - 0.36 - 0.35 * np.abs(bx) * 1.0 + 0.1)) * smooth(0.32, 0.22, np.abs(bx)))
        mouth = smooth(1.0, 0.7, np.hypot(X / 0.42, (Y + 0.42) / (0.16 + 0.12 * np.cos(X * 3.7))))
        sockets = smooth(1.0, 0.5, np.hypot((np.abs(X) - 0.33) / 0.3, (Y - 0.22) / 0.16))
        fa = edge * np.clip(0.55 * sockets + 0.8 * brow + 0.85 * mouth + eyes + 0.25 * streak * smooth(1.2, 0.3, np.hypot(X, Y)), 0, 1)
        fc = mix(dust * 0.8, srgb('#1a120a'), np.clip(sockets * 0.7 + mouth, 0, 1))
        fc = mix(fc, srgb('#ff6a18'), eyes)
        a = np.where(k_face, np.clip(fa * 1.1, 0, 0.95), a)
        c = np.where(k_face[:, None], fc, c)
        emit = np.where(k_face[:, None], srgb('#ff5010') * (eyes * edge)[:, None] * 1.0 + srgb('#ff3008') * (mouth * edge * 0.12)[:, None], emit)
        # Debris.
        c = np.where(k_straw[:, None], mix(srgb('#9a7a3a'), srgb('#c8a85a'), smooth(-0.5, 0.5, noise3(P, 9, 2))), c)
        c = np.where(k_leaf[:, None], mix(srgb('#4a5a20'), srgb('#7a6a28'), smooth(-0.5, 0.5, noise3(P, 3, 5))), c)
        c = np.where(k_stone[:, None], mix(srgb('#5a5248'), srgb('#8a8070'), smooth(-0.5, 0.5, noise3(P, 6, 7))), c)
        a = np.where(k_straw | k_leaf | k_stone, 1.0, a)
        ao = lerp(0.55, 1.0, tx.ao)
        c = c * ao[:, None]
        return dict(color=c, alpha=np.clip(a, 0, 1), height=h, rough=np.full(n, 0.95), metal=np.zeros(n), emit=emit)
    b.paint = paint

    def pose(t, T, sp=1.0, lean=(0.0, 0.0), d=(0, 0, 0), scale=(1.0, 1.0), face=(1.0, np.eye(3)), spins=None):
        p = {'body': (RX(lean[0]) @ RY(lean[1]), np.asarray(d, float))}
        for k in range(5):
            turns = (LAYERS[k][2] if k < 4 else 2)
            a = spins(k) if spins else 2 * PI * turns * t / T
            sx, sy = scale if np.ndim(scale[0]) == 0 else scale[k]
            p[f'spin{k}'] = dict(R=RZ(a), s=(sx, sy, sx))
        fs, fR = face
        p['face'] = dict(R=fR, s=(fs, fs, fs))
        return p

    def anim(cl, beast):
        T = 4.0

        def idle(t):
            w = 2 * PI * t / T
            return pose(t, T, lean=(0.03 * np.sin(w), 0.03 * np.cos(w)), d=(0.4 * np.sin(w), 0.3 * np.sin(2 * w), 0),
                        scale=(1.0 + 0.03 * np.sin(2 * w), 1.0 + 0.02 * np.sin(w)), face=(1.0 + 0.03 * np.sin(2 * w), RZ(0.05 * np.sin(w))))
        cl.clip('idle', T, idle)

        def attack(t):
            k = curve(t, [(0, 0), (0.8, 1), (2.0, 1), (2.8, 0)])
            boost = curve(t, [(0, 0), (2.8, 1)])
            return pose(t, T, lean=(0.16 * k, 0.0), d=(0, -4.0 * k, 0),
                        scale=(1.0 + 0.12 * k, 1.0 + 0.12 * k), face=(1.0 + 0.25 * k, RX(0.1 * k)),
                        spins=lambda j: 2 * PI * (LAYERS[j][2] if j < 4 else 2) * (t + 0.6 * boost * t) / T)
        cl.clip('attack', 2.8, attack, loop=False)

        def defeated(t):
            k = curve(t, [(0, 0), (2.6, 1), (3.5, 1)])
            fade = curve(t, [(0, 1), (1.2, 0.6), (2.4, 0.001), (3.5, 0.001)])
            slow = t - 0.12 * t * t
            sc = [(1.0 + 0.6 * k, max(0.02, 1.0 - 0.97 * k)) for _ in range(4)] + [(1.0 + 0.8 * k, max(0.15, 1.0 - 0.6 * k))]
            return pose(t, T, lean=(0.05 * k, 0.04 * k), scale=sc, face=(fade, np.eye(3)),
                        spins=lambda j: 2 * PI * (LAYERS[j][2] if j < 4 else 2) * slow / T)
        cl.clip('defeated', 3.5, defeated, loop=False)
    b.anim = anim
    return b
