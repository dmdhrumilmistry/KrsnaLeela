#!/usr/bin/env python3
"""Generate articulated stylized 3D cast models for Krsna Leela Web3D (Vraja slice).

Usage:
    blender --background --python tools/blender/build_vraja_cast.py

Exports Y-up glTF binary (.glb) models into web3d/public/models/:
  - krsna.glb   (facing +Z in glTF, named pivot groups for animation)
  - cow.glb     (realistic Gir/Zebu silhouette, articulated head/tail/legs)
  - calf.glb    (compact Gir calf, articulated head/tail/legs)
  - peacock.glb (Indian blue peafowl, fan-able ocelli train & wings)

All characters are built facing -Y in Blender so the glTF Y-up exporter maps
their front to +Z in Three.js. Height origin is grounded at Z=0 (Y=0 in glTF).
"""

import math
import os
import sys

import bpy
import bmesh
from mathutils import Matrix, Vector, Euler

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "web3d", "public", "models")


def hex_rgb(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0)


def lerp_rgb(a, b, t):
    t = max(0.0, min(1.0, t))
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)


def mul_rgb(c, f):
    return (max(0.0, min(1.0, c[0] * f)), max(0.0, min(1.0, c[1] * f)), max(0.0, min(1.0, c[2] * f)))


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color_rgb, roughness=0.72, metallic=0.0, emissive_rgb=None, emissive_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (color_rgb[0], color_rgb[1], color_rgb[2], 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emissive_rgb is not None and emissive_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = (emissive_rgb[0], emissive_rgb[1], emissive_rgb[2], 1.0)
        bsdf.inputs["Emission Strength"].default_value = emissive_strength
    return mat


def make_pivot(name, location=(0, 0, 0), parent=None):
    empty = bpy.data.objects.new(name, None)
    empty.location = Vector(location)
    bpy.context.collection.objects.link(empty)
    if parent is not None:
        empty.parent = parent
    return empty


def finish_mesh(bm, name, mat, parent=None, location=(0, 0, 0), smooth=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def add_ellipsoid(bm, center, radii, segs=12, rings=8, rot=(0, 0, 0)):
    mat = Matrix.Translation(Vector(center)) @ Euler(rot, 'XYZ').to_matrix().to_4x4() @ Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=mat)


def add_loft(bm, profiles, segs=12, cap_start=True, cap_end=True, axis='Z'):
    """Build a smooth lofted tube through a list of (center_xyz, r1, r2, rot_euler_or_None)."""
    rings = []
    for p in profiles:
        c = Vector(p[0])
        rx, ry = p[1], p[2]
        rot = Euler(p[3], 'XYZ').to_matrix() if len(p) > 3 and p[3] is not None else Matrix.Identity(3)
        ring = []
        for i in range(segs):
            a = 2.0 * math.pi * i / segs
            if axis == 'Y':
                local = Vector((math.cos(a) * rx, 0.0, math.sin(a) * ry))
            else:
                local = Vector((math.cos(a) * rx, math.sin(a) * ry, 0.0))
            v = bm.verts.new(c + rot @ local)
            ring.append(v)
        rings.append(ring)

    for r0, r1 in zip(rings, rings[1:]):
        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))

    if cap_start and len(rings[0]) >= 3:
        bm.faces.new(list(reversed(rings[0])))
    if cap_end and len(rings[-1]) >= 3:
        bm.faces.new(rings[-1])


def add_tube_along(bm, points_radii, segs=10, cap_start=True, cap_end=True):
    """Sweep a circular cross-section along 3D spine points [(Vector, radius), ...]."""
    rings = []
    n = len(points_radii)
    for idx, (pt, r) in enumerate(points_radii):
        p = Vector(pt)
        if idx == 0:
            tang = (Vector(points_radii[1][0]) - p).normalized()
        elif idx == n - 1:
            tang = (p - Vector(points_radii[idx - 1][0])).normalized()
        else:
            tang = (Vector(points_radii[idx + 1][0]) - Vector(points_radii[idx - 1][0])).normalized()
        if tang.length < 1e-6:
            tang = Vector((0, 0, 1))
        up = Vector((0, 0, 1)) if abs(tang.z) < 0.9 else Vector((1, 0, 0))
        bx = up.cross(tang).normalized()
        by = tang.cross(bx).normalized()
        ring = []
        for i in range(segs):
            a = 2.0 * math.pi * i / segs
            ring.append(bm.verts.new(p + bx * (math.cos(a) * r) + by * (math.sin(a) * r)))
        rings.append(ring)

    for r0, r1 in zip(rings, rings[1:]):
        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))

    if cap_start:
        bm.faces.new(list(reversed(rings[0])))
    if cap_end:
        bm.faces.new(rings[-1])


def export_glb(filename):
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        export_yup=True,
        export_apply=False,
        export_materials='EXPORT',
        export_lights=False,
        export_cameras=False,
        export_normals=True,
        export_texcoords=True,
    )
    size_kb = os.path.getsize(path) / 1024.0
    print(f"EXPORTED {filename}: {size_kb:.1f} KB")


# ---------------------------------------------------------------------------
# 1. KRSNA (stylized young cowherd prince, ~1.72m tall, facing -Y in Blender)
# ---------------------------------------------------------------------------

def build_krsna():
    reset_scene()
    m_skin = make_mat("krsna_skin", hex_rgb("#3e649c"), roughness=0.58)
    m_skin_dk = make_mat("krsna_lip", hex_rgb("#a8485a"), roughness=0.55)
    m_dhoti = make_mat("pitambara", hex_rgb("#e8b02e"), roughness=0.62)
    m_dhoti_dk = make_mat("pitambara_trim", hex_rgb("#b86b18"), roughness=0.55)
    m_sash = make_mat("silk_sash", hex_rgb("#d45c2c"), roughness=0.58)
    m_gold = make_mat("ornament_gold", hex_rgb("#ecc04e"), roughness=0.28, metallic=0.72)
    m_hair = make_mat("hair_dark", hex_rgb("#1c1c28"), roughness=0.72)
    m_eye_w = make_mat("eye_white", hex_rgb("#f5f0e6"), roughness=0.35)
    m_eye_b = make_mat("eye_iris", hex_rgb("#14121d"), roughness=0.25)
    m_tilak = make_mat("tilak_sandal", hex_rgb("#f4e2a6"), roughness=0.65)
    m_bamboo = make_mat("bansuri_wood", hex_rgb("#c8984c"), roughness=0.42)
    m_p_teal = make_mat("peacock_teal", hex_rgb("#1e8c86"), roughness=0.40, metallic=0.25)
    m_p_blue = make_mat("peacock_blue", hex_rgb("#244ca8"), roughness=0.35, metallic=0.35)
    m_p_gold = make_mat("peacock_gold", hex_rgb("#dca83a"), roughness=0.35, metallic=0.45)
    m_f_white = make_mat("garland_white", hex_rgb("#f7efe0"), roughness=0.65)
    m_f_pink = make_mat("garland_pink", hex_rgb("#e87c9a"), roughness=0.65)
    m_f_marigold = make_mat("garland_marigold", hex_rgb("#f09428"), roughness=0.65)
    m_sole = make_mat("alta_sole", hex_rgb("#c85258"), roughness=0.65)

    root = make_pivot("body_root", (0, 0, 0.92))

    # Torso: athletic slender youth tapered from broad shoulders to slim waist
    bm = bmesh.new()
    add_loft(bm, [
        ((0, 0, -0.04), 0.145, 0.105),
        ((0, 0, 0.08), 0.130, 0.095),
        ((0, 0, 0.24), 0.160, 0.112),
        ((0, 0, 0.36), 0.185, 0.116),
        ((0, 0, 0.43), 0.140, 0.092),
        ((0, 0, 0.47), 0.068, 0.064),
    ], segs=14)
    # Soft chest definition and shoulders
    add_ellipsoid(bm, (-0.175, 0.0, 0.355), (0.068, 0.072, 0.068), 10, 7)
    add_ellipsoid(bm, (0.175, 0.0, 0.355), (0.068, 0.072, 0.068), 10, 7)
    # Neck
    add_loft(bm, [
        ((0, 0, 0.44), 0.062, 0.058),
        ((0, -0.005, 0.52), 0.054, 0.052),
    ], segs=10)
    finish_mesh(bm, "torso_skin", m_skin, root)

    # Pitambara (golden silk dhoti) wrap + central front pleat drape
    bm = bmesh.new()
    add_loft(bm, [
        ((0, 0, -0.34), 0.205, 0.145),
        ((0, 0, -0.18), 0.195, 0.140),
        ((0, 0, -0.04), 0.170, 0.125),
        ((0, 0, 0.04), 0.146, 0.108),
    ], segs=16)
    # Pleated front panel
    add_loft(bm, [
        ((0, -0.145, -0.44), 0.058, 0.025),
        ((0, -0.132, -0.24), 0.070, 0.032),
        ((0, -0.118, -0.04), 0.062, 0.028),
    ], segs=8)
    finish_mesh(bm, "dhoti_main", m_dhoti, root)

    # Crimson-gold waistband and border trim
    bm = bmesh.new()
    add_loft(bm, [
        ((0, 0, -0.005), 0.156, 0.118),
        ((0, 0, 0.055), 0.150, 0.112),
    ], segs=16)
    # Lower hem stripe
    add_loft(bm, [
        ((0, 0, -0.345), 0.208, 0.148),
        ((0, 0, -0.305), 0.204, 0.145),
    ], segs=16)
    finish_mesh(bm, "dhoti_trim", m_sash, root)

    # Golden waist belt (mekhala) + buckle
    bm = bmesh.new()
    add_loft(bm, [
        ((0, 0, 0.012), 0.160, 0.122),
        ((0, 0, 0.038), 0.158, 0.120),
    ], segs=16)
    add_ellipsoid(bm, (0, -0.126, 0.025), (0.042, 0.020, 0.032), 10, 6)
    finish_mesh(bm, "waist_belt", m_gold, root)

    # Fluttering side sashes (uttarīya ends)
    for side, sname in ((-1, "sash_l"), (1, "sash_r")):
        sp = make_pivot(sname, (side * 0.16, 0.0, 0.01), root)
        bm = bmesh.new()
        add_loft(bm, [
            ((0, 0, 0), 0.036, 0.012),
            ((side * 0.045, 0.025, -0.18), 0.046, 0.012),
            ((side * 0.075, 0.040, -0.38), 0.058, 0.010),
        ], segs=8)
        finish_mesh(bm, f"{sname}_mesh", m_sash, sp)

    # Draped upper silk shawl (uttariya) over shoulders
    bm = bmesh.new()
    pts_shawl = [
        ((-0.20, -0.02, 0.36), 0.028),
        ((-0.14, 0.11, 0.38), 0.026),
        ((0.0, 0.135, 0.36), 0.026),
        ((0.14, 0.11, 0.38), 0.026),
        ((0.20, -0.02, 0.36), 0.028),
    ]
    add_tube_along(bm, pts_shawl, segs=8)
    finish_mesh(bm, "uttariya_back", m_sash, root)

    # Vanamala garland sweeping down across chest to knees
    garland_mats = [m_f_white, m_f_pink, m_f_marigold]
    garland_bms = [bmesh.new(), bmesh.new(), bmesh.new()]
    g_pts = []
    for k in range(25):
        t = k / 24.0
        a = -math.pi * 0.5 + t * math.pi * 2.0
        # Hang around neck on back, drop deeply in front
        x = math.sin(a) * 0.145
        if math.cos(a) > 0:  # front
            y = -0.125 - math.pow(math.cos(a), 0.8) * 0.035
            z = 0.40 - math.pow(math.cos(a), 0.7) * 0.52
        else:
            y = 0.105 * abs(math.cos(a)) + 0.04
            z = 0.40 + abs(math.cos(a)) * 0.05
        g_pts.append((x, y, z))
    for i, pt in enumerate(g_pts):
        add_ellipsoid(garland_bms[i % 3], pt, (0.026, 0.024, 0.024), 7, 5)
    for idx, gbm in enumerate(garland_bms):
        finish_mesh(gbm, f"vanamala_{idx}", garland_mats[idx], root)

    # Golden necklace & Kaustubha gem
    bm = bmesh.new()
    n_pts = []
    for k in range(13):
        a = -0.75 * math.pi + k * (1.5 * math.pi / 12.0)
        n_pts.append(((math.sin(a) * 0.095, -math.cos(a) * 0.092 - 0.01, 0.40 - max(0, math.cos(a)) * 0.045), 0.014))
    add_tube_along(bm, n_pts, segs=7)
    add_ellipsoid(bm, (0, -0.108, 0.34), (0.024, 0.016, 0.028), 8, 6)
    finish_mesh(bm, "necklace_gold", m_gold, root)

    # Head pivot
    head = make_pivot("head", (0, 0, 0.51), root)
    bm = bmesh.new()
    add_ellipsoid(bm, (0, -0.01, 0.125), (0.118, 0.128, 0.132), 14, 10)
    # Soft cheeks & chin
    add_ellipsoid(bm, (0, -0.055, 0.068), (0.068, 0.072, 0.062), 10, 7)
    # Nose bridge
    add_ellipsoid(bm, (0, -0.128, 0.110), (0.019, 0.028, 0.026), 8, 6)
    # Ears
    for s in (-1, 1):
        add_ellipsoid(bm, (s * 0.118, 0.005, 0.118), (0.018, 0.026, 0.036), 8, 6)
    finish_mesh(bm, "head_skin", m_skin, head)

    # Expressive lotus eyes
    bm_ew = bmesh.new()
    bm_eb = bmesh.new()
    for s in (-1, 1):
        add_ellipsoid(bm_ew, (s * 0.044, -0.118, 0.130), (0.024, 0.012, 0.014), 8, 6, (0, s * -0.22, 0))
        add_ellipsoid(bm_eb, (s * 0.044, -0.126, 0.130), (0.012, 0.008, 0.012), 8, 6)
    finish_mesh(bm_ew, "eyes_white", m_eye_w, head)
    finish_mesh(bm_eb, "eyes_iris", m_eye_b, head)

    # Tilaka mark on forehead & gentle smile
    bm = bmesh.new()
    add_ellipsoid(bm, (0, -0.126, 0.168), (0.010, 0.007, 0.024), 6, 5)
    add_ellipsoid(bm, (-0.012, -0.124, 0.175), (0.006, 0.006, 0.018), 6, 5, (0, 0.25, 0))
    add_ellipsoid(bm, (0.012, -0.124, 0.175), (0.006, 0.006, 0.018), 6, 5, (0, -0.25, 0))
    finish_mesh(bm, "tilaka", m_tilak, head)

    bm = bmesh.new()
    add_ellipsoid(bm, (0, -0.117, 0.072), (0.026, 0.010, 0.009), 8, 5)
    finish_mesh(bm, "lips", m_skin_dk, head)

    # Curling dark hair framing head & topknot
    bm = bmesh.new()
    add_ellipsoid(bm, (0, 0.024, 0.155), (0.128, 0.130, 0.116), 12, 8)
    for ang_deg in (-135, -100, -65, -35, 35, 65, 100, 135, 180):
        a = math.radians(ang_deg)
        cx = math.sin(a) * 0.118
        cy = math.cos(a) * 0.112 + 0.01
        cz = 0.078 if abs(ang_deg) > 90 else 0.110
        add_ellipsoid(bm, (cx, cy, cz), (0.038, 0.036, 0.048), 7, 5)
    finish_mesh(bm, "hair_curls", m_hair, head)

    # Golden Mukuta crown + earrings + peacock feather
    bm = bmesh.new()
    add_loft(bm, [
        ((0, 0.005, 0.205), 0.118, 0.122),
        ((0, 0.005, 0.255), 0.100, 0.105),
        ((0, 0.005, 0.305), 0.068, 0.070),
        ((0, 0.005, 0.365), 0.022, 0.022),
    ], segs=12)
    add_ellipsoid(bm, (0, 0.005, 0.382), (0.026, 0.026, 0.028), 8, 6)
    # Front crest medallion
    add_ellipsoid(bm, (0, -0.112, 0.225), (0.030, 0.015, 0.032), 8, 6)
    # Makara golden earrings
    for s in (-1, 1):
        add_ellipsoid(bm, (s * 0.128, -0.005, 0.068), (0.014, 0.028, 0.028), 8, 6)
    finish_mesh(bm, "crown_gold", m_gold, head)

    # Peacock feather (mor-pankh) angled gracefully off right-top of crown
    bm_st = bmesh.new()
    add_tube_along(bm_st, [
        ((0.03, -0.01, 0.27), 0.007),
        ((0.09, 0.01, 0.37), 0.006),
        ((0.15, 0.03, 0.48), 0.004),
    ], segs=6)
    finish_mesh(bm_st, "feather_stem", m_p_gold, head)
    bm_ft = bmesh.new()
    add_ellipsoid(bm_ft, (0.16, 0.03, 0.495), (0.056, 0.014, 0.088), 10, 7, (0.1, 0.38, -0.18))
    finish_mesh(bm_ft, "feather_teal", m_p_teal, head)
    bm_fb = bmesh.new()
    add_ellipsoid(bm_fb, (0.16, 0.018, 0.502), (0.028, 0.010, 0.042), 8, 6, (0.1, 0.38, -0.18))
    finish_mesh(bm_fb, "feather_eye", m_p_blue, head)

    # Arms with separate shoulder pivots
    for side, aname in ((-1, "arm_l"), (1, "arm_r")):
        ap = make_pivot(aname, (side * 0.195, 0.0, 0.355), root)
        bm = bmesh.new()
        add_tube_along(bm, [
            ((0, 0, 0), 0.052),
            ((side * 0.035, -0.01, -0.16), 0.044),
            ((side * 0.055, -0.025, -0.30), 0.038),
            ((side * 0.068, -0.040, -0.46), 0.033),
        ], segs=10)
        # Hand
        add_ellipsoid(bm, (side * 0.072, -0.045, -0.505), (0.032, 0.026, 0.042), 8, 6)
        finish_mesh(bm, f"{aname}_skin", m_skin, ap)
        # Armlet (keyura) & bracelet (kankana)
        bm_g = bmesh.new()
        add_ellipsoid(bm_g, (side * 0.024, -0.005, -0.11), (0.050, 0.050, 0.018), 8, 5)
        add_ellipsoid(bm_g, (side * 0.065, -0.038, -0.45), (0.038, 0.038, 0.016), 8, 5)
        finish_mesh(bm_g, f"{aname}_gold", m_gold, ap)

    # Flute (bansuri) attached to root (Three.js positions it smoothly at hands during flute play or waist sash)
    flute = make_pivot("flute", (0.14, -0.14, 0.06), root)
    bm = bmesh.new()
    add_tube_along(bm, [
        ((-0.24, 0, 0), 0.012),
        ((0.0, 0, 0), 0.013),
        ((0.24, 0, 0), 0.012),
    ], segs=8)
    finish_mesh(bm, "flute_bamboo", m_bamboo, flute)
    bm_fg = bmesh.new()
    for fx in (-0.21, -0.05, 0.21):
        add_ellipsoid(bm_fg, (fx, 0, 0), (0.012, 0.016, 0.016), 8, 5)
    finish_mesh(bm_fg, "flute_rings", m_gold, flute)

    # Legs with hip pivots grounded at Z=0
    for side, lname in ((-1, "leg_l"), (1, "leg_r")):
        lp = make_pivot(lname, (side * 0.095, 0.0, 0.86))
        bm = bmesh.new()
        add_tube_along(bm, [
            ((0, 0, 0), 0.072),
            ((0, -0.01, -0.22), 0.062),
            ((0, 0.005, -0.42), 0.050),
            ((0, 0.015, -0.62), 0.044),
            ((0, 0.0, -0.78), 0.036),
        ], segs=10)
        # Foot pointing -Y
        add_ellipsoid(bm, (0, -0.065, -0.822), (0.044, 0.092, 0.032), 10, 6)
        finish_mesh(bm, f"{lname}_skin", m_skin, lp)
        # Dhoti upper leg wrap
        bm_d = bmesh.new()
        add_loft(bm_d, [
            ((0, 0, -0.36), 0.088, 0.088),
            ((0, 0, -0.16), 0.096, 0.094),
            ((0, 0, 0.02), 0.092, 0.092),
        ], segs=10)
        finish_mesh(bm_d, f"{lname}_dhoti", m_dhoti, lp)
        # Golden anklet (nupura) & red alta edge
        bm_g = bmesh.new()
        add_ellipsoid(bm_g, (0, 0.0, -0.78), (0.043, 0.043, 0.016), 8, 5)
        finish_mesh(bm_g, f"{lname}_anklet", m_gold, lp)
        bm_s = bmesh.new()
        add_ellipsoid(bm_s, (0, -0.065, -0.844), (0.041, 0.088, 0.012), 8, 4)
        finish_mesh(bm_s, f"{lname}_sole", m_sole, lp)

    export_glb("krsna.glb")


# ---------------------------------------------------------------------------
# 2. GIR / ZEBU COW & CALF (facing -Y in Blender -> +Z in glTF)
# ---------------------------------------------------------------------------

def build_bovine(filename, is_calf=False):
    reset_scene()
    scale = 0.56 if is_calf else 1.0
    coat = hex_rgb("#f0dfc4") if not is_calf else hex_rgb("#e8caa2")
    coat_dk = hex_rgb("#b87c52") if not is_calf else hex_rgb("#c48858")
    m_coat = make_mat("bovine_coat", coat, roughness=0.80)
    m_patch = make_mat("bovine_patch", coat_dk, roughness=0.82)
    m_muzzle = make_mat("bovine_muzzle", hex_rgb("#5c443c"), roughness=0.58)
    m_horn = make_mat("bovine_horn", hex_rgb("#3e352d"), roughness=0.45)
    m_hoof = make_mat("bovine_hoof", hex_rgb("#2e2620"), roughness=0.55)
    m_udder = make_mat("bovine_udder", hex_rgb("#dba09a"), roughness=0.72)
    m_eye = make_mat("bovine_eye", hex_rgb("#16110e"), roughness=0.22)
    m_bell = make_mat("cowbell_gold", hex_rgb("#e0aa3e"), roughness=0.32, metallic=0.68)
    m_collar = make_mat("collar_red", hex_rgb("#b8342e"), roughness=0.72)

    body_z = 0.96 * scale
    body = make_pivot("body_root", (0, 0, body_z))

    # Realistic Gir/Zebu barrel torso (higher front withers, gently dipped back, raised croup)
    bm = bmesh.new()
    if is_calf:
        spine = [
            ((0, 0.72 * scale, 0.04 * scale), 0.14 * scale, 0.15 * scale),
            ((0, 0.42 * scale, 0.05 * scale), 0.24 * scale, 0.26 * scale),
            ((0, 0.05 * scale, 0.01 * scale), 0.28 * scale, 0.29 * scale),
            ((0, -0.35 * scale, 0.04 * scale), 0.27 * scale, 0.30 * scale),
            ((0, -0.62 * scale, 0.02 * scale), 0.18 * scale, 0.20 * scale),
        ]
    else:
        spine = [
            ((0, 0.88 * scale, 0.06 * scale), 0.16 * scale, 0.17 * scale),
            ((0, 0.54 * scale, 0.08 * scale), 0.31 * scale, 0.32 * scale),
            ((0, 0.08 * scale, 0.00 * scale), 0.37 * scale, 0.38 * scale),
            ((0, -0.44 * scale, 0.05 * scale), 0.34 * scale, 0.39 * scale),
            ((0, -0.76 * scale, 0.04 * scale), 0.22 * scale, 0.25 * scale),
        ]
    add_loft(bm, spine, segs=14, axis='Y')
    # Shoulder hump (smaller bud on calf, classic pronounced zebu hump on adult)
    hump_h = 0.11 if is_calf else 0.25
    add_ellipsoid(bm, (0, -0.42 * scale, (0.33 + hump_h * 0.45) * scale), (0.14 * scale, 0.24 * scale, (0.12 + hump_h * 0.55) * scale), 12, 8)
    # Pendulous dewlap beneath neck/chest
    dew_h = 0.10 if is_calf else 0.24
    add_ellipsoid(bm, (0, -0.70 * scale, -0.22 * scale), (0.045 * scale, 0.19 * scale, dew_h * scale), 8, 6)
    finish_mesh(bm, "torso_mesh", m_coat, body)

    # Warm Gir shoulder/rump coat patches
    bm_p = bmesh.new()
    add_ellipsoid(bm_p, (0.20 * scale, -0.35 * scale, 0.10 * scale), (0.16 * scale, 0.28 * scale, 0.22 * scale), 10, 6)
    add_ellipsoid(bm_p, (-0.19 * scale, 0.28 * scale, 0.12 * scale), (0.17 * scale, 0.28 * scale, 0.21 * scale), 10, 6)
    finish_mesh(bm_p, "coat_patches", m_patch, body)

    # Udder (adult cow only)
    if not is_calf:
        bm_u = bmesh.new()
        add_ellipsoid(bm_u, (0, 0.38 * scale, -0.34 * scale), (0.14 * scale, 0.16 * scale, 0.11 * scale), 10, 7)
        finish_mesh(bm_u, "udder_mesh", m_udder, body)

    # Red braided collar & golden cowbell
    bm_col = bmesh.new()
    add_loft(bm_col, [
        ((0, -0.74 * scale, 0.06 * scale), 0.19 * scale, 0.23 * scale),
        ((0, -0.82 * scale, 0.08 * scale), 0.18 * scale, 0.22 * scale),
    ], segs=12, axis='Y')
    finish_mesh(bm_col, "collar", m_collar, body)
    bm_bl = bmesh.new()
    add_loft(bm_bl, [
        ((0, -0.88 * scale, -0.22 * scale), 0.045 * scale, 0.045 * scale),
        ((0, -0.88 * scale, -0.14 * scale), 0.026 * scale, 0.026 * scale),
    ], segs=8)
    finish_mesh(bm_bl, "cowbell", m_bell, body)

    # Neck & head pivot (rotates smoothly for grazing vs alert pose)
    head = make_pivot("head", (0, -0.74 * scale, 0.10 * scale), body)
    hs = 1.18 if is_calf else 1.0  # calves have proportionally larger cute heads
    bm_h = bmesh.new()
    # Neck bridge
    add_loft(bm_h, [
        ((0, 0.06 * scale, -0.02 * scale), 0.19 * scale, 0.23 * scale),
        ((0, -0.28 * scale, 0.10 * scale), 0.15 * scale, 0.18 * scale),
    ], segs=12, axis='Y')
    # Domed Gir forehead & tapering snout
    add_ellipsoid(bm_h, (0, -0.38 * scale, 0.16 * scale), (0.145 * scale * hs, 0.18 * scale * hs, 0.15 * scale * hs), 12, 8)
    add_loft(bm_h, [
        ((0, -0.44 * scale, 0.12 * scale), 0.12 * scale * hs, 0.12 * scale * hs),
        ((0, -0.69 * scale, 0.02 * scale), 0.088 * scale * hs, 0.078 * scale * hs),
    ], segs=10, axis='Y')
    finish_mesh(bm_h, "head_mesh", m_coat, head)

    # Drooping leaf-shaped Gir ears
    bm_ear = bmesh.new()
    for s in (-1, 1):
        add_ellipsoid(bm_ear, (s * 0.20 * scale * hs, -0.33 * scale, 0.09 * scale), (0.045 * scale * hs, 0.07 * scale * hs, 0.17 * scale * hs), 8, 6, (0.15, s * -0.42, 0.1))
    finish_mesh(bm_ear, "ears_mesh", m_patch, head)

    # Muzzle & dark liquid eyes
    bm_m = bmesh.new()
    add_ellipsoid(bm_m, (0, -0.71 * scale, 0.00 * scale), (0.084 * scale * hs, 0.062 * scale * hs, 0.065 * scale * hs), 10, 6)
    finish_mesh(bm_m, "muzzle", m_muzzle, head)
    bm_e = bmesh.new()
    for s in (-1, 1):
        add_ellipsoid(bm_e, (s * 0.122 * scale * hs, -0.44 * scale, 0.15 * scale), (0.022 * scale * hs, 0.026 * scale * hs, 0.022 * scale * hs), 8, 6)
    finish_mesh(bm_e, "eyes", m_eye, head)

    # Curved lyre horns (adult cow only)
    if not is_calf:
        bm_hn = bmesh.new()
        for s in (-1, 1):
            add_tube_along(bm_hn, [
                ((s * 0.10, -0.32, 0.25), 0.028),
                ((s * 0.20, -0.26, 0.31), 0.023),
                ((s * 0.23, -0.22, 0.44), 0.015),
                ((s * 0.16, -0.24, 0.54), 0.008),
            ], segs=8)
        finish_mesh(bm_hn, "horns", m_horn, head)

    # Articulated tail
    tail = make_pivot("tail", (0, 0.80 * scale, 0.08 * scale), body)
    bm_t = bmesh.new()
    add_tube_along(bm_t, [
        ((0, 0, 0), 0.036 * scale),
        ((0, 0.10 * scale, -0.24 * scale), 0.026 * scale),
        ((0, 0.12 * scale, -0.52 * scale), 0.020 * scale),
    ], segs=7)
    finish_mesh(bm_t, "tail_stalk", m_coat, tail)
    bm_tuft = bmesh.new()
    add_ellipsoid(bm_tuft, (0, 0.12 * scale, -0.60 * scale), (0.048 * scale, 0.048 * scale, 0.10 * scale), 8, 6)
    finish_mesh(bm_tuft, "tail_tuft", m_patch, tail)

    # 4 Articulated legs grounded cleanly at Z=0
    leg_specs = [
        ("leg_fl", -0.21 * scale, -0.52 * scale, 0.86 * scale),
        ("leg_fr",  0.21 * scale, -0.52 * scale, 0.86 * scale),
        ("leg_bl", -0.22 * scale,  0.54 * scale, 0.90 * scale),
        ("leg_br",  0.22 * scale,  0.54 * scale, 0.90 * scale),
    ]
    for lname, lx, ly, lz in leg_specs:
        lp = make_pivot(lname, (lx, ly, lz))
        bm_l = bmesh.new()
        r_top = 0.105 * scale if "b" in lname else 0.088 * scale
        add_tube_along(bm_l, [
            ((0, 0, 0), r_top),
            ((0, 0.02 * scale, -0.34 * scale), 0.064 * scale),
            ((0, -0.01 * scale, -0.62 * scale), 0.048 * scale),
            ((0, 0, -lz + 0.06 * scale), 0.044 * scale),
        ], segs=8)
        finish_mesh(bm_l, f"{lname}_mesh", m_coat, lp)
        bm_hf = bmesh.new()
        add_ellipsoid(bm_hf, (0, -0.015 * scale, -lz + 0.032 * scale), (0.052 * scale, 0.068 * scale, 0.038 * scale), 8, 5)
        finish_mesh(bm_hf, f"{lname}_hoof", m_hoof, lp)

    export_glb(filename)


# ---------------------------------------------------------------------------
# 3. INDIAN PEAFOWL (peacock, facing -Y in Blender -> +Z in glTF)
# ---------------------------------------------------------------------------

def build_peacock():
    reset_scene()
    m_blue = make_mat("mayura_blue", hex_rgb("#1444a8"), roughness=0.35, metallic=0.32)
    m_teal = make_mat("mayura_teal", hex_rgb("#1a7f7c"), roughness=0.40, metallic=0.25)
    m_emerald = make_mat("mayura_emerald", hex_rgb("#248c52"), roughness=0.46, metallic=0.18)
    m_bronze = make_mat("mayura_bronze", hex_rgb("#8f7a44"), roughness=0.60, metallic=0.20)
    m_gold = make_mat("mayura_gold", hex_rgb("#eab842"), roughness=0.32, metallic=0.45)
    m_white = make_mat("mayura_white", hex_rgb("#f0ece4"), roughness=0.65)
    m_beak = make_mat("mayura_beak", hex_rgb("#8c7050"), roughness=0.55)
    m_leg = make_mat("mayura_leg", hex_rgb("#a89278"), roughness=0.62)
    m_eye = make_mat("mayura_eye", hex_rgb("#100e14"), roughness=0.20)

    body = make_pivot("body_root", (0, 0, 0.44))
    bm = bmesh.new()
    # Sleek royal-blue teardrop body
    add_loft(bm, [
        ((0, 0.28, 0.04), 0.055, 0.055),
        ((0, 0.14, 0.03), 0.125, 0.115),
        ((0, -0.08, 0.00), 0.145, 0.132),
        ((0, -0.26, 0.05), 0.105, 0.095),
    ], segs=12, axis='Y')
    finish_mesh(bm, "body_blue", m_blue, body)

    # Graceful S-curved neck & head pivot
    head = make_pivot("head", (0, -0.22, 0.06), body)
    bm_n = bmesh.new()
    add_tube_along(bm_n, [
        ((0, 0, 0), 0.068),
        ((0, -0.06, 0.14), 0.052),
        ((0, -0.04, 0.28), 0.042),
        ((0, -0.06, 0.40), 0.048),
    ], segs=10)
    add_ellipsoid(bm_n, (0, -0.09, 0.43), (0.054, 0.072, 0.056), 10, 8)
    # 3-plume crest fan (kalagi)
    for ang in (-0.35, 0.0, 0.35):
        add_tube_along(bm_n, [
            ((0, -0.05, 0.47), 0.005),
            ((math.sin(ang) * 0.055, -0.02, 0.56), 0.004),
        ], segs=5)
        add_ellipsoid(bm_n, (math.sin(ang) * 0.060, -0.02, 0.57), (0.015, 0.010, 0.018), 6, 5)
    finish_mesh(bm_n, "neck_head", m_blue, head)

    # White cheek patches, eyes, beak
    bm_w = bmesh.new()
    bm_e = bmesh.new()
    for s in (-1, 1):
        add_ellipsoid(bm_w, (s * 0.046, -0.10, 0.43), (0.012, 0.028, 0.018), 6, 5)
        add_ellipsoid(bm_e, (s * 0.052, -0.11, 0.435), (0.009, 0.011, 0.011), 6, 5)
    finish_mesh(bm_w, "cheeks", m_white, head)
    finish_mesh(bm_e, "eyes", m_eye, head)
    bm_b = bmesh.new()
    add_loft(bm_b, [
        ((0, -0.14, 0.42), 0.022, 0.020),
        ((0, -0.22, 0.41), 0.005, 0.005),
    ], segs=7, axis='Y')
    finish_mesh(bm_b, "beak", m_beak, head)

    # Folded/flappable wings
    for s, wname in ((-1, "wing_l"), (1, "wing_r")):
        wp = make_pivot(wname, (s * 0.125, -0.04, 0.04), body)
        bm_wg = bmesh.new()
        add_ellipsoid(bm_wg, (s * 0.025, 0.12, -0.01), (0.036, 0.21, 0.092), 10, 7, (0.12, 0, s * -0.15))
        finish_mesh(bm_wg, f"{wname}_mesh", m_bronze, wp)

    # Cascading ocelli train (tail pivot lifts and fans in Three.js during dance)
    tail = make_pivot("tail", (0, 0.22, 0.06), body)
    bm_tr = bmesh.new()
    bm_og = bmesh.new()
    bm_ot = bmesh.new()
    bm_ob = bmesh.new()
    # Flat layered fan sweeping back and slightly downward in rest pose
    rows = [(0.55, 0.36, 5), (0.95, 0.56, 7), (1.35, 0.72, 9)]
    for length, half_w, count in rows:
        for i in range(count):
            t = -1.0 + 2.0 * i / max(1, count - 1)
            x = t * half_w
            y = math.cos(t * 0.65) * length
            z = -0.12 * length + (1.0 - abs(t)) * 0.08
            # Feather blade
            add_ellipsoid(bm_tr, (x * 0.55, y * 0.55, z * 0.55), (0.075, length * 0.52, 0.016), 8, 4, (-0.12, 0, -t * 0.45))
            # Ocellus "eye" near tip
            add_ellipsoid(bm_og, (x, y, z + 0.015), (0.056, 0.066, 0.014), 8, 5, (-0.12, 0, -t * 0.45))
            add_ellipsoid(bm_ot, (x, y, z + 0.022), (0.038, 0.044, 0.012), 8, 5, (-0.12, 0, -t * 0.45))
            add_ellipsoid(bm_ob, (x, y, z + 0.027), (0.022, 0.026, 0.010), 7, 4, (-0.12, 0, -t * 0.45))
    finish_mesh(bm_tr, "train_emerald", m_emerald, tail)
    finish_mesh(bm_og, "ocelli_gold", m_gold, tail)
    finish_mesh(bm_ot, "ocelli_teal", m_teal, tail)
    finish_mesh(bm_ob, "ocelli_blue", m_blue, tail)

    # Slender legs grounded at Z=0
    for s, lname in ((-1, "leg_l"), (1, "leg_r")):
        lp = make_pivot(lname, (s * 0.075, 0.0, 0.36))
        bm_l = bmesh.new()
        add_tube_along(bm_l, [
            ((0, 0, 0), 0.022),
            ((0, 0.01, -0.18), 0.016),
            ((0, 0, -0.34), 0.014),
        ], segs=6)
        # Toes
        for tang in (-0.45, 0.0, 0.45):
            add_tube_along(bm_l, [
                ((0, 0, -0.345), 0.011),
                ((math.sin(tang) * 0.06, -math.cos(tang) * 0.075, -0.352), 0.008),
            ], segs=5)
        finish_mesh(bm_l, f"{lname}_mesh", m_leg, lp)

    export_glb("peacock.glb")


def main():
    build_krsna()
    build_bovine("cow.glb", is_calf=False)
    build_bovine("calf.glb", is_calf=True)
    build_peacock()


if __name__ == "__main__":
    main()
