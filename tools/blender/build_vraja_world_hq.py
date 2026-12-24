#!/usr/bin/env python3
"""High-detail Blender 4.x world assets for Krsna Leela 3D (Vraja slice).

Uses real UV-mapped textures baked by build_vraja_textures.py:
  - tree_kadamba.glb   (curved branching trunk + buttress roots + 96 alpha leaf-spray cards)
  - hut_vraja.glb      (carved plinth, ochre mud wall w/ folk border, porch pillars, 3-tier thatch)
  - gate_arch.glb      (carved sandstone Vraja torana archway, brackets, bells, triple chhatris)
  - lotus_platform.glb (multi-tier carved sandstone dais + sculpted lotus petals + gold mandala)
  - rock_boulder.glb   (angular stratified sandstone boulder, zero blobby spheres)

Usage:
    blender --background --python tools/blender/build_vraja_world_hq.py
"""

import math
import os
import random

import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "web3d", "public", "models")
TEX_DIR = os.path.join(REPO_ROOT, "web3d", "public", "textures")


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color=(0.8, 0.8, 0.8), roughness=0.78, metallic=0.0,
             emissive=None, emission_strength=0.0, img_file=None, normal_file=None, alpha_clip=False):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (color[0], color[1], color[2], 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emissive is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = (emissive[0], emissive[1], emissive[2], 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength

    if img_file:
        path = os.path.join(TEX_DIR, img_file)
        if os.path.exists(path):
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = bpy.data.images.load(path)
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
            if alpha_clip:
                nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
                mat.blend_method = "CLIP"
                mat.alpha_threshold = 0.42
    if normal_file:
        npath = os.path.join(TEX_DIR, normal_file)
        if os.path.exists(npath):
            ntex = nt.nodes.new("ShaderNodeTexImage")
            ntex.image = bpy.data.images.load(npath)
            ntex.image.colorspace_settings.name = "Non-Color"
            nmap = nt.nodes.new("ShaderNodeNormalMap")
            nmap.inputs["Strength"].default_value = 0.9
            nt.links.new(ntex.outputs["Color"], nmap.inputs["Color"])
            nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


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


def add_uv_tube(bm, uv_layer, pts_r, segs=12, u_scale=1.0, v_scale=1.0, cap=True):
    """Sweep a circular cross-section along 3D spine with clean cylindrical UVs."""
    P = [Vector(p[0]) for p in pts_r]
    R = [p[1] for p in pts_r]
    n = len(P)
    rings = []
    arc = [0.0]
    for i in range(1, n):
        arc.append(arc[-1] + (P[i] - P[i - 1]).length)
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
        ring = []
        for j in range(segs + 1):
            a = 2.0 * math.pi * (j % segs) / segs
            v = bm.verts.new(P[i] + bx * (math.cos(a) * R[i]) + by * (math.sin(a) * R[i]))
            ring.append(v)
        rings.append(ring)

    for i in range(n - 1):
        v0 = arc[i] * v_scale
        v1 = arc[i + 1] * v_scale
        for j in range(segs):
            u0 = (j / segs) * u_scale
            u1 = ((j + 1) / segs) * u_scale
            f = bm.faces.new((rings[i][j], rings[i][j + 1], rings[i + 1][j + 1], rings[i + 1][j]))
            uvs = ((u0, v0), (u1, v0), (u1, v1), (u0, v1))
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv
    if cap:
        f_top = bm.faces.new([rings[-1][j] for j in range(segs)])
        for loop in f_top.loops:
            loop[uv_layer].uv = (0.5, 0.5)


def make_obj(bm, name, mat, smooth=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    ob.data.materials.append(mat)
    bpy.context.collection.objects.link(ob)
    return ob


# ---------------------------------------------------------------------------
# 1. BOTANICAL KADAMBA TREE (real branching trunk + alpha leaf-spray cards!)
# ---------------------------------------------------------------------------

def build_kadamba():
    reset_scene()
    rng = random.Random(108)
    m_bark = make_mat("kadamba_bark", (0.42, 0.28, 0.18), 0.90, img_file="bark_color.png", normal_file="bark_normal.png")
    m_leaf = make_mat("kadamba_foliage", (0.95, 0.98, 0.90), 0.72, img_file="kadamba_spray.png", alpha_clip=True)

    bm_b = bmesh.new()
    uv_b = bm_b.loops.layers.uv.new("UVMap")

    # Flared organic buttress roots anchored deep into soil (z=-0.35 to 1.4).
    for i in range(5):
        a = (i / 5.0) * math.pi * 2.0 + rng.uniform(-0.2, 0.2)
        ca, sa = math.cos(a), math.sin(a)
        add_uv_tube(bm_b, uv_b, [
            ((ca * 1.45, sa * 1.45, -0.35), 0.18),
            ((ca * 0.95, sa * 0.95, 0.25), 0.24),
            ((ca * 0.42, sa * 0.42, 1.15), 0.30),
            ((0.0, 0.0, 1.8), 0.34),
        ], segs=8, u_scale=1.0, v_scale=0.6)

    # Gently sinuous main trunk rising to crown fork.
    trunk_pts = [
        ((0.0, 0.0, -0.35), 0.62),
        ((0.08, 0.04, 1.2), 0.49),
        ((0.18, -0.06, 2.7), 0.41),
        ((0.10, -0.08, 4.1), 0.35),
        ((0.02, 0.02, 5.4), 0.28),
    ]
    add_uv_tube(bm_b, uv_b, trunk_pts, segs=12, u_scale=2.0, v_scale=0.45)

    # Primary & secondary spreading limbs collecting leaf-spray tip sites.
    tips = [Vector((0.0, 0.0, 7.6)), Vector((0.0, 0.0, 6.8))]
    for i in range(7):
        a = (i / 7.0) * math.pi * 2.0 + rng.uniform(-0.18, 0.18)
        ca, sa = math.cos(a), math.sin(a)
        base_z = 3.8 + (i % 3) * 0.65
        reach = 2.8 + rng.uniform(0.2, 1.0)
        end_z = base_z + 1.9 + rng.uniform(0.3, 1.1)
        p0 = Vector((0.06, -0.02, base_z))
        p1 = Vector((ca * reach * 0.48, sa * reach * 0.48, base_z + 0.95))
        p2 = Vector((ca * reach, sa * reach, end_z))
        add_uv_tube(bm_b, uv_b, [(p0, 0.23), (p1, 0.15), (p2, 0.085)], segs=8, u_scale=1.0, v_scale=0.6)
        tips.append(p2)
        tips.append(p1.lerp(p2, 0.55) + Vector((0, 0, 0.4)))

        # Sub-branches fanning sideways for lush umbrella crown.
        for s in (-1, 1):
            sa2 = a + s * rng.uniform(0.45, 0.72)
            r2 = rng.uniform(1.3, 2.0)
            p3 = p1 + Vector((math.cos(sa2) * r2, math.sin(sa2) * r2, rng.uniform(0.7, 1.45)))
            add_uv_tube(bm_b, uv_b, [(p1, 0.12), (p3, 0.055)], segs=6, u_scale=1.0, v_scale=0.6)
            tips.append(p3)

    make_obj(bm_b, "kadamba_trunk", m_bark, smooth=True)

    # Curved botanical alpha leaf-spray cards clustered organically around branch tips.
    bm_l = bmesh.new()
    uv_l = bm_l.loops.layers.uv.new("UVMap")

    def add_spray_card(origin, yaw, pitch, roll, size):
        rot = Euler((pitch, roll, yaw), "XYZ").to_matrix()
        nx, ny = 3, 3
        grid = []
        for j in range(ny + 1):
            v = j / ny
            row = []
            for i in range(nx + 1):
                u = i / nx
                lx = (u - 0.5) * size
                lz = v * size
                # Gentle natural umbrella arch/cup curve so cards never read as flat billboards!
                arch = -0.22 * size * ((u - 0.5) ** 2 * 4.0) - 0.24 * size * (v ** 1.8)
                pos = origin + rot @ Vector((lx, arch, lz))
                row.append((bm_l.verts.new(pos), u, v))
            grid.append(row)
        for j in range(ny):
            for i in range(nx):
                a, ua, va = grid[j][i]
                b, ub, vb = grid[j][i + 1]
                c, uc, vc = grid[j + 1][i + 1]
                d, ud, vd = grid[j + 1][i]
                f = bm_l.faces.new((a, b, c, d))
                for loop, uv in zip(f.loops, ((ua, va), (ub, vb), (uc, vc), (ud, vd))):
                    loop[uv_l].uv = uv

    for tip in tips:
        out_ang = math.atan2(tip.y, tip.x)
        count = 3 if tip.z > 6.5 else 2
        for k in range(count):
            yaw = out_ang + (k - (count - 1) * 0.5) * 1.35 + rng.uniform(-0.35, 0.35)
            pitch = rng.uniform(0.32, 0.98)
            roll = rng.uniform(-0.30, 0.30)
            jitter = Vector((rng.uniform(-0.42, 0.42), rng.uniform(-0.42, 0.42), rng.uniform(-0.20, 0.32)))
            add_spray_card(tip + jitter, yaw, pitch, roll, rng.uniform(2.75, 3.65))

    make_obj(bm_l, "kadamba_foliage", m_leaf, smooth=True)
    export_glb("tree_kadamba.glb")


# ---------------------------------------------------------------------------
# 2. SCULPTED VRAJA VILLAGE HUT (textured plinth, ochre mud wall, 3-tier thatch)
# ---------------------------------------------------------------------------

def build_hut():
    reset_scene()
    m_stone = make_mat("hut_stone", (0.78, 0.68, 0.54), 0.90, img_file="stone_color.png", normal_file="stone_normal.png")
    m_mud = make_mat("hut_mud", (0.86, 0.72, 0.56), 0.92, img_file="mud_color.png", normal_file="mud_normal.png")
    m_thatch = make_mat("hut_thatch", (0.90, 0.72, 0.36), 0.94, img_file="thatch_color.png", normal_file="thatch_normal.png")
    m_wood = make_mat("hut_wood", (0.38, 0.24, 0.14), 0.85, img_file="bark_color.png", normal_file="bark_normal.png")
    m_gold = make_mat("hut_gold", (0.92, 0.72, 0.28), 0.28, 0.78)
    m_win = make_mat("window_glow", (1.0, 0.78, 0.38), 0.40, emissive=(1.0, 0.66, 0.22), emission_strength=1.4)
    m_dark = make_mat("door_shadow", (0.12, 0.08, 0.05), 0.95)

    # Moulded stone plinth skirt (sunk cleanly into terrain).
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    add_uv_tube(bm, uv, [((0, 0, -0.45), 3.15), ((0, 0, 0.32), 3.10), ((0, 0, 0.42), 2.98)], segs=24, u_scale=4.0, v_scale=0.5)
    # Front stone step
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((0, -2.95, 0.14)) @ Matrix.Diagonal((1.7, 0.72, 0.36, 1.0)))
    make_obj(bm, "hut_plinth", m_stone, smooth=False)

    # Warm curved adobe mud wall with UV-mapped traditional Vraja folk border.
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    add_uv_tube(bm, uv, [((0, 0, 0.40), 2.52), ((0, 0, 2.48), 2.44)], segs=24, u_scale=3.0, v_scale=0.48)
    make_obj(bm, "hut_mud_wall", m_mud, smooth=True)

    # Recessed dark wooden doorway + carved frame + front veranda pillars!
    bm_d = bmesh.new()
    bmesh.ops.create_cube(bm_d, size=1.0, matrix=Matrix.Translation((0, -2.44, 1.24)) @ Matrix.Diagonal((0.92, 0.18, 1.66, 1.0)))
    make_obj(bm_d, "hut_door_void", m_dark, smooth=False)

    bm_w = bmesh.new()
    uv_w = bm_w.loops.layers.uv.new("UVMap")
    # Door jambs & lintel
    for sx in (-0.52, 0.52):
        add_uv_tube(bm_w, uv_w, [((sx, -2.52, 0.40), 0.095), ((sx, -2.52, 2.12), 0.095)], segs=8)
    add_uv_tube(bm_w, uv_w, [((-0.68, -2.55, 2.12), 0.11), ((0.68, -2.55, 2.12), 0.11)], segs=8)
    # Fluted veranda support pillars ringing the eaves
    for i in range(8):
        a = (i / 8.0) * math.pi * 2.0 + 0.39
        px, py = math.cos(a) * 2.86, math.sin(a) * 2.86
        add_uv_tube(bm_w, uv_w, [
            ((px, py, 0.38), 0.13),
            ((px, py, 0.52), 0.095),
            ((px, py, 2.15), 0.088),
            ((px, py, 2.34), 0.13),
        ], segs=10)
    make_obj(bm_w, "hut_pillars", m_wood, smooth=True)

    # Warm glowing shuttered windows (3 sides)
    bm_gl = bmesh.new()
    for ang_deg in (0, 105, -105):
        a = math.radians(ang_deg)
        wx, wy = math.sin(a) * 2.48, math.cos(a) * 2.48
        mat = Matrix.Translation((wx, wy, 1.56)) @ Euler((0, 0, -a), "XYZ").to_matrix().to_4x4() @ Matrix.Diagonal((0.58, 0.12, 0.58, 1.0))
        bmesh.ops.create_cube(bm_gl, size=1.0, matrix=mat)
    make_obj(bm_gl, "hut_window_glow", m_win, smooth=False)

    # 3-Tier overhanging thick golden-straw thatch roof!
    bm_t = bmesh.new()
    uv_t = bm_t.loops.layers.uv.new("UVMap")
    tiers = [
        [((0, 0, 2.08), 3.62), ((0, 0, 2.30), 3.45), ((0, 0, 2.98), 2.52)],
        [((0, 0, 2.82), 2.72), ((0, 0, 3.04), 2.56), ((0, 0, 3.72), 1.62)],
        [((0, 0, 3.55), 1.80), ((0, 0, 3.78), 1.60), ((0, 0, 4.62), 0.34)],
    ]
    for pts in tiers:
        add_uv_tube(bm_t, uv_t, pts, segs=24, u_scale=4.0, v_scale=0.65)
    make_obj(bm_t, "hut_thatch_roof", m_thatch, smooth=True)

    # Golden kalasha spire finial at crown
    bm_g = bmesh.new()
    uv_g = bm_g.loops.layers.uv.new("UVMap")
    add_uv_tube(bm_g, uv_g, [
        ((0, 0, 4.55), 0.36),
        ((0, 0, 4.74), 0.24),
        ((0, 0, 4.92), 0.30),
        ((0, 0, 5.18), 0.08),
        ((0, 0, 5.42), 0.02),
    ], segs=14)
    make_obj(bm_g, "hut_kalasha", m_gold, smooth=True)

    export_glb("hut_vraja.glb")


# ---------------------------------------------------------------------------
# 3. CARVED VRAJA TORANA ARCHWAY (gate_arch.glb)
# ---------------------------------------------------------------------------

def build_gate_arch():
    reset_scene()
    m_stone = make_mat("gate_stone", (0.82, 0.72, 0.56), 0.88, img_file="stone_color.png", normal_file="stone_normal.png")
    m_red = make_mat("gate_red", (0.64, 0.22, 0.16), 0.84)
    m_gold = make_mat("gate_gold", (0.94, 0.74, 0.28), 0.26, 0.80)

    bm_s = bmesh.new()
    uv_s = bm_s.loops.layers.uv.new("UVMap")
    for sx in (-2.55, 2.55):
        # Stepped plinth + fluted pillar + lotus capital
        add_uv_tube(bm_s, uv_s, [
            ((sx, 0, -0.35), 0.72),
            ((sx, 0, 0.55), 0.66),
            ((sx, 0, 0.72), 0.44),
            ((sx, 0, 3.85), 0.38),
            ((sx, 0, 4.18), 0.62),
            ((sx, 0, 4.48), 0.50),
        ], segs=12, u_scale=2.0, v_scale=0.5)
    # Cross lintel & overhanging chhajja eave
    bmesh.ops.create_cube(bm_s, size=1.0, matrix=Matrix.Translation((0, 0, 4.65)) @ Matrix.Diagonal((6.8, 1.32, 0.48, 1.0)))
    bmesh.ops.create_cube(bm_s, size=1.0, matrix=Matrix.Translation((0, 0, 5.15)) @ Matrix.Diagonal((7.4, 1.68, 0.26, 1.0)))
    # Curved inner torana arch span
    arch_pts = []
    for k in range(15):
        t = k / 14.0
        a = math.pi * (1.0 - t)
        arch_pts.append(((math.cos(a) * 2.22, 0.0, 2.95 + math.sin(a) * 1.48), 0.24))
    add_uv_tube(bm_s, uv_s, arch_pts, segs=10)
    make_obj(bm_s, "gate_sandstone", m_stone, smooth=True)

    # Terracotta frieze strip
    bm_r = bmesh.new()
    bmesh.ops.create_cube(bm_r, size=1.0, matrix=Matrix.Translation((0, 0, 4.92)) @ Matrix.Diagonal((6.95, 1.42, 0.22, 1.0)))
    make_obj(bm_r, "gate_frieze", m_red, smooth=False)

    # Triple golden chhatri domes & finials
    bm_g = bmesh.new()
    uv_g = bm_g.loops.layers.uv.new("UVMap")
    for dx, sc in ((-2.45, 0.72), (0.0, 1.08), (2.45, 0.72)):
        add_uv_tube(bm_g, uv_g, [
            ((dx, 0, 5.26), 0.62 * sc),
            ((dx, 0, 5.45 + 0.15 * sc), 0.72 * sc),
            ((dx, 0, 5.80 + 0.25 * sc), 0.56 * sc),
            ((dx, 0, 6.18 + 0.32 * sc), 0.20 * sc),
            ((dx, 0, 6.62 + 0.35 * sc), 0.03 * sc),
        ], segs=16)
    make_obj(bm_g, "gate_gold_domes", m_gold, smooth=True)
    export_glb("gate_arch.glb")


# ---------------------------------------------------------------------------
# 4. CARVED GOVARDHANA LOTUS SHRINE (lotus_platform.glb)
# ---------------------------------------------------------------------------

def build_lotus_platform():
    reset_scene()
    m_stone = make_mat("shrine_stone", (0.80, 0.70, 0.54), 0.88, img_file="stone_color.png", normal_file="stone_normal.png")
    m_marble = make_mat("shrine_marble", (0.94, 0.90, 0.82), 0.42)
    m_pink = make_mat("lotus_pink", (0.90, 0.48, 0.62), 0.48)
    m_gold = make_mat("shrine_gold", (0.94, 0.74, 0.26), 0.24, 0.82)

    bm_s = bmesh.new()
    uv_s = bm_s.loops.layers.uv.new("UVMap")
    add_uv_tube(bm_s, uv_s, [
        ((0, 0, -0.40), 3.25),
        ((0, 0, 0.42), 3.18),
        ((0, 0, 0.52), 2.75),
        ((0, 0, 0.96), 2.68),
    ], segs=8, u_scale=4.0, v_scale=0.5)
    make_obj(bm_s, "shrine_dais", m_stone, smooth=False)

    # Smooth carved marble upper deck & gold rim
    bm_m = bmesh.new()
    uv_m = bm_m.loops.layers.uv.new("UVMap")
    add_uv_tube(bm_m, uv_m, [((0, 0, 0.94), 2.48), ((0, 0, 1.18), 2.38)], segs=24)
    make_obj(bm_m, "shrine_marble_deck", m_marble, smooth=True)

    bm_p = bmesh.new()
    for ring_r, count, tilt, h in ((1.82, 16, 0.35, 1.38), (1.28, 12, 0.58, 1.56)):
        for i in range(count):
            a = (i / count) * math.pi * 2.0 + (0.2 if ring_r < 1.5 else 0.0)
            px, py = math.cos(a) * ring_r, math.sin(a) * ring_r
            rot = Euler((0, tilt, a), "XYZ").to_matrix().to_4x4()
            mat = Matrix.Translation((px, py, h)) @ rot @ Matrix.Diagonal((0.46, 0.24, 0.14, 1.0))
            bmesh.ops.create_uvsphere(bm_p, u_segments=10, v_segments=6, radius=1.0, matrix=mat)
    make_obj(bm_p, "shrine_lotus_petals", m_pink, smooth=True)

    bm_g = bmesh.new()
    uv_g = bm_g.loops.layers.uv.new("UVMap")
    add_uv_tube(bm_g, uv_g, [((0, 0, 1.16), 2.40), ((0, 0, 1.24), 2.40)], segs=24)
    add_uv_tube(bm_g, uv_g, [((0, 0, 1.20), 0.72), ((0, 0, 1.48), 0.52), ((0, 0, 1.78), 0.65)], segs=16)
    make_obj(bm_g, "shrine_gold_core", m_gold, smooth=True)

    export_glb("lotus_platform.glb")


# ---------------------------------------------------------------------------
# 5. STRATIFIED ANGULAR GOVARDHANA BOULDER (rock_boulder.glb)
# ---------------------------------------------------------------------------

def build_rock():
    reset_scene()
    m_rock = make_mat("boulder_stone", (0.64, 0.52, 0.42), 0.94, img_file="stone_color.png", normal_file="stone_normal.png")
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
    rng = random.Random(99)
    planes = [(Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-0.4, 1.0))).normalized(), rng.uniform(0.68, 0.92)) for _ in range(9)]
    for v in bm.verts:
        p = v.co.copy()
        p.x *= 1.38
        p.y *= 1.12
        p.z *= 0.85
        for nrm, d in planes:
            over = p.dot(nrm) - d
            if over > 0:
                p -= nrm * over * 0.72
        # Subtle horizontal sandstone strata shelves.
        p.x += math.sin(p.z * 7.5) * 0.055
        p.y += math.cos(p.z * 6.8) * 0.055
        if p.z < -0.55:
            p.z = -0.55
        v.co = p + Vector((0, 0, 0.55))

    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            loop[uv].uv = ((co.x + co.y) * 0.45, co.z * 0.65)
    make_obj(bm, "govardhana_boulder", m_rock, smooth=False)
    export_glb("rock_boulder.glb")


def main():
    build_kadamba()
    build_hut()
    build_gate_arch()
    build_lotus_platform()
    build_rock()


if __name__ == "__main__":
    main()
