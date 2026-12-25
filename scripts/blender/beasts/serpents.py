"""Serpents: Kaliya the many-hooded king of the Yamuna (SB 10.16), and
Aghasura, the python whose open mouth is a cave (SB 10.12)."""

import numpy as np
from scipy.spatial import cKDTree

from kit import PI, unit, lerp, smooth, srgb, mix, Clay, sweep_mesh, spline, resample, noise3, cells, hashf, ico_c
from forge import Beast, RX, RY, RZ, rot
from motion import curve


# -- centre lines -------------------------------------------------------------------------------

class Spine:
    """A dense centre line with frames (T along, D dorsal, L lateral) and an
    elliptic section (hw across, hd through)."""

    def __init__(self, keys, hw, hd, ref, step=0.04, cup=None):
        C0 = spline(np.asarray(keys, float), max(300, len(keys) * 80))
        _, L = resample(C0, 2000)
        C, L = resample(C0, max(16, int(L / step)))
        self.C, self.L = C, L
        self.s = np.linspace(0, L, len(C))
        self.T = unit(np.gradient(C, axis=0))
        R = ref(self.T, C, self.s) if callable(ref) else np.broadcast_to(np.asarray(ref, float), C.shape)
        self.D = unit(R - self.T * (R * self.T).sum(1)[:, None])
        self.Lt = np.cross(self.T, self.D)
        self.hw = hw(self.s, L) if callable(hw) else np.broadcast_to(hw, self.s.shape).astype(float)
        self.hd = hd(self.s, L) if callable(hd) else np.broadcast_to(hd, self.s.shape).astype(float)
        self.cup = cup
        self.cupA = cup(self.s, L) if cup is not None else np.zeros(len(self.s))

    def at(self, s):
        """Point and frame at arc length s."""
        i = int(np.clip(np.searchsorted(self.s, s), 0, len(self.s) - 1))
        return self.C[i], self.T[i], self.D[i], self.Lt[i], self.hw[i], self.hd[i]

    def mesh(self, seg=36, caps=True):
        cup = self.cup
        V, F = sweep_mesh(self.C, self.hw, self.hd, self.Lt, seg, caps=caps)
        if cup is not None:
            n = len(self.C)
            k = np.repeat(np.arange(n), seg)
            G = V[:n * seg]
            lat = ((G - self.C[k]) * self.Lt[k]).sum(1)
            G = G - self.D[k] * (cup(self.s[k], self.L) * (lat / np.maximum(self.hw[k], 1e-3)) ** 2)[:, None]
            V = np.concatenate([G, V[n * seg:]])
        self.mv = V
        return V, F


class Spines:
    """Several centre lines: which one a point belongs to, and where on it."""

    def __init__(self, spines):
        self.sp = spines
        self.C = np.concatenate([s.C for s in spines])
        self.id = np.concatenate([np.full(len(s.C), i) for i, s in enumerate(spines)])
        cat = lambda a: np.concatenate([getattr(s, a) for s in spines])  # noqa: E731
        self.T, self.D, self.Lt, self.S, self.hw, self.hd, self.cupA = cat('T'), cat('D'), cat('Lt'), cat('s'), cat('hw'), cat('hd'), cat('cupA')
        self.Ls = np.concatenate([np.full(len(s.C), s.L) for s in spines])
        self.tree = cKDTree(self.C)

    def nearest(self, Pts, k=6):
        """Index of the sample each point belongs to. The owner is the spine
        whose own tube surface (before melting) lies nearest; then the
        nearest sample on that spine."""
        if not hasattr(self, 'own'):
            M = [sp.mv for sp in self.sp]
            self.own = cKDTree(np.concatenate(M))
            self.own_id = np.concatenate([np.full(len(m), i) for i, m in enumerate(M)])
            self.trees = [cKDTree(sp.C) for sp in self.sp]
            self.offs = np.r_[0, np.cumsum([len(sp.C) for sp in self.sp])]
        out = np.zeros(len(Pts), int)
        for a in range(0, len(Pts), 300000):
            Q = Pts[a:a + 300000]
            _, j = self.own.query(Q, k=1, workers=2)
            sid = self.own_id[j]
            for i, sp in enumerate(self.sp):
                m = np.nonzero(sid == i)[0]
                if not len(m):
                    continue
                _, I = self.trees[i].query(Q[m], k=1, workers=2)
                out[a + m] = I + self.offs[i]
        return out

    def locate(self, Pts, idx):
        v = Pts - self.C[idx]
        lat = (v * self.Lt[idx]).sum(1)
        hw, hd = self.hw[idx], self.hd[idx]
        dor = (v * self.D[idx]).sum(1) + self.cupA[idx] * (lat / hw) ** 2
        s = self.S[idx] + (v * self.T[idx]).sum(1)
        th = np.arctan2(lat / hw, dor / hd)
        return dict(sid=self.id[idx], s=s, lat=lat, dor=dor, th=th, hw=hw, hd=hd, L=self.Ls[idx])


def basis(L, F, U):
    return np.stack([L, F, U], 1)


def facets(V, F):
    """Unshared corners: flat facets."""
    return V[F].reshape(-1, 3), np.arange(F.size).reshape(-1, 3)


# -- scales ----------------------------------------------------------------------------------------

def scale_relief(u, v):
    """Imbricate diamond scales over (u along the body toward the head, v
    around): height 0..1 and cell id, edge mask."""
    a, b = u + v, u - v
    ia, ib = np.floor(a), np.floor(b)
    fa, fb = a - ia, b - ib
    h = 1 - 0.5 * (fa + fb)
    e = smooth(0.0, 0.09, np.minimum.reduce([fa, fb, 1 - fa, 1 - fb]))
    cid = (ia.astype(np.int64) * 7919 + ib.astype(np.int64) * 104729)
    return (0.25 + 0.75 * h ** 0.8) * e, cid, e


def scutes(u):
    f = u - np.floor(u)
    return (1 - f) ** 0.7 * smooth(0, 0.06, f) * smooth(1.0, 0.92, f), np.floor(u).astype(np.int64)


# -- Kaliya ----------------------------------------------------------------------------------------

NH = 7          # hoods
MAIN = 3        # the middle, kingly head, whose jaw opens


def kaliya():
    b = Beast('kaliya')
    b.size = 2048
    b.sizes = dict(normal=2048, orm=1024, emit=512)
    b.coat = 0.35
    b.ao_reach = 2.2
    b.no_ao = {'tongue'}
    b.margin = 0.003

    F0 = np.array([0.0, 0.95, 4.7])                        # where the necks part
    rise = np.array([(1.4, 4.4, 0.1), (0.9, 3.7, 0.38), (0.5, 2.9, 1.15), (0.2, 2.05, 2.45), (0.03, 1.35, 3.7), F0, F0 + [0, -0.1, 0.45]])
    cxy = np.array([0.0, 7.4])
    bxy = rise[0, :2]
    th0 = np.arctan2(*(bxy - cxy)[::-1])
    r0 = np.linalg.norm(bxy - cxy)
    u = np.linspace(0, 1, 44)
    th = th0 + u * 2 * PI * 1.1
    rr = r0 - 1.45 * u
    z = 0.12 + 0.30 * np.sin(2 * PI * 2.4 * u) * (1 - 0.4 * u) + 0.55 * smooth(0.9, 1.0, u)
    coil = np.c_[cxy[0] + rr * np.cos(th), cxy[1] + rr * np.sin(th), z]
    keys = np.vstack([coil[:0:-1], rise])

    def ref_main(T, C, s):
        tz = np.abs(T[:, 2:3])
        return (1 - tz) * np.array([0, 0, 1.0]) + tz * np.array([0, 1.0, 0])

    def hw_main(s, L):
        return np.interp(s, [0, 0.5, 2, 5, 9, L - 6.5, L - 2.0, L - 0.9, L - 0.2, L], [0.04, 0.13, 0.3, 0.55, 0.74, 0.78, 0.64, 0.8, 0.72, 0.3])

    def hd_main(s, L):
        return np.minimum(hw_main(s, L) * 0.93, np.interp(s, [0, L - 2.0, L - 0.9, L - 0.2, L], [9, 0.6, 0.55, 0.5, 0.25]))
    main = Spine(keys, hw_main, hd_main, ref_main)
    s_base = main.L - Spine(rise, 0.5, 0.5, (0, 1, 0)).L
    s_fork = main.L - 0.45

    clay = Clay()
    V, F = main.mesh(40)
    clay.add(V, F)

    necks, heads, info = [], [], []
    for i in range(NH):
        ph = lerp(-1.25, 1.25, i / (NH - 1))
        yo = 0.5 if i % 2 == 0 else 0.0
        rd = np.array([np.sin(ph), 0, np.cos(ph)])
        yo = 0.7 * abs(i - (NH - 1) / 2)
        p0 = F0 + 0.15 * rd + [0, 0.05, 0.05]
        p1 = F0 + 1.1 * rd + [0, -0.1 + yo * 0.4, 0.15]
        p2 = F0 + 2.0 * rd + [0, -0.2 + yo * 0.8, 0.4]
        hb = F0 + 3.15 * rd + [0, -0.25 + yo, 0.62]

        def hw_n(s, L):
            w = np.clip((s - (L - 1.9)) / 1.9, 0, 1)
            return np.where(s < L - 1.9, np.interp(s, [0, L - 1.9], [0.46, 0.37]), 0.37 + 0.75 * np.sin(PI * w ** 0.85) ** 0.75 * (1 - 0.25 * w) - 0.02 * w)

        def hd_n(s, L):
            w = np.clip((s - (L - 1.9)) / 1.9, 0, 1)
            return np.where(s < L - 1.9, np.interp(s, [0, L - 1.9], [0.46, 0.35]), 0.35 - 0.22 * np.sin(PI * w ** 0.8) + 0.05 * w ** 3)
        nk = Spine([p0, p1, p2, hb], hw_n, hd_n, (0, 1, 0), cup=lambda s, L: 0.09 * smooth(L - 1.9, L - 1.0, s))
        V, F = nk.mesh(44)
        clay.add(V, F)
        # The head: broad, flat, pointing ahead, a little down.
        fw = unit([0.22 * np.sin(ph), -1.0, -0.2])
        up = unit(lerp(rd, [0, 0, 1], 0.65))
        up = unit(up - fw * (up @ fw))
        lt = np.cross(fw, up)
        Lh = 1.0
        hk = [hb - fw * 0.3 + up * 0.03, hb + fw * 0.2 + up * 0.05, hb + fw * 0.6 + up * 0.0, hb + fw * (Lh - 0.05) - up * 0.06]
        hd_ = Spine(hk, lambda s, L: np.interp(s / L, [0, .1, .35, .65, .85, .95, 1], [.27, .36, .36, .31, .25, .17, .05]),
                    lambda s, L: np.interp(s / L, [0, .1, .35, .65, .85, .95, 1], [.2, .22, .2, .16, .12, .08, .03]), up)
        V, F = hd_.mesh(32)
        clay.add(V, F)
        M = basis(lt, fw, up)
        for sd in (-1, 1):
            c, _, _, _, w, d = hd_.at(hd_.L * 0.42)
            clay.ball(c + lt * sd * w * 0.58 + up * d * 0.82, (0.13, 0.2, 0.07), M)
        necks.append(nk)
        heads.append(hd_)
        info.append(dict(ph=ph, rd=rd, hb=hb, fw=fw, up=up, lt=lt, M=M, p=(p0, p1, p2)))

    V, F = clay.melt(0.034, 3, faces=56000)
    b.add(V, F, 'skin')

    sps = Spines([main] + necks + heads)
    b.sps = sps

    def label(Vq):
        sid = sps.id[sps.nearest(Vq)]
        return np.where(sid == 0, 0, np.where(sid <= NH, sid, sid - NH))
    b.label = label

    # Eyes, jewels, gold, tongues.
    gems = ['#ff1438', '#18d060', '#2a5cff', '#ffb21c', '#b43cff', '#e8f4ff', '#38ffd0']
    for i in range(NH):
        hd_, I = heads[i], info[i]
        M, lt, fw, up = I['M'], I['lt'], I['fw'], I['up']
        for sd in (-1, 1):
            c, _, _, _, w, d = hd_.at(hd_.L * 0.47)
            e = c + lt * sd * w * 0.84 + up * d * 0.36 + fw * 0.0
            Ve, Fe = ico_c(2)
            Vw = (Ve * [0.065, 0.085, 0.07]) @ M.T + e
            b.add(Vw, Fe, 'eye', bone=f'head{i}', eu=(Vw - e) @ up / 0.07, ef=(Vw - e) @ fw / 0.085)
        c, _, _, _, w, d = hd_.at(hd_.L * 0.33)
        g = c + up * (d + 0.06)
        Vg, Fg = ico_c(1)
        Vg = (Vg * [0.11, 0.14, 0.085]) @ M.T + g
        Vg, Fg = facets(Vg, Fg)
        b.add(Vg, Fg, 'gem', bone=f'head{i}', gem=float(i))
        Vb, Fb = ico_c(2)
        b.add((Vb * [0.17, 0.2, 0.055]) @ M.T + g - up * 0.045, Fb, 'gold', bone=f'head{i}')
        # Tongue: drawn back inside the mouth; it darts out in the clips.
        t0c = hd_.at(hd_.L * 0.5)[0] - up * 0.05
        t1c = hd_.at(hd_.L * 0.93)[0] - up * 0.03
        tc = Clay()
        tc.tube([t0c, (t0c + t1c) / 2, t1c], [0.03, 0.03, 0.022], 10)
        for sd in (-1, 1):
            tc.tube([t1c, t1c + fw * 0.1 + lt * sd * 0.03, t1c + fw * 0.2 + lt * sd * 0.07], [0.02, 0.013, 0.004], 8)
        Vt, Ft = tc.mesh()
        b.add(Vt, Ft, 'tongue', bone=f'tongue{i}')
        I['crown'] = hd_.at(hd_.L * 0.22)[0] + up * (hd_.at(hd_.L * 0.22)[5] + 0.01)
        I['tongue'] = (t0c, t1c)
        if i == MAIN:
            # The king's own head has a lower jaw that drops open, and fangs.
            ss = np.linspace(hd_.L * 0.12, hd_.L * 0.98, 26)
            fr = [hd_.at(x) for x in ss]
            C = np.array([c - up * d * 0.62 for c, _, _, _, w, d in fr])
            jw = np.array([w * 0.84 for c, _, _, _, w, d in fr]) * np.interp(ss / hd_.L, [0.12, 0.25, 0.9, 0.98], [0.75, 1.0, 0.85, 0.5])
            jd = np.array([d * 0.42 for c, _, _, _, w, d in fr]) * np.interp(ss / hd_.L, [0.12, 0.25, 0.98], [0.8, 1.0, 0.7])
            Vj, Fj = sweep_mesh(C, jw, jd, lt, 20)
            b.add(Vj, Fj, 'jaw', bone=f'jaw{i}')
            fc = Clay()
            c, _, _, _, w, d = hd_.at(hd_.L * 0.84)
            for sd in (-1, 1):
                r0 = c + lt * sd * w * 0.42 - up * d * 0.7
                fc.add(*sweep_mesh(np.array([r0, r0 - up * 0.025 - fw * 0.005, r0 - up * 0.045 - fw * 0.015]), np.array([0.014, 0.009, 0.001]), np.array([0.014, 0.009, 0.001]), fw, 8))
            b.add(*fc.mesh(), 'fang', bone=f'head{i}')
            I['jaw'] = (hd_.at(hd_.L * 0.12)[0] - up * hd_.at(hd_.L * 0.12)[5] * 0.45, hd_.at(hd_.L * 0.98)[0] - up * hd_.at(hd_.L * 0.98)[5] * 0.6)

    # -- rig
    rg = b.rig
    rg.add('root', (0, 0, 0), (0, -1, 0), deform=False)
    base = main.at(s_base)[0]
    rg.add('body', base, base + [0, 0, 0.8], 'root', deform=False)
    su = np.linspace(s_base, s_fork, 7)
    up_names = rg.chain('up', [main.at(x)[0] for x in su], 'body', allow={0})
    st = s_base - (s_base) * (1 - (1 - np.linspace(0, 1, 15)) ** 1.0)
    st = np.linspace(s_base, 0.0, 15)
    tail_names = rg.chain('t', [main.at(x)[0] for x in st], 'body', allow={0})
    for i in range(NH):
        nk, hd_, I = necks[i], heads[i], info[i]
        hs = nk.L - 1.85
        a = rg.add(f'n{i}_0', nk.at(0)[0], nk.at(hs * 0.5)[0], up_names[-1], allow={i + 1})
        a = rg.add(f'n{i}_1', nk.at(hs * 0.5)[0], nk.at(hs)[0], a, allow={i + 1})
        rg.add(f'flare{i}', nk.at(hs)[0], nk.at(nk.L)[0], a, allow={i + 1}, roll_to=-I['fw'])
        h = rg.add(f'head{i}', hd_.at(0.25)[0], hd_.at(hd_.L)[0], a, allow={i + 1}, roll_to=I['up'])
        rg.add(f'tongue{i}', I['tongue'][0], I['tongue'][1], h, roll_to=I['up'])
        rg.add(f'hood_{i}', I['crown'], I['crown'] + I['up'] * 0.4, h, deform=False)
        if i == MAIN:
            rg.add(f'jaw{i}', I['jaw'][0], I['jaw'][1], h, roll_to=I['up'])
    b.scaled = [f'flare{i}' for i in range(NH)]
    b.extras = dict(hoods=NH, water=0.0)

    # -- paint
    pal = dict(
        back=srgb('#0b0d13'), teal=srgb('#10303a'), plum=srgb('#22163a'), groove=srgb('#030304'),
        belly=srgb('#2c2a22'), belly2=srgb('#4a4230'), hood=srgb('#3a3426'), band=srgb('#0e0d0b'),
        mark=srgb('#c8ac70'), lip=srgb('#3a3226'), eye=srgb('#ff8a14'), tongue=srgb('#3a0810'), gold=srgb('#e8b048'))

    def paint(tx):
        P = tx.P
        n = len(P)
        if 'idx' not in tx.cache:
            tx.cache['idx'] = sps.nearest(P)
        lc = sps.locate(P, tx.cache['idx'])
        kind = tx.kind
        sid, s, th, hw, hd, L = lc['sid'], lc['s'], lc['th'], lc['hw'], lc['hd'], lc['L']
        is_head = sid > NH
        is_neck = (sid >= 1) & ~is_head
        hood = is_neck * smooth(L - 1.95, L - 1.6, s)
        ell = 0.05 + 0.14 * np.minimum(hw, hd)
        uu = s / ell
        vv = th * (hw + hd) * 0.5 / ell
        rel, cid, edge = scale_relief(uu, vv * 1.1)
        # Where the necks part from the body the scale rows of the separate
        # centre lines meet: there the scales fade into smooth, unbroken skin
        # (sheened like the rest) so that no seam shows.
        wf = smooth(1.0, 0.55, np.linalg.norm(P - (F0 + [0, 0, 0.2]), axis=1)) * (sid <= NH)
        if is_neck.any():
            wf = wf * (1 - smooth(L - 2.2, L - 1.9, s) * is_neck)
        nz = 0.5 + 0.5 * noise3(P, 9, 21, 2)
        rel = lerp(rel, 0.55 + 0.3 * nz, wf * 0.85)
        edge = lerp(edge, 1.0, wf * 0.85)
        at = np.abs(th)
        ventral = np.where(sid == 0, smooth(0.70 * PI, 0.74 * PI, at) * smooth(L - 0.2, L - 1.0, s), smooth(0.68 * PI, 0.72 * PI, at) * smooth(0.3, 0.8, s))
        front = hood * smooth(0.50 * PI, 0.56 * PI, at)
        ventral = np.maximum(ventral * (1 - hood), front)
        su = s / np.where(front > 0.5, ell * 1.6, ell * 1.15)
        sc, sid2 = scutes(su)
        # Small plates across the front of a hood: rows split into bricks.
        brick = np.floor(lc['lat'] / 0.22 + 0.5 * (sid2 % 2))
        bf = lc['lat'] / 0.22 + 0.5 * (sid2 % 2) - brick
        sc = np.where(front > 0.5, sc * smooth(0.0, 0.08, bf) * smooth(1.0, 0.92, bf), sc)
        sid2 = np.where(front > 0.5, sid2 * 31 + brick.astype(np.int64), sid2)
        # Head plates.
        pe, pd, pid = cells(P, 0.075, 5)
        mouth = is_head * np.exp(-((at - 0.6 * PI) / 0.045) ** 2) * smooth(0.25, 0.42, s / L)
        hrel = 0.6 + 0.4 * smooth(0, 0.25, pe)
        h = np.where(is_head, 0.006 * hrel - 0.012 * mouth, (1 - ventral) * ell * 0.10 * rel + ventral * ell * 0.09 * sc)
        h = h + 0.0015 * noise3(P, 60, 3, 2)
        k_eye, k_gem, k_gold, k_tng, k_jaw, k_fang = (kind == b.kinds.index(x) if x in b.kinds else np.zeros(n, bool) for x in ('eye', 'gem', 'gold', 'tongue', 'jaw', 'fang'))
        skin = ~(k_eye | k_gem | k_gold | k_tng | k_fang)
        h = np.where(skin, h, 0.0)
        # The mouth of the main head: lining on the jaw's top and on the roof.
        up3 = info[MAIN]['up']
        nu = tx.N @ up3
        lining = (k_jaw & (nu > 0.2)) | ((sid == NH + 1 + MAIN) & (nu < -0.45) & (np.abs(lc['lat']) < 0.8 * hw) & (s / L > 0.2) & ~k_jaw & skin)
        h = np.where(lining, 0.002 * np.sin(s * 120), h)
        h = h + k_gold * 0.003 * np.sin(P[:, 0] * 300 + P[:, 2] * 200)
        if tx.need == 'height':
            return dict(height=h)
        r = hashf(cid, 1)
        rb = hashf(sid2, 2)
        dark = mix(pal['back'], pal['teal'], 0.5 * smooth(0.55, 1.0, r) + 0.25 * smooth(0.2, 0.9, noise3(P, 0.6, 7)))
        dark = mix(dark, pal['plum'], 0.4 * smooth(0.8, 1.0, hashf(cid, 4)))
        dark = dark * (0.75 + 0.6 * rel)[:, None]
        dark = mix(pal['groove'], dark, edge)
        # The spectacle mark on the back of each hood.
        lat = lc['lat']
        sc0 = L - 1.15
        ring = 0.0
        for sd in (-1, 1):
            d = np.sqrt(((lat - sd * 0.42) / 0.30) ** 2 + ((s - sc0) / 0.34) ** 2)
            ring = np.maximum(ring, np.exp(-((d - 0.85) / 0.17) ** 2))
        ring = ring * hood * smooth(0.45 * PI, 0.35 * PI, at)
        dark = mix(dark, pal['mark'] * (0.6 + 0.4 * rel)[:, None], 0.75 * ring)
        bel = mix(pal['belly'], pal['belly2'], smooth(0.2, 0.9, rb)) * (0.55 + 0.5 * sc)[:, None]
        bel = mix(bel * 0.4, bel, smooth(0.0, 0.08, su % 1))
        hf = mix(pal['hood'], pal['belly2'], smooth(0.3, 1.0, rb)) * (0.55 + 0.5 * sc)[:, None]
        bands = smooth(0.82, 0.97, np.sin((s - L) * 5.2 + 1.0) * 0.5 + 0.5) * smooth(L - 0.3, L - 0.8, s) * smooth(L - 1.9, L - 1.5, s)
        hf = mix(hf, pal['mark'] * 0.55 * (0.6 + 0.5 * rel)[:, None], 0.8 * bands)
        hf = mix(pal['groove'], hf, smooth(0.0, 0.25, sc))
        hc = mix(pal['back'] * 1.3, pal['teal'] * 1.1, 0.4 * hashf(pid, 3)) * hrel[:, None]
        hc = mix(hc, pal['belly'], smooth(0.62 * PI, 0.68 * PI, at))
        hc = mix(hc, pal['lip'] * 0.3, mouth)
        c = mix(dark, bel, ventral)
        c = mix(c, hf, front)
        c = np.where(is_head[:, None], hc, c)
        rough = np.where(is_head, 0.28, (1 - ventral) * (0.2 + 0.4 * (1 - edge)) + ventral * 0.34)
        rough = np.where(front > 0.5, 0.32, rough)
        metal = np.zeros(n)
        emit = np.zeros((n, 3))
        # Eyes: burning amber, a slit of black.
        eu, ef = tx.attrs['eu'], tx.attrs['ef']
        slit = smooth(0.16, 0.08, np.abs(ef) * (1.2 - 0.4 * np.abs(eu)))
        ec = mix(pal['eye'], srgb('#fff0a0'), smooth(0.6, 0.0, np.hypot(eu, ef))) * (1 - slit)[:, None]
        c = np.where(k_eye[:, None], ec * 0.8, c)
        emit = np.where(k_eye[:, None], ec * 1.0, emit)
        rough = np.where(k_eye, 0.05, rough)
        gi = np.clip(np.round(tx.attrs['gem']).astype(int), 0, len(gems) - 1)
        gc = np.array([srgb(x) for x in gems])[gi] * (0.7 + 0.3 * np.abs(tx.N[:, 2:3]))
        c = np.where(k_gem[:, None], gc, c)
        emit = np.where(k_gem[:, None], gc * 0.55, emit)
        rough = np.where(k_gem, 0.04, rough)
        c = np.where(k_gold[:, None], pal['gold'] * (0.85 + 0.15 * noise3(P, 40, 2, 1))[:, None], c)
        metal = np.where(k_gold, 1.0, metal)
        rough = np.where(k_gold, 0.22, rough)
        c = np.where(k_tng[:, None], pal['tongue'], c)
        rough = np.where(k_tng, 0.35, rough)
        c = np.where(lining[:, None], srgb('#4a1820') * (0.8 + 0.2 * np.sin(s * 120))[:, None], c)
        rough = np.where(lining, 0.4, rough)
        c = np.where(k_fang[:, None], srgb('#e8e0cc'), c)
        rough = np.where(k_fang, 0.25, rough)
        ao = lerp(0.22, 1.0, tx.ao ** 1.3)
        c = c * np.where(k_eye | k_gem, 1.0, ao)[:, None]
        return dict(color=c, height=h, rough=rough, metal=metal, emit=emit)
    b.paint = paint

    # -- clips
    hood_dirs = [I['fw'] for I in info]

    def pose(t, up_pitch=0.0, up_yaw=0.0, tail_amp=0.04, tail_ph=0.0, neck=None, head=None, flare=None, tongue=None, body=(0, 0, 0), jaw=0.0):
        p = {'body': (np.eye(3), np.asarray(body, float)), f'jaw{MAIN}': RX(jaw)}
        for j, k in enumerate(up_names):
            p[k] = RX(up_pitch[j] if np.ndim(up_pitch) else up_pitch) @ RZ(up_yaw[j] if np.ndim(up_yaw) else up_yaw)
        for j, k in enumerate(tail_names):
            p[k] = RZ(tail_amp * (0.5 + j / len(tail_names)) * np.sin(tail_ph - j * 0.65))
        for i in range(NH):
            n0, n1 = neck(i) if neck else (np.eye(3), np.eye(3))
            p[f'n{i}_0'] = n0
            p[f'n{i}_1'] = n1
            p[f'head{i}'] = head(i) if head else np.eye(3)
            p[f'flare{i}'] = dict(s=(flare(i) if flare else 1.0, 1.0, 1.0))
            ext = tongue(i) if tongue else 0.0
            p[f'tongue{i}'] = (np.eye(3), hood_dirs[i] * ext)
        return p

    def flick(t, t0, dur=0.42):
        x = (t - t0) / dur
        if not 0 <= x <= 1:
            return 0.0
        return 0.5 * np.sin(x * PI) ** 0.6 * (1 + 0.25 * np.sin(x * PI * 6))

    def anim(cl, beast):
        T = 4.8

        def idle(t):
            w = 2 * PI * t / T
            return pose(t,
                        up_pitch=[0.025 * np.sin(w + j * 0.5) for j in range(6)],
                        up_yaw=[0.03 * np.sin(w + j * 0.4 + 1) for j in range(6)],
                        tail_amp=0.05, tail_ph=w,
                        neck=lambda i: (RX(0.05 * np.sin(w + i * 0.9)) @ RY(0.03 * np.sin(w + i * 1.7)), RX(0.06 * np.sin(w + i * 0.9 + 0.7))),
                        head=lambda i: RX(-0.07 * np.sin(w + i * 0.9 + 0.4)) @ RZ(0.06 * np.sin(w * 2 + i * 2.1)),
                        flare=lambda i: 0.93 + 0.04 * np.sin(w + i),
                        tongue=lambda i: flick(t, (i * 0.67) % (T - 0.5)),
                        body=(0, 0, 0.04 * np.sin(w)))
        cl.clip('idle', T, idle)

        def attack(t):
            back = curve(t, [(0, 0), (0.7, 1), (0.95, 1), (1.12, -1.25), (1.6, -1.2), (2.4, 0)])
            fl = curve(t, [(0, 0.93), (0.6, 1.2), (1.6, 1.2), (2.4, 0.93)])
            return pose(t, up_pitch=[(-0.09 if back > 0 else -0.10) * back * (0.6 + j * 0.15) for j in range(6)],
                        tail_amp=0.05 + 0.04 * abs(back), tail_ph=t * 6,
                        neck=lambda i: (RX(-0.18 * back), RX(-0.15 * back)),
                        head=lambda i: RX(0.22 * back),
                        flare=lambda i: fl,
                        tongue=lambda i: 0.45 * curve(t, [(0, 0), (0.5, 0), (0.7, 1), (0.9, 0), (1.7, 0), (1.9, 1), (2.1, 0)]),
                        body=(0, -1.2 * max(0.0, -back) / 1.25, 0.25 * max(0.0, back)),
                        jaw=0.55 * curve(t, [(0, 0), (0.6, 0.3), (0.95, 1), (1.3, 1), (1.6, 0.2), (2.4, 0)]))
        cl.clip('attack', 2.4, attack, loop=False)

        def roar(t):
            k = curve(t, [(0, 0), (0.55, 1), (2.0, 1), (2.6, 0)])
            q = 0.03 * np.sin(t * 40) * k
            return pose(t, up_pitch=[-0.07 * k + q * 0.3 for j in range(6)],
                        tail_amp=0.07, tail_ph=t * 5,
                        neck=lambda i: (RY(-0.12 * k * np.sin(info[i]['ph'])) @ RX(-0.12 * k), RX(-0.1 * k)),
                        head=lambda i: RX(-0.32 * k + q),
                        flare=lambda i: 0.93 + 0.37 * k,
                        tongue=lambda i: k * (0.35 + 0.15 * np.sin(t * 30 + i)),
                        body=(0, 0, 0.3 * k), jaw=0.6 * k + 0.05 * np.sin(t * 30) * k)
        cl.clip('roar', 2.6, roar, loop=False)

        def defeated(t):
            k = curve(t, [(0, 0), (2.2, 1), (3.0, 1)])
            sway = 0.04 * np.sin(t * 3) * (1 - k)
            return pose(t, up_pitch=[0.22 * k * (0.6 + 0.12 * j) for j in range(6)],
                        tail_amp=0.03 * (1 - k), tail_ph=t,
                        neck=lambda i: (RX(0.28 * k + sway) @ RY(0.1 * k * np.sin(info[i]['ph'])), RX(0.34 * k)),
                        head=lambda i: RX(0.35 * k),
                        flare=lambda i: 0.93 - 0.33 * k,
                        body=(0, -0.6 * k, -0.45 * k))
        cl.clip('defeated', 3.0, defeated, loop=False)

        Td = 2.4

        def dance_on(t):
            w = 2 * PI * t / Td
            dip = lambda i: 0.5 + 0.5 * np.sin(w - i * 2 * PI / NH)  # noqa: E731
            return pose(t, up_pitch=[0.03 * np.sin(2 * w) for j in range(6)],
                        tail_amp=0.06, tail_ph=w,
                        neck=lambda i: (RX(0.16 * dip(i) - 0.04), RX(0.14 * dip(i) - 0.04)),
                        head=lambda i: RX(-0.22 * dip(i)),
                        flare=lambda i: 1.04,
                        tongue=lambda i: flick(t, (i * 0.33) % (Td - 0.45), 0.4) * 0.8,
                        body=(0, 0, 0.06 * np.sin(2 * w)))
        cl.clip('dance_on', Td, dance_on)
    b.anim = anim
    return b


# -- Aghasura --------------------------------------------------------------------------------------

def aghasura_head():
    """The python lying in wait, his mouth open like a mountain cave: the lower
    jaw on the earth, the upper in the clouds, the tongue a broad road and the
    fangs like peaks (SB 10.12). Only the head and the first of the body: the
    rest sinks away into the ground."""
    b = Beast('aghasura_head')
    b.size = 2048
    b.sizes = dict(normal=2048, orm=1024, emit=512)
    b.ao_reach = 4.0
    b.coat = 0.0
    GAPE = 0.73
    HZ = 2.4                                    # the jaw hinge, above the ground at f = 0
    ca, sa = np.cos(GAPE), np.sin(GAPE)

    def P3(f, x, z):
        return np.array([x, -f, z], float)

    def open_up(f, z):
        """A point of the upper jaw (given closed) turned up about the hinge."""
        zr = z - HZ
        return f * ca - zr * sa, f * sa + zr * ca + HZ

    # Body: the centre line runs back from the hinge and away into the earth.
    keys = np.array([(-19.5, 9.0, -4.5), (-17.0, 7.0, -0.6), (-14.0, 4.6, 1.6), (-9.5, 1.8, 2.5), (-4.5, 0.3, 2.35), (-1.0, 0.0, 2.3), (0.6, 0, 2.4)])
    body = Spine([P3(*k) for k in keys], lambda s, L: np.interp(s, [0, 4, 9, L - 4.5, L - 1.2, L], [3.1, 3.2, 3.2, 2.55, 2.4, 2.2]),
                 lambda s, L: np.interp(s, [0, 4, 9, L - 4.5, L - 1.2, L], [2.8, 2.8, 2.75, 2.2, 2.0, 1.8]), (0, 0, 1))
    clay = Clay()
    clay.add(*body.mesh(40))
    # The lower jaw: broad and flat on the ground.
    LJ = [(-1.2, 0, 1.9, 3.1, 1.5), (0.8, 0, 1.0, 3.15, 0.95), (3.5, 0, 0.6, 2.95, 0.62), (6.5, 0, 0.47, 2.5, 0.5), (8.8, 0, 0.43, 1.85, 0.43), (10.0, 0, 0.4, 1.2, 0.36), (10.5, 0, 0.38, 0.6, 0.25)]
    clay.loft(LJ, 60, 40, square=2.4)
    # The upper jaw, given closed, then opened.
    UJ = [(-1.4, 0, 3.6, 2.9, 1.7), (0.5, 0, 3.25, 3.25, 1.45), (3.0, 0, 2.55, 3.05, 1.2), (6.0, 0, 2.0, 2.65, 0.95), (8.5, 0, 1.6, 2.05, 0.72), (9.8, 0, 1.3, 1.35, 0.52), (10.45, 0, 1.12, 0.7, 0.32)]
    UJo = []
    for f, x, z, hw, hd in UJ:
        fo, zo = open_up(f, z)
        UJo.append((fo, x, zo, hw, hd))
    # Sweep the upper jaw along its own (tilted) axis, so its sections tilt too.
    K = spline(np.asarray(UJ, float), 60)
    C = np.array([(lambda fo, zo: P3(fo, 0, zo))(*open_up(k[0], k[2])) for k in K])
    V, F = sweep_mesh(C, K[:, 3], K[:, 4], (1, 0, 0), 40, square=2.4)
    clay.add(V, F)
    # Brows over the eyes, the eyes' sockets, a ridge along the snout.
    eyes = []
    for sd in (1, -1):
        fe, ze = open_up(6.0, 2.62)
        fb, zb = open_up(6.3, 2.95)
        clay.ball(P3(fb, sd * 2.05, zb), (0.9, 1.3, 0.5), rot(np.array([1.0, 0, 0]), -GAPE))
        eyes.append((sd, P3(fe, sd * 2.42, ze)))
    # The gullet: a tunnel hollowed back into the body.
    gk = np.array([(2.2, 0, 2.2), (0.5, 0, 2.25), (-2.5, 0, 2.3), (-6.0, 0.25, 2.35), (-9.0, 0.9, 2.4)])
    gs = spline(np.c_[[P3(*k) for k in gk], [1.5, 1.5, 1.3, 1.0, 0.4], [1.1, 1.1, 1.0, 0.8, 0.35]], 40)
    carve = sweep_mesh(gs[:, :3], gs[:, 3], gs[:, 4], (1, 0, 0), 24)
    V, F = clay.melt(0.07, 3, faces=50000, carve=carve)
    b.add(V, F, 'skin')

    # Eyes.
    for sd, e in eyes:
        M = rot(np.array([1.0, 0, 0]), -GAPE) @ np.stack([[sd, 0, 0], [0, -1, 0], [0, 0, 1]], 1).astype(float)
        Ve, Fe = ico_c(3)
        r = np.array([0.34, 0.46, 0.36])
        Vw = (Ve * r) @ M.T + e
        b.add(Vw, Fe, 'eye', bone='head', eu=(Vw - e) @ M[:, 2] / r[2], ef=(Vw - e) @ M[:, 1] / r[1])
    # Teeth: rows along both jaws, recurved, and two great fangs.
    tc_u, tc_l = Clay(), Clay()

    def tooth(cl, base, down, back, L, r):
        t = np.linspace(0, 1, 10)
        pts = base[None] + down[None] * (L * t)[:, None] + back[None] * (0.35 * L * t ** 2)[:, None]
        cl.add(*sweep_mesh(pts, r * (1 - 0.92 * t), r * (1 - 0.92 * t), (1, 0, 0), 10))
    Kl = spline(np.asarray(LJ, float), 200)
    Ku = spline(np.asarray(UJ, float), 200)
    for sd in (1, -1):
        for f in np.linspace(1.5, 9.9, 22):
            hw = np.interp(f, Ku[:, 0], Ku[:, 3])
            z = np.interp(f, Ku[:, 0], Ku[:, 2]) - np.interp(f, Ku[:, 0], Ku[:, 4]) * 0.72
            big = smooth(4, 9.5, f)
            fo, zo = open_up(f, z + 0.05)
            dn = np.array([0, -sa, -ca])        # down and back, turned with the jaw
            bk = np.array([0, ca, -sa])
            tooth(tc_u, P3(fo, sd * hw * 0.8, zo), dn, bk, 0.3 + 0.45 * big, 0.09 + 0.08 * big)
            hw = np.interp(f, Kl[:, 0], Kl[:, 3])
            z = np.interp(f, Kl[:, 0], Kl[:, 2]) + np.interp(f, Kl[:, 0], Kl[:, 4]) * 0.7
            tooth(tc_l, P3(f - 0.1, sd * hw * 0.78, z - 0.05), np.array([0, 0, 1.0]), np.array([0, 1.0, 0]), 0.28 + 0.3 * big, 0.085 + 0.06 * big)
        # The fangs, like mountain peaks.
        f = 9.0
        hw = np.interp(f, Ku[:, 0], Ku[:, 3])
        z = np.interp(f, Ku[:, 0], Ku[:, 2]) - np.interp(f, Ku[:, 0], Ku[:, 4]) * 0.6
        fo, zo = open_up(f, z)
        tooth(tc_u, P3(fo, sd * hw * 0.6, zo), np.array([0, -sa, -ca]), np.array([0, ca, -sa]) * 0.6, 2.2, 0.3)
    b.add(*tc_u.mesh(), 'tooth', bone='head')
    b.add(*tc_l.mesh(), 'tooth', bone='jaw')
    # The tongue: a broad road from the throat out over the lip and along the ground.
    tk = np.array([(-2.5, 0, 1.3), (0.5, 0, 1.35), (3.0, 0, 1.25), (5.0, 0, 1.07), (8.0, 0, 0.92), (10.3, 0, 0.88), (11.6, 0, 0.35), (13.0, 0, 0.12), (15.5, 0.2, 0.1), (17.0, 0.4, 0.1)])
    T = spline(np.asarray(tk, float), 80)
    Ct = np.array([P3(*k) for k in T])
    u = np.linspace(0, 1, len(Ct))
    hw = np.interp(u, [0, 0.15, 0.8, 0.92, 1.0], [1.1, 1.35, 1.25, 1.0, 0.75])
    hd = np.interp(u, [0, 0.8, 1.0], [0.18, 0.15, 0.1])
    Vt, Ft = sweep_mesh(Ct, hw, hd, (1, 0, 0), 20, square=3.0)
    # Fork the tip: pinch the middle of the last stretch apart.
    lat = Vt[:, 0] - np.r_[np.repeat(Ct[:, 0], 20), Ct[0, 0], Ct[-1, 0]]
    fork = smooth(0.9, 1.0, np.r_[np.repeat(u, 20), 0, 1])
    Vt[:, 0] += np.sign(lat) * fork * 0.5
    b.add(Vt, Ft, 'tongue', lab=3.0)

    # -- rig
    rg = b.rig
    rg.add('root', (0, 0, 0), (0, -1, 0), deform=False)
    hinge = P3(0, 0, HZ)
    rg.add('body', hinge, hinge + [0, 0, 1.5], 'root', deform=False)
    ss = np.linspace(body.L - 1.2, 0, 7)
    sp_names = []
    for j in range(6):
        sp_names.append(rg.add(f'b{j}', body.at(ss[j])[0], body.at(ss[j + 1])[0], 'body', allow={0}, r=1.0))
    tip = P3(*(lambda q: (q[0], 0, q[1]))(open_up(10.4, 1.3)))
    rg.add('head', hinge, tip, 'body', allow={1}, roll_to=(0, 0, 1))
    rg.add('jaw', hinge, P3(10.4, 0, 0.6), 'body', allow={2}, roll_to=(0, 0, 1))
    tn = rg.chain('tongue', [P3(*T[i]) for i in (0, 20, 40, 52, 60, 79)], 'jaw', allow={3})
    b.scaled = sp_names

    def label(Vq):
        f, z = -Vq[:, 1], Vq[:, 2] - HZ
        a = np.arctan2(z, f)
        out = np.where(a > 0.08, 1, 2)
        out = np.where(f < -1.2, 0, out)
        return out
    b.label = label
    b.extras = dict(mouth=dict(floor=0.95, height=7.0, depth=10.0), gape=GAPE)

    # -- paint
    def paint(tx):
        P = tx.P
        n = len(P)
        f, x, z = -P[:, 1], P[:, 0], P[:, 2]
        kind = tx.kind
        k_eye, k_tooth, k_tng = (kind == b.kinds.index(k) for k in ('eye', 'tooth', 'tongue'))
        skin = ~(k_eye | k_tooth | k_tng)
        # In which jaw, and which way the surface faces within it.
        zr = z - HZ
        a = np.arctan2(zr, f)
        upper = (a > 0.08) & (f > -1.2)
        lower = (a <= 0.08) & (f > -1.2)
        fc = np.where(upper, f * ca + zr * sa, f)                 # closed-frame coordinates
        zc = np.where(upper, -f * sa + zr * ca + HZ, z)
        nzc = np.where(upper, tx.N[:, 1] * sa + tx.N[:, 2] * ca, tx.N[:, 2])
        hwu = np.interp(fc, Ku[:, 0], Ku[:, 3])
        hwl = np.interp(fc, Kl[:, 0], Kl[:, 3])
        inner_u = upper * (nzc < -0.35) * (np.abs(x) < 0.86 * hwu)
        inner_l = lower * (nzc > 0.35) * (np.abs(x) < 0.86 * hwl) * (zc < 1.6)
        mouth = np.clip(inner_u + inner_l, 0, 1).astype(float)
        mouth = np.maximum(mouth, smooth(1.5, 0.5, np.linalg.norm((P - P3(0.5, 0, 2.0)) / [1.8, 2.0, 1.5], axis=1)))
        throat = smooth(4.0, -2.0, f)                              # dark deep inside
        # Scales.
        e1, d1, i1 = cells(P, 0.32, 3, stretch=(1, 1, 1.4))
        sc = smooth(0.0, 0.12, e1)
        pe, pd, pid = cells(P, 0.85, 5)
        plates = (upper | lower) & (f > 1.0)
        rel = np.where(plates, smooth(0.0, 0.1, pe), sc)
        # The great blotches of a python, outlined dark.
        be, bd, bid = cells(P * [1, 1, 1.2], 2.6, 11)
        blot = smooth(0.25, 0.45, be + 0.3 * noise3(P, 0.6, 4))
        line = smooth(0.12, 0.22, be + 0.2 * noise3(P, 0.9, 7)) * (1 - blot)
        ventral = np.clip(smooth(0.2, -0.6, tx.N[:, 2]) * (z < 1.2) + lower * smooth(-0.2, -0.7, tx.N[:, 2]), 0, 1)
        ridges = 0.5 + 0.5 * np.sin(fc * 3.2 + 0.5 * np.sin(x * 1.3))      # ribbing of the palate
        h = np.where(mouth > 0.5, 0.02 * ridges * (1 - throat), 0.035 * rel + 0.01 * noise3(P, 3, 2, 2))
        h = np.where(k_tng, 0.012 * noise3(P * [3, 1, 1], 4, 9, 2) - 0.03 * smooth(0.25, 0.0, np.abs(x)), h)
        h = np.where(k_tooth | k_eye, 0.0, h)
        if tx.need == 'height':
            return dict(height=h)
        base = mix(srgb('#5d5230'), srgb('#7a6a3c'), smooth(-0.5, 0.6, noise3(P, 0.35, 2)))
        dark = srgb('#1e170e')
        c = mix(base, srgb('#2e2414'), blot * 0.85)
        c = mix(c, dark, line)
        c = mix(c, srgb('#b8aa80'), ventral * 0.8)
        c = c * (0.62 + 0.45 * rel)[:, None]
        # Heat pits along the lips, nostrils at the snout.
        lip = (upper | lower) * smooth(0.35, 0.05, np.abs(np.abs(x) - 0.93 * np.where(upper, hwu, hwl))) * (fc > 2.0)
        pits = lip * smooth(0.45, 0.6, np.sin(fc * 4.5) * 0.5 + 0.5)
        c = mix(c, srgb('#c8b890'), lip * 0.5)
        c = mix(c, dark * 0.5, pits * 0.8)
        nos = upper * smooth(0.35, 0.18, np.hypot(fc - 10.0, np.abs(x) - 0.5)) * (zc > 1.25)
        c = mix(c, srgb('#050403'), nos)
        # The mouth: dull rose lining going to black in the throat, faint ember light deep within.
        mc = mix(srgb('#6a3a38'), srgb('#8a5048'), ridges * 0.4) * (1 - 0.92 * throat)[:, None]
        c = mix(c, mc, mouth)
        tcol = mix(srgb('#5a2a2c'), srgb('#7a3a3a'), smooth(-0.4, 0.6, noise3(P, 2, 8))) * (1 - 0.8 * smooth(3.0, -1.5, f))[:, None]
        c = np.where(k_tng[:, None], tcol, c)
        c = np.where(k_tooth[:, None], mix(srgb('#d8ccb0'), srgb('#f2ead6'), smooth(0.0, 1.0, noise3(P, 6, 3) + 0.5)), c)
        eu, ef = tx.attrs['eu'], tx.attrs['ef']
        slit = smooth(0.16, 0.07, np.abs(ef) * (1.2 - 0.4 * np.abs(eu)))
        ec = mix(srgb('#ff6a10'), srgb('#ffe080'), smooth(0.6, 0.0, np.hypot(eu, ef))) * (1 - slit)[:, None]
        c = np.where(k_eye[:, None], ec * 0.8, c)
        emit = np.where(k_eye[:, None], ec, 0.0)
        emit = emit + (mouth * smooth(1.0, -3.0, f) * 0.25)[:, None] * srgb('#ff4a10') * skin[:, None]
        rough = np.where(mouth > 0.5, 0.35, 0.62 - 0.14 * rel)
        rough = np.where(k_tng, 0.32, rough)
        rough = np.where(k_tooth, 0.3, rough)
        rough = np.where(k_eye, 0.05, rough)
        ao = lerp(0.18, 1.0, tx.ao ** 1.2)
        c = c * np.where(k_eye, 1.0, ao)[:, None]
        return dict(color=c, height=h, rough=rough, metal=np.zeros(n), emit=emit)
    b.paint = paint

    # -- clips
    def pose(head=0.0, jaw=0.0, breath=0.0, ph=0.0, body=(0, 0, 0), roll=0.0, tongue=None, swell=None):
        p = {'body': (RY(roll), np.asarray(body, float)), 'head': RX(head), 'jaw': RX(-jaw)}
        for j, k in enumerate(sp_names):
            s = 1.0 + breath * (0.6 + 0.4 * np.sin(ph - j * 0.9)) if swell is None else swell(j)
            p[k] = dict(R=np.eye(3), s=(s, 1.0, s))
        for j, k in enumerate(tn):
            p[k] = tongue(j) if tongue else np.eye(3)
        return p

    def anim(cl, beast):
        T = 6.0

        def idle(t):
            w = 2 * PI * t / T
            return pose(head=-0.02 * np.sin(w), jaw=0.0, breath=0.03 + 0.02 * np.sin(w), ph=w,
                        tongue=lambda j: RX(0.015 * np.sin(w * 2 - j)))
        cl.clip('idle', T, idle)

        def attack(t):
            k = curve(t, [(0, 0), (0.25, -0.12), (0.75, 1), (2.0, 1), (3.2, 0)])
            q = 0.02 * np.sin(t * 30) * curve(t, [(0, 0), (0.75, 0), (0.8, 1), (1.2, 0)])
            ret = curve(t, [(0, 0), (0.6, 1), (2.2, 1), (3.2, 0)])
            return pose(head=GAPE * 0.97 * k + q, jaw=0.04 * max(k, 0), breath=0.03, ph=t,
                        body=(0, 0, 0.15 * max(k, 0)),
                        tongue=lambda j: (RX(-0.25 * ret if j == 3 else (0.12 * ret if j == 4 else 0.0)), np.array([0, 6.5 * ret, 0.0]) if j == 0 else np.zeros(3)))
        cl.clip('attack', 3.2, attack, loop=False)

        def shut(t):
            k = curve(t, [(0, 0), (0.6, 1), (2.0, 1)])
            return pose(head=GAPE * 0.97 * k, breath=0.03 + 0.04 * k, ph=t * 3,
                        tongue=lambda j: (np.eye(3), np.array([0, 6.5 * k, 0.0]) if j == 0 else np.zeros(3)))
        cl.clip('shut', 2.0, shut, loop=False)

        def defeated(t):
            # Swelling from within, a shudder, then all life leaves through the crown.
            sw = curve(t, [(0, 0), (1.2, 1), (1.6, 1.15), (1.8, 0), (4.0, -0.4)])
            k = curve(t, [(0, 0), (1.6, 0), (2.0, 1), (4.0, 1)])
            jerk = curve(t, [(0, 0), (1.5, 0), (1.75, -0.22), (2.3, 0.0), (4.0, 0.0)])
            sag = curve(t, [(0, 0), (1.8, 0), (4.0, 1)])
            q = 0.015 * np.sin(t * 45) * (t < 1.7)
            return pose(head=jerk + 0.35 * sag + q, jaw=0.0, breath=0.0, body=(0, 0, -0.5 * sag), roll=0.06 * sag,
                        swell=lambda j: 1.0 + 0.1 * sw * (1 - j / 6) ** 0.5,
                        tongue=lambda j: RX(0.05 * sag))
        cl.clip('defeated', 4.0, defeated, loop=False)
    b.anim = anim
    return b
