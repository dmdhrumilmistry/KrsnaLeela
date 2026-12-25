"""Four-legged beasts: a rig built from landmarks, labels that keep each leg's
skin on its own bones, and a gait engine (feet planted by two-bone IK in the
leg's own plane) for idle, walk, run, charge, kick, rear and collapse.

Landmarks are in Blender metres, the beast facing -Y. Each leg is five
points: top (shoulder or hip), elbow or stifle, knee or hock, fetlock,
and the hoof on the ground.
"""

import numpy as np

from kit import PI, unit, lerp
from forge import RX, RY, RZ
from motion import ease

LEGS = ('fl', 'fr', 'hl', 'hr')


def ang(d):
    """Angle of a direction in the leg's plane (about +X)."""
    return np.arctan2(d[..., 2], d[..., 1])


def wrap(a):
    return (a + PI) % (2 * PI) - PI


class Quad:
    def __init__(self, beast, legs, spine, neck, head, tail, jaw=None, ears=(), extra=None, body_z=None):
        """legs: {fl: [5 points], ...}; spine: [pelvis, mid, withers] points;
        neck: [base, ..., poll] points; head: (poll, muzzle); tail: points."""
        self.b = beast
        rg = beast.rig
        self.legs = {k: np.asarray(v, float) for k, v in legs.items()}
        sp = np.asarray(spine, float)
        cz = body_z if body_z is not None else sp[1][2]
        self.centre = np.array([0, sp[1][1], cz])
        rg.add('root', (0, 0, 0), (0, -1, 0), deform=False)
        rg.add('body', self.centre, self.centre + [0, 0, 0.5], 'root', deform=False)
        rg.add('hips', sp[0], sp[1], 'body', allow={0, 3, 4, 5})
        rg.add('chest', sp[1], sp[2], 'hips', allow={0, 1, 2})
        nk = np.asarray(neck, float)
        names = rg.chain('neck', nk, 'chest', allow={0, 6})
        self.neck = names
        rg.add('head', head[0], head[1], names[-1], allow={0, 6}, roll_to=(0, 0, 1))
        if jaw is not None:
            rg.add('jaw', jaw[0], jaw[1], 'head', allow={7}, roll_to=(0, 0, 1))
        for side, (a, bb) in zip(('L', 'R'), ears):
            rg.add(f'ear_{side}', a, bb, 'head', allow={8 if side == 'L' else 9})
        self.tail = rg.chain('tail', np.asarray(tail, float), 'hips', allow={5})
        lab = {'fl': 1, 'fr': 2, 'hl': 3, 'hr': 4}
        for k, J in self.legs.items():
            par = 'chest' if k[0] == 'f' else 'hips'
            zt = J[0][2] - 0.05 * J[0][2]
            a = rg.add(f'{k}_up', J[0], J[1], par, allow=(lambda V, L, i=lab[k], zt=zt: (L == i) | ((L == 0) & (V[:, 2] < zt))), r=1.0)
            a = rg.add(f'{k}_lo', J[1], J[2], a, allow={lab[k]})
            a = rg.add(f'{k}_can', J[2], J[3], a, allow={lab[k]})
            rg.add(f'{k}_hoof', J[3], J[4], a, allow={lab[k]})
        self.rest = {k: dict(head=v['head'].copy(), tail=v['tail'].copy()) for k, v in rg.bones.items()}
        self.ext = extra or {}

    # -- labels: 0 body, 1-4 legs, 5 tail, 6 head, 7 jaw, 8-9 ears
    def labeller(self, belly, tail_f, jaw_fn=None, ear_fn=None, head_f=None):
        """belly(f) -> z under which a point near a leg belongs to it."""
        legs = self.legs

        def label(V):
            f, x, z = -V[:, 1], V[:, 0], V[:, 2]
            out = np.zeros(len(V), int)
            zb = belly(f)
            for k, i in (('fl', 1), ('fr', 2), ('hl', 3), ('hr', 4)):
                J = legs[k]
                side = np.sign(J[0][0])
                fl_ = -J[:, 1]
                # Distance in the side view to the leg's polyline.
                pts = np.c_[fl_, J[:, 2]]
                d = np.full(len(V), np.inf)
                for a, c in zip(pts[:-1], pts[1:]):
                    ab = c - a
                    t = np.clip(((f - a[0]) * ab[0] + (z - a[1]) * ab[1]) / (ab @ ab), 0, 1)
                    d = np.minimum(d, np.hypot(f - a[0] - t * ab[0], z - a[1] - t * ab[1]))
                m = (np.sign(x) == side) & (z < zb) & (d < 0.6 * max(1.0, J[0][2] / 1.4))
                out[m] = i
            out[(f < tail_f) & (out == 0)] = 5
            if head_f is not None:
                out[(f > head_f) & (out == 0)] = 6
            if jaw_fn is not None:
                out[jaw_fn(V) & ((out == 0) | (out == 6))] = 7
            if ear_fn is not None:
                e = ear_fn(V)
                out[(e == 1) & (out != 7)] = 8
                out[(e == 2) & (out != 7)] = 9
            return out
        return label

    # -- legs by inverse kinematics
    def leg_pose(self, k, foot, flex=0.0, parent_R=np.eye(3), parent_d=np.zeros(3), pivot=None):
        """Rotations of a leg's four bones so its hoof stands at `foot` (world,
        rest frame of the parent moved by parent_R about pivot and parent_d).
        flex bends the cannon back (swing)."""
        J = self.legs[k]
        pivot = J[0] if pivot is None else pivot
        # Into the parent's own rest frame.
        F = parent_R.T @ (np.asarray(foot, float) - parent_d - pivot) + pivot
        top = J[0]
        l1, l2 = np.linalg.norm(J[1] - J[0]), np.linalg.norm(J[2] - J[1])
        can = J[3] - J[2]
        hoofv = J[4] - J[3]
        front = k[0] == 'f'
        # The lower leg (cannon and pastern) turns back by flex as one.
        fx = flex if front else flex * 0.8
        Rf = RX(fx)
        low = Rf @ (can + hoofv)
        target = F - low
        dv = target - top
        dv[0] = 0.0
        L = np.linalg.norm(dv)
        L = np.clip(L, abs(l1 - l2) + 1e-3, (l1 + l2) * 0.999)
        dv = unit(dv) * L
        a = np.arccos(np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1))
        # Bend the same way as at rest.
        r0 = J[1] - J[0]
        rl = J[2] - J[0]
        sgn = np.sign((rl[1] * r0[2] - rl[2] * r0[1]) or 1.0)
        base = ang(dv)
        a_up = base + sgn * a
        d1 = np.array([0, np.cos(a_up), np.sin(a_up)]) * l1
        j1 = top + d1
        d2 = (top + dv) - j1
        up = wrap(ang(d1) - ang(J[1] - J[0]))
        lo_abs = wrap(ang(d2) - ang(J[2] - J[1]))
        can_abs = fx
        hoof_abs = fx + (0.35 * flex if front else 0.25 * flex)
        return {f'{k}_up': RX(up), f'{k}_lo': RX(lo_abs - up), f'{k}_can': RX(can_abs - lo_abs), f'{k}_hoof': RX(hoof_abs - can_abs)}

    def gait(self, t, period, stride, lift, phases, duty, body_R_h=np.eye(3), body_R_c=np.eye(3), body_d=np.zeros(3), flex_amt=1.0, reach=None, body_R=None, only=LEGS):
        """Feet over one cycle: on the ground for `duty` of it moving back,
        then lifted forward. Returns leg rotations."""
        out = {}
        hip_h = self.rest['hips']['head']
        ch_h = self.rest['chest']['head']
        for k in only:
            J = self.legs[k]
            ph = (t / period + phases[k]) % 1.0
            st = stride[k[0]] if isinstance(stride, dict) else stride
            if ph < duty:
                u = ph / duty
                df = lerp(st / 2, -st / 2, u)
                h = 0.0
                flex = 0.0
            else:
                u = (ph - duty) / (1 - duty)
                df = lerp(-st / 2, st / 2, ease(u))
                h = lift * np.sin(PI * u) ** 1.2
                flex = flex_amt * np.sin(PI * min(1.0, u * 1.25)) ** 1.5
            foot = J[4] + np.array([0, -df, h])
            out.update(self.place(k, foot, flex, body_R, body_d, body_R_h, body_R_c))
        return out

    def place(self, k, foot, flex=0.0, R_b=None, d=np.zeros(3), R_h=np.eye(3), R_c=np.eye(3)):
        """A leg whose hoof stands at a world point, with the body turned by
        R_b about its centre and moved by d, the hips by R_h, the chest by R_c."""
        c = self.centre
        q = np.asarray(foot, float) - np.asarray(d, float)
        if R_b is not None:
            q = R_b.T @ (q - c) + c
        hip_h = self.rest['hips']['head']
        q = R_h.T @ (q - hip_h) + hip_h
        if k[0] == 'f':
            ch_h = self.rest['chest']['head']
            q = R_c.T @ (q - ch_h) + ch_h
        return self.leg_pose(k, q, flex)

    def stand(self, R_b=None, d=np.zeros(3), R_h=np.eye(3), R_c=np.eye(3), feet=None, flex=None, only=LEGS):
        """Feet planted where they stand at rest (or at `feet`)."""
        out = {}
        for k in only:
            foot = self.legs[k][4] if feet is None or k not in feet else feet[k]
            fl = 0.0 if flex is None else flex.get(k, 0.0)
            out.update(self.place(k, foot, fl, R_b, d, R_h, R_c))
        return out

    def limp(self, k, bend):
        """A leg folded (lying down)."""
        f = k[0] == 'f'
        return {f'{k}_up': RX(-0.35 * bend if f else 0.3 * bend), f'{k}_lo': RX(0.3 * bend if f else -0.6 * bend),
                f'{k}_can': RX(1.5 * bend if f else 1.2 * bend), f'{k}_hoof': RX(0.4 * bend)}


# -- clips shared by the four-legged ------------------------------------------------------------

def merge(*ds):
    out = {}
    for d in ds:
        out.update(d)
    return out


def body_pose(q, R_h=np.eye(3), R_c=np.eye(3), d=(0, 0, 0), R_b=None):
    p = {'hips': R_h, 'chest': R_c}
    p['body'] = (np.eye(3) if R_b is None else R_b, np.asarray(d, float))
    return p


def pivot_about(R, pivot, origin):
    """The move that makes a turn R about `origin` act as if about `pivot`."""
    return (pivot - origin) - R @ (pivot - origin)


def neck_pose(q, pitch=0.0, yaw=0.0, head_pitch=0.0, head_yaw=0.0, roll=0.0):
    n = len(q.neck)
    p = {}
    for k in q.neck:
        p[k] = RX(pitch / n) @ RZ(yaw / n)
    p['head'] = RX(head_pitch) @ RZ(head_yaw) @ RY(roll)
    return p


def tail_pose(q, t, swish=0.15, lift=0.0, speed=1.3):
    p = {}
    n = len(q.tail)
    for j, k in enumerate(q.tail):
        p[k] = RZ(swish * np.sin(t * speed * 2 * PI / 2.0 - j * 0.7) * (0.4 + j / n)) @ RX(-lift / n)
    return p
