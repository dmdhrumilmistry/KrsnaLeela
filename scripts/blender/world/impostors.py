"""Far trees: each tree of nature.py photographed from three sides in Cycles,
its own leaves and bark lit by the light the crown lets in, and laid in one
sheet. The game draws a far tree as three crossed cards wearing these
pictures, so the horizon reads as a forest and not as lumps.

Writes impostor_color.png (RGBA) and impostors.json:
{ size: [w, h], cell, views: [azimuths], trees: { name: { s: card side in metres,
  y: card middle above the root, cells: [[x, y], ...] } } }.

    python impostors.py <nature_color image> <out dir>
"""
import json
import os
import sys

import bpy
import numpy as np
from PIL import Image
from scipy import ndimage

import nature
from core import to_srgb
from sheet import scene_setup

CELL = 256          # pixels a view, in the sheet
SHOT = 512          # pixels a view, as rendered (then halved: smooth edges)
VIEWS = (0.0, np.pi / 3, 2 * np.pi / 3)
KINDS = ('ashoka', 'banyan', 'palm', 'silver', 'golden', 'kadamba', 'neem', 'mango', 'tamala', 'arjuna', 'tala', 'deadtree', 'kadamba_lean')


def material(name, image, ao):
    """Leaves and bark as they are: the sheet's colour under the vertex tint,
    cut out where the sheet is clear. With `ao`, how much sky reaches them."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = image
    tex.interpolation = 'Closest'
    uv = nt.nodes.new('ShaderNodeUVMap')
    uv.uv_map = 'UVMap'
    nt.links.new(uv.outputs[0], tex.inputs[0])
    if ao:
        a = nt.nodes.new('ShaderNodeAmbientOcclusion')
        a.samples = 8
        a.inputs['Distance'].default_value = 2.2
        nt.links.new(a.outputs['AO'], em.inputs[0])
    else:
        vc = nt.nodes.new('ShaderNodeVertexColor')
        vc.layer_name = 'Col'
        mul = nt.nodes.new('ShaderNodeMix')
        mul.data_type = 'RGBA'
        mul.blend_type = 'MULTIPLY'
        mul.inputs['Factor'].default_value = 1.0
        nt.links.new(tex.outputs['Color'], mul.inputs['A'])
        nt.links.new(vc.outputs['Color'], mul.inputs['B'])
        nt.links.new(mul.outputs['Result'], em.inputs[0])
    cut = nt.nodes.new('ShaderNodeMath')
    cut.operation = 'GREATER_THAN'
    cut.inputs[1].default_value = 0.42
    nt.links.new(tex.outputs['Alpha'], cut.inputs[0])
    clear = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(cut.outputs[0], mix.inputs[0])
    nt.links.new(clear.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    return mat


def render(sc, path):
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(path)
    im.alpha_mode = 'CHANNEL_PACKED'
    px = np.empty(SHOT * SHOT * 4, np.float32)
    im.pixels.foreach_get(px)
    bpy.data.images.remove(im)
    os.remove(path)
    return px.reshape(SHOT, SHOT, 4)[::-1].astype(float)        # rows from the top


def main(sheet, out):
    sc, cam = scene_setup()
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.resolution_x = sc.render.resolution_y = SHOT
    sc.cycles.samples = 12
    if os.environ.get('BLENDER_THREADS'):
        sc.render.threads_mode = 'FIXED'
        sc.render.threads = int(os.environ['BLENDER_THREADS'])
    image = bpy.data.images.load(os.path.abspath(sheet))
    image.alpha_mode = 'STRAIGHT'
    base, shade = material('albedo', image, False), material('sky', image, True)
    mat = nature.plain_material('Nature')
    cols = 8
    rows = int(np.ceil(len(KINDS) * len(VIEWS) / cols))
    atlas = np.zeros((rows * CELL, cols * CELL, 4))
    info = {'size': [cols * CELL, rows * CELL], 'cell': CELL, 'views': list(VIEWS), 'trees': {}}
    k = 0
    for name in KINDS:
        before = set(bpy.data.objects)
        nature.TREES[name](mat)
        made = [o for o in bpy.data.objects if o not in before]
        for o in made:
            if o.name.endswith('_far'):
                bpy.data.objects.remove(o, do_unlink=True)
        ob = next(o for o in bpy.data.objects if o.name == name)
        V = np.array([v.co[:] for v in ob.data.vertices])
        top = V[:, 2].max()
        reach = np.hypot(V[:, 0], V[:, 1]).max()
        S = max(2 * reach, top) * 1.04
        zc = top / 2
        cam.data.ortho_scale = S
        cam.data.clip_end = 200
        cells = []
        for a in VIEWS:
            d = np.array([-np.sin(a), np.cos(a), 0.0])
            cam.location = tuple(np.array([0, 0, zc]) - d * 60)
            cam.rotation_euler = (np.pi / 2, 0, a)
            ob.data.materials.clear()
            ob.data.materials.append(base)
            C = render(sc, os.path.join(out, f'imp_{name}_c.exr'))
            ob.data.materials[0] = shade
            A = render(sc, os.path.join(out, f'imp_{name}_a.exr'))
            alpha = C[..., 3]
            un = lambda q: q[..., :3] / np.maximum(alpha[..., None], 1e-3)  # noqa: E731
            # (The leaves' own tint already holds how deep in the crown they are.)
            col = un(C) * (0.58 + 0.42 * un(A)[..., :1])
            # Halve, weighting by cover, then let the colour run out under the
            # clear parts so the mips keep no dark fringe.
            pre = np.dstack([col * alpha[..., None], alpha])
            small = pre.reshape(CELL, 2, CELL, 2, 4).mean((1, 3))
            a2 = small[..., 3]
            c2 = small[..., :3] / np.maximum(a2[..., None], 1e-4)
            hole = a2 < 0.02
            if hole.any() and (~hole).any():
                idx = ndimage.distance_transform_edt(hole, return_distances=False, return_indices=True)
                c2 = c2[idx[0], idx[1]]
            x, y = (k % cols) * CELL, (k // cols) * CELL
            atlas[y:y + CELL, x:x + CELL] = np.dstack([to_srgb(c2), np.clip(a2 * 1.15, 0, 1)])
            cells.append([x, y])
            k += 1
        info['trees'][name] = {'s': round(float(S), 3), 'y': round(float(zc), 3), 'cells': cells}
        bpy.data.objects.remove(ob, do_unlink=True)
        print(f'  {name}: card {S:.1f} m', flush=True)
    Image.fromarray((np.clip(atlas, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(os.path.join(out, 'impostor_color.png'))
    with open(os.path.join(out, 'impostors.json'), 'w') as f:
        json.dump(info, f)


if __name__ == '__main__':
    os.makedirs(sys.argv[2], exist_ok=True)
    main(sys.argv[1], sys.argv[2])
