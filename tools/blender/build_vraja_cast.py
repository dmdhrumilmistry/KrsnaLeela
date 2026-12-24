#!/usr/bin/env python3
"""Studio-grade sculpted 3D cast models for Krsna Leela 3D using Blender 4.x + numpy.

Technique inspired by voxel-remesh organic sculpting: overlapping anatomical
forms are melted together via Blender's REMESH (VOXEL) + SMOOTH + DECIMATE
modifiers into seamless single-skin meshes with smooth vertex-painted coats,
warm AO shading, and crisp articulated pivot groups for Three.js animation.

Usage:
    blender --background --python tools/blender/build_vraja_cast.py

Outputs into web3d/public/models/:
  - krsna.glb   (facing +Z in glTF, articulated body/head/arms/legs/flute/sashes)
  - cow.glb     (seamless Gir/Zebu cow, vertex-painted cinnamon/cream coat)
  - calf.glb    (seamless compact Gir calf, expressive large head/ears/eyes)
  - peacock.glb (seamless royal-blue peafowl + 36 curved ocelli train blades)
"""

import math
import os
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "web3d", "public", "models")


def hex_rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0], dtype=float)


def srgb_to_lin(c):
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def unit(v):
    n = np.linalg.norm(v, axis=-1, keepdims=True)
    return v / np.maximum(n, 1e-8)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color_hex=None, roughness=0.68, metallic=0.0, use_vcol=False):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if use_vcol:
        attr = nt.nodes.new("ShaderNodeVertexColor")
        attr.layer_name = "Col"
        nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
    elif color_hex is not None:
        rgb = hex_rgb(color_hex)
        bsdf.inputs["Base Color"].default_value = (float(rgb[0]), float(rgb[1]), float(rgb[2]), 1.0)
    return mat


def make_pivot(name, location=(0, 0, 0), parent=None):
    empty = bpy.data.objects.new(name, None)
    empty.location = Vector(location)
    bpy.context.collection.objects.link(empty)
    if parent is not None:
        empty.parent = parent
    return empty


def to_blender_obj(V, F, name="tmp"):
    me = bpy.data.meshes.new(name)
    me.from_pydata(np.asarray(V, float).tolist(), [], np.asarray(F, int).tolist())
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def eval_to_arrays(ob):
    deps = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(deps))
    me.calc_loop_triangles()
    V = np.array([v.co[:] for v in me.vertices], dtype=float)
    F = np.array([t.vertices[:] for t in me.loop_triangles], dtype=int)
    bpy.data.objects.remove(ob, do_unlink=True)
    bpy.data.meshes.remove(me)
    return V, F


def ico_arrays(sub=3):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    V = np.array([v.co[:] for v in bm.verts], dtype=float)
    F = np.array([[v.index for v in f.verts] for f in bm.faces], dtype=int)
    bm.free()
    return V, F


class Clay:
    """Overlapping closed primitives melted via Blender Voxel Remesh + Smooth + Decimate."""

    def __init__(self):
        self.parts = []

    def add_mesh(self, V, F):
        self.parts.append((np.asarray(V, float), np.asarray(F, int)))

    def ball(self, c, r, rot=None, sub=3):
        V, F = ico_arrays(sub)
        V = V * np.asarray(r, float)
        if rot is not None:
            rm = np.array(Euler(rot, 'XYZ').to_matrix(), dtype=float)
            V = V @ rm.T
        self.add_mesh(V + np.asarray(c, float), F)

    def tube(self, pts, radii, seg=16):
        P = np.asarray(pts, float)
        R = np.asarray(radii, float)
        if R.ndim <= 1:
            Rx = Rz = np.broadcast_to(R, (len(P),)).astype(float)
        else:
            Rx, Rz = R[:, 0], R[:, 1]
        T = unit(np.gradient(P, axis=0))
        ref = np.array([0.0, 0.0, 1.0]) if abs(T[0, 2]) < 0.85 else np.array([1.0, 0.0, 0.0])
        S = [unit(np.cross(T[0], ref))]
        for i in range(1, len(P)):
            s = S[-1] - T[i] * float(np.dot(S[-1], T[i]))
            if np.linalg.norm(s) < 1e-6:
                s = np.cross(T[i], np.array([1.0, 0.0, 0.0]))
            S.append(unit(s))
        S = np.array(S)
        U = np.cross(T, S)
        ang = np.arange(seg) / seg * 2.0 * math.pi
        ca, sa = np.cos(ang), np.sin(ang)
        G = (P[:, None] + S[:, None] * (ca[None, :, None] * Rx[:, None, None])
             + U[:, None] * (sa[None, :, None] * Rz[:, None, None])).reshape(-1, 3)
        F = []
        for i in range(len(P) - 1):
            for j in range(seg):
                k = (j + 1) % seg
                a, b = i * seg + j, i * seg + k
                c, d = (i + 1) * seg + k, (i + 1) * seg + j
                F.append((a, b, c))
                F.append((a, c, d))
        V = np.vstack([G, P[0], P[-1]])
        e0, e1 = len(V) - 2, len(V) - 1
        off = (len(P) - 1) * seg
        for j in range(seg):
            k = (j + 1) % seg
            F.append((e0, k, j))
            F.append((e1, off + j, off + k))
        self.add_mesh(V, np.array(F, dtype=int))

    def melt(self, voxel=0.032, smooth_iters=8, target_faces=1800):
        V_all, F_all, off = [], [], 0
        for V, F in self.parts:
            V_all.append(V)
            F_all.append(F + off)
            off += len(V)
        ob = to_blender_obj(np.vstack(V_all), np.vstack(F_all), "clay_melt")
        rm = ob.modifiers.new("remesh", "REMESH")
        rm.mode = "VOXEL"
        rm.voxel_size = voxel
        sm = ob.modifiers.new("smooth", "SMOOTH")
        sm.factor = 0.55
        sm.iterations = smooth_iters
        V, F = eval_to_arrays(ob)
        if target_faces and len(F) > target_faces:
            ob2 = to_blender_obj(V, F, "clay_dec")
            dc = ob2.modifiers.new("dec", "DECIMATE")
            dc.ratio = max(0.08, target_faces / len(F))
            V, F = eval_to_arrays(ob2)
        return V, F


def finish_arrays(V, F, name, mat, parent=None, vcols=None, location=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    me.from_pydata(np.asarray(V, float).tolist(), [], np.asarray(F, int).tolist())
    me.update()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    if vcols is not None:
        cl = me.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
        vc = np.clip(vcols, 0.0, 1.0)
        for poly in me.polygons:
            for li in poly.loop_indices:
                vi = me.loops[li].vertex_index
                c = vc[vi]
                cl.data[li].color = (float(c[0]), float(c[1]), float(c[2]), 1.0)
    ob = bpy.data.objects.new(name, me)
    ob.location = Vector(location)
    ob.data.materials.append(mat)
    bpy.context.collection.objects.link(ob)
    if parent is not None:
        ob.parent = parent
    return ob


def finish_bmesh(bm, name, mat, parent=None, location=(0, 0, 0), smooth=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    ob.location = Vector(location)
    ob.data.materials.append(mat)
    bpy.context.collection.objects.link(ob)
    if parent is not None:
        ob.parent = parent
    return ob


def add_ellipsoid(bm, center, radii, segs=12, rings=8, rot=(0, 0, 0)):
    mat = Matrix.Translation(Vector(center)) @ Euler(rot, 'XYZ').to_matrix().to_4x4() @ Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=mat)


def add_tube(bm, pts_r, segs=10):
    P = [Vector(p[0]) for p in pts_r]
    R = [p[1] for p in pts_r]
    n = len(P)
    rings = []
    for i in range(n):
        if i == 0:
            t = (P[1] - P[0]).normalized()
        elif i == n - 1:
            t = (P[-1] - P[-2]).normalized()
        else:
            t = (P[i + 1] - P[i - 1]).normalized()
        up = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
        bx = up.cross(t).normalized()
        by = t.cross(bx).normalized()
        ring = [bm.verts.new(P[i] + bx * (math.cos(2 * math.pi * k / segs) * R[i]) + by * (math.sin(2 * math.pi * k / segs) * R[i])) for k in range(segs)]
        rings.append(ring)
    for r0, r1 in zip(rings, rings[1:]):
        for j in range(segs):
            k = (j + 1) % segs
            bm.faces.new((r0[j], r0[k], r1[k], r1[j]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])


def export_glb(filename):
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_materials="EXPORT",
        export_lights=False,
        export_cameras=False,
        export_normals=True,
        export_texcoords=True,
    )
    print(f"EXPORTED {filename}: {os.path.getsize(path) / 1024.0:.1f} KB")


# ---------------------------------------------------------------------------
# 1. SCULPTED GIR / ZEBU COW & CALF (Voxel-remeshed seamless organic skin)
# ---------------------------------------------------------------------------

def build_bovine(filename, is_calf=False):
    reset_scene()
    s = 0.56 if is_calf else 1.0
    body_z = 0.96 * s
    body = make_pivot("body_root", (0, 0, body_z))

    # Seamless sculpted barrel torso + shoulder hump + pendulous dewlap + thighs
    clay = Clay()
    if is_calf:
        clay.tube(
            [(0, 0.66 * s, 0.04 * s), (0, 0.36 * s, 0.05 * s), (0, 0.02 * s, 0.01 * s), (0, -0.34 * s, 0.03 * s), (0, -0.60 * s, 0.04 * s)],
            [0.14 * s, 0.25 * s, 0.28 * s, 0.26 * s, 0.19 * s],
            seg=18,
        )
        clay.ball((0, -0.40 * s, 0.30 * s), (0.13 * s, 0.20 * s, 0.13 * s))
        clay.ball((0, -0.60 * s, -0.14 * s), (0.06 * s, 0.16 * s, 0.14 * s))
        # Soft shoulder & hip musculature
        for sx in (-1, 1):
            clay.ball((sx * 0.17 * s, -0.42 * s, -0.02 * s), (0.12 * s, 0.17 * s, 0.18 * s))
            clay.ball((sx * 0.18 * s, 0.44 * s, 0.00 * s), (0.13 * s, 0.18 * s, 0.20 * s))
    else:
        clay.tube(
            [(0, 0.84 * s, 0.07 * s), (0, 0.48 * s, 0.09 * s), (0, 0.06 * s, 0.01 * s), (0, -0.42 * s, 0.05 * s), (0, -0.74 * s, 0.06 * s)],
            [0.18 * s, 0.33 * s, 0.38 * s, 0.35 * s, 0.24 * s],
            seg=20,
        )
        # Signature pronounced Gir/Zebu shoulder hump + smooth sweeping dewlap
        clay.ball((0, -0.42 * s, 0.38 * s), (0.14 * s, 0.25 * s, 0.23 * s))
        clay.tube([(0, -0.82 * s, 0.02 * s), (0, -0.72 * s, -0.22 * s), (0, -0.42 * s, -0.32 * s)], [0.065 * s, 0.055 * s, 0.045 * s], seg=12)
        for sx in (-1, 1):
            clay.ball((sx * 0.22 * s, -0.46 * s, -0.04 * s), (0.15 * s, 0.21 * s, 0.23 * s))
            clay.ball((sx * 0.24 * s, 0.52 * s, 0.00 * s), (0.16 * s, 0.22 * s, 0.25 * s))

    V, F = clay.melt(voxel=0.036 * s if not is_calf else 0.026, smooth_iters=10, target_faces=1800)

    # Vertex-paint realistic warm Gir coat (ivory-cream blending softly to rich cinnamon-chestnut patches).
    ivory = hex_rgb("#f0dfc4") if not is_calf else hex_rgb("#ecd0a8")
    cinnamon = hex_rgb("#a85e38") if not is_calf else hex_rgb("#b96f44")
    belly_sh = hex_rgb("#c8b090")

    p1 = np.exp(-((V[:, 0] - 0.19 * s) ** 2 / (0.28 * s) ** 2 + (V[:, 1] + 0.36 * s) ** 2 / (0.36 * s) ** 2 + (V[:, 2] - 0.14 * s) ** 2 / (0.32 * s) ** 2))
    p2 = np.exp(-((V[:, 0] + 0.20 * s) ** 2 / (0.30 * s) ** 2 + (V[:, 1] - 0.30 * s) ** 2 / (0.38 * s) ** 2 + (V[:, 2] - 0.10 * s) ** 2 / (0.34 * s) ** 2))
    p3 = np.exp(-((V[:, 1] + 0.44 * s) ** 2 / (0.26 * s) ** 2 + (V[:, 2] - 0.42 * s) ** 2 / (0.22 * s) ** 2)) * 0.65
    patch_m = smoothstep(0.32, 0.58, np.maximum.reduce([p1, p2, p3]))
    belly_m = smoothstep(0.0, -0.34 * s, V[:, 2]) * 0.38
    vcols = ivory[None] * (1.0 - patch_m[:, None]) + cinnamon[None] * patch_m[:, None]
    vcols = vcols * (1.0 - belly_m[:, None]) + belly_sh[None] * belly_m[:, None]

    m_body = make_mat("bovine_skin", roughness=0.78, use_vcol=True)
    finish_arrays(V, F, "torso_mesh", m_body, body, vcols=vcols)

    # Udder (cow only), red braided collar, golden flared cowbell
    if not is_calf:
        bm_u = bmesh.new()
        add_ellipsoid(bm_u, (0, 0.38 * s, -0.33 * s), (0.14 * s, 0.17 * s, 0.12 * s), 12, 8)
        for sx in (-0.055, 0.055):
            for sy in (0.34, 0.42):
                add_ellipsoid(bm_u, (sx * s, sy * s, -0.43 * s), (0.018 * s, 0.018 * s, 0.045 * s), 7, 5)
        finish_bmesh(bm_u, "udder_mesh", make_mat("bovine_udder", "#dba09a", 0.72), body)

    bm_col = bmesh.new()
    add_tube(bm_col, [((math.sin(a) * 0.21 * s, -0.76 * s - math.cos(a) * 0.04 * s, math.cos(a) * 0.25 * s + 0.04 * s), 0.026 * s)
                      for a in np.linspace(0, math.pi * 2, 18)], segs=8)
    finish_bmesh(bm_col, "collar", make_mat("collar_red", "#b42e28", 0.68), body)

    bm_bl = bmesh.new()
    add_tube(bm_bl, [((0, -0.82 * s, -0.24 * s), 0.048 * s), ((0, -0.82 * s, -0.17 * s), 0.036 * s), ((0, -0.82 * s, -0.12 * s), 0.020 * s)], segs=12)
    finish_bmesh(bm_bl, "cowbell", make_mat("cowbell_gold", "#e5b23e", 0.28, 0.78), body)

    # Seamless sculpted neck + domed Gir forehead + tapered snout!
    head = make_pivot("head", (0, -0.72 * s, 0.10 * s), body)
    hs = 1.18 if is_calf else 1.0
    hc = Clay()
    hc.tube(
        [(0, 0.08 * s, -0.02 * s), (0, -0.18 * s, 0.08 * s), (0, -0.36 * s, 0.16 * s)],
        [0.21 * s, 0.17 * s, 0.145 * s * hs],
        seg=16,
    )
    hc.ball((0, -0.38 * s, 0.18 * s), (0.148 * s * hs, 0.185 * s * hs, 0.155 * s * hs))
    hc.tube(
        [(0, -0.44 * s, 0.13 * s), (0, -0.58 * s, 0.06 * s), (0, -0.70 * s, 0.01 * s)],
        [0.122 * s * hs, 0.098 * s * hs, 0.082 * s * hs],
        seg=14,
    )
    Vh, Fh = hc.melt(voxel=0.028 * s if not is_calf else 0.022, smooth_iters=8, target_faces=900)
    # Soft cinnamon shading over forehead & crown with cream bridge blaze.
    h_patch = smoothstep(0.11 * s, 0.23 * s, Vh[:, 2]) * (1.0 - np.exp(-(Vh[:, 0] ** 2) / (0.045 * s) ** 2) * 0.85)
    h_cols = ivory[None] * (1.0 - h_patch[:, None]) + cinnamon[None] * h_patch[:, None]
    finish_arrays(Vh, Fh, "head_mesh", m_body, head, vcols=h_cols)

    # Drooping curved leaf-shaped Gir ears
    bm_ear = bmesh.new()
    for sx in (-1, 1):
        add_ellipsoid(bm_ear, (sx * 0.21 * s * hs, -0.33 * s, 0.08 * s), (0.042 * s * hs, 0.075 * s * hs, 0.185 * s * hs), 10, 7, (0.18, sx * -0.44, 0.08))
    finish_bmesh(bm_ear, "ears_mesh", make_mat("bovine_ear", "#9e5a38", 0.80), head)

    # Velvety muzzle, nostrils, glossy dark eyes
    bm_m = bmesh.new()
    add_ellipsoid(bm_m, (0, -0.72 * s, -0.005 * s), (0.088 * s * hs, 0.065 * s * hs, 0.064 * s * hs), 12, 8)
    finish_bmesh(bm_m, "muzzle", make_mat("bovine_muzzle", "#4c3630", 0.50), head)
    bm_e = bmesh.new()
    for sx in (-1, 1):
        add_ellipsoid(bm_e, (sx * 0.125 * s * hs, -0.44 * s, 0.16 * s), (0.024 * s * hs, 0.028 * s * hs, 0.024 * s * hs), 10, 7)
    finish_bmesh(bm_e, "eyes", make_mat("bovine_eye", "#140e0c", 0.14), head)

    # Sweeping curved lyre horns (adult cow)
    if not is_calf:
        bm_hn = bmesh.new()
        for sx in (-1, 1):
            add_tube(bm_hn, [
                ((sx * 0.095, -0.33, 0.26), 0.030),
                ((sx * 0.19, -0.28, 0.30), 0.025),
                ((sx * 0.24, -0.23, 0.42), 0.017),
                ((sx * 0.18, -0.22, 0.54), 0.010),
                ((sx * 0.13, -0.23, 0.59), 0.005),
            ], segs=10)
        finish_bmesh(bm_hn, "horns", make_mat("bovine_horn", "#382f27", 0.38), head)

    # Articulated flowing tail with tapered tuft
    tail = make_pivot("tail", (0, 0.78 * s, 0.09 * s), body)
    bm_t = bmesh.new()
    add_tube(bm_t, [
        ((0, 0, 0), 0.038 * s),
        ((0, 0.09 * s, -0.22 * s), 0.026 * s),
        ((0, 0.11 * s, -0.50 * s), 0.020 * s),
    ], segs=8)
    finish_bmesh(bm_t, "tail_stalk", make_mat("bovine_tail", "#ecd9bc", 0.80), tail)
    bm_tf = bmesh.new()
    add_ellipsoid(bm_tf, (0, 0.11 * s, -0.59 * s), (0.048 * s, 0.048 * s, 0.105 * s), 10, 7)
    finish_bmesh(bm_tf, "tail_tuft", make_mat("bovine_tuft", "#6d4026", 0.85), tail)

    # 4 Articulated sculpted legs with hock bend and cloven hooves
    m_leg = make_mat("bovine_leg", "#ecdbc0", 0.78)
    m_hoof = make_mat("bovine_hoof", "#2a221d", 0.45)
    leg_specs = [
        ("leg_fl", -0.22 * s, -0.49 * s, 0.86 * s, False),
        ("leg_fr",  0.22 * s, -0.49 * s, 0.86 * s, False),
        ("leg_bl", -0.23 * s,  0.52 * s, 0.90 * s, True),
        ("leg_br",  0.23 * s,  0.52 * s, 0.90 * s, True),
    ]
    for lname, lx, ly, lz, is_back in leg_specs:
        lp = make_pivot(lname, (lx, ly, lz))
        bm_l = bmesh.new()
        if is_back:
            add_tube(bm_l, [
                ((0, 0, 0), 0.118 * s),
                ((0, 0.05 * s, -0.28 * s), 0.078 * s),
                ((0, 0.09 * s, -0.46 * s), 0.056 * s),
                ((0, 0.03 * s, -0.68 * s), 0.046 * s),
                ((0, 0.0, -lz + 0.06 * s), 0.042 * s),
            ], segs=10)
        else:
            add_tube(bm_l, [
                ((0, 0, 0), 0.098 * s),
                ((0, -0.02 * s, -0.32 * s), 0.068 * s),
                ((0, 0.01 * s, -0.58 * s), 0.049 * s),
                ((0, 0.0, -lz + 0.06 * s), 0.042 * s),
            ], segs=10)
        finish_bmesh(bm_l, f"{lname}_mesh", m_leg, lp)
        bm_hf = bmesh.new()
        add_ellipsoid(bm_hf, (0, -0.015 * s, -lz + 0.032 * s), (0.052 * s, 0.068 * s, 0.038 * s), 10, 6)
        finish_bmesh(bm_hf, f"{lname}_hoof", m_hoof, lp)

    export_glb(filename)


# ---------------------------------------------------------------------------
# 2. SCULPTED KRSNA (Seamless voxel-remeshed upper body + refined robes/crown)
# ---------------------------------------------------------------------------

def build_krsna():
    reset_scene()
    m_skin = make_mat("krsna_skin", "#3d6aa8", roughness=0.52)
    m_dhoti = make_mat("pitambara", "#ecb32c", roughness=0.58)
    m_sash = make_mat("silk_sash", "#cf4e24", roughness=0.56)
    m_gold = make_mat("ornament_gold", "#f0c44e", roughness=0.24, metallic=0.78)
    m_hair = make_mat("hair_dark", "#161622", roughness=0.68)
    m_eye_w = make_mat("eye_white", "#f6f1e6", roughness=0.28)
    m_eye_b = make_mat("eye_iris", "#12101a", roughness=0.18)
    m_lip = make_mat("krsna_lip", "#ae4c5d", roughness=0.50)
    m_tilak = make_mat("tilak_sandal", "#f6e5aa", roughness=0.62)
    m_bamboo = make_mat("bansuri_wood", "#cc9848", roughness=0.38)
    m_p_teal = make_mat("peacock_teal", "#1a8e88", roughness=0.34, metallic=0.32)
    m_p_blue = make_mat("peacock_blue", "#1e48aa", roughness=0.28, metallic=0.42)
    m_p_em = make_mat("peacock_em", "#269e5c", roughness=0.38, metallic=0.22)
    m_p_gold = make_mat("peacock_gold", "#e5b63e", roughness=0.30, metallic=0.52)
    m_f_w = make_mat("garland_white", "#f7f0e0", roughness=0.62)
    m_f_p = make_mat("garland_pink", "#ec7c9e", roughness=0.62)
    m_f_m = make_mat("garland_marigold", "#f29426", roughness=0.62)
    m_sole = make_mat("alta_sole", "#c84e56", roughness=0.62)

    root = make_pivot("body_root", (0, 0, 0.92))

    # Seamless sculpted youthful athletic torso, pecs, shoulders, clavicles, and neck
    tc = Clay()
    tc.tube(
        [(0, 0, -0.06), (0, 0, 0.08), (0, 0, 0.23), (0, 0, 0.36), (0, 0, 0.44), (0, -0.005, 0.52)],
        [(0.145, 0.105), (0.128, 0.094), (0.156, 0.112), (0.186, 0.118), (0.135, 0.088), (0.056, 0.054)],
        seg=18,
    )
    for sx in (-1, 1):
        tc.ball((sx * 0.175, 0.0, 0.355), (0.072, 0.074, 0.070))
        tc.ball((sx * 0.068, -0.066, 0.285), (0.072, 0.052, 0.058))
    Vt, Ft = tc.melt(voxel=0.022, smooth_iters=10, target_faces=1400)
    finish_arrays(Vt, Ft, "torso_skin", m_skin, root)

    # Flowing sculpted pitambara golden silk dhoti with vertical pleat folds
    bm = bmesh.new()
    add_tube(bm, [
        ((0, 0, -0.35), 0.205),
        ((0, 0, -0.18), 0.194),
        ((0, 0, -0.04), 0.168),
        ((0, 0, 0.04), 0.145),
    ], segs=18)
    for px in (-0.04, 0.0, 0.04):
        add_tube(bm, [
            ((px, -0.152, -0.45), 0.026),
            ((px * 0.9, -0.140, -0.22), 0.032),
            ((px * 0.7, -0.122, -0.02), 0.028),
        ], segs=8)
    finish_bmesh(bm, "dhoti_main", m_dhoti, root)

    bm = bmesh.new()
    add_tube(bm, [((0, 0, -0.006), 0.155), ((0, 0, 0.056), 0.148)], segs=18)
    add_tube(bm, [((0, 0, -0.358), 0.210), ((0, 0, -0.312), 0.204)], segs=18)
    finish_bmesh(bm, "dhoti_trim", m_sash, root)

    # Ornate golden belt & buckle
    bm = bmesh.new()
    add_tube(bm, [((0, 0, 0.012), 0.158), ((0, 0, 0.040), 0.156)], segs=18)
    add_ellipsoid(bm, (0, -0.158, 0.026), (0.044, 0.022, 0.034), 10, 7)
    finish_bmesh(bm, "waist_belt", m_gold, root)

    # Flowing crimson-gold uttariya sashes
    for side, sname in ((-1, "sash_l"), (1, "sash_r")):
        sp = make_pivot(sname, (side * 0.155, 0.0, 0.01), root)
        bm = bmesh.new()
        add_tube(bm, [
            ((0, 0, 0), 0.032),
            ((side * 0.05, 0.025, -0.19), 0.038),
            ((side * 0.085, 0.045, -0.40), 0.042),
        ], segs=8)
        finish_bmesh(bm, f"{sname}_mesh", m_sash, sp)

    # Draped upper shawl looping behind shoulders
    bm = bmesh.new()
    add_tube(bm, [
        ((-0.20, -0.02, 0.36), 0.028),
        ((-0.14, 0.11, 0.38), 0.026),
        ((0.0, 0.135, 0.36), 0.026),
        ((0.14, 0.11, 0.38), 0.026),
        ((0.20, -0.02, 0.36), 0.028),
    ], segs=8)
    finish_bmesh(bm, "uttariya_back", m_sash, root)

    # Lush multi-blossom vanamala garland
    gbms = [bmesh.new(), bmesh.new(), bmesh.new()]
    for k in range(30):
        t = k / 29.0
        a = -math.pi * 0.5 + t * math.pi * 2.0
        x = math.sin(a) * 0.148
        if math.cos(a) > 0:
            y = -0.128 - math.pow(math.cos(a), 0.8) * 0.038
            z = 0.40 - math.pow(math.cos(a), 0.68) * 0.54
        else:
            y = 0.112 * abs(math.cos(a)) + 0.04
            z = 0.40 + abs(math.cos(a)) * 0.05
        add_ellipsoid(gbms[k % 3], (x, y, z), (0.025, 0.023, 0.023), 7, 5)
    for idx, (gbm, mat) in enumerate(zip(gbms, (m_f_w, m_f_p, m_f_m))):
        finish_bmesh(gbm, f"vanamala_{idx}", mat, root)

    # Kaustubha gem & golden necklace
    bm = bmesh.new()
    n_pts = [((math.sin(a) * 0.098, -math.cos(a) * 0.094 - 0.01, 0.40 - max(0, math.cos(a)) * 0.048), 0.014)
             for a in np.linspace(-0.75 * math.pi, 0.75 * math.pi, 14)]
    add_tube(bm, n_pts, segs=7)
    add_ellipsoid(bm, (0, -0.112, 0.34), (0.026, 0.018, 0.030), 10, 7)
    finish_bmesh(bm, "necklace_gold", m_gold, root)

    # Seamless sculpted head
    head = make_pivot("head", (0, 0, 0.51), root)
    hc = Clay()
    hc.ball((0, -0.01, 0.130), (0.118, 0.126, 0.132))
    hc.ball((0, -0.060, 0.068), (0.072, 0.076, 0.066))
    hc.ball((0, -0.128, 0.112), (0.020, 0.030, 0.026))
    for sx in (-1, 1):
        hc.ball((sx * 0.118, 0.005, 0.118), (0.020, 0.026, 0.038))
    Vh, Fh = hc.melt(voxel=0.014, smooth_iters=8, target_faces=900)
    finish_arrays(Vh, Fh, "head_skin", m_skin, head)

    bm_ew = bmesh.new()
    bm_eb = bmesh.new()
    for sx in (-1, 1):
        add_ellipsoid(bm_ew, (sx * 0.044, -0.120, 0.132), (0.024, 0.012, 0.014), 10, 7, (0, sx * -0.22, 0))
        add_ellipsoid(bm_eb, (sx * 0.044, -0.128, 0.132), (0.012, 0.008, 0.012), 10, 6)
    finish_bmesh(bm_ew, "eyes_white", m_eye_w, head)
    finish_bmesh(bm_eb, "eyes_iris", m_eye_b, head)

    bm_t = bmesh.new()
    add_ellipsoid(bm_t, (0, -0.127, 0.172), (0.010, 0.007, 0.024), 6, 5)
    add_ellipsoid(bm_t, (-0.013, -0.125, 0.178), (0.006, 0.006, 0.018), 6, 5, (0, 0.25, 0))
    add_ellipsoid(bm_t, (0.013, -0.125, 0.178), (0.006, 0.006, 0.018), 6, 5, (0, -0.25, 0))
    finish_bmesh(bm_t, "tilaka", m_tilak, head)

    bm_lp = bmesh.new()
    add_ellipsoid(bm_lp, (0, -0.118, 0.072), (0.026, 0.010, 0.009), 8, 5)
    finish_bmesh(bm_lp, "lips", m_lip, head)

    # Rich layered curling dark hair locks (kept cleanly behind cheeks & jaw)
    bm_hr = bmesh.new()
    add_ellipsoid(bm_hr, (0, 0.042, 0.162), (0.126, 0.130, 0.114), 14, 10)
    for ang_deg in range(-175, 185, 30):
        if abs(ang_deg) < 72:
            continue
        a = math.radians(ang_deg)
        cx, cy = math.sin(a) * 0.112, math.cos(a) * 0.105 + 0.038
        cz = 0.078 if abs(ang_deg) > 125 else 0.120
        add_ellipsoid(bm_hr, (cx, cy, cz), (0.035, 0.033, 0.048), 8, 6)
    finish_bmesh(bm_hr, "hair_curls", m_hair, head)

    # Detailed golden Mukuta crown + Makara earrings
    bm_cr = bmesh.new()
    add_tube(bm_cr, [
        ((0, 0.005, 0.205), 0.120),
        ((0, 0.005, 0.255), 0.102),
        ((0, 0.005, 0.312), 0.068),
        ((0, 0.005, 0.372), 0.024),
    ], segs=16)
    add_ellipsoid(bm_cr, (0, 0.005, 0.392), (0.028, 0.028, 0.030), 10, 7)
    add_ellipsoid(bm_cr, (0, -0.116, 0.228), (0.032, 0.016, 0.034), 10, 7)
    for sx in (-1, 1):
        add_ellipsoid(bm_cr, (sx * 0.130, -0.005, 0.068), (0.015, 0.029, 0.029), 10, 7)
    finish_bmesh(bm_cr, "crown_gold", m_gold, head)

    # Multi-layered iridescent peacock feather (mor-pankh)
    bm_st = bmesh.new()
    add_tube(bm_st, [((0.03, -0.01, 0.27), 0.007), ((0.09, 0.01, 0.38), 0.006), ((0.16, 0.03, 0.49), 0.004)], segs=6)
    finish_bmesh(bm_st, "feather_stem", m_p_gold, head)
    for fname, mat, rad, off_y in (
        ("feather_em", m_p_em, (0.064, 0.012, 0.098), 0.036),
        ("feather_teal", m_p_teal, (0.048, 0.011, 0.072), 0.026),
        ("feather_blue", m_p_blue, (0.026, 0.010, 0.040), 0.018),
    ):
        bm_f = bmesh.new()
        add_ellipsoid(bm_f, (0.165, off_y, 0.505), rad, 10, 7, (0.1, 0.38, -0.18))
        finish_bmesh(bm_f, fname, mat, head)

    # Sculpted arms
    for side, aname in ((-1, "arm_l"), (1, "arm_r")):
        ap = make_pivot(aname, (side * 0.195, 0.0, 0.355), root)
        bm_a = bmesh.new()
        add_tube(bm_a, [
            ((0, 0, 0), 0.054),
            ((side * 0.035, -0.01, -0.16), 0.045),
            ((side * 0.055, -0.025, -0.30), 0.039),
            ((side * 0.068, -0.040, -0.46), 0.033),
        ], segs=12)
        add_ellipsoid(bm_a, (side * 0.072, -0.045, -0.508), (0.032, 0.025, 0.044), 10, 7)
        finish_bmesh(bm_a, f"{aname}_skin", m_skin, ap)
        bm_g = bmesh.new()
        add_ellipsoid(bm_g, (side * 0.024, -0.005, -0.11), (0.052, 0.052, 0.019), 10, 6)
        add_ellipsoid(bm_g, (side * 0.065, -0.038, -0.45), (0.039, 0.039, 0.017), 10, 6)
        finish_bmesh(bm_g, f"{aname}_gold", m_gold, ap)

    # Golden bamboo bansuri
    flute = make_pivot("flute", (0.14, -0.14, 0.06), root)
    bm_fl = bmesh.new()
    add_tube(bm_fl, [((-0.25, 0, 0), 0.012), ((0.0, 0, 0), 0.013), ((0.25, 0, 0), 0.012)], segs=10)
    finish_bmesh(bm_fl, "flute_bamboo", m_bamboo, flute)
    bm_fg = bmesh.new()
    for fx in (-0.22, -0.06, 0.22):
        add_ellipsoid(bm_fg, (fx, 0, 0), (0.012, 0.017, 0.017), 8, 5)
    finish_bmesh(bm_fg, "flute_rings", m_gold, flute)

    # Grounded sculpted legs
    for side, lname in ((-1, "leg_l"), (1, "leg_r")):
        lp = make_pivot(lname, (side * 0.095, 0.0, 0.86))
        bm_l = bmesh.new()
        add_tube(bm_l, [
            ((0, 0, 0), 0.074),
            ((0, -0.01, -0.22), 0.064),
            ((0, 0.005, -0.42), 0.051),
            ((0, 0.015, -0.62), 0.044),
            ((0, 0.0, -0.78), 0.036),
        ], segs=12)
        add_ellipsoid(bm_l, (0, -0.068, -0.822), (0.045, 0.094, 0.032), 10, 7)
        finish_bmesh(bm_l, f"{lname}_skin", m_skin, lp)
        bm_d = bmesh.new()
        add_tube(bm_d, [((0, 0, -0.36), 0.088), ((0, 0, -0.16), 0.096), ((0, 0, 0.02), 0.092)], segs=12)
        finish_bmesh(bm_d, f"{lname}_dhoti", m_dhoti, lp)
        bm_g = bmesh.new()
        add_ellipsoid(bm_g, (0, 0, -0.78), (0.044, 0.044, 0.017), 10, 6)
        finish_bmesh(bm_g, f"{lname}_anklet", m_gold, lp)
        bm_s = bmesh.new()
        add_ellipsoid(bm_s, (0, -0.068, -0.844), (0.042, 0.090, 0.012), 10, 5)
        finish_bmesh(bm_s, f"{lname}_sole", m_sole, lp)

    export_glb("krsna.glb")


# ---------------------------------------------------------------------------
# 3. SCULPTED INDIAN PEAFOWL (Seamless body/neck + 28 lush ocelli blades)
# ---------------------------------------------------------------------------

def build_peacock():
    reset_scene()
    m_blue = make_mat("mayura_blue", "#1242ac", 0.28, 0.38)
    m_teal = make_mat("mayura_teal", "#16827c", 0.34, 0.32)
    m_emerald = make_mat("mayura_emerald", "#208c50", 0.42, 0.24)
    m_bronze = make_mat("mayura_bronze", "#8c7640", 0.56, 0.22)
    m_gold = make_mat("mayura_gold", "#ebb840", 0.28, 0.52)
    m_white = make_mat("mayura_white", "#f2ede4", 0.62)
    m_beak = make_mat("mayura_beak", "#886e4e", 0.50)
    m_leg = make_mat("mayura_leg", "#a89074", 0.60)
    m_eye = make_mat("mayura_eye", "#100e14", 0.16)

    body = make_pivot("body_root", (0, 0, 0.44))
    bc = Clay()
    bc.tube([(0, 0.29, 0.05), (0, 0.14, 0.04), (0, -0.08, 0.00), (0, -0.25, 0.05)], [0.06, 0.13, 0.148, 0.105], seg=14)
    Vb, Fb = bc.melt(voxel=0.020, smooth_iters=8, target_faces=700)
    finish_arrays(Vb, Fb, "body_blue", m_blue, body)

    head = make_pivot("head", (0, -0.22, 0.06), body)
    nc = Clay()
    nc.tube([(0, 0, 0), (0, -0.06, 0.14), (0, -0.04, 0.28), (0, -0.06, 0.40)], [0.072, 0.052, 0.044, 0.048], seg=12)
    nc.ball((0, -0.095, 0.43), (0.054, 0.072, 0.056))
    Vn, Fn = nc.melt(voxel=0.014, smooth_iters=8, target_faces=500)
    finish_arrays(Vn, Fn, "neck_head", m_blue, head)

    bm_c = bmesh.new()
    for ang in (-0.36, -0.12, 0.12, 0.36):
        add_tube(bm_c, [((0, -0.05, 0.47), 0.005), ((math.sin(ang) * 0.062, -0.02, 0.565), 0.004)], segs=5)
        add_ellipsoid(bm_c, (math.sin(ang) * 0.068, -0.02, 0.578), (0.014, 0.010, 0.017), 6, 5)
    finish_bmesh(bm_c, "crest_kalagi", m_blue, head)

    bm_w = bmesh.new()
    bm_e = bmesh.new()
    for sx in (-1, 1):
        add_ellipsoid(bm_w, (sx * 0.047, -0.105, 0.43), (0.012, 0.028, 0.018), 6, 5)
        add_ellipsoid(bm_e, (sx * 0.053, -0.115, 0.435), (0.009, 0.011, 0.011), 6, 5)
    finish_bmesh(bm_w, "cheeks", m_white, head)
    finish_bmesh(bm_e, "eyes", m_eye, head)
    bm_b = bmesh.new()
    add_tube(bm_b, [((0, -0.14, 0.42), 0.022), ((0, -0.23, 0.405), 0.005)], segs=7)
    finish_bmesh(bm_b, "beak", m_beak, head)

    for sx, wname in ((-1, "wing_l"), (1, "wing_r")):
        wp = make_pivot(wname, (sx * 0.125, -0.04, 0.04), body)
        bm_wg = bmesh.new()
        add_ellipsoid(bm_wg, (sx * 0.025, 0.12, -0.01), (0.036, 0.22, 0.095), 12, 8, (0.12, 0, sx * -0.15))
        finish_bmesh(bm_wg, f"{wname}_mesh", m_bronze, wp)

    tail = make_pivot("tail", (0, 0.22, 0.06), body)
    bm_tr, bm_og, bm_ot, bm_ob = bmesh.new(), bmesh.new(), bmesh.new(), bmesh.new()
    for length, half_w, count in ((0.58, 0.40, 7), (0.98, 0.62, 9), (1.38, 0.80, 12)):
        for i in range(count):
            t = -1.0 + 2.0 * i / max(1, count - 1)
            x = t * half_w
            y = math.cos(t * 0.68) * length
            z = -0.10 * length + (1.0 - abs(t)) * 0.09
            add_ellipsoid(bm_tr, (x * 0.54, y * 0.54, z * 0.54), (0.068, length * 0.54, 0.014), 8, 4, (-0.10, 0, -t * 0.48))
            add_ellipsoid(bm_og, (x, y, z + 0.015), (0.058, 0.068, 0.014), 8, 5, (-0.10, 0, -t * 0.48))
            add_ellipsoid(bm_ot, (x, y, z + 0.022), (0.040, 0.046, 0.012), 8, 5, (-0.10, 0, -t * 0.48))
            add_ellipsoid(bm_ob, (x, y, z + 0.027), (0.022, 0.028, 0.010), 7, 4, (-0.10, 0, -t * 0.48))
    finish_bmesh(bm_tr, "train_emerald", m_emerald, tail)
    finish_bmesh(bm_og, "ocelli_gold", m_gold, tail)
    finish_bmesh(bm_ot, "ocelli_teal", m_teal, tail)
    finish_bmesh(bm_ob, "ocelli_blue", m_blue, tail)

    for sx, lname in ((-1, "leg_l"), (1, "leg_r")):
        lp = make_pivot(lname, (sx * 0.075, 0.0, 0.36))
        bm_l = bmesh.new()
        add_tube(bm_l, [((0, 0, 0), 0.022), ((0, 0.01, -0.18), 0.016), ((0, 0, -0.34), 0.014)], segs=6)
        for tang in (-0.45, 0.0, 0.45):
            add_tube(bm_l, [((0, 0, -0.345), 0.011), ((math.sin(tang) * 0.06, -math.cos(tang) * 0.075, -0.352), 0.008)], segs=5)
        finish_bmesh(bm_l, f"{lname}_mesh", m_leg, lp)

    export_glb("peacock.glb")


def main():
    build_bovine("cow.glb", is_calf=False)
    build_bovine("calf.glb", is_calf=True)
    build_krsna()
    build_peacock()


if __name__ == "__main__":
    main()
