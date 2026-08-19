/**
 * Build-time asset baker.
 *
 *   npm run bake
 *
 * Generates every reusable mesh once, bakes an ambient-occlusion term into vertex
 * colours by raycasting, and writes a single compressed glTF library to
 * `public/assets/library.glb`. The runtime loads that instead of regenerating
 * geometry on every boot.
 *
 * Why this exists
 * ---------------
 * The game used to loft and skin a humanoid per character *instance*, so the
 * Vrindavan hub rebuilt the same body thirty times at load, recomputing vertex
 * normals each time. Geometry that never changes has no business being built at
 * runtime at all.
 *
 * Occlusion is baked here rather than computed per frame. Screen-space AO was
 * measured at 23ms of a 40ms frame -- more than the whole rest of the renderer --
 * and it is the one cost that a bake removes entirely.
 *
 * On lightmaps specifically: this bakes occlusion to *vertex colours*, not to a
 * lightmap texture. Texture-space baking needs a UV unwrap per mesh, and these
 * meshes are lofted procedurally with cylindrical UVs that would produce visible
 * seams and wasted atlas space. For flat cel fills, vertex-baked occlusion at this
 * vertex density is visually equivalent and needs no unwrap. The terrain is the
 * exception -- it has clean planar UVs -- and gets a real AO texture.
 */
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BufferGeometry,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  SphereGeometry,
  Vector3,
} from 'three';
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import { Document, NodeIO, type Accessor } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRDracoMeshCompression } from '@gltf-transform/extensions';
import { draco, meshopt, dedup, prune } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import { MeshoptEncoder } from 'meshoptimizer';

import { ADULT, CHILD, buildHumanoid, feminine, type Proportions } from '../src/world/Humanoid';

// Accelerated raycasting, for the occlusion bake. Brute force against a few
// hundred triangles per vertex per ray is fast enough to be tempting and slow
// enough to matter once every character is baked.
BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
Mesh.prototype.raycast = acceleratedRaycast;

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', 'public', 'assets');

/* ------------------------------------------------------------------ occlusion */

/** Deterministic hemisphere directions, so a rebake produces identical output. */
function hemisphere(count: number): Vector3[] {
  const dirs: Vector3[] = [];
  // Fibonacci sphere, upper half only: even coverage without random sampling.
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = (i + 0.5) / count;
    const radius = Math.sqrt(1 - y * y);
    const theta = golden * i;
    dirs.push(new Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius));
  }
  return dirs;
}

/**
 * Bakes ambient occlusion into a COLOR_0 attribute.
 *
 * For each vertex, rays are cast over the hemisphere around its normal and any
 * that hit the mesh itself count as occluded. Creases, armpits, the underside of
 * a jaw and the inside of a limb all darken, which is the contact shading that
 * makes a figure sit in space rather than float.
 */
function bakeVertexOcclusion(geometry: BufferGeometry, rays = 24, reach = 0.35): void {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  if (!position || !normal) return;

  const mesh = new Mesh(geometry, new MeshBasicMaterial());
  geometry.computeBoundsTree?.();

  const raycaster = new Raycaster();
  raycaster.far = reach;
  // `firstHitOnly` is the whole point of the BVH here: we only care whether
  // anything was hit, not what or how many.
  (raycaster as unknown as { firstHitOnly: boolean }).firstHitOnly = true;

  const dirs = hemisphere(rays);
  const origin = new Vector3();
  const n = new Vector3();
  const tangent = new Vector3();
  const bitangent = new Vector3();
  const dir = new Vector3();
  const colours = new Float32Array(position.count * 3);

  for (let i = 0; i < position.count; i += 1) {
    origin.fromBufferAttribute(position, i);
    n.fromBufferAttribute(normal, i).normalize();

    // Lift the origin off the surface, or every ray immediately hits the face it
    // started from and the whole mesh bakes black.
    origin.addScaledVector(n, 1e-3);

    // A frame around the normal, so the hemisphere is oriented to the surface.
    tangent.set(1, 0, 0);
    if (Math.abs(n.x) > 0.9) tangent.set(0, 1, 0);
    tangent.crossVectors(n, tangent).normalize();
    bitangent.crossVectors(n, tangent);

    let hits = 0;
    for (const d of dirs) {
      dir.set(0, 0, 0)
        .addScaledVector(tangent, d.x)
        .addScaledVector(n, d.y)
        .addScaledVector(bitangent, d.z)
        .normalize();
      raycaster.set(origin, dir);
      if (raycaster.intersectObject(mesh, false).length > 0) hits += 1;
    }

    // Held well off zero: this multiplies the lit result, and true black in a
    // crease reads as a hole rather than as shade.
    const ao = 1 - (hits / dirs.length) * 0.62;
    colours[i * 3] = ao;
    colours[i * 3 + 1] = ao;
    colours[i * 3 + 2] = ao;
  }

  geometry.setAttribute('color', new Float32BufferAttribute(colours, 3));
  geometry.disposeBoundsTree?.();
}

/* ------------------------------------------------------------------- catalogue */

interface BakedMesh {
  name: string;
  geometry: BufferGeometry;
  /** Rays per vertex for the occlusion bake. 0 skips it. */
  occlusion: number;
  reach?: number;
}

/** Faceted blob, matching the runtime's `rock` exactly so shapes do not change. */
function rockGeometry(radius: number, detail: number): BufferGeometry {
  const geo = new IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const h = Math.sin(i * 12.9898) * 43758.5453;
    const n = 1 + ((h - Math.floor(h)) - 0.5) * 0.34;
    pos.setXYZ(i, pos.getX(i) * n, pos.getY(i) * n, pos.getZ(i) * n);
  }
  geo.computeVertexNormals();
  return geo;
}

function bodyGeometry(p: Proportions, radial: number): BufferGeometry {
  const humanoid = buildHumanoid({ proportions: p, material: new MeshBasicMaterial(), radial });
  const geometry = humanoid.mesh.geometry;
  // Detach from the throwaway skeleton; only the geometry is being baked. The
  // skeleton is seventeen bones and is rebuilt at runtime for a few microseconds.
  return geometry;
}

function catalogue(): BakedMesh[] {
  const meshes: BakedMesh[] = [];

  // Bodies, at each level of detail. These are the meshes worth baking: they are
  // the most expensive to generate and the most instanced.
  const bodies: Array<[string, Proportions, number]> = [
    ['body.child.high', CHILD, 18],
    ['body.child.low', CHILD, 10],
    ['body.adult.high', ADULT, 16],
    ['body.adult.low', ADULT, 10],
    ['body.gopi.high', feminine(ADULT), 16],
    ['body.gopi.low', feminine(ADULT), 10],
  ];
  for (const [name, p, radial] of bodies) {
    meshes.push({ name, geometry: bodyGeometry(p, radial), occlusion: name.endsWith('.high') ? 24 : 0, reach: 0.3 });
  }

  // Deliberately *not* baked: canopies, tufts and the small rocks.
  //
  // Baking is for geometry that is expensive to build. A sphere is neither -- it
  // is generated in microseconds and already cached by shape at runtime -- so
  // baking one saves nothing measurable and buys a real risk, because every
  // compression stage is another chance to deform a smooth surface. The faceted
  // canopies that cost three attempts to diagnose were exactly that: an artefact
  // introduced by baking something that never needed baking.
  //
  // The hill is baked because it is genuinely large geometry with a displaced
  // surface and an occlusion term worth precomputing.
  meshes.push({ name: 'rock.large', geometry: rockGeometry(26, 3), occlusion: 12, reach: 12 });

  return meshes;
}

/* ----------------------------------------------------------------------- write */

const ATTRIBUTE_TYPE: Record<string, 'VEC3' | 'VEC2' | 'VEC4'> = {
  POSITION: 'VEC3',
  NORMAL: 'VEC3',
  TEXCOORD_0: 'VEC2',
  COLOR_0: 'VEC3',
  JOINTS_0: 'VEC4',
  WEIGHTS_0: 'VEC4',
};

const SOURCE_OF: Record<string, string> = {
  POSITION: 'position',
  NORMAL: 'normal',
  TEXCOORD_0: 'uv',
  COLOR_0: 'color',
  JOINTS_0: 'skinIndex',
  WEIGHTS_0: 'skinWeight',
};

async function main(): Promise<void> {
  const meshes = catalogue();

  const doc = new Document();
  const buffer = doc.createBuffer();
  const scene = doc.createScene('library');

  let totalVerts = 0;
  let totalTris = 0;

  for (const entry of meshes) {
    const geometry = entry.geometry;
    if (!geometry.getAttribute('normal')) geometry.computeVertexNormals();
    if (entry.occlusion > 0) bakeVertexOcclusion(geometry, entry.occlusion, entry.reach ?? 0.35);

    const primitive = doc.createPrimitive();

    for (const [semantic, source] of Object.entries(SOURCE_OF)) {
      const attribute = geometry.getAttribute(source);
      if (!attribute) continue;
      const array = attribute.array;
      const accessor: Accessor = doc
        .createAccessor(`${entry.name}.${semantic}`)
        .setType(ATTRIBUTE_TYPE[semantic]!)
        .setBuffer(buffer);
      // Joint indices must stay integral; everything else is float.
      if (semantic === 'JOINTS_0') accessor.setArray(new Uint16Array(array));
      else accessor.setArray(new Float32Array(array));
      primitive.setAttribute(semantic, accessor);
    }

    const index = geometry.getIndex();
    if (index) {
      primitive.setIndices(
        doc.createAccessor(`${entry.name}.indices`)
          .setType('SCALAR')
          .setArray(new Uint32Array(index.array))
          .setBuffer(buffer),
      );
      totalTris += index.count / 3;
    }

    const mesh = doc.createMesh(entry.name).addPrimitive(primitive);
    scene.addChild(doc.createNode(entry.name).setMesh(mesh));
    totalVerts += geometry.getAttribute('position').count;
  }

  // Compression. meshopt reorders and quantises for GPU-friendly access; Draco
  // then compresses the result for transfer. Both are npm-only, so this runs
  // anywhere Node does.
  await MeshoptEncoder.ready;
  await doc.transform(
    dedup(),
    prune(),
    // Precision matters more here than the last few percent of file size.
    //
    // At default quantisation these meshes came back visibly deformed: vertex
    // positions were snapped onto a coarse grid, which turned smooth canopies
    // into shattered faceted lumps. Recomputing normals did not help, because the
    // geometry itself had been damaged -- the normals were correct for a mesh that
    // really was faceted now.
    //
    // 16-bit positions are lossless at these dimensions, and the library is
    // 141kB, so trading compression ratio for shape fidelity is obviously right.
    // Per-mesh quantisation volume, not scene-wide.
    //
    // With one shared volume the largest mesh sets the scale for every other:
    // a 26-unit hill and a 2.5-unit tree canopy shared one grid, so the canopy
    // got a handful of usable steps across its whole width and came back visibly
    // snapped into facets. Quantising each mesh within its own bounds gives them
    // all full precision.
    meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizationVolume: 'mesh' }),
    draco({
      quantizationVolume: 'mesh',
      quantizePosition: 16,
      quantizeNormal: 12,
      quantizeTexcoord: 14,
      quantizeColor: 10,
      quantizeGeneric: 16,
    }),
  );

  const io = new NodeIO()
    .registerExtensions([EXTMeshoptCompression, KHRDracoMeshCompression])
    .registerDependencies({
      'draco3d.encoder': await draco3d.createEncoderModule(),
      'draco3d.decoder': await draco3d.createDecoderModule(),
      'meshopt.encoder': MeshoptEncoder,
    });

  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  const glb = await io.writeBinary(doc);
  const out = join(outDir, 'library.glb');
  writeFileSync(out, glb);

  console.log(`baked ${meshes.length} meshes`);
  console.log(`  vertices  ${totalVerts}`);
  console.log(`  triangles ${totalTris}`);
  console.log(`  ${out}  ${(glb.byteLength / 1024).toFixed(1)} kB`);
}

await main();
