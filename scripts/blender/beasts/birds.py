"""Birds: Bakasura the giant crane (SB 10.11), Hamsa the swan and Garuda.

Each wing is a slim leading edge on three arm bones (humerus, forearm, hand)
with its flight feathers and coverts as separate vanes in groups, each group
on a small bone of its own. Folded, the arm makes its Z against the flank and
every group turns to lie back along the body; opening, the joints unfold one
after another and the feathers fan out with them.

Landmarks are canonical metres (f forward, x to the left, z up) times S.
"""

import numpy as np

from kit import PI, unit, lerp, smooth, srgb, mix, Clay, spline, sweep_mesh, noise3, cells, ico_c
from forge import Beast, RX, RY, RZ
from motion import curve, ease
from quads import Pt, scaled, both, eye_colour, kind_mask

LEFT, RIGHT = 1, -1


def frame(d, n):
    d = unit(np.asarray(d, float))
    n = unit(np.asarray(n, float) - d * (np.asarray(n, float) @ d))
    return np.stack([d, np.cross(n, d), n], 1)


def align(d0, n0, d1, n1):
    """The rotation taking direction d0 (with plane normal n0) to d1 (n1)."""
    return frame(d1, n1) @ frame(d0, n0).T


def ang(d):
    return np.arctan2(d[..., 2], d[..., 1])


def wrap(a):
    return (a + PI) % (2 * PI) - PI


def feather_card(root, d, n, L, w, th=0.004):
    """A flight feather: a thin vane along d, lying in the plane with normal n."""
    t = np.linspace(0, 1, 9)
    C = root[None] + d[None] * (L * t)[:, None]
    side = np.cross(n, d)
    hw = w * np.interp(t, [0, 0.12, 0.5, 0.85, 1.0], [0.25, 0.75, 1.0, 0.85, 0.12])
    V, F = sweep_mesh(C, hw, np.full(9, th), side, 8)
    k = np.r_[np.repeat(t, 8), 0, 1]
    across = np.r_[((V[:9 * 8] - np.repeat(C, 8, axis=0)) @ side) / np.repeat(np.maximum(hw, 1e-4), 8), 0, 0]
    return V, F, k, across


class Bird:
    def __init__(self, name, S, A):
        self.b = b = Beast(name)
        self.S, self.A = S, A
        b.size = A.get('size', 2048)
        b.sizes = dict(normal=2048, orm=1024, emit=512)
        b.ao_reach = 0.35 * S
        b.double = True
        self.build()

    # -- shape
    def build(self):
        b, S, A = self.b, self.S, self.A
        c = Clay()
        c.loft(scaled(A['body'], S), 50, 32)
        for k in A.get('extra', []):
            c.loft(scaled(k, S), 30, 24)
        both(lambda sd: c.loft(scaled([(k[0], sd * k[1], k[2], k[3], k[4]) for k in A['fold']], S), 30, 20))
        nk = np.asarray(A['neck'], float)
        Cn = spline(np.c_[[Pt(f, 0, z, S) for f, z, r in nk], nk[:, 2] * S], 50)
        c.add(*sweep_mesh(Cn[:, :3], Cn[:, 3], Cn[:, 3] * A.get('neck_depth', 1.0), (1, 0, 0), 24))
        hc, hr = A['head']
        c.ball(Pt(*hc, S), np.array(hr) * S)
        for k in A.get('head_extra', []):
            c.ball(Pt(*k[0], S), np.array(k[1]) * S)
        V, F = c.melt(A['voxel'] * S, 3, faces=A.get('faces', 30000))
        b.add(V, F, 'skin')
        # Beak: upper with the head, lower with the jaw.
        cu, cl = Clay(), Clay()
        cu.loft(scaled(A['beak_u'], S), 30, 16)
        cl.loft(scaled(A['beak_l'], S), 30, 16)
        b.add(*cu.mesh(), 'beak', bone='head')
        b.add(*cl.mesh(), 'beak', bone='jaw')
        for sd in (1, -1):
            e, r = A['eye']
            Ve, Fe = ico_c(2)
            M = np.stack([[sd, 0, 0], [0, -1, 0], [0, 0, 1]], 1).astype(float)
            rr = np.array([0.8, 1.0, 0.95]) * r * S
            Vw = (Ve * rr) @ M.T + Pt(e[0], sd * e[1], e[2], S)
            c0 = Pt(e[0], sd * e[1], e[2], S)
            b.add(Vw, Fe, 'eye', bone='head', eu=(Vw - c0) @ M[:, 2] / rr[2], ef=(Vw - c0) @ M[:, 1] / rr[1], el=(Vw - c0) @ M[:, 0] / rr[0])
        self.legs_mesh()
        self.wings_mesh()
        self.tail_mesh()
        self.rig()

    def legs_mesh(self):
        b, S, A = self.b, self.S, self.A
        if 'leg' not in A:
            return
        hip, knee, ankle, foot = (np.array(p, float) for p in A['leg'])
        rs = A['leg_r']
        for sd, lab in ((1, 3), (-1, 4)):
            cl = Clay()
            P = lambda p: Pt(p[0], sd * p[1], p[2], S)  # noqa: E731
            cl.add(*sweep_mesh(spline(np.array([P(knee), P(lerp(knee, ankle, 0.5)), P(ankle)]), 14), np.linspace(rs[0], rs[1], 14) * S, np.linspace(rs[0], rs[1], 14) * S, (1, 0, 0), 12))
            cl.add(*sweep_mesh(spline(np.array([P(ankle), P(lerp(ankle, foot, 0.5)), P(foot)]), 14), np.linspace(rs[1], rs[2], 14) * S, np.linspace(rs[1], rs[2], 14) * S, (1, 0, 0), 12))
            cl.ball(P(ankle), np.full(3, rs[1] * 1.3) * S, sub=2)
            cl.ball(P(foot), np.full(3, rs[2] * 1.4) * S, sub=2)
            for a, L in A['toes']:
                d = np.array([np.cos(np.radians(a)), sd * np.sin(np.radians(a)), 0.0])
                tip = foot + np.array([d[0] * L, d[1] * L * sd, -foot[2] + 0.006])
                cl.add(*sweep_mesh(np.array([P(foot) + (P(tip) - P(foot)) * u for u in np.linspace(0, 1, 8)]), np.linspace(rs[2] * 0.9, rs[2] * 0.35, 8) * S, np.linspace(rs[2] * 0.6, rs[2] * 0.3, 8) * S, (0, 0, 1), 8))
                # A claw.
                cd = unit(P(tip) - P(foot))
                cl.add(*sweep_mesh(np.array([P(tip) + cd * u * A.get('claw', 0.02) * S - np.array([0, 0, 1.0]) * (u * u) * A.get('claw', 0.02) * S * 0.6 for u in np.linspace(0, 1, 6)]),
                                   np.linspace(rs[2] * 0.4, 0.0005, 6) * S, np.linspace(rs[2] * 0.4, 0.0005, 6) * S, (0, 0, 1), 6))
            V, F = cl.mesh()
            b.add(V, F, 'leg', lab=float(lab))

    def wings_mesh(self):
        """Each wing: a slim leading edge skinned to the three arm bones, and
        flight feathers and coverts as separate vanes in groups, each group on
        its own small bone so that it can turn back along the body as the
        arm folds."""
        b, S, A = self.b, self.S, self.A
        W = A['wing']
        sh, el, wr, tp = (np.array(p, float) for p in W['joints'])
        self.groups = {}
        self.lead = {}
        for sd, side, lab in ((1, 'L', 10), (-1, 'R', 11)):
            P = lambda p: Pt(p[0], sd * p[1], p[2], S)  # noqa: E731
            self.lead[side] = (P(sh), P(el), P(wr), P(tp))
            lead = spline(np.array([P(sh), P(el), P(wr), P(tp)]), 60)
            u = np.linspace(0, 1, 60)
            thk = np.interp(u, [0, 0.33, 0.66, 1.0], [0.032, 0.024, 0.016, 0.005]) * S
            back = np.array([0, 1.0, 0])
            V, F = sweep_mesh(lead + back * thk[:, None] * 0.8, thk * 1.6, thk, back, 14)
            b.add(V, F, 'covert', lab=float(lab), fu=0.0, fv=0.0, fid=0.0)
            n = np.array([0, 0, 1.0])
            ns, npr, nt = W['n']
            Ls, Lp, Lt = W['len']
            ws, wp = W['width']
            cov = W['covert']
            cards = []          # (group, arm, root, dir, length, width, fid, kind)

            def gname(kind, j):
                return f'{kind}{side}{j}'
            for i in range(nt):
                q = i / max(nt - 1, 1)
                root = lerp(P(sh), P(el), 0.15 + 0.7 * q) + back * cov[0] * 0.3 * S + np.array([0, 0, 0.004 * S * i])
                d = unit(back + np.array([-sd * 0.25 * (1 - q), 0, -0.05]))
                cards.append((gname('ter', 0), 0, root, d, Lt * (0.8 + 0.2 * q) * S, ws * S, 0.2 * q, 'feather'))
            for i in range(ns):
                q = i / max(ns - 1, 1)
                root = lerp(P(el), P(wr), q) + back * cov[1] * 0.35 * S + np.array([0, 0, 0.003 * S * (ns - i)])
                d = unit(back + np.array([sd * 0.08 * q, 0, -0.02]))
                g = gname('sec', min(2, int(q * 3)))
                cards.append((g, 1, root, d, Ls * (1.0 - 0.1 * q) * S, ws * S, 0.25 + 0.4 * q, 'feather'))
                # A greater covert over its root.
                cards.append((g, 1, lerp(P(el), P(wr), q) + np.array([0, 0, 0.012 * S]), d, cov[1] * 0.62 * S, ws * 1.3 * S, 0.0, 'covert'))
            for i in range(npr):
                q = i / max(npr - 1, 1)
                root = lerp(P(wr), P(tp), 0.75 * q) + back * cov[2] * 0.25 * (1 - q) * S + np.array([0, 0, 0.003 * S * i])
                a = lerp(0.2, 1.25, q ** 0.9)
                d = unit(np.array([sd * np.sin(a), np.cos(a), -0.03]))
                g = gname('pri', min(2, int(q * 3)))
                cards.append((g, 2, root, d, Lp * np.interp(q, [0, 0.6, 0.85, 1.0], [0.75, 1.0, 1.0, 0.85]) * S, wp * S * (1.0 - 0.2 * q), 0.7 + 0.3 * q, 'feather'))
                if q < 0.8:
                    cards.append((g, 2, lerp(P(wr), P(tp), 0.75 * q) + np.array([0, 0, 0.012 * S]), d, cov[2] * 0.7 * S, wp * 1.2 * S, 0.0, 'covert'))
            # Lesser coverts along the arm, on the arm bones themselves.
            for i in range(10):
                q = i / 9
                arm = 0 if q < 0.45 else 1
                root = (lerp(P(sh), P(el), q / 0.45) if arm == 0 else lerp(P(el), P(wr), (q - 0.45) / 0.55)) + np.array([0, 0, 0.02 * S])
                cards.append((gname('cov', arm), arm, root, unit(back + np.array([-sd * 0.1, 0, -0.05])), cov[0] * 0.5 * S, ws * 1.5 * S, 0.0, 'covert'))
            for g, arm, root, d, L, w, fid, kind in cards:
                V, F, k, across = feather_card(root, d, n, L, w, 0.003 * S)
                b.add(V, F, kind, bone=g, fu=k, fv=across, fid=fid)
                G = self.groups.setdefault(g, dict(arm=arm, side=side, sd=sd, roots=[], dirs=[], lens=[], kind=g[:3]))
                G['roots'].append(root)
                G['dirs'].append(d)
                G['lens'].append(L)

    def tail_mesh(self):
        b, S, A = self.b, self.S, self.A
        if 'tail' not in A:
            return
        base, n, L, w, spread = A['tail']
        for i in range(n):
            q = i / (n - 1) * 2 - 1
            a = q * spread
            d = unit(np.array([np.sin(a), 1.0 * np.cos(a), -0.1]))
            root = Pt(*base, S) + np.array([0, 0, 0.002 * S * abs(q)])
            V, F, k, across = feather_card(root, d, np.array([0, 0, 1.0]), L * S * (1 - 0.15 * abs(q)), w * S, 0.003 * S)
            b.add(V, F, 'feather', bone='tail', fu=k, fv=across, fid=0.5 + 0.5 * abs(q))

    # -- rig
    def rig(self):
        b, S, A = self.b, self.S, self.A
        rg = b.rig
        rg.add('root', (0, 0, 0), (0, -1, 0), deform=False)
        cen = Pt(*A['centre'], S)
        self.centre = cen
        rg.add('body', cen, cen + [0, -0.3 * S, 0], 'root', allow={0, 5})
        nk = np.asarray(A['neck'], float)
        pts = [Pt(f, 0, z, S) for f, z, r in nk]
        sel = np.linspace(0, len(pts) - 1, A.get('neck_bones', 5) + 1).round().astype(int)
        self.neck = rg.chain('neck', [pts[i] for i in sel], 'body', allow={6})
        hc, hr = A['head']
        tipb = A['beak_u'][-1]
        rg.add('head', pts[-1], Pt(tipb[0], 0, tipb[2], S), self.neck[-1], allow={6}, roll_to=(0, 0, 1))
        bl = A['beak_l']
        rg.add('jaw', Pt(bl[0][0], 0, bl[0][2], S), Pt(bl[-1][0], 0, bl[-1][2], S), 'head', allow={7}, roll_to=(0, 0, 1))
        rg.add('tail', Pt(*A['tail_root'], S), Pt(*A['tail_root'], S) + np.array([0, 0.3 * S, 0]), 'body', allow={5})
        if 'leg' in A:
            hip, knee, ankle, foot = (np.array(p, float) for p in A['leg'])
            toe = foot + np.array([A['toes'][1][1], 0, -foot[2] + 0.006])
            for sd, side, lab in ((1, 'L', 3), (-1, 'R', 4)):
                P = lambda p: Pt(p[0], sd * p[1], p[2], S)  # noqa: E731
                a = rg.add(f'thigh{side}', P(hip), P(knee), 'body', allow={0, lab})
                a = rg.add(f'shin{side}', P(knee), P(ankle), a, allow={lab})
                a = rg.add(f'tarsus{side}', P(ankle), P(foot), a, allow={lab})
                rg.add(f'toes{side}', P(foot), P(toe), a, allow={lab})
        for side, lab in (('L', 10), ('R', 11)):
            sh, el, wr, tp = self.lead[side]
            a = rg.add(f'wing{side}0', sh, el, 'body', allow={lab}, roll_to=(0, 0, 1))
            a = rg.add(f'wing{side}1', el, wr, a, allow={lab}, roll_to=(0, 0, 1))
            rg.add(f'wing{side}2', wr, tp, a, allow={lab}, roll_to=(0, 0, 1))
        for g, G in self.groups.items():
            h = np.mean(G['roots'], 0)
            d = unit(np.mean(G['dirs'], 0))
            G['dir'] = d
            rg.add(g, h, h + d * np.mean(G['lens']) * 0.6, f"wing{G['side']}{G['arm']}", allow={-1}, roll_to=(0, 0, 1))
        self.fold_frames()

        def label(V):
            f, z = -V[:, 1] / S, V[:, 2] / S
            out = np.zeros(len(V), int)
            out[f > A['neck_f']] = 6
            out[f < A['tail_f']] = 5
            return out
        b.label = label
        self.rest = {k: dict(head=v['head'].copy(), tail=v['tail'].copy()) for k, v in rg.bones.items()}

    # -- poses
    def legs(self, R_b=np.eye(3), d=np.zeros(3), feet=None, tuck=0.0):
        """Feet planted (by two-bone IK on shin and tarsus) or tucked for flight."""
        out = {}
        if 'leg' not in self.A:
            return out
        c = self.centre
        pitch = ang(R_b @ np.array([0, -1.0, 0])) - ang(np.array([0, -1.0, 0]))
        for side in ('L', 'R'):
            if tuck > 0:
                out[f'thigh{side}'] = RX(0.4 * tuck)
                out[f'shin{side}'] = RX(1.0 * tuck)
                out[f'tarsus{side}'] = RX(0.2 * tuck)
                out[f'toes{side}'] = RX(0.6 * tuck)
                continue
            kn, an, ft = self.rest[f'shin{side}']['head'], self.rest[f'tarsus{side}']['head'], self.rest[f'tarsus{side}']['tail']
            target = ft if feet is None else feet[side]
            q = R_b.T @ (np.asarray(target, float) - d - c) + c
            l1, l2 = np.linalg.norm(an - kn), np.linalg.norm(ft - an)
            dv = q - kn
            dv[0] = 0.0
            L = np.clip(np.linalg.norm(dv), abs(l1 - l2) + 1e-3, (l1 + l2) * 0.999)
            dv = unit(dv) * L
            a = np.arccos(np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1))
            r0, rl = an - kn, ft - kn
            sgn = np.sign((rl[1] * r0[2] - rl[2] * r0[1]) or 1.0)
            a1 = ang(dv) + sgn * a
            d1 = np.array([0, np.cos(a1), np.sin(a1)]) * l1
            d2 = (kn + dv) - (kn + d1)
            up = wrap(ang(d1) - ang(r0))
            lo = wrap(ang(d2) - ang(ft - an))
            out[f'thigh{side}'] = np.eye(3)
            out[f'shin{side}'] = RX(up)
            out[f'tarsus{side}'] = RX(lo - up)
            out[f'toes{side}'] = RX(-pitch - lo)
        return out

    def fold_frames(self):
        """Folded: the humerus back along the body, the forearm forward, the
        hand back, and every feather group turned to lie back along the flank,
        flight feathers lowest and coverts on top."""
        A, S = self.A, self.S
        slope = A['wing'].get('slope', -0.15)
        z = np.array([0, 0, 1.0])
        self.fold = {}
        for side, sd in (('L', 1), ('R', -1)):
            sh, el, wr, tp = self.lead[side]
            nt = unit(np.array([sd * 0.35, 0, 0.94]))
            tgt = [unit(np.array([sd * 0.14, 1.0, slope])), unit(np.array([sd * 0.45, -1.0, -slope + 0.05])), unit(np.array([-sd * 0.05, 1.0, slope - 0.05]))]
            Wf = [align(unit(e - a), z, t, nt) for (a, e), t in zip(((sh, el), (el, wr), (wr, tp)), tgt)]
            L = [Wf[0], Wf[0].T @ Wf[1], Wf[1].T @ Wf[2]]
            groups = {}
            lift = {'pri': 0.0, 'sec': 1.0, 'ter': 2.0, 'cov': 3.0}
            for g, G in self.groups.items():
                if G['side'] != side:
                    continue
                spread = {'pri': -0.08, 'sec': -0.04, 'ter': -0.02, 'cov': 0.0}[G['kind']]
                dt = unit(np.array([sd * spread, 1.0, slope - 0.04]))
                Wg = align(G['dir'], z, dt, nt)
                Wa = Wf[G['arm']]
                off = Wa.T @ nt * (0.004 * S * lift[G['kind']] + 0.004 * S)
                groups[g] = (Wa.T @ Wg, off)
            self.fold[side] = (L, groups)

    def wings(self, open_=1.0, flap=0.0, sweep=0.0, fold=0.0, raise_=0.0):
        """open_ 0: folded against the body; 1: spread (the joints open one
        by one as it grows). flap: + down; sweep: + back; fold: + bends the
        hand back."""
        out = {}
        k0, k1, k2 = (ease(np.clip(open_ * 1.6 - o, 0, 1)) for o in (0.0, 0.3, 0.6))
        for side, sd in (('L', 1), ('R', -1)):
            (L0f, L1f, L2f), groups = self.fold[side]
            L0o = RZ(sd * sweep) @ RY(sd * (flap - raise_))
            L1o = RZ(sd * 0.25 * fold) @ RY(sd * 0.175 * flap)
            L2o = RZ(sd * 0.6 * fold) @ RY(sd * 0.25 * flap)
            out[f'wing{side}0'] = mirror(slerp(mirror(L0f, sd), mirror(L0o, sd), k0), sd)
            out[f'wing{side}1'] = mirror(slerp(mirror(L1f, sd), mirror(L1o, sd), k1), sd)
            out[f'wing{side}2'] = mirror(slerp(mirror(L2f, sd), mirror(L2o, sd), k2), sd)
            for g, (Lg, off) in groups.items():
                kk = (k0, k1, k2)[self.groups[g]['arm']]
                kk = max(kk, k2) if self.groups[g]['kind'] == 'pri' else kk
                out[g] = (mirror(slerp(mirror(Lg, sd), np.eye(3), kk), sd), off * (1 - kk))
        return out


def mirror(R, sd):
    """A rotation seen in the mirror (x -> -x) for the right side, so both
    wings take the same path when they fold and open."""
    if sd > 0:
        return R
    M = np.diag([-1.0, 1.0, 1.0])
    return M @ R @ M


def slerp(A, B, t):
    from scipy.spatial.transform import Rotation, Slerp
    r = Rotation.from_matrix(np.stack([A, B]))
    return Slerp([0, 1], r)([t]).as_matrix()[0]


def neck_pose(bd, pitch=0.0, yaw=0.0, head_pitch=0.0, head_yaw=0.0, wave=0.0, ph=0.0, jaw=0.0, curve_=None):
    p = {}
    n = len(bd.neck)
    for j, k in enumerate(bd.neck):
        w = curve_[j] if curve_ is not None else 0.0
        p[k] = RX(pitch / n + w + wave * np.sin(ph - j * 0.8)) @ RZ(yaw / n)
    p['head'] = RX(head_pitch) @ RZ(head_yaw)
    p['jaw'] = RX(jaw)
    return p


def body_p(R=np.eye(3), d=(0, 0, 0)):
    return {'body': (R, np.asarray(d, float))}


# -- paint -----------------------------------------------------------------------------------------

def bird_paint(bd, pal):
    b, S = bd.b, bd.S

    def paint(tx):
        P = tx.P
        n = len(P)
        f, x, z = -P[:, 1] / S, P[:, 0] / S, P[:, 2] / S
        k_f, k_c, k_beak, k_eye, k_leg = (kind_mask(tx, b, k) for k in ('feather', 'covert', 'beak', 'eye', 'leg'))
        fu, fv, fid = tx.attrs['fu'], tx.attrs['fv'], tx.attrs['fid']
        # Body feathers: soft overlapping scallops.
        e, d1, i1 = cells(P / S, pal.get('scale', 0.018), 3, stretch=(1, 1.6, 1))
        sc = smooth(0.0, 0.35, e)
        barb = 0.5 + 0.5 * np.sin((fu * 60 + np.abs(fv) * 25) * pal.get('barbs', 1.0))
        shaft = smooth(0.12, 0.04, np.abs(fv)) * (fu < 0.97)
        h = np.where(k_f, 0.0006 * S * barb + 0.0012 * S * shaft, 0.0018 * S * sc)
        h = np.where(k_c, 0.0012 * S * sc, h)
        hl = np.zeros(n)
        if k_leg.any():
            hl[k_leg] = smooth(0.0, 0.3, cells(P[k_leg] / S, 0.008, 4)[0])
        h = np.where(k_leg, 0.0012 * S * hl, h)
        h = np.where(k_beak | k_eye, 0.0004 * S * noise3(P / S, 80, 2, 1), h)
        if tx.need == 'height':
            return dict(height=h)
        c = pal['body'](f, x, z, P / S)
        c = c * (0.8 + 0.25 * sc)[:, None]
        fc = pal['feather'](fu, fv, fid, f, x, z)
        fc = fc * (0.85 + 0.15 * barb)[:, None]
        fc = mix(fc, fc * 0.6, shaft * 0.5)
        c = np.where(k_f[:, None], fc, c)
        c = np.where(k_c[:, None], pal['covert'](f, x, z, P / S) * (0.85 + 0.2 * sc)[:, None], c)
        c = np.where(k_beak[:, None], pal['beak'](f, x, z), c)
        c = np.where(k_leg[:, None], pal['leg'] * (0.8 + 0.3 * noise3(P / S, 40, 5, 2))[:, None], c)
        ec, ee = eye_colour(tx, pal['eye'], pal.get('glow', 0.0))
        c = np.where(k_eye[:, None], ec, c)
        emit = np.where(k_eye[:, None], ee, 0.0)
        if pal.get('aura'):
            emit = emit + np.where(k_eye[:, None], 0.0, c * pal['aura'])
        rough = np.where(k_beak, 0.35, np.where(k_eye, 0.05, np.where(k_leg, 0.6, 0.75)))
        metal = np.zeros(n)
        if pal.get('gilt'):
            g = pal['gilt'](f, x, z, fu, fv, fid, k_f, k_beak)
            c = mix(c, srgb('#f0c050'), g)
            metal = np.maximum(metal, g * 0.9)
            rough = np.where(g > 0.5, 0.3, rough)
        ao = lerp(0.35, 1.0, tx.ao)
        c = c * np.where(k_eye, 1.0, ao)[:, None]
        return dict(color=c, height=h, rough=rough, metal=metal, emit=emit)
    return paint


# -- Bakasura --------------------------------------------------------------------------------------

CRANE = dict(
    body=[(0.36, 0, 1.17, .035, .04), (0.28, 0, 1.15, .09, .10), (0.15, 0, 1.12, .15, .16), (0.0, 0, 1.07, .17, .18), (-0.18, 0, 1.03, .16, .16), (-0.34, 0, 1.0, .11, .11), (-0.46, 0, 0.98, .05, .05)],
    extra=[[(-0.2, 0, 1.08, .12, .08), (-0.42, 0, 1.0, .13, .08), (-0.58, 0, 0.9, .09, .05), (-0.66, 0, 0.83, .03, .02)]],
    fold=[(0.2, .12, 1.17, .05, .09), (0.0, .155, 1.13, .06, .12), (-0.25, .14, 1.07, .05, .1), (-0.5, .09, 0.98, .03, .06)],
    neck=[(0.30, 1.15, .055), (0.36, 1.27, .042), (0.385, 1.40, .036), (0.38, 1.52, .032), (0.385, 1.62, .03), (0.42, 1.70, .03), (0.465, 1.735, .032)],
    head=((0.48, 0, 1.745), (.038, .055, .04)), head_extra=[((0.5, 0, 1.765), (.03, .04, .025))],
    beak_u=[(0.5, 0, 1.754, .024, .026), (0.6, 0, 1.742, .018, .018), (0.72, 0, 1.724, .010, .011), (0.82, 0, 1.708, .004, .004), (0.845, 0, 1.70, .001, .001)],
    beak_l=[(0.5, 0, 1.731, .02, .014), (0.62, 0, 1.718, .014, .009), (0.74, 0, 1.706, .007, .005), (0.83, 0, 1.70, .0015, .0015)],
    eye=((0.505, .034, 1.76), .012),
    leg=[(0.02, .08, 1.0), (0.07, .095, 0.88), (-0.02, .09, 0.5), (0.0, .09, 0.035)], leg_r=(.028, .014, .012),
    toes=[(-28, 0.11), (0, 0.12), (28, 0.11), (180, 0.04)], claw=0.012,
    wing=dict(joints=[(0.16, .13, 1.18), (0.02, .42, 1.2), (0.12, .78, 1.2), (0.04, 1.12, 1.17)], covert=[0.28, 0.24, 0.16, 0.05],
              n=(14, 10, 5), len=(0.3, 0.42, 0.3), width=(0.055, 0.05)),
    tail_root=(-0.4, 0, 1.0), centre=(0.0, 0, 1.07), voxel=0.006, neck_f=0.3, tail_f=-0.38, head_f=0.46, neck_bones=5, faces=30000,
)


def bakasura():
    S = 4.6
    bd = Bird('bakasura', S, CRANE)
    b = bd.b

    def body(f, x, z, P):
        c = mix(srgb('#c9c6c0'), srgb('#e6e3dc'), smooth(-0.5, 0.6, noise3(P, 6, 3)))
        c = mix(c, srgb('#8a8884'), smooth(1.5, 1.62, z) * smooth(0.3, 0.45, f) * 0.6)       # ash grey neck
        c = mix(c, srgb('#6a6866'), smooth(-0.35, -0.6, f) * 0.7)                            # dark bustle
        c = mix(c, srgb('#2a2624'), smooth(1.73, 1.76, z) * (f > 0.44) * 0.85)              # a dark crown
        c = mix(c, srgb('#9a9590'), smooth(0.08, 0.15, np.abs(x)) * smooth(0.95, 1.1, z) * (f < 0.2) * 0.5)
        return c

    def feather(fu, fv, fid, f, x, z):
        c = mix(srgb('#d6d3cd'), srgb('#8e8b86'), smooth(0.3, 0.8, fid))
        return mix(c, srgb('#1e1c1b'), smooth(0.6, 0.95, fid) * smooth(0.35, 0.75, fu))

    def covert(f, x, z, P):
        return mix(srgb('#bdbab4'), srgb('#d8d5ce'), smooth(-0.4, 0.6, noise3(P, 8, 2)))

    def beak(f, x, z):
        return mix(srgb('#3a3a40'), srgb('#9a9aa2'), smooth(0.55, 0.76, f)) * (0.8 + 0.2 * smooth(1.71, 1.75, z))[:, None]
    b.paint = bird_paint(bd, dict(body=body, feather=feather, covert=covert, beak=beak, leg=srgb('#3a2c2a'), eye=srgb('#ff2a0a'), glow=1.2))
    b.extras = dict(kind='bird', span=round(2 * 1.12 * S, 1))
    H = 1.76 * S

    def anim(cl, beast):
        T = 5.0

        def idle(t):
            w = 2 * PI * t / T
            R = RX(0.02 * np.sin(w))
            d = np.array([0, 0, -0.004 * H * (1 + np.sin(2 * w))])
            p = merge(body_p(R, d), bd.legs(R, d), bd.wings(0.0),
                      neck_pose(bd, wave=0.04, ph=w, head_yaw=0.35 * np.sin(w * 0.5) ** 3, head_pitch=0.08 * np.sin(w)))
            return p
        cl.clip('idle', T, idle)

        def attack(t):
            # Wings thrown open, the neck drawn back, then the beak stabs down.
            op = curve(t, [(0, 0), (0.35, 1), (1.5, 1), (2.2, 0)])
            k = curve(t, [(0, 0), (0.45, -1), (0.75, -1), (0.95, 1), (1.35, 1), (2.2, 0)])
            R = RX(0.25 * max(k, 0) - 0.1 * max(-k, 0))
            d = np.array([0, -0.1 * H * max(k, 0), -0.03 * H * max(k, 0)])
            p = merge(body_p(R, d), bd.legs(R, d), bd.wings(op, flap=-0.2 * op + 0.15 * max(k, 0), raise_=0.35 * op, sweep=0.1),
                      neck_pose(bd, pitch=0.9 * max(k, 0) - 0.5 * max(-k, 0), head_pitch=0.35 * max(k, 0) + 0.3 * max(-k, 0), jaw=0.25 * max(-k, 0)))
            return p
        cl.clip('attack', 2.2, attack, loop=False)

        def roar(t):
            k = curve(t, [(0, 0), (0.5, 1), (2.1, 1), (2.8, 0)])
            q = 0.05 * np.sin(t * 24) * k
            R = RX(-0.12 * k)
            p = merge(body_p(R), bd.legs(R), bd.wings(k, flap=-0.15 + 0.12 * np.sin(t * 5) * k, raise_=0.5 * k),
                      neck_pose(bd, pitch=-0.6 * k, head_pitch=-0.5 * k + q, jaw=0.45 * k))
            return p
        cl.clip('roar', 2.8, roar, loop=False)
        Pf = 1.3

        def fly(t):
            w = 2 * PI * t / Pf
            fl = np.sin(w)
            R = RX(0.05 * np.sin(w + 0.5))
            d = np.array([0, 0, 0.35 * H - 0.02 * H * np.cos(w)])
            p = merge(body_p(R @ RX(0.12), d), bd.legs(tuck=1.0), bd.wings(1.0, flap=0.75 * fl, fold=0.35 * max(-np.cos(w + 0.4), 0), sweep=0.05),
                      neck_pose(bd, pitch=1.15, head_pitch=-1.0, wave=0.02, ph=w), {'tail': RX(-0.1)})
            return p
        cl.clip('fly', Pf, fly)

        def defeated(t):
            # The legs give, the body pitches forward onto the breast, the neck
            # sinks to the earth and the wings slump open on the ground.
            k = curve(t, [(0, 0), (0.35, 0.12), (1.5, 1), (3.2, 1)])
            kn = curve(t, [(0, 0), (0.6, 0), (2.0, 1), (3.2, 1)])
            kw = curve(t, [(0, 0), (0.3, 0.5), (1.6, 0.92), (3.2, 0.88)])
            R = RX(0.42 * k)
            d = np.array([0, -0.06 * H * k, -0.36 * H * k])
            p = merge(body_p(R, d), bd.legs(R, d), bd.wings(kw, flap=0.25 + 0.55 * k, fold=0.25 * k, sweep=0.15 * k),
                      neck_pose(bd, pitch=0.5 * k + 0.9 * kn, yaw=0.25 * kn, head_pitch=0.35 * kn - 0.2 * k, jaw=0.15 * kn), {'tail': RX(-0.2 * k)})
            return p
        cl.clip('defeated', 3.2, defeated, loop=False)
    b.anim = anim
    return b


def merge(*ds):
    out = {}
    for d in ds:
        out.update(d)
    return out


# -- Hamsa -----------------------------------------------------------------------------------------

SWAN = dict(
    body=[(0.34, 0, 0.17, .05, .05), (0.25, 0, 0.17, .14, .12), (0.1, 0, 0.16, .2, .15), (-0.1, 0, 0.15, .21, .15), (-0.3, 0, 0.17, .17, .13), (-0.45, 0, 0.22, .09, .08), (-0.53, 0, 0.27, .03, .03)],
    fold=[(0.18, .13, 0.24, .05, .09), (-0.05, .16, 0.27, .07, .11), (-0.32, .13, 0.3, .06, .09), (-0.5, .07, 0.33, .03, .04)],
    extra=[[(-0.15, 0, 0.26, .14, .08), (-0.38, 0, 0.3, .12, .07), (-0.5, 0, 0.33, .05, .03)]],
    neck=[(0.28, 0.2, .07), (0.38, 0.32, .05), (0.42, 0.48, .04), (0.38, 0.65, .036), (0.33, 0.8, .034), (0.35, 0.9, .034), (0.42, 0.94, .036)],
    head=((0.45, 0, 0.94), (.038, .06, .042)), head_extra=[],
    beak_u=[(0.48, 0, 0.945, .02, .02), (0.54, 0, 0.93, .019, .012), (0.6, 0, 0.912, .016, .008), (0.625, 0, 0.904, .012, .005)],
    beak_l=[(0.48, 0, 0.928, .016, .008), (0.56, 0, 0.912, .014, .006), (0.615, 0, 0.902, .01, .004)],
    eye=((0.47, .033, 0.952), .0085),
    wing=dict(joints=[(0.14, .13, 0.25), (-0.02, .45, 0.3), (0.08, .85, 0.32), (0.0, 1.2, 0.3)], covert=[0.3, 0.26, 0.17, 0.05],
              n=(14, 10, 5), len=(0.3, 0.44, 0.3), width=(0.06, 0.055), slope=0.12),
    tail=((-0.5, 0, 0.29), 10, 0.14, 0.035, 0.6),
    tail_root=(-0.48, 0, 0.28), centre=(0.0, 0, 0.17), voxel=0.005, neck_f=0.28, tail_f=-0.46, head_f=0.43, neck_bones=5, faces=26000,
)


def hamsa():
    S = 1.5
    bd = Bird('hamsa', S, SWAN)
    b = bd.b

    def body(f, x, z, P):
        return mix(srgb('#eeece6'), srgb('#fbfaf6'), smooth(-0.5, 0.6, noise3(P, 6, 3) + (z - 0.2)))

    def feather(fu, fv, fid, f, x, z):
        return mix(srgb('#f3f1ec'), srgb('#e2dfd8'), smooth(0.5, 1.0, fu) * 0.6)

    def covert(f, x, z, P):
        return srgb('#f4f2ed')

    def beak(f, x, z):
        knob = smooth(0.505, 0.49, f)
        tip = smooth(0.6, 0.62, f)
        return mix(mix(srgb('#e8782a'), srgb('#151210'), knob), srgb('#2a2018'), tip * 0.8)
    b.paint = bird_paint(bd, dict(body=body, feather=feather, covert=covert, beak=beak, leg=srgb('#2a2622'), eye=srgb('#1a1210'), aura=0.04))
    b.extras = dict(kind='bird', water=True, span=round(2 * 1.2 * S, 1))
    H = 0.95 * S

    def anim(cl, beast):
        T = 6.0

        def idle(t):
            w = 2 * PI * t / T
            R = RX(0.03 * np.sin(w)) @ RY(0.02 * np.sin(w * 0.5))
            d = np.array([0, 0, 0.01 * H * np.sin(w)])
            return merge(body_p(R, d), bd.wings(0.0), neck_pose(bd, wave=0.03, ph=w, head_yaw=0.3 * np.sin(w * 0.5), head_pitch=0.06 * np.sin(w + 1)), {'tail': RX(-0.05 * np.sin(w))})
        cl.clip('idle', T, idle)
        Pf = 0.9

        def fly(t):
            w = 2 * PI * t / Pf
            fl = np.sin(w)
            R = RX(0.04 * np.sin(w + 0.5))
            d = np.array([0, 0, 0.6 * H - 0.02 * H * np.cos(w)])
            return merge(body_p(R @ RX(0.05), d), bd.wings(1.0, flap=0.7 * fl, fold=0.3 * max(-np.cos(w + 0.4), 0)),
                         neck_pose(bd, pitch=1.1, head_pitch=-0.9, wave=0.02, ph=w), {'tail': RX(0.05)})
        cl.clip('fly', Pf, fly)
    b.anim = anim
    return b


# -- Garuda ----------------------------------------------------------------------------------------

EAGLE = dict(
    body=[(0.3, 0, 0.98, .05, .06), (0.24, 0, 0.95, .13, .15), (0.12, 0, 0.88, .18, .2), (-0.04, 0, 0.78, .18, .2), (-0.18, 0, 0.68, .14, .15), (-0.3, 0, 0.6, .08, .08), (-0.36, 0, 0.56, .03, .03)],
    fold=[(0.18, .14, 0.98, .05, .1), (0.0, .17, 0.88, .07, .14), (-0.25, .14, 0.72, .06, .11), (-0.5, .08, 0.55, .03, .05)],
    extra=[[(0.0, 0, 0.62, .1, .12), (0.08, .09, 0.5, .07, .1), (0.1, .09, 0.4, .05, .06)], [(0.0, 0, 0.62, .1, .12), (0.08, -.09, 0.5, .07, .1), (0.1, -.09, 0.4, .05, .06)]],
    neck=[(0.24, 1.0, .1), (0.28, 1.08, .085), (0.31, 1.15, .075), (0.33, 1.2, .07)],
    neck_depth=1.05,
    head=((0.36, 0, 1.22), (.07, .09, .07)), head_extra=[((0.4, 0, 1.25), (.05, .06, .03))],
    beak_u=[(0.42, 0, 1.225, .032, .034), (0.47, 0, 1.22, .024, .028), (0.505, 0, 1.2, .016, .02), (0.52, 0, 1.17, .008, .012), (0.51, 0, 1.145, .003, .004)],
    beak_l=[(0.42, 0, 1.19, .026, .014), (0.47, 0, 1.185, .018, .01), (0.495, 0, 1.18, .008, .006)],
    eye=((0.42, .05, 1.245), .014),
    leg=[(0.04, .09, 0.6), (0.09, .1, 0.4), (0.05, .09, 0.22), (0.06, .09, 0.03)], leg_r=(.045, .028, .024),
    toes=[(-30, 0.09), (0, 0.1), (30, 0.09), (180, 0.06)], claw=0.035,
    wing=dict(joints=[(0.16, .14, 0.98), (0.0, .5, 1.02), (0.1, .95, 1.04), (0.0, 1.35, 1.02)], covert=[0.34, 0.3, 0.2, 0.06],
              n=(14, 9, 5), len=(0.36, 0.5, 0.34), width=(0.07, 0.065), slope=-0.55),
    tail=((-0.32, 0, 0.6), 12, 0.36, 0.05, 0.45),
    tail_root=(-0.3, 0, 0.6), centre=(0.02, 0, 0.82), voxel=0.007, neck_f=0.22, tail_f=-0.3, head_f=0.3, neck_bones=3, faces=30000,
)


def garuda():
    S = 4.0
    bd = Bird('garuda', S, EAGLE)
    b = bd.b

    def body(f, x, z, P):
        c = mix(srgb('#7a2010'), srgb('#a43418'), smooth(-0.5, 0.6, noise3(P, 6, 3)))
        c = mix(c, srgb('#e8b048'), smooth(0.95, 1.1, z) * 0.9)              # golden head and nape
        c = mix(c, srgb('#f2e2b0'), smooth(1.2, 1.26, z) * (f > 0.3) * 0.6)
        c = mix(c, srgb('#c88a30'), smooth(0.5, 0.35, z) * 0.7)              # golden trousers
        return c

    def feather(fu, fv, fid, f, x, z):
        c = mix(srgb('#9a2a12'), srgb('#c0501c'), smooth(0.0, 0.5, fid))
        c = mix(c, srgb('#2a120c'), smooth(0.65, 1.0, fid) * smooth(0.4, 0.9, fu))
        return mix(c, srgb('#f0c050'), smooth(0.8, 0.95, np.abs(fv)) * 0.6)

    def covert(f, x, z, P):
        e, _, _ = cells(P, 0.03, 9)
        return mix(srgb('#b0401a'), srgb('#e0a040'), smooth(0.25, 0.05, e) * 0.7)

    def beak(f, x, z):
        return mix(srgb('#f0b030'), srgb('#3a2a18'), smooth(0.49, 0.52, f) * smooth(1.19, 1.15, z))
    b.paint = bird_paint(bd, dict(body=body, feather=feather, covert=covert, beak=beak, leg=srgb('#e8b030'), eye=srgb('#ffb020'), glow=0.6, aura=0.03))
    b.extras = dict(kind='bird', span=round(2 * 1.35 * S, 1), divine=True)
    H = 1.27 * S

    def anim(cl, beast):
        T = 5.0

        def idle(t):
            w = 2 * PI * t / T
            R = RX(0.015 * np.sin(w))
            d = np.array([0, 0, -0.003 * H * (1 + np.sin(2 * w))])
            return merge(body_p(R, d), bd.legs(R, d), bd.wings(0.0), neck_pose(bd, wave=0.03, ph=w, head_yaw=0.5 * np.sin(w * 0.5) ** 3, head_pitch=0.05 * np.sin(w)),
                         {'tail': RX(0.03 * np.sin(w))})
        cl.clip('idle', T, idle)
        Pf = 1.4

        def fly(t):
            w = 2 * PI * t / Pf
            fl = np.sin(w)
            R = RX(0.04 * np.sin(w + 0.5))
            d = np.array([0, 0, 0.35 * H - 0.03 * H * np.cos(w)])
            return merge(body_p(R @ RX(0.55), d), bd.legs(tuck=1.0), bd.wings(1.0, flap=0.6 * fl, fold=0.3 * max(-np.cos(w + 0.4), 0)),
                         neck_pose(bd, pitch=0.2, head_pitch=-0.6, wave=0.02, ph=w), {'tail': RX(-0.2)})
        cl.clip('fly', Pf, fly)
    b.anim = anim
    return b
