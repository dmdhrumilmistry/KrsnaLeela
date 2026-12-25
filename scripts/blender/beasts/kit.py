"""Sculpting kit for the beasts: maths, solid lumps melted into one skin,
procedural noise and cells, and ambient occlusion.

Blender's axes: Z up, the creature facing -Y (the game's +Z), metres.
`P(f, x, z)` places a point f metres forward, x to the side, z up.

Techniques follow scripts/blender/world/beasts.py and animals.py (solid lumps,
voxel remesh, decimate, baked occlusion), here made self-contained so the
beasts never break when the world scripts change.
"""

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

PI = np.pi


# -- small maths ---------------------------------------------------------------

def unit(v, axis=-1):
    v = np.asarray(v, float)
    return v / np.maximum(np.linalg.norm(v, axis=axis, keepdims=True), 1e-9)


def lerp(a, b, t):
    return np.asarray(a) + (np.asarray(b) - np.asarray(a)) * t


def smooth(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def srgb(h):
    """'#rrggbb' to linear RGB."""
    h = h.lstrip('#')
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def col(c, w):
    """Broadcast a weight to colour rows."""
    return np.asarray(w, float)[..., None] * np.ones(3)


def mix(a, b, w):
    w = np.asarray(w, float)
    if w.ndim:
        w = w[..., None]
    return np.asarray(a) * (1 - w) + np.asarray(b) * w


def P(f, x, z):
    return np.array([x, -f, z], float)


def fxz(V):
    """Forward, side, up of points."""
    V = np.asarray(V)
    return -V[..., 1], V[..., 0], V[..., 2]


def vertex_normals(V, F):
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    fn = np.cross(b - a, c - a)
    N = np.zeros_like(V)
    for k in range(3):
        np.add.at(N, F[:, k], fn)
    return unit(N)


def rot(axis, ang):
    """Rotation matrix about an axis."""
    a = unit(axis)
    x, y, z = a
    c, s = np.cos(ang), np.sin(ang)
    C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s],
                     [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
                     [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])


def spline(K, n):
    """Rows of keys resampled smoothly (Catmull-Rom)."""
    K = np.asarray(K, float)
    E = np.concatenate([[2 * K[0] - K[1]], K, [2 * K[-1] - K[-2]]])
    t = np.linspace(0, len(K) - 1 - 1e-9, n)
    i = t.astype(int)
    u = (t - i)[:, None]
    a, b, c, d = E[i], E[i + 1], E[i + 2], E[i + 3]
    return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)


def resample(Pts, n):
    """Points evenly spaced by arc length along a polyline."""
    Pts = np.asarray(Pts, float)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Pts, axis=0), axis=1))]
    s = np.linspace(0, d[-1], n)
    return np.stack([np.interp(s, d, Pts[:, k]) for k in range(Pts.shape[1])], 1), d[-1]


def seg_dist(X, A, B):
    """Distance of points X (n, 3) to segments A-B (m, 3): (n, m), and the
    parameter along each segment."""
    AB = B - A
    L2 = np.maximum((AB * AB).sum(1), 1e-12)
    t = np.clip(((X[:, None, :] - A[None]) * AB[None]).sum(2) / L2[None], 0, 1)
    Q = A[None] + t[..., None] * AB[None]
    return np.linalg.norm(X[:, None, :] - Q, axis=2), t


# -- noise ---------------------------------------------------------------------

def noise3(Pts, f, seed=0, octaves=3):
    """Smooth noise in about [-1, 1] at points: a sum of turned waves."""
    r = np.random.default_rng(seed)
    Pts = np.asarray(Pts, float)
    out, amp, tot = 0.0, 1.0, 0.0
    for _ in range(octaves):
        s = 0
        for _ in range(5):
            d = unit(r.normal(size=3)) * f * r.uniform(0.7, 1.4)
            e = unit(r.normal(size=3)) * f * 0.7
            s = s + np.sin(Pts @ d + r.uniform(0, 6.28) + 0.8 * np.sin(Pts @ e + r.uniform(0, 6.28)))
        out = out + amp * s / 5 * 1.6
        tot += amp
        amp *= 0.5
        f *= 2.07
    return out / tot


def cells(Pts, size, seed=2, stretch=(1, 1, 1)):
    """Voronoi cells over points: (edge, d1, id). edge is 0 on the seams and
    rises to 1 at a cell's heart."""
    from scipy.spatial import cKDTree
    Pts = np.asarray(Pts, float) / np.asarray(stretch, float)
    r = np.random.default_rng(seed)
    lo, hi = Pts.min(0) - 2 * size, Pts.max(0) + 2 * size
    n = np.ceil((hi - lo) / size).astype(int)
    if np.prod(n) > 6e6:
        raise ValueError('too many cells')
    g = np.stack(np.meshgrid(*[lo[k] + (np.arange(n[k]) + 0.5) * size for k in range(3)], indexing='ij'), -1).reshape(-1, 3)
    g = g + r.uniform(-0.42, 0.42, g.shape) * size
    tree = cKDTree(g)
    d, i = tree.query(Pts, k=2, workers=2)
    edge = np.clip((d[:, 1] - d[:, 0]) / size * 1.5, 0, 1)
    return edge, d[:, 0] / size, i[:, 0]


def hashf(i, seed=0):
    """Random-looking floats in [0, 1) from integers."""
    i = np.asarray(i, np.int64)
    x = (i * 374761393 + seed * 668265263) & 0xFFFFFFFF
    x = ((x ^ (x >> 13)) * 1274126177) & 0xFFFFFFFF
    return (x & 0xFFFFFF) / float(0x1000000)


# -- lumps -----------------------------------------------------------------------

def ico(sub):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1)
    ob = bpy.context.object
    V = np.array([v.co[:] for v in ob.data.vertices])
    F = np.array([p.vertices[:] for p in ob.data.polygons])
    bpy.data.objects.remove(ob, do_unlink=True)
    return V, F


_ICO = {}


def ico_c(sub):
    if sub not in _ICO:
        _ICO[sub] = ico(sub)
    return _ICO[sub]


def sweep_mesh(C, rx, ry, side=(1, 0, 0), seg=24, square=2.0, caps=True, twist=None):
    """A tube through centres C (n, 3) with half widths rx (along `side`) and
    half depths ry. Returns V, F (closed if caps)."""
    C = np.asarray(C, float)
    n = len(C)
    rx = np.broadcast_to(np.asarray(rx, float), (n,))
    ry = np.broadcast_to(np.asarray(ry, float), (n,))
    T = unit(np.gradient(C, axis=0))
    side = np.broadcast_to(np.asarray(side, float), (n, 3))
    A = unit(side - T * (side * T).sum(1)[:, None])
    B = np.cross(T, A)
    a = np.arange(seg) / seg * 2 * PI
    if twist is not None:
        a = a[None] + np.asarray(twist)[:, None]
    else:
        a = np.broadcast_to(a, (n, seg))
    ca, sa = np.cos(a), np.sin(a)
    ca, sa = np.sign(ca) * np.abs(ca) ** (2 / square), np.sign(sa) * np.abs(sa) ** (2 / square)
    G = (C[:, None] + A[:, None] * (ca * rx[:, None])[..., None] + B[:, None] * (sa * ry[:, None])[..., None]).reshape(-1, 3)
    i = np.arange(n - 1)[:, None]
    j = np.arange(seg)[None]
    k = (j + 1) % seg
    q0, q1, q2, q3 = i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j
    F = np.concatenate([np.stack([q0, q1, q2], -1).reshape(-1, 3), np.stack([q0, q2, q3], -1).reshape(-1, 3)])
    V = G
    if caps:
        e = len(G)
        V = np.concatenate([G, [C[0], C[-1]]])
        o = (n - 1) * seg
        j = np.arange(seg)
        F = np.concatenate([F, np.stack([np.full(seg, e), (j + 1) % seg, j], 1), np.stack([np.full(seg, e + 1), o + j, o + (j + 1) % seg], 1)])
    # Outward whichever way the frame turned.
    q = V[F] - V.mean(0)
    if (np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]) * q.mean(1)).sum() < 0:
        F = F[:, ::-1]
    return V, F


class Clay:
    """Closed lumps to be melted into one skin."""

    def __init__(self):
        self.V, self.F, self.n = [], [], 0

    def add(self, V, F):
        self.V.append(np.asarray(V, float))
        self.F.append(np.asarray(F, int) + self.n)
        self.n += len(V)

    def ball(self, c, r, rot_m=None, sub=3):
        V, F = ico_c(sub)
        V = V * np.asarray(r, float)
        if rot_m is not None:
            V = V @ np.asarray(rot_m).T
        self.add(V + np.asarray(c, float), F)

    def tube(self, Pts, r, seg=20, n=None, side=(1, 0, 0), ry=None, square=2.0):
        """A closed tube through key points (smoothly resampled to n)."""
        Pts = np.asarray(Pts, float)
        r = np.broadcast_to(np.asarray(r, float), (len(Pts),))
        ry = r if ry is None else np.broadcast_to(np.asarray(ry, float), (len(Pts),))
        n = n or max(8, len(Pts) * 6)
        if len(Pts) >= 3:
            K = spline(np.c_[Pts, r, ry], n)
        else:
            t = np.linspace(0, 1, n)[:, None]
            K = np.c_[Pts, r, ry][0] * (1 - t) + np.c_[Pts, r, ry][1] * t
        V, F = sweep_mesh(K[:, :3], np.maximum(K[:, 3], 1e-3), np.maximum(K[:, 4], 1e-3), side, seg, square)
        self.add(V, F)

    def loft(self, K, n=40, seg=28, side=(1, 0, 0), square=2.0):
        """A closed skin through sections (f, x, z, half width, half depth)."""
        K = np.asarray(K, float)
        S = spline(K, n)
        C = np.c_[S[:, 1], -S[:, 0], S[:, 2]]
        V, F = sweep_mesh(C, np.maximum(S[:, 3], 2e-3), np.maximum(S[:, 4], 2e-3), side, seg, square)
        self.add(V, F)

    def mesh(self):
        return np.concatenate(self.V), np.concatenate(self.F)

    def melt(self, voxel, smoothing=4, faces=None, carve=None):
        """carve: closed (V, F) hollowed out of the melted skin."""
        ob = to_blender(*self.mesh())
        m = ob.modifiers.new('r', 'REMESH')
        m.mode = 'VOXEL'
        m.voxel_size = voxel
        m.use_smooth_shade = True
        if carve is not None:
            cut = to_blender(*carve, name='carve')
            cut.hide_render = True
            bo = ob.modifiers.new('c', 'BOOLEAN')
            bo.operation = 'DIFFERENCE'
            bo.solver = 'MANIFOLD' if 'MANIFOLD' in [e.identifier for e in bo.bl_rna.properties['solver'].enum_items] else 'EXACT'
            bo.object = cut
            m2 = ob.modifiers.new('r2', 'REMESH')
            m2.mode = 'VOXEL'
            m2.voxel_size = voxel
            m2.use_smooth_shade = True
        if smoothing:
            s = ob.modifiers.new('s', 'SMOOTH')
            s.factor = 0.5
            s.iterations = smoothing
        if faces:
            d = ob.modifiers.new('d', 'DECIMATE')
            bpy.context.view_layer.update()
            ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
            nf = sum(len(p.vertices) - 2 for p in ev.data.polygons)
            d.ratio = min(1.0, faces / max(nf, 1))
        out = from_blender(ob)
        if carve is not None:
            bpy.data.objects.remove(cut, do_unlink=True)
        return out


def to_blender(V, F, name='t'):
    me = bpy.data.meshes.new(name)
    me.from_pydata(np.asarray(V).tolist(), [], np.asarray(F).tolist())
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def from_blender(ob):
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    me.calc_loop_triangles()
    V = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get('co', V)
    F = np.empty(len(me.loop_triangles) * 3, int)
    me.loop_triangles.foreach_get('vertices', F)
    bpy.data.objects.remove(ob, do_unlink=True)
    bpy.data.meshes.remove(me)
    return V.reshape(-1, 3), F.reshape(-1, 3)


def thin(V, F, faces):
    if len(F) <= faces:
        return V, F
    ob = to_blender(V, F)
    ob.modifiers.new('d', 'DECIMATE').ratio = min(1, faces / len(F))
    return from_blender(ob)


def relax(V, F, it=2, k=0.5):
    """Laplacian smoothing of a mesh."""
    import scipy.sparse as sp
    n = len(V)
    i = np.concatenate([F[:, 0], F[:, 1], F[:, 2], F[:, 1], F[:, 2], F[:, 0]])
    j = np.concatenate([F[:, 1], F[:, 2], F[:, 0], F[:, 0], F[:, 1], F[:, 2]])
    A = sp.csr_matrix((np.ones(len(i)), (i, j)), shape=(n, n))
    A.data[:] = 1
    d = np.asarray(A.sum(1)).ravel()
    for _ in range(it):
        V = V + k * (A @ V / np.maximum(d, 1)[:, None] - V)
    return V


def occlusion(V, N, F, reach, n=24, seed=1, smooth_it=3):
    """Ambient occlusion per vertex: 1 open, toward 0 enclosed (rays over a
    Fibonacci sphere, then smoothed over the mesh)."""
    tree = BVHTree.FromPolygons(np.asarray(V).tolist(), np.asarray(F).tolist())
    k = np.arange(n * 2) + 0.5
    phi = np.arccos(1 - 2 * k / (n * 2))
    th = PI * (1 + 5 ** 0.5) * k + seed
    D = np.stack([np.cos(th) * np.sin(phi), np.sin(th) * np.sin(phi), np.cos(phi)], 1)
    a = np.ones(len(V))
    for i in range(len(V)):
        p, q = V[i], N[i]
        hit = tot = 0.0
        o = Vector(p + q * reach * 0.01)
        for v in D:
            c = v @ q
            if c < 0.05:
                continue
            tot += c
            h = tree.ray_cast(o, Vector(v), reach)
            if h[0] is not None:
                hit += c * (1 - h[3] / reach) ** 0.5
        a[i] = 1 - hit / max(tot, 1e-6)
    if smooth_it:
        a = relax(a[:, None], F, smooth_it, 0.6)[:, 0]
    return a
