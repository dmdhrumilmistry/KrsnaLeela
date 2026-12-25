"""From sculpted parts to a skinned, animated, textured GLB.

A creature module builds a `Beast`: parts (sculpted shells, each of a kind
such as 'skin', 'horn', 'eye'), a `Rig` of bones, a `paint` function that
colours the surface texel by texel, and clips. `Beast.make(path)` then:

1. joins the shells, takes their normals and ambient occlusion,
2. unwraps them (Blender's smart projection),
3. bakes colour, relief (as a tangent normal map), roughness, metal and glow
   by evaluating `paint` at the 3D point under every texel (so the detail is
   as fine as the texture, not the mesh),
4. weights every point to the bones (distance to bone segments, smoothed over
   the mesh), builds the armature, keys the clips,
5. exports with Blender's glTF exporter.
"""

import os
import time

import bpy
import numpy as np
import scipy.sparse as sp
from mathutils import Matrix
from scipy import ndimage

from kit import unit, vertex_normals, occlusion, seg_dist, to_srgb, rot

T0 = time.time()


def log(*a):
    print(f'[{time.time() - T0:6.1f}s]', *a, flush=True)


def clear():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.armatures, bpy.data.actions, bpy.data.materials, bpy.data.images):
        for x in list(coll):
            coll.remove(x)


# -- the rig -------------------------------------------------------------------------------------

class Rig:
    def __init__(self):
        self.bones = {}

    def add(self, name, head, tail, parent=None, deform=True, r=1.0, allow=None, roll_to=None):
        assert parent is None or parent in self.bones, parent
        assert name not in self.bones, name
        self.bones[name] = dict(head=np.asarray(head, float), tail=np.asarray(tail, float), parent=parent, deform=deform, r=r, allow=allow, roll_to=roll_to)
        return name

    def chain(self, prefix, pts, parent=None, r=1.0, allow=None, deform=True):
        """Bones prefix0, prefix1 ... through points; r may be a list."""
        names = []
        rr = np.broadcast_to(np.asarray(r, float), (len(pts) - 1,))
        for i in range(len(pts) - 1):
            names.append(self.add(f'{prefix}{i}', pts[i], pts[i + 1], parent, deform, rr[i], allow))
            parent = names[-1]
        return names

    def weights(self, V, F, fixed, power=6.0, smooth_it=6, keep=4):
        """(n, bones) weights. fixed: per vertex a bone index or -1."""
        names = [k for k, b in self.bones.items() if b['deform']]
        A = np.array([self.bones[k]['head'] for k in names])
        B = np.array([self.bones[k]['tail'] for k in names])
        r = np.array([self.bones[k]['r'] for k in names])
        n = len(V)
        W = np.zeros((n, len(names)), np.float32)
        step = 20000
        for s in range(0, n, step):
            d, _ = seg_dist(V[s:s + step], A, B)
            d = d / r[None]
            d0 = d.copy()
            for j, k in enumerate(names):
                al = self.bones[k]['allow']
                if al is None:
                    continue
                if isinstance(al, (set, frozenset, tuple, list)):
                    m = np.isin(self.labels[s:s + step], list(al))
                else:
                    m = al(V[s:s + step], self.labels[s:s + step])
                d[~m, j] = np.inf
            lost = ~np.isfinite(d).any(1)
            d[lost] = d0[lost]
            d = np.maximum(d, 1e-3)
            w = d.min(1, keepdims=True) / d
            W[s:s + step] = w ** power
        W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
        # Smooth over the mesh, so joints bend softly.
        i = np.concatenate([F[:, 0], F[:, 1], F[:, 2], F[:, 1], F[:, 2], F[:, 0]])
        j = np.concatenate([F[:, 1], F[:, 2], F[:, 0], F[:, 0], F[:, 1], F[:, 2]])
        M = sp.csr_matrix((np.ones(len(i), np.float32), (i, j)), shape=(n, n))
        M.data[:] = 1
        deg = np.asarray(M.sum(1)).ravel()
        Dinv = sp.diags(1 / np.maximum(deg, 1))
        L = Dinv @ M
        fx = fixed >= 0
        name_ix = {k: q for q, k in enumerate(names)}
        for _ in range(smooth_it):
            W = 0.5 * W + 0.5 * (L @ W)
        if fx.any():
            W[fx] = 0
            W[np.nonzero(fx)[0], fixed[fx]] = 1
        # Keep the strongest few.
        if W.shape[1] > keep:
            idx = np.argpartition(-W, keep, axis=1)[:, keep:]
            np.put_along_axis(W, idx, 0, axis=1)
        W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
        return names, W, name_ix

    def build(self, name='rig'):
        arm = bpy.data.armatures.new(name)
        ob = bpy.data.objects.new(name, arm)
        bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.objects.active = ob
        ob.select_set(True)
        bpy.ops.object.mode_set(mode='EDIT')
        eb = {}
        for k, b in self.bones.items():
            e = arm.edit_bones.new(k)
            e.head = b['head'].tolist()
            e.tail = b['tail'].tolist()
            d = unit(b['tail'] - b['head'])
            e.align_roll(b['roll_to'] if b['roll_to'] is not None else ((0, 0, 1) if abs(d[2]) < 0.9 else (0, -1, 0)))
            e.use_deform = b['deform']
            if b['parent']:
                e.parent = eb[b['parent']]
                e.use_connect = False
            eb[k] = e
        bpy.ops.object.mode_set(mode='OBJECT')
        for pb in ob.pose.bones:
            pb.rotation_mode = 'QUATERNION'
        return ob


# -- posing ----------------------------------------------------------------------------------------

def R(axis, ang):
    """A rotation in the rig's rest axes. RX(+a) tips a forward-pointing bone
    down (and an upright one forward, toward -Y); RZ(+a) turns forward toward
    +X (the creature's left); RY rolls."""
    return rot(axis, ang)


def RX(a):
    return rot((1, 0, 0), a)


def RY(a):
    return rot((0, 1, 0), a)


def RZ(a):
    return rot((0, 0, 1), a)


def chainR(*mats):
    M = np.eye(3)
    for m in mats:
        M = M @ m
    return M


class Clips:
    """Keys actions on an armature. A pose is {bone: R} or {bone: (R, d)}
    with R a 3x3 rotation in the rest axes, carried by the parent, and d a
    move in metres (rest axes)."""

    def __init__(self, arm, fps=24, scaled=()):
        self.arm, self.fps, self.scaled = arm, fps, set(scaled)
        self.B = {b.name: np.array(b.matrix_local.to_3x3()) for b in arm.data.bones}
        self.names = [b.name for b in arm.data.bones]
        self.list = []
        arm.animation_data_create()

    def clip(self, name, dur, fn, loop=True):
        arm = self.arm
        act = bpy.data.actions.new(name)
        act.use_fake_user = True
        arm.animation_data.action = act
        nf = max(2, int(round(dur * self.fps)))
        prev = {}
        for f in range(nf + 1):
            t = min(f / self.fps, dur)
            pose = fn(t)
            for k in self.names:
                pb = arm.pose.bones[k]
                v = pose.get(k)
                sc = None
                if isinstance(v, dict):
                    Rm, d, sc = v.get('R', np.eye(3)), v.get('d'), v.get('s')
                else:
                    Rm, d = (np.eye(3), None) if v is None else ((v, None) if not isinstance(v, tuple) else v)
                if k in self.scaled:
                    pb.scale = np.broadcast_to(np.asarray(1.0 if sc is None else sc, float), (3,)).tolist()
                    pb.keyframe_insert('scale', frame=f + 1)
                B = self.B[k]
                L = B.T @ Rm @ B
                q = Matrix(L.tolist()).to_quaternion()
                if k in prev and prev[k].dot(q) < 0:
                    q.negate()
                prev[k] = q.copy()
                pb.rotation_quaternion = q
                pb.keyframe_insert('rotation_quaternion', frame=f + 1)
                if d is not None or pb.parent is None or k in ('body', 'hips', 'pelvis'):
                    pb.location = (B.T @ (np.zeros(3) if d is None else np.asarray(d, float))).tolist()
                    pb.keyframe_insert('location', frame=f + 1)
        arm.animation_data.action = None
        self.list.append(dict(name=name, dur=dur, loop=loop))
        log(f'clip {name} {dur:.2f}s')


# -- baking ----------------------------------------------------------------------------------------

class Texels:
    """What lies under the covered texels, flat arrays: P, N (interpolated),
    ao, kind (int), attrs, and the surface directions of +u and +v."""

    def __init__(self, **k):
        self.__dict__.update(k)

    def shifted(self, dP):
        t = Texels(**self.__dict__)
        t.P = self.P + dP
        return t


def unwrap(ob, margin):
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.scene.objects:
        o.select_set(o is ob)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=np.radians(60), island_margin=margin, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    try:
        bpy.ops.uv.select_all(action='SELECT')
        bpy.ops.uv.seams_from_islands()
        bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=margin)
    except Exception as e:  # noqa: BLE001
        log('unwrap failed', e)
    try:
        bpy.ops.uv.pack_islands(margin=margin, rotate=True, shape_method='CONCAVE')
    except Exception as e:  # noqa: BLE001
        log('pack failed', e)
    bpy.ops.object.mode_set(mode='OBJECT')


def raster(UVt, W, H):
    """Which triangle covers each texel and where: (tri (H, W), bary (H, W, 3))."""
    tri = np.full((H, W), -1, np.int32)
    bar = np.zeros((H, W, 3), np.float32)
    X = UVt[..., 0] * W - 0.5
    Y = (1 - UVt[..., 1]) * H - 0.5        # image rows from the top
    x0 = np.clip(np.floor(X.min(1)).astype(int), 0, W - 1)
    x1 = np.clip(np.ceil(X.max(1)).astype(int), 0, W - 1)
    y0 = np.clip(np.floor(Y.min(1)).astype(int), 0, H - 1)
    y1 = np.clip(np.ceil(Y.max(1)).astype(int), 0, H - 1)
    for t in range(len(UVt)):
        xs = np.arange(x0[t], x1[t] + 1)
        ys = np.arange(y0[t], y1[t] + 1)
        gx, gy = np.meshgrid(xs, ys)
        ax, bx, cx = X[t]
        ay, by, cy = Y[t]
        den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-12:
            continue
        l0 = ((by - cy) * (gx - cx) + (cx - bx) * (gy - cy)) / den
        l1 = ((cy - ay) * (gx - cx) + (ax - cx) * (gy - cy)) / den
        l2 = 1 - l0 - l1
        m = (l0 >= -1e-4) & (l1 >= -1e-4) & (l2 >= -1e-4)
        if not m.any():
            continue
        tri[gy[m], gx[m]] = t
        bar[gy[m], gx[m]] = np.stack([l0[m], l1[m], l2[m]], 1)
    return tri, bar


def fill(img, mask):
    """Spread island colours into the empty texels (nearest)."""
    if mask.all():
        return img
    _, (iy, ix) = ndimage.distance_transform_edt(~mask, return_indices=True)
    return img[iy, ix]


class Beast:
    def __init__(self, name):
        self.name = name
        self.parts = []
        self.rig = Rig()
        self.kinds = ['skin']
        self.size = 1024
        self.sizes = {}             # per map: normal, orm, emit
        self.ao_reach = 1.0
        self.paint = None
        self.anim = None            # fn(Clips, rig)
        self.coat = 0.0
        self.sheen = 0.0
        self.transparent = False
        self.double = False
        self.margin = 0.004
        self.power = 6.0
        self.smooth_it = 6
        self.extras = {}
        self.scaled = ()
        self.label = None           # fn(V) -> int label per point, for bones' allow sets
        self.no_ao = set()

    def add(self, V, F, kind='skin', bone=None, **attrs):
        if kind not in self.kinds:
            self.kinds.append(kind)
        self.parts.append(dict(V=np.asarray(V, float), F=np.asarray(F, int), kind=self.kinds.index(kind), bone=bone, attrs=attrs))

    # -- assembly
    def join(self):
        Vs, Fs, K, n = [], [], [], 0
        names = set()
        for p in self.parts:
            names |= set(p['attrs'])
        A = {k: [] for k in names}
        for p in self.parts:
            m = len(p['V'])
            Vs.append(p['V'])
            Fs.append(p['F'] + n)
            n += m
            K.append(np.full(m, p['kind']))
            for k in names:
                v = p['attrs'].get(k, 0.0)
                A[k].append(np.broadcast_to(v(p['V']) if callable(v) else np.asarray(v, float), (m,)).astype(float))
        self.V = np.concatenate(Vs)
        self.F = np.concatenate(Fs)
        self.K = np.concatenate(K)
        self.A = {k: np.concatenate(v) for k, v in A.items()}
        self.bone_of = np.concatenate([np.full(len(p['V']), '' if p['bone'] is None else p['bone'], object) for p in self.parts])

    def make(self, path, work):
        log(self.name, 'joining', len(self.parts), 'parts')
        self.join()
        V, F = self.V, self.F
        N = vertex_normals(V, F)
        log(f'{len(F)} triangles, {len(V)} points; occlusion')
        ao = occlusion(V, N, F, self.ao_reach, 30)
        for k in self.no_ao:
            if k in self.kinds:
                ao[self.K == self.kinds.index(k)] = 1.0
        # The mesh.
        me = bpy.data.meshes.new(self.name)
        me.from_pydata(V.tolist(), [], F.tolist())
        me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        log('unwrapping')
        unwrap(ob, self.margin)
        me = ob.data
        me.calc_loop_triangles()
        nt = len(me.loop_triangles)
        tv = np.empty(nt * 3, int)
        me.loop_triangles.foreach_get('vertices', tv)
        tl = np.empty(nt * 3, int)
        me.loop_triangles.foreach_get('loops', tl)
        uv = np.empty(len(me.loops) * 2)
        me.uv_layers.active.data.foreach_get('uv', uv)
        uv = uv.reshape(-1, 2)
        TV = tv.reshape(-1, 3)
        UVt = uv[tl].reshape(-1, 3, 2)
        # Bake.
        S = self.size
        log(f'raster {S}')
        tri, bar = raster(UVt, S, S)
        mask = tri >= 0
        log(f'uv: islands cover {mask.mean() * 100:.1f}%, triangles sum to {self.uv_area(UVt) * 100:.1f}%')
        ti = tri[mask]
        b = bar[mask].astype(float)
        vi = TV[ti]
        interp = lambda a: (a[vi] * b[..., None]).sum(1) if a.ndim == 2 else (a[vi] * b).sum(1)  # noqa: E731
        Pt = interp(V)
        Nt = unit(interp(N))
        # Surface directions of +u and +v per triangle.
        p0, p1, p2 = V[TV[:, 0]], V[TV[:, 1]], V[TV[:, 2]]
        u0, u1, u2 = UVt[:, 0], UVt[:, 1], UVt[:, 2]
        e1, e2 = p1 - p0, p2 - p0
        d1, d2 = u1 - u0, u2 - u0
        det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]
        det = np.where(np.abs(det) < 1e-14, 1e-14, det)
        Tu = (e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) / det[:, None]
        Tv = (e2 * d1[:, 0:1] - e1 * d2[:, 0:1]) / det[:, None]
        Tu, Tv = Tu[ti], Tv[ti]
        # Keep them in the tangent plane.
        Tu = unit(Tu - Nt * (Tu * Nt).sum(1)[:, None])
        Tv = unit(Tv - Nt * (Tv * Nt).sum(1)[:, None])
        tx = Texels(P=Pt, N=Nt, ao=interp(ao), kind=self.K[vi[:, 0]], attrs={k: interp(a) for k, a in self.A.items()}, Tu=Tu, Tv=Tv, need='all', beast=self, cache={})
        log(f'painting {mask.sum()} texels')
        out = self.paint(tx)
        texel = 1.0 / S * np.sqrt(self.area(V, F) / max(self.uv_area(UVt), 1e-9))
        eps = max(texel * 0.75, 1e-4)
        h0 = out.get('height')
        if h0 is not None:
            hs = []
            for Td in (Tu, Tv):
                t2 = tx.shifted(Td * eps)
                t2.need = 'height'
                hs.append(self.paint(t2)['height'])
            du = (hs[0] - h0) / eps
            dv = (hs[1] - h0) / eps
            nts = unit(np.stack([-du, -dv, np.ones_like(du)], 1))
        else:
            nts = np.tile([0, 0, 1.0], (len(Pt), 1))
        imgs = {}

        def put(arr, fill_v):
            img = np.zeros((S, S, arr.shape[1]), np.float32) + fill_v
            img[mask] = arr
            return fill(img, mask)
        c = np.clip(out['color'], 0, 1)
        alpha = out.get('alpha')
        imgs['color'] = put(np.c_[to_srgb(c), np.ones(len(c)) if alpha is None else np.clip(alpha, 0, 1)], 0)
        imgs['normal'] = put(nts * 0.5 + 0.5, 0.5)
        rough = np.broadcast_to(out.get('rough', 0.6), (len(Pt),))
        metal = np.broadcast_to(out.get('metal', 0.0), (len(Pt),))
        imgs['orm'] = put(np.c_[np.ones(len(Pt)), rough, metal], 0)
        emit = out.get('emit')
        if emit is not None:
            imgs['emit'] = put(to_srgb(np.clip(emit, 0, 1)), 0)
        self.texel = texel
        log(f'texel {texel * 100:.2f} cm')
        os.makedirs(work, exist_ok=True)
        files = {}
        from PIL import Image
        for k, img in imgs.items():
            sz = self.sizes.get(k, S)
            a = (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)
            im = Image.fromarray(a, 'RGBA' if a.shape[2] == 4 else 'RGB')
            if k == 'color' and alpha is None:
                im = im.convert('RGB')
            if sz != S:
                im = im.resize((sz, sz), Image.LANCZOS)
            f = os.path.join(work, f'{self.name}_{k}.png')
            im.save(f)
            files[k] = f
        self.material(ob, files)
        # Rig.
        log('rigging')
        self.rig.labels = self.label(V) if self.label else np.zeros(len(V), int)
        if 'lab' in self.A:                 # parts may carry their own label
            m = self.A['lab'] > 0
            self.rig.labels[m] = self.A['lab'][m].astype(int)
        dn = [k for k, bb in self.rig.bones.items() if bb['deform']]
        fixed = np.array([dn.index(q) if q else -1 for q in self.bone_of])
        names, Wt, ix = self.rig.weights(V, F, fixed, self.power, self.smooth_it)
        arm = self.rig.build(self.name + '_rig')
        for k in names:
            ob.vertex_groups.new(name=k)
        for j, k in enumerate(names):
            vg = ob.vertex_groups[k]
            idx = np.nonzero(Wt[:, j] > 1e-4)[0]
            for w in np.unique(np.round(Wt[idx, j], 3)):
                sel = idx[np.round(Wt[idx, j], 3) == w]
                vg.add(sel.tolist(), float(w), 'REPLACE')
        mod = ob.modifiers.new('arm', 'ARMATURE')
        mod.object = arm
        ob.parent = arm
        clips = Clips(arm, scaled=self.scaled)
        self.anim(clips, self)
        self.clips = clips.list
        self.height = float(V[:, 2].max())
        log('exporting')
        for o in bpy.context.scene.objects:
            o.select_set(o in (ob, arm))
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        bpy.ops.export_scene.gltf(
            filepath=path, export_format='GLB', use_selection=True,
            export_animations=True, export_animation_mode='ACTIONS', export_skins=True, export_morph=False,
            export_yup=True, export_texcoords=True, export_normals=True, export_tangents=False,
            export_materials='EXPORT', export_image_format='AUTO', export_def_bones=False,
            export_force_sampling=True, export_frame_step=1, export_extras=True, export_reset_pose_bones=True)
        log(f'wrote {path} {os.path.getsize(path) // 1024} KB')

    @staticmethod
    def area(V, F):
        return 0.5 * np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1).sum()

    @staticmethod
    def uv_area(UVt):
        d1, d2 = UVt[:, 1] - UVt[:, 0], UVt[:, 2] - UVt[:, 0]
        return 0.5 * np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]).sum()

    def material(self, ob, files):
        mat = bpy.data.materials.new(self.name + ('_dust' if self.transparent else ''))
        mat.use_nodes = True
        mat.use_backface_culling = not self.transparent and not self.double
        nt = mat.node_tree
        bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')

        def tex(f, non_color):
            n = nt.nodes.new('ShaderNodeTexImage')
            n.image = bpy.data.images.load(f)
            if non_color:
                n.image.colorspace_settings.name = 'Non-Color'
            return n
        c = tex(files['color'], False)
        nt.links.new(c.outputs['Color'], bs.inputs['Base Color'])
        if self.transparent:
            nt.links.new(c.outputs['Alpha'], bs.inputs['Alpha'])
            try:
                mat.surface_render_method = 'BLENDED'
            except Exception:  # noqa: BLE001
                pass
        nn = tex(files['normal'], True)
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(nn.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], bs.inputs['Normal'])
        o = tex(files['orm'], True)
        sep = nt.nodes.new('ShaderNodeSeparateColor')
        nt.links.new(o.outputs['Color'], sep.inputs['Color'])
        nt.links.new(sep.outputs['Green'], bs.inputs['Roughness'])
        nt.links.new(sep.outputs['Blue'], bs.inputs['Metallic'])
        if 'emit' in files:
            e = tex(files['emit'], False)
            nt.links.new(e.outputs['Color'], bs.inputs['Emission Color'])
            bs.inputs['Emission Strength'].default_value = 1.0
        if self.coat:
            bs.inputs['Coat Weight'].default_value = self.coat
            bs.inputs['Coat Roughness'].default_value = 0.18
        if self.sheen:
            bs.inputs['Sheen Weight'].default_value = self.sheen
            bs.inputs['Sheen Roughness'].default_value = 0.5
        ob.data.materials.append(mat)
