#!/usr/bin/env python3
"""Render a 3/4 preview sheet of the exported Blender .glb models using Workbench/EEVEE."""
import math
import os
import sys
import bpy
from mathutils import Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
MODELS_DIR = os.path.join(REPO_ROOT, "assets", "models")
OUT_DIR = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else os.path.join(REPO_ROOT, "build", "model_previews")
os.makedirs(OUT_DIR, exist_ok=True)

names = sorted(f[:-4] for f in os.listdir(MODELS_DIR) if f.endswith(".glb"))

for name in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS_DIR, f"{name}.glb"))
    objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not objs:
        continue
    # Compute bounding box
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ctr = (mn + mx) * 0.5
    size = (mx - mn).length

    # Make vertex colors clearly visible in Workbench/Cycles
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "VERTEX"
    scene.display.shading.show_cavity = True
    scene.display.shading.show_object_outline = True
    scene.display.shading.object_outline_color = (0.18, 0.11, 0.10)
    scene.render.resolution_x = 480
    scene.render.resolution_y = 400
    scene.render.film_transparent = False
    scene.world = bpy.data.worlds.new("W")
    scene.world.color = (0.92, 0.86, 0.78)

    cam_data = bpy.data.cameras.new("Cam")
    cam = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam)
    dist = size * 1.45
    cam.location = ctr + Vector((dist * 0.62, -dist * 0.88, dist * 0.42))
    direction = ctr - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam

    out_path = os.path.join(OUT_DIR, f"{name}.png")
    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    print(f"rendered {name} -> {out_path}")
