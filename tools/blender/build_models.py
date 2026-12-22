#!/usr/bin/env python3
"""Generate stylized low-poly 3D diorama models for Krsna Leela via Blender 4.x.

Usage:
    blender --background --python tools/blender/build_models.py [-- model_name ...]

Exports clean, Y-up glTF binary (.glb) models into assets/models/ with:
  - Baked warm vertex colors (COLOR_0) matching the illustrated storybook palette
  - Clean UVs for textured material slots (mud_wall, wall_band, thatch, stone, marble, wood)
  - Consistent material names mapped by Stage.add_model() to shaders/toon.gdshader
    and shaders/outline.gdshader
"""

import math
import os
import sys

import bpy
import bmesh
from mathutils import Matrix, Vector, Euler

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "assets", "models")

# ---------------------------------------------------------------------------
# Palette (sRGB linear-friendly helpers; stored in glTF vertex colors)
# ---------------------------------------------------------------------------

def hex_rgb(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0)

def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def lin_rgba(rgb, a=1.0):
    # Blender 4.0 bmesh color layers store sRGB BYTE_COLOR and glTF exporter converts once to linear.
    return (max(0.0, min(1.0, rgb[0])),
            max(0.0, min(1.0, rgb[1])),
            max(0.0, min(1.0, rgb[2])), a)

def mul_rgb(rgb, f):
    return (max(0.0, min(1.0, rgb[0] * f)),
            max(0.0, min(1.0, rgb[1] * f)),
            max(0.0, min(1.0, rgb[2] * f)))

def lerp_rgb(a, b, t):
    t = max(0.0, min(1.0, t))
    return (a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t,
            a[2] + (b[2] - a[2]) * t)

C_MUD       = hex_rgb("#c88f66")
C_MUD_DARK  = hex_rgb("#9a6544")
C_LIME      = hex_rgb("#ede0c7")
C_THATCH    = hex_rgb("#d4ab5c")
C_THATCH_DK = hex_rgb("#9e7838")
C_WOOD      = hex_rgb("#6f472d")
C_WOOD_DK   = hex_rgb("#42281a")
C_WOOD_LT   = hex_rgb("#96633e")
C_RED       = hex_rgb("#b84333")
C_RED_DK    = hex_rgb("#7d261d")
C_CRIMSON   = hex_rgb("#a6292e")
C_GOLD      = hex_rgb("#e0aa42")
C_GOLD_HI   = hex_rgb("#f7d57a")
C_GOLD_DK   = hex_rgb("#a17024")
C_STONE     = hex_rgb("#d9cab5")
C_STONE_DK  = hex_rgb("#9b8c79")
C_MARBLE    = hex_rgb("#f2eadc")
C_TEAL      = hex_rgb("#358087")
C_SAFFRON   = hex_rgb("#e88a32")
C_LOTUS_OUT = hex_rgb("#d45d82")
C_LOTUS_IN  = hex_rgb("#f5a6be")
C_LOTUS_TIP = hex_rgb("#ffe3eb")
C_CREAM     = hex_rgb("#f6ebd4")
C_SLATE     = hex_rgb("#645c58")
C_MOSS      = hex_rgb("#647848")
C_EMBER     = hex_rgb("#ff7b24")
C_FLAME     = hex_rgb("#ffca4a")
C_WHITE     = (1.0, 1.0, 1.0)


# ---------------------------------------------------------------------------
# Material & scene helpers
# ---------------------------------------------------------------------------

MAT_CACHE = {}

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MAT_CACHE.clear()

def get_mat(name, base_rgb=C_WHITE, use_vcol=True):
    if name in MAT_CACHE:
        return MAT_CACHE[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.85
    if name == "emissive":
        bsdf.inputs["Emission Strength"].default_value = 2.0
    if use_vcol:
        vc = nt.nodes.new("ShaderNodeVertexColor")
        vc.layer_name = "Col"
        nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
        if name == "emissive":
            nt.links.new(vc.outputs["Color"], bsdf.inputs["Emission Color"])
    else:
        bsdf.inputs["Base Color"].default_value = lin_rgba(base_rgb)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    MAT_CACHE[name] = mat
    return mat


class MeshPart:
    """Simple bmesh builder storing per-face colors, UVs, and material name."""

    def __init__(self, mat_name="toon"):
        self.mat_name = mat_name
        self.bm = bmesh.new()
        self.uv_layer = self.bm.loops.layers.uv.new("UVMap")
        self.col_layer = self.bm.loops.layers.color.new("Col")

    def _paint_face(self, face, color_fn, uv_fn=None):
        for loop in face.loops:
            co = loop.vert.co
            col = color_fn(co, face.normal) if callable(color_fn) else color_fn
            loop[self.col_layer] = lin_rgba(col)
            if uv_fn is not None:
                loop[self.uv_layer].uv = uv_fn(co, face.normal, loop.vert)

    def lathe(self, profile, seg=16, col_fn=C_WHITE, u_rep=1.0, v_scale=1.0,
              cap_bottom=False, cap_top=False, twist=0.0, wobble=0.0, wobble_freq=6,
              phase=0.0, center=(0, 0, 0), axis_angle=None, scale_xy=(1.0, 1.0)):
        """Surface of revolution around Z axis. profile = [(r, z), ...] bottom->top."""
        cx, cy, cz = center
        z_min = min(p[1] for p in profile)
        z_max = max(p[1] for p in profile)
        z_span = max(z_max - z_min, 0.001)
        rot_m = Matrix.Rotation(axis_angle[1], 3, axis_angle[0]) if axis_angle else Matrix.Identity(3)

        rings = []
        uv_vs = []
        for idx, (r, z) in enumerate(profile):
            v_coord = ((z_max - z) / z_span) * v_scale
            uv_vs.append(v_coord)
            ring = []
            for s in range(seg):
                a = (2.0 * math.pi * s) / seg + phase + twist * (idx / max(1, len(profile) - 1))
                w = 1.0 + wobble * math.sin(a * wobble_freq) if wobble else 1.0
                px = math.cos(a) * r * w * scale_xy[0]
                py = math.sin(a) * r * w * scale_xy[1]
                pt = rot_m @ Vector((px, py, z)) + Vector((cx, cy, cz))
                ring.append(self.bm.verts.new(pt))
            rings.append(ring)

        for i in range(len(rings) - 1):
            r0, r1 = rings[i], rings[i + 1]
            v0, v1 = uv_vs[i], uv_vs[i + 1]
            for s in range(seg):
                s1 = (s + 1) % seg
                u0 = (s / seg) * u_rep
                u1 = ((s + 1) / seg) * u_rep
                try:
                    f = self.bm.faces.new((r0[s], r0[s1], r1[s1], r1[s]))
                    f.normal_update()
                    uvs = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
                    for li, loop in enumerate(f.loops):
                        col = col_fn(loop.vert.co, f.normal) if callable(col_fn) else col_fn
                        loop[self.col_layer] = lin_rgba(col)
                        loop[self.uv_layer].uv = uvs[li]
                except ValueError:
                    pass

        if cap_bottom and profile[0][0] > 0.0005:
            cb = self.bm.verts.new(rot_m @ Vector((0, 0, profile[0][1])) + Vector((cx, cy, cz)))
            for s in range(seg):
                s1 = (s + 1) % seg
                try:
                    f = self.bm.faces.new((cb, rings[0][s1], rings[0][s]))
                    f.normal_update()
                    self._paint_face(f, col_fn, lambda co, n, v: (co.x * 0.5 + 0.5, co.y * 0.5 + 0.5))
                except ValueError:
                    pass
        if cap_top and profile[-1][0] > 0.0005:
            ct = self.bm.verts.new(rot_m @ Vector((0, 0, profile[-1][1])) + Vector((cx, cy, cz)))
            for s in range(seg):
                s1 = (s + 1) % seg
                try:
                    f = self.bm.faces.new((ct, rings[-1][s], rings[-1][s1]))
                    f.normal_update()
                    self._paint_face(f, col_fn, lambda co, n, v: (co.x * 0.5 + 0.5, co.y * 0.5 + 0.5))
                except ValueError:
                    pass
        return self

    def box(self, size, center=(0, 0, 0), rot=(0, 0, 0), col_fn=C_WHITE, bevel=0.0, uv_scale=0.5):
        sx, sy, sz = size
        before = set(self.bm.faces)
        m = Matrix.Translation(center) @ Euler(rot, "XYZ").to_matrix().to_4x4() @ Matrix.Diagonal((sx, sy, sz, 1.0))
        ret = bmesh.ops.create_cube(self.bm, size=1.0, matrix=m)
        verts = ret["verts"]
        if bevel > 0.0:
            edges = list({e for v in verts for e in v.link_edges})
            bmesh.ops.bevel(self.bm, geom=edges, offset=bevel, segments=1, affect='EDGES', clamp_overlap=True)
        faces = [f for f in self.bm.faces if f not in before]
        for f in faces:
            f.normal_update()
            def box_uv(co, fn, _v):
                if abs(fn.z) > 0.6:
                    return (co.x * uv_scale, co.y * uv_scale)
                elif abs(fn.x) > 0.6:
                    return (co.y * uv_scale, co.z * uv_scale)
                return (co.x * uv_scale, co.z * uv_scale)
            self._paint_face(f, col_fn, box_uv)
        return self

    def prism_along(self, p0, p1, r0, r1=None, seg=8, col_fn=C_WHITE, caps=True):
        if r1 is None:
            r1 = r0
        a = Vector(p0)
        b = Vector(p1)
        axis = b - a
        ln = axis.length
        if ln < 1e-5:
            return self
        z_dir = axis.normalized()
        up = Vector((0, 0, 1)) if abs(z_dir.z) < 0.9 else Vector((1, 0, 0))
        x_dir = up.cross(z_dir).normalized()
        y_dir = z_dir.cross(x_dir).normalized()
        ring0, ring1 = [], []
        for s in range(seg):
            ang = 2.0 * math.pi * s / seg
            d = x_dir * math.cos(ang) + y_dir * math.sin(ang)
            ring0.append(self.bm.verts.new(a + d * r0))
            ring1.append(self.bm.verts.new(b + d * r1))
        for s in range(seg):
            s1 = (s + 1) % seg
            f = self.bm.faces.new((ring0[s], ring0[s1], ring1[s1], ring1[s]))
            f.normal_update()
            uvs = [(s / seg, 0.0), ((s + 1) / seg, 0.0), ((s + 1) / seg, ln), (s / seg, ln)]
            for li, loop in enumerate(f.loops):
                col = col_fn(loop.vert.co, f.normal) if callable(col_fn) else col_fn
                loop[self.col_layer] = lin_rgba(col)
                loop[self.uv_layer].uv = uvs[li]
        if caps:
            c0 = self.bm.verts.new(a)
            c1 = self.bm.verts.new(b)
            for s in range(seg):
                s1 = (s + 1) % seg
                f0 = self.bm.faces.new((c0, ring0[s1], ring0[s]))
                f0.normal_update()
                self._paint_face(f0, col_fn)
                f1 = self.bm.faces.new((c1, ring1[s], ring1[s1]))
                f1.normal_update()
                self._paint_face(f1, col_fn)
        return self

    def grid_patch(self, rows, cols, pos_fn, col_fn=C_WHITE, double_sided=False, thickness=0.04):
        """Parametric quad surface grid. When double_sided=True, builds a thin solid shell
        so normals never flip or z-fight with outline hulls."""
        pos = [[Vector(pos_fn(c / max(1, cols - 1), r / max(1, rows - 1))) for c in range(cols)] for r in range(rows)]
        # Compute approximate vertex normals for clean thickness offset
        nrm = [[Vector((0, 0, 1)) for _ in range(cols)] for _ in range(rows)]
        for r in range(rows):
            for c in range(cols):
                r0 = max(0, r - 1)
                r1 = min(rows - 1, r + 1)
                c0 = max(0, c - 1)
                c1 = min(cols - 1, c + 1)
                dv = pos[r1][c] - pos[r0][c]
                du = pos[r][c1] - pos[r][c0]
                nn = du.cross(dv)
                nrm[r][c] = nn.normalized() if nn.length > 1e-6 else Vector((0, 0, 1))
        if not double_sided:
            grid = [[self.bm.verts.new(pos[r][c]) for c in range(cols)] for r in range(rows)]
            for r in range(rows - 1):
                for c in range(cols - 1):
                    v00, v01 = grid[r][c], grid[r][c + 1]
                    v10, v11 = grid[r + 1][c], grid[r + 1][c + 1]
                    try:
                        f = self.bm.faces.new((v00, v01, v11, v10))
                        f.normal_update()
                        self._paint_face(f, col_fn)
                    except ValueError:
                        pass
            return self
        ht = thickness * 0.5
        top = [[self.bm.verts.new(pos[r][c] + nrm[r][c] * ht) for c in range(cols)] for r in range(rows)]
        bot = [[self.bm.verts.new(pos[r][c] - nrm[r][c] * ht) for c in range(cols)] for r in range(rows)]
        for r in range(rows - 1):
            for c in range(cols - 1):
                for quad in (
                    (top[r][c], top[r][c + 1], top[r + 1][c + 1], top[r + 1][c]),
                    (bot[r][c], bot[r + 1][c], bot[r + 1][c + 1], bot[r][c + 1]),
                ):
                    try:
                        f = self.bm.faces.new(quad)
                        f.normal_update()
                        self._paint_face(f, col_fn)
                    except ValueError:
                        pass
        # Stitch outer rim edges
        for c in range(cols - 1):
            for quad in (
                (top[0][c + 1], top[0][c], bot[0][c], bot[0][c + 1]),
                (top[rows - 1][c], top[rows - 1][c + 1], bot[rows - 1][c + 1], bot[rows - 1][c]),
            ):
                try:
                    f = self.bm.faces.new(quad)
                    f.normal_update()
                    self._paint_face(f, col_fn)
                except ValueError:
                    pass
        for r in range(rows - 1):
            for quad in (
                (top[r][0], top[r + 1][0], bot[r + 1][0], bot[r][0]),
                (top[r + 1][cols - 1], top[r][cols - 1], bot[r][cols - 1], bot[r + 1][cols - 1]),
            ):
                try:
                    f = self.bm.faces.new(quad)
                    f.normal_update()
                    self._paint_face(f, col_fn)
                except ValueError:
                    pass
        return self

    def to_object(self, name):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        mesh = bpy.data.meshes.new(name)
        self.bm.to_mesh(mesh)
        self.bm.free()
        # Ensure Blender 4.x marks Col as the active render color attribute for glTF COLOR_0 export
        if "Col" in mesh.color_attributes:
            idx = mesh.color_attributes.find("Col")
            mesh.color_attributes.active_color_index = idx
            mesh.color_attributes.render_color_index = idx
        obj = bpy.data.objects.new(name, mesh)
        obj.data.materials.append(get_mat(self.mat_name, use_vcol=True))
        bpy.context.collection.objects.link(obj)
        return obj


def export_parts(name, parts):
    objs = [p.to_object(f"{name}_{i}_{p.mat_name}") for i, p in enumerate(parts)]
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = name
    if "Col" in joined.data.color_attributes:
        idx = joined.data.color_attributes.find("Col")
        joined.data.color_attributes.active_color_index = idx
        joined.data.color_attributes.render_color_index = idx
    out_path = os.path.join(OUT_DIR, f"{name}.glb")
    # Blender 4.0 glTF exporter uses export_all_vertex_colors / export_attributes
    kwargs = dict(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_normals=True,
        export_texcoords=True,
        export_attributes=True,
        export_materials="EXPORT",
    )
    if "export_vertex_color" in bpy.ops.export_scene.gltf.get_rna_type().properties:
        kwargs["export_vertex_color"] = "MATERIAL"
    if "export_all_vertex_colors" in bpy.ops.export_scene.gltf.get_rna_type().properties:
        kwargs["export_all_vertex_colors"] = True
    bpy.ops.export_scene.gltf(**kwargs)
    kb = os.path.getsize(out_path) / 1024.0
    tris = sum(max(0, len(p.vertices) - 2) for p in joined.data.polygons)
    print(f"exported {name:18s} -> {out_path} ({kb:6.1f} KB, {tris:5d} tris)")


# ---------------------------------------------------------------------------
# Reusable sub-builders
# ---------------------------------------------------------------------------

def add_kalasa(part, center, scale=1.0):
    cx, cy, cz = center
    s = scale
    prof = [
        (0.11 * s, 0.0),
        (0.13 * s, 0.03 * s),
        (0.06 * s, 0.07 * s),
        (0.12 * s, 0.14 * s),
        (0.13 * s, 0.21 * s),
        (0.05 * s, 0.28 * s),
        (0.08 * s, 0.34 * s),
        (0.03 * s, 0.42 * s),
        (0.004 * s, 0.56 * s),
    ]
    def gcol(co, n):
        t = (co.z - cz) / max(0.56 * s, 0.01)
        return lerp_rgb(C_GOLD_DK, C_GOLD_HI, t * 0.8 + 0.2)
    part.lathe(prof, seg=12, col_fn=gcol, cap_bottom=True, cap_top=True, center=center)


def add_chhatri_dome(toon, center, radius=0.8, height=1.1, ribs=12, col=C_MARBLE):
    cx, cy, cz = center
    prof = []
    steps = 10
    for i in range(steps + 1):
        t = i / steps
        # Iconic lotus-bulbous Rajput/Vedic dome curve
        if t < 0.15:
            r = radius * (0.94 + 0.06 * (t / 0.15))
        elif t < 0.55:
            u = (t - 0.15) / 0.4
            r = radius * (1.0 + 0.12 * math.sin(u * math.pi) - 0.18 * u * u)
        else:
            u = (t - 0.55) / 0.45
            r = radius * 0.82 * ((1.0 - u) ** 0.78)
        prof.append((max(r, 0.02), t * height))
    def dcol(co, n):
        t = (co.z - cz) / max(height, 0.01)
        if t > 0.78:
            return lerp_rgb(col, C_GOLD, (t - 0.78) / 0.22)
        return lerp_rgb(mul_rgb(col, 0.88), col, 0.3 + 0.7 * max(0.0, n.z))
    toon.lathe(prof, seg=ribs * 2, col_fn=dcol, wobble=0.045, wobble_freq=ribs,
               cap_bottom=True, cap_top=True, center=center)
    add_kalasa(toon, (cx, cy, cz + height * 0.96), scale=radius * 0.95)


def add_lotus_pillar(stone, accent, center, height=2.6, radius=0.22):
    cx, cy, cz = center
    # Stepped octagonal plinth
    plinth = [
        (radius * 1.85, 0.0),
        (radius * 1.85, 0.18),
        (radius * 1.55, 0.24),
        (radius * 1.45, 0.42),
        (radius * 1.15, 0.50),
    ]
    stone.lathe(plinth, seg=8, col_fn=lambda co, n: mul_rgb(C_STONE, 0.86 + 0.14 * max(0, n.z)),
                cap_bottom=True, cap_top=True, center=center)
    # Fluted tapering shaft
    mid_y = height * 0.56
    shaft = [
        (radius * 1.05, 0.48),
        (radius * 0.95, 0.62),
        (radius * 0.88, mid_y - 0.12),
        (radius * 1.10, mid_y - 0.04),
        (radius * 1.10, mid_y + 0.04),
        (radius * 0.84, mid_y + 0.12),
        (radius * 0.78, height - 0.55),
    ]
    stone.lathe(shaft, seg=16, col_fn=lambda co, n: lerp_rgb(C_STONE_DK, C_WHITE, 0.65),
                wobble=0.05, wobble_freq=8, u_rep=2.0, v_scale=1.5, center=center)
    # Gold waist ring
    accent.lathe([(radius * 1.14, mid_y - 0.05), (radius * 1.14, mid_y + 0.05)], seg=12,
                 col_fn=C_GOLD, cap_bottom=True, cap_top=True, center=center)
    # Blooming lotus capital
    cap_prof = [
        (radius * 0.82, height - 0.58),
        (radius * 1.25, height - 0.40),
        (radius * 1.42, height - 0.26),
        (radius * 1.18, height - 0.18),
    ]
    accent.lathe(cap_prof, seg=16, col_fn=lambda co, n: lerp_rgb(C_GOLD_DK, C_GOLD_HI, 0.5 + 0.5 * max(0, n.z)),
                 wobble=0.10, wobble_freq=8, cap_bottom=True, cap_top=True, center=center)
    # Square abacus top
    accent.box((radius * 3.1, radius * 3.1, 0.18), center=(cx, cy, cz + height - 0.09),
               col_fn=lambda co, n: mul_rgb(C_STONE, 0.92 + 0.08 * max(0, n.z)), bevel=0.025)


# ---------------------------------------------------------------------------
# Hero Models
# ---------------------------------------------------------------------------

def build_hut_vraja():
    """Iconic round Vraja mud cottage with verandah posts, carved door, shuttered
    windows, sagging conical thatch roof & brass kalasa finial."""
    mud = MeshPart("mud_wall")
    band = MeshPart("wall_band")
    thatch = MeshPart("thatch")
    wood = MeshPart("wood")
    toon = MeshPart("toon")

    R = 1.0
    WH = 1.05  # wall height (scales cleanly in locations.gd)

    # Flared earthen plinth + curved mud wall
    mud.lathe([
        (R * 1.16, 0.0),
        (R * 1.14, 0.10),
        (R * 1.04, 0.16),
        (R * 1.01, WH * 0.55),
        (R * 0.98, WH + 0.05),
    ], seg=24, col_fn=lambda co, n: lerp_rgb(C_MUD_DARK, C_WHITE, min(1.0, 0.72 + co.z * 0.25)),
        u_rep=4.0, v_scale=1.0, cap_bottom=True, cap_top=True)

    # Painted mandana terracotta dado band wrapping the lower wall
    band.lathe([
        (R * 1.028, 0.15),
        (R * 1.022, 0.46),
    ], seg=24, col_fn=C_WHITE, u_rep=4.0, v_scale=1.0)

    # Underside dark eave cap so looking up stays solid
    toon.lathe([
        (R * 1.48, WH - 0.12),
        (R * 0.92, WH + 0.02),
    ], seg=24, col_fn=C_WOOD_DK, cap_bottom=False, cap_top=False)

    # Lush sweeping conical thatched roof with slight organic sag & flared rim
    thatch_prof = [
        (R * 1.54, WH - 0.14),
        (R * 1.44, WH + 0.01),
        (R * 1.18, WH + 0.24),
        (R * 0.86, WH + 0.54),
        (R * 0.50, WH + 0.88),
        (R * 0.20, WH + 1.18),
        (R * 0.03, WH + 1.32),
    ]
    thatch.lathe(thatch_prof, seg=24,
                 col_fn=lambda co, n: lerp_rgb(C_THATCH_DK, C_WHITE, min(1.0, 0.58 + (co.z - WH) * 0.32 + 0.15 * max(0, n.z))),
                 u_rep=5.0, v_scale=2.2, wobble=0.035, wobble_freq=12, cap_top=True)

    # Woven bamboo/gold ridge collars on roof + scalloped eave ring
    toon.lathe([(R * 0.24, WH + 1.12), (R * 0.22, WH + 1.20), (R * 0.14, WH + 1.28)], seg=16,
               col_fn=C_RED, cap_bottom=True, cap_top=True)
    toon.lathe([(R * 1.56, WH - 0.14), (R * 1.46, WH - 0.05)], seg=24,
               col_fn=C_RED, wobble=0.03, wobble_freq=12)
    add_kalasa(toon, (0.0, 0.0, WH + 1.24), scale=0.45)

    # Note: +Z in glTF corresponds to -Y in Blender! Place doorway facing -Y (front = +Z in Godot).
    dy = -R
    # Recessed dark doorway interior + carved wood frame + vermilion lintel
    toon.box((0.46, 0.10, 0.72), center=(0.0, dy + 0.02, 0.36), col_fn=C_WOOD_DK)
    for sx in (-0.25, 0.25):
        wood.box((0.08, 0.13, 0.78), center=(sx, dy - 0.01, 0.39), col_fn=C_WHITE, bevel=0.012)
    toon.box((0.64, 0.16, 0.10), center=(0.0, dy - 0.02, 0.78), col_fn=C_RED, bevel=0.015)
    toon.box((0.52, 0.12, 0.06), center=(0.0, dy - 0.03, 0.85), col_fn=C_GOLD, bevel=0.01)
    # Doorstep stone slab
    toon.box((0.68, 0.30, 0.08), center=(0.0, dy - 0.10, 0.04), col_fn=C_STONE, bevel=0.015)

    # Two carved wooden verandah posts flanking the doorway
    for sx in (-0.52, 0.52):
        py = dy - 0.22
        wood.prism_along((sx, py, 0.0), (sx, py, WH - 0.04), 0.055, 0.045, seg=8, col_fn=C_WHITE)
        toon.box((0.15, 0.15, 0.07), center=(sx, py, 0.035), col_fn=C_STONE, bevel=0.01)
        toon.box((0.16, 0.16, 0.07), center=(sx, py, WH - 0.06), col_fn=C_RED, bevel=0.01)

    # Two cozy side windows with shutters & tiny sun-hoods
    for ang_deg in (-68, 68):
        ang = math.radians(ang_deg)
        wx = math.sin(ang) * (R + 0.01)
        wy = -math.cos(ang) * (R + 0.01)
        rot_z = ang
        toon.box((0.28, 0.08, 0.28), center=(wx, wy, 0.62), rot=(0, 0, rot_z), col_fn=C_WOOD_DK)
        wood.box((0.36, 0.10, 0.06), center=(wx, wy, 0.47), rot=(0, 0, rot_z), col_fn=C_WHITE, bevel=0.008)
        toon.box((0.38, 0.15, 0.06), center=(wx, wy, 0.77), rot=(0.25, 0, rot_z), col_fn=C_RED, bevel=0.008)

    export_parts("hut_vraja", [mud, band, thatch, wood, toon])


def build_palace_tower():
    """Stepped Rajput/Vedic palace pavilion with cusped arches, chhatri dome,
    corner mini-chhatris, projecting eaves & waving pennant flag."""
    stone = MeshPart("stone")
    toon = MeshPart("toon")

    # Plinth
    stone.box((5.4, 3.8, 0.55), center=(0, 0, 0.275),
              col_fn=lambda co, n: mul_rgb(C_STONE_DK, 0.9 + 0.1 * max(0, n.z)), bevel=0.05)

    y = 0.55
    specs = [(4.9, 3.4, 2.2), (3.8, 2.7, 1.7)]
    for fi, (w, d, h) in enumerate(specs):
        # Main block
        stone.box((w, d, h), center=(0, 0, y + h * 0.5),
                  col_fn=lambda co, n: lerp_rgb(C_STONE_DK, C_WHITE, 0.72 + 0.2 * max(0, n.z)),
                  bevel=0.03, uv_scale=0.35)
        # Projecting carved chhajja eaves + terracotta cornice
        toon.box((w + 0.55, d + 0.55, 0.16), center=(0, 0, y + h + 0.06),
                 col_fn=C_RED, bevel=0.025)
        toon.box((w + 0.35, d + 0.35, 0.10), center=(0, 0, y + h + 0.18),
                 col_fn=C_GOLD, bevel=0.015)
        # Crenellated kangura parapet
        n_par = max(4, int(w / 0.58))
        for i in range(n_par):
            px = -w * 0.45 + w * 0.9 * (i / max(1, n_par - 1))
            for sy in (-1, 1):
                toon.box((0.26, 0.12, 0.24), center=(px, sy * (d * 0.5 + 0.06), y + h + 0.34),
                         col_fn=C_CREAM, bevel=0.02)
        # Arched openings on front (-Y) and back (+Y)
        n_arch = 3 if fi == 0 else 2
        for i in range(n_arch):
            ax = -w * 0.34 + w * 0.68 * (i / max(1, n_arch - 1)) if n_arch > 1 else 0.0
            for sy in (-1, 1):
                ay = sy * (d * 0.5 + 0.02)
                toon.box((0.72, 0.12, h * 0.56), center=(ax, ay, y + h * 0.36), col_fn=C_WOOD_DK)
                toon.box((0.86, 0.16, 0.14), center=(ax, ay + sy * 0.03, y + h * 0.67),
                         col_fn=C_GOLD, bevel=0.02)
                # Pointed crown cap over arch
                toon.box((0.46, 0.16, 0.22), center=(ax, ay + sy * 0.03, y + h * 0.78),
                         rot=(0, 0.785, 0), col_fn=C_RED, bevel=0.015)
        # Corner pilasters
        for sx in (-1, 1):
            for sy in (-1, 1):
                toon.prism_along((sx * w * 0.49, sy * d * 0.49, y),
                                 (sx * w * 0.49, sy * d * 0.49, y + h),
                                 0.14, 0.12, seg=8, col_fn=C_CREAM)
        y += h + 0.23

    # Central chhatri dome on drum
    toon.lathe([(1.18, y), (1.18, y + 0.32), (1.28, y + 0.38)], seg=16,
               col_fn=C_CREAM, cap_bottom=True, cap_top=True)
    add_chhatri_dome(toon, (0, 0, y + 0.36), radius=1.18, height=1.55, ribs=12, col=C_MARBLE)

    # Four corner mini-chhatris
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * 1.48, sy * 0.98
            toon.box((0.68, 0.68, 0.12), center=(cx, cy, y + 0.06), col_fn=C_STONE, bevel=0.02)
            for px in (-0.22, 0.22):
                for py in (-0.22, 0.22):
                    toon.prism_along((cx + px, cy + py, y + 0.10), (cx + px, cy + py, y + 0.68),
                                     0.045, 0.04, seg=6, col_fn=C_CREAM)
            add_chhatri_dome(toon, (cx, cy, y + 0.66), radius=0.38, height=0.52, ribs=8, col=C_MARBLE)

    # Waving royal pennant on side flagpole
    toon.prism_along((1.48, -0.98, y + 1.15), (1.48, -0.98, y + 2.35), 0.03, 0.022, seg=6, col_fn=C_GOLD)
    def flag_pos(u, v):
        z_bot = y + 1.78 + (1.0 - u) * 0.0 + (v - 0.5) * 0.50 * (1.0 - u * 0.85)
        return (1.48 + u * 0.95, -0.98 + math.sin(u * 4.5) * 0.09, z_bot)
    toon.grid_patch(4, 7, flag_pos, col_fn=lambda co, n: lerp_rgb(C_RED, C_SAFFRON, (co.x - 1.48) * 0.9), double_sided=True)

    export_parts("palace_tower", [stone, toon])


def build_pillar_lotus():
    """Ornate temple/palace column with octagonal plinth, fluted shaft & lotus capital."""
    stone = MeshPart("stone")
    toon = MeshPart("toon")
    add_lotus_pillar(stone, toon, (0, 0, 0), height=3.0, radius=0.23)
    export_parts("pillar_lotus", [stone, toon])


def build_gate_arch():
    """Ceremonial city gateway with twin lotus pillars, cusped arch lintel & chhatris."""
    stone = MeshPart("stone")
    toon = MeshPart("toon")

    for sx in (-1.65, 1.65):
        add_lotus_pillar(stone, toon, (sx, 0, 0), height=3.4, radius=0.24)
    # Cross lintel & projecting eave
    stone.box((4.4, 0.88, 0.62), center=(0, 0, 3.68), col_fn=C_WHITE, bevel=0.04, uv_scale=0.4)
    toon.box((4.85, 1.24, 0.16), center=(0, 0, 4.02), col_fn=C_RED, bevel=0.025)
    toon.box((4.65, 1.04, 0.10), center=(0, 0, 4.14), col_fn=C_GOLD, bevel=0.015)

    # Scalloped arch under the lintel
    for k in range(7):
        t = k / 6.0
        ang = math.pi * (0.1 + 0.8 * t)
        ax = math.cos(ang) * 1.38
        az = 2.65 + math.sin(ang) * 0.78
        toon.box((0.46, 0.76, 0.24), center=(ax, 0, az), rot=(0, -(ang - math.pi * 0.5) * 0.85, 0),
                 col_fn=C_GOLD if k % 2 == 0 else C_CREAM, bevel=0.03)

    # Center dome + twin mini finials
    add_chhatri_dome(toon, (0, 0, 4.18), radius=0.72, height=0.95, ribs=10, col=C_MARBLE)
    for sx in (-1.65, 1.65):
        add_kalasa(toon, (sx, 0, 4.18), scale=0.72)

    export_parts("gate_arch", [stone, toon])


def build_tent_royal():
    """Draped royal pavilion tent with sweeping concave canopy, scalloped valance
    & golden finial."""
    toon = MeshPart("toon")

    # Tent walls with gentle vertical drapery folds
    wall_prof = [
        (1.62, 0.0),
        (1.56, 0.45),
        (1.52, 0.95),
        (1.58, 1.26),
    ]
    toon.lathe(wall_prof, seg=24,
               col_fn=lambda co, n: lerp_rgb(C_CREAM, C_WHITE, 0.35 + 0.65 * (co.z / 1.3)),
               wobble=0.025, wobble_freq=12, cap_bottom=True)

    # Scalloped crimson & gold valance fringe hanging beneath eaves
    toon.lathe([(1.68, 1.18), (1.72, 1.26), (1.64, 1.34)], seg=24,
               col_fn=C_RED, wobble=0.04, wobble_freq=12, cap_bottom=True)

    # Sweeping concave royal canopy roof
    roof_prof = [
        (1.72, 1.30),
        (1.38, 1.54),
        (0.95, 1.84),
        (0.55, 2.20),
        (0.24, 2.58),
        (0.05, 2.86),
    ]
    def rcol(co, n):
        ang = math.atan2(co.y, co.x)
        stripe = math.sin(ang * 6.0)
        return C_RED if stripe > 0.2 else lerp_rgb(C_CREAM, C_SAFFRON, 0.15)
    toon.lathe(roof_prof, seg=24, col_fn=rcol, wobble=0.03, wobble_freq=12, cap_top=True)
    add_kalasa(toon, (0, 0, 2.82), scale=0.65)

    # Dark entrance flap facing -Y (+Z in Godot)
    toon.box((0.76, 0.12, 1.02), center=(0.0, -1.55, 0.51), col_fn=C_WOOD_DK)
    for sx in (-0.42, 0.42):
        toon.prism_along((sx, -1.62, 0.0), (sx, -1.62, 1.20), 0.035, 0.03, seg=6, col_fn=C_GOLD)

    export_parts("tent_royal", [toon])


def build_throne_royal():
    """Ornate golden lion-throne (simhasana) with stepped dais, velvet bolster,
    lotus sunburst backrest & royal parasol (chhatra)."""
    toon = MeshPart("toon")

    # Two-tier stepped dais with crimson carpet runner
    toon.box((3.2, 2.2, 0.28), center=(0, 0, 0.14), col_fn=C_STONE, bevel=0.03)
    toon.box((2.5, 1.7, 0.26), center=(0, 0.12, 0.41), col_fn=C_MARBLE, bevel=0.03)
    toon.box((1.5, 2.35, 0.30), center=(0, -0.02, 0.15), col_fn=C_CRIMSON, bevel=0.015)
    toon.box((1.5, 1.82, 0.28), center=(0, 0.12, 0.42), col_fn=C_CRIMSON, bevel=0.015)

    # Golden seat base + legs + cushions
    z0 = 0.56
    toon.box((1.52, 0.96, 0.48), center=(0, 0.22, z0 + 0.24), col_fn=C_GOLD_DK, bevel=0.04)
    toon.box((1.38, 0.86, 0.18), center=(0, 0.22, z0 + 0.54), col_fn=C_CRIMSON, bevel=0.05)
    for sx in (-0.70, 0.70):
        toon.box((0.18, 0.98, 0.54), center=(sx, 0.22, z0 + 0.62), col_fn=C_GOLD, bevel=0.03)
        toon.prism_along((sx, 0.22, z0 + 0.56), (sx, -0.18, z0 + 0.56), 0.12, 0.12, seg=10, col_fn=C_CRIMSON)

    # Ornate curved lotus-arch backrest
    toon.box((1.56, 0.20, 1.65), center=(0, 0.62, z0 + 1.15), col_fn=C_GOLD, bevel=0.05)
    toon.box((1.24, 0.24, 1.28), center=(0, 0.58, z0 + 1.12), col_fn=C_CRIMSON, bevel=0.04)
    # Golden lotus sunburst halo behind the crown
    toon.lathe([(0.72, -0.08), (0.82, 0.0), (0.72, 0.08)], seg=16,
               col_fn=lambda co, n: lerp_rgb(C_GOLD, C_GOLD_HI, 0.5 + 0.5 * max(0, n.y)),
               wobble=0.14, wobble_freq=10, cap_bottom=True, cap_top=True,
               center=(0, 0.62, z0 + 2.02), axis_angle=('X', math.pi * 0.5))

    # Tall golden pole & royal parasol (chhatra)
    toon.prism_along((0, 0.66, z0 + 0.4), (0, 0.66, z0 + 3.05), 0.04, 0.035, seg=8, col_fn=C_GOLD)
    ch_prof = [(0.92, 0.0), (0.86, 0.08), (0.64, 0.22), (0.32, 0.36), (0.04, 0.44)]
    toon.lathe(ch_prof, seg=16, col_fn=lambda co, n: C_GOLD if (int(math.atan2(co.y, co.x) * 4) % 2 == 0) else C_CRIMSON,
               wobble=0.03, wobble_freq=12, cap_bottom=True, cap_top=True, center=(0, 0.50, z0 + 2.75))
    add_kalasa(toon, (0, 0.50, z0 + 3.16), scale=0.42)

    export_parts("throne_royal", [toon])


def build_lamp_dipa():
    """Sculpted brass temple oil lamp (dipa-stambha) with tiered lotus base & flame cup."""
    toon = MeshPart("toon")
    em = MeshPart("emissive")

    prof = [
        (0.24, 0.0),
        (0.22, 0.06),
        (0.16, 0.12),
        (0.09, 0.18),
        (0.07, 0.36),
        (0.11, 0.42),
        (0.065, 0.48),
        (0.06, 0.72),
        (0.10, 0.78),
        (0.06, 0.84),
        (0.055, 1.02),
        (0.22, 1.09),
        (0.24, 1.15),
        (0.18, 1.18),
    ]
    def bcol(co, n):
        return lerp_rgb(C_GOLD_DK, C_GOLD_HI, min(1.0, 0.35 + co.z * 0.45 + 0.25 * max(0, n.z)))
    toon.lathe(prof, seg=16, col_fn=bcol, wobble=0.06, wobble_freq=8, cap_bottom=True, cap_top=True)

    # Delicate glowing oil pool + slender teardrop wick flame
    em.lathe([(0.12, 1.16), (0.075, 1.20), (0.032, 1.26), (0.006, 1.31)], seg=10,
             col_fn=lambda co, n: lerp_rgb(C_EMBER, C_FLAME, (co.z - 1.16) / 0.15),
             cap_bottom=True, cap_top=True)

    export_parts("lamp_dipa", [toon, em])


def build_fire_pit():
    """Cozy Vraja campfire ring of sculpted hearth stones, crossed logs & embers."""
    toon = MeshPart("toon")
    em = MeshPart("emissive")

    # Ring of 11 varied hearth stones hugging the ember bed tangentially
    for i in range(11):
        ang = (2.0 * math.pi * i) / 11.0
        r = 0.58 + 0.04 * math.sin(i * 2.7)
        sx = 0.34 + 0.06 * math.cos(i * 1.9)
        sy = 0.22 + 0.04 * math.sin(i * 3.1)
        sz = 0.20 + 0.04 * math.cos(i * 2.3)
        c = lerp_rgb(C_SLATE, C_MOSS, 0.25 if i % 3 == 0 else 0.0)
        toon.box((sx, sy, sz), center=(math.cos(ang) * r, math.sin(ang) * r, sz * 0.42),
                 rot=(0.06 * math.sin(i), 0.05 * math.cos(i), ang + math.pi * 0.5 + 0.14 * math.sin(i * 2.1)),
                 col_fn=lambda co, n, base=c: mul_rgb(base, 0.85 + 0.2 * max(0, n.z)), bevel=0.05)

    # Ash/ember bed
    em.lathe([(0.58, 0.02), (0.48, 0.12), (0.20, 0.18), (0.02, 0.20)], seg=14,
             col_fn=lambda co, n: lerp_rgb(C_RED_DK, C_EMBER, max(0.0, 1.0 - math.hypot(co.x, co.y) / 0.58)),
             cap_bottom=True, cap_top=True)

    # 5 crossed firewood logs
    for i in range(5):
        ang = (2.0 * math.pi * i) / 5.0 + 0.2
        p0 = (math.cos(ang) * 0.52, math.sin(ang) * 0.52, 0.08)
        p1 = (math.cos(ang + 2.6) * 0.22, math.sin(ang + 2.6) * 0.22, 0.36)
        toon.prism_along(p0, p1, 0.065, 0.055, seg=7, col_fn=C_WOOD_DK)

    export_parts("fire_pit", [toon, em])


def build_lotus_platform():
    """Giant celestial blooming lotus platform for heaven / divine scenes."""
    toon = MeshPart("toon")

    def add_petal_ring(count, base_r, length, width, z0, tilt_deg, col_base, col_tip, phase=0.0):
        tilt = math.radians(tilt_deg)
        for i in range(count):
            ang = (2.0 * math.pi * i) / count + phase
            ca, sa = math.cos(ang), math.sin(ang)
            def pos(u, v):
                # v along length (0 base -> 1 tip), u across width (0..1)
                uu = (u - 0.5) * 2.0
                prof_w = math.sin(v * math.pi * 0.92) ** 0.75 * (1.0 - v * 0.18)
                x_local = uu * width * prof_w
                cup = (uu * uu) * 0.16 * width * (1.0 - v * 0.4)
                arch = math.sin(v * math.pi * 0.85) * length * 0.18
                y_local = v * length * math.cos(tilt)
                z_local = v * length * math.sin(tilt) + arch + cup
                rr = base_r + y_local
                return (rr * ca - x_local * sa, rr * sa + x_local * ca, z0 + z_local)
            def pcol(co, n):
                dist_r = math.hypot(co.x, co.y)
                t = max(0.0, min(1.0, (dist_r - base_r) / max(length * 0.8, 0.1)))
                return lerp_rgb(col_base, col_tip, t)
            toon.grid_patch(5, 5, pos, col_fn=pcol, double_sided=True)

    # Outer wide spreading petals + inner upright cupped petals
    add_petal_ring(12, 0.98, 2.35, 0.68, 0.08, 12.0, C_LOTUS_OUT, C_LOTUS_TIP, phase=0.0)
    add_petal_ring(10, 0.95, 1.75, 0.56, 0.22, 34.0, C_LOTUS_IN, C_LOTUS_TIP, phase=0.31)
    # Golden lotus seed-pod center platform (karnika)
    toon.lathe([
        (1.02, 0.0), (1.22, 0.24), (1.28, 0.46), (1.16, 0.58), (0.85, 0.60)
    ], seg=20, col_fn=lambda co, n: lerp_rgb(C_GOLD_DK, C_GOLD_HI, 0.45 + 0.55 * max(0, n.z)),
        cap_bottom=True, cap_top=True)

    export_parts("lotus_platform", [toon])


def build_arena_banner():
    """Festive Indian royal pennant standard for Mathura, Arena & festivals."""
    toon = MeshPart("toon")
    toon.lathe([(0.34, 0.0), (0.30, 0.10), (0.20, 0.22), (0.10, 0.30)], seg=10,
               col_fn=C_STONE, cap_bottom=True, cap_top=True)
    toon.prism_along((0, 0, 0.24), (0, 0, 3.6), 0.06, 0.04, seg=8, col_fn=C_GOLD_DK)
    add_kalasa(toon, (0, 0, 3.55), scale=0.45)
    toon.prism_along((0, 0, 3.25), (0.95, 0, 3.25), 0.03, 0.025, seg=6, col_fn=C_GOLD)

    def banner_pos(u, v):
        hw = 0.42 * (1.0 - u * 0.82)
        z = 2.86 + (v - 0.5) * 2.0 * hw
        wave = math.sin(u * 4.2) * 0.11
        return (0.06 + u * 1.45, wave, z)
    toon.grid_patch(5, 8, banner_pos,
                    col_fn=lambda co, n: C_RED if (co.x < 0.78) else C_SAFFRON, double_sided=True)
    export_parts("arena_banner", [toon])


BUILDERS = {
    "hut_vraja": build_hut_vraja,
    "palace_tower": build_palace_tower,
    "pillar_lotus": build_pillar_lotus,
    "gate_arch": build_gate_arch,
    "tent_royal": build_tent_royal,
    "throne_royal": build_throne_royal,
    "lamp_dipa": build_lamp_dipa,
    "fire_pit": build_fire_pit,
    "lotus_platform": build_lotus_platform,
    "arena_banner": build_arena_banner,
}


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    names = args or list(BUILDERS.keys())
    for name in names:
        if name not in BUILDERS:
            print(f"Unknown model: {name}")
            continue
        reset_scene()
        BUILDERS[name]()
    print(f"Done: {len(names)} Blender models built into {OUT_DIR}")


if __name__ == "__main__":
    main()
