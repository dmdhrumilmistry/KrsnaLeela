import {
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  Quaternion,
  Vector3,
} from 'three';
import { MeshToonNodeMaterial } from 'three/webgpu';
import {
  cameraPosition,
  float,
  mx_noise_float,
  positionLocal,
  positionWorld,
  time,
  uniform,
  vec3,
} from 'three/tsl';
import { cylinder, mat, sphere } from '../core/Factory';
import type { Collider } from '../gameplay/Physics';
import type { Terrain } from './Terrain';
import { PALETTE } from './palette';
import { gradientMap } from './cel';

/**
 * Trees, groves and grass.
 *
 * Every plant is an InstancedMesh: a grove of two hundred kadamba trees is four
 * draw calls, not eight hundred. Wind lives in a TSL vertex shader keyed on
 * world position, so each instance sways out of phase with its neighbours
 * without any per-instance data being uploaded.
 */

/**
 * Vertex-shader wind, shared by canopies and grass.
 *
 * Toon rather than standard: vegetation is most of the screen in this game, and
 * leaving it on a PBR material while everything else went cel would have left
 * the trees smoothly shaded in the middle of a flat-filled world. The gradient
 * ramp is the same one the rest of the surfaces use, so a leaf and a hut break
 * into shade at the same angle.
 */
function windMaterial(opts: {
  colour: number;
  /** How far the top of the mesh moves, in world units. */
  amount: number;
  /** Height at which the sway reaches full strength -- below this it tapers. */
  pivot: number;
  /** Accepted for call-site compatibility; a cel surface has no specular. */
  roughness?: number;
}): MeshToonNodeMaterial {
  const material = new MeshToonNodeMaterial();
  material.color = new Color(opts.colour);
  material.gradientMap = gradientMap(2, 0.55);

  const strength = uniform(float(opts.amount));

  // Phase from world position so neighbouring instances differ, and taper by
  // local height so trunks stay planted while canopies move.
  const phase = positionWorld.x.mul(0.11).add(positionWorld.z.mul(0.09));
  const sway = mx_noise_float(vec3(phase, time.mul(0.55), phase.mul(0.5)));
  const taper = positionLocal.y.div(opts.pivot).clamp(0, 1);
  const push = sway.mul(strength).mul(taper);

  material.positionNode = positionLocal.add(vec3(push, push.mul(0.18).abs().negate(), push.mul(0.6)));
  return material;
}

export interface GroveOptions {
  terrain: Terrain;
  count: number;
  seed?: number;
  minRadius?: number;
  maxRadius?: number;
  /** Reject a candidate position; used to keep clearings and paths clear. */
  reject?: (x: number, z: number) => boolean;
  scale?: number;
  /** Kadamba is the Vrindavan default; tala is the palm grove at Talavana. */
  species?: 'kadamba' | 'tala' | 'arjuna';
  /** Baked canopy detail. Distant groves can drop to `low`. */
  detail?: 'high' | 'low';
}

export interface Grove {
  group: Group;
  /** Trunk colliders, so the player cannot walk through trees. */
  colliders: Collider[];
  /**
   * Canopy volumes, for the camera only.
   *
   * These are deliberately kept out of `colliders`: the player is meant to walk
   * under a tree, but a third-person camera that ends up inside a canopy fills
   * the screen with leaves, so the spring arm needs to know they are there.
   */
  canopies: Collider[];
  dispose(): void;
}

const matrix = new Matrix4();
const quat = new Quaternion();
const scaleVec = new Vector3();
const posVec = new Vector3();

/** A grove of instanced trees placed on walkable ground. */
export function buildGrove(opts: GroveOptions): Grove {
  const { terrain } = opts;
  const seed = opts.seed ?? 3;
  const species = opts.species ?? 'kadamba';
  const baseScale = opts.scale ?? 1;

  const spots = terrain
    .scatter(opts.count * 2, seed, opts.minRadius ?? 0, opts.maxRadius ?? Infinity)
    .filter((p) => !opts.reject?.(p.x, p.z))
    .slice(0, opts.count);

  const group = new Group();
  const colliders: Collider[] = [];
  const canopies: Collider[] = [];

  const trunkHeight = species === 'tala' ? 9 : 4.4;
  const trunkRadius = species === 'tala' ? 0.28 : 0.42;

  const trunkGeo = cylinder(trunkRadius * 0.75, trunkRadius, trunkHeight, 7);
  const trunkMat = mat({
    colour: species === 'arjuna' ? PALETTE.parchment : PALETTE.trunk,
  });
  const trunks = new InstancedMesh(trunkGeo, trunkMat, spots.length);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  // Smooth, not faceted. A displaced icosahedron here made the ink pass draw
  // every triangle edge, because each facet meets the next at a different
  // normal -- the trees came out as wireframe balls. A sphere has one continuous
  // normal field, so the only edge the pass finds is the outline.
  const canopyGeo = species === 'tala' ? cylinder(0.1, 2.6, 0.5, 7) : sphere(2.5, 14);
  const canopyMat = windMaterial({
    colour: species === 'tala' ? PALETTE.leafDark : PALETTE.leaf,
    amount: species === 'tala' ? 0.55 : 0.34,
    pivot: 3,
  });
  const canopyMeshes = new InstancedMesh(canopyGeo, canopyMat, spots.length);
  canopyMeshes.castShadow = true;

  spots.forEach((p, i) => {
    // Deterministic per-instance variation from the index.
    const h = Math.sin(i * 91.7 + seed) * 0.5 + 0.5;
    const s = baseScale * (0.78 + h * 0.5);
    const yaw = h * Math.PI * 2;

    posVec.set(p.x, p.y + (trunkHeight * s) / 2, p.z);
    quat.setFromAxisAngle(new Vector3(0, 1, 0), yaw);
    scaleVec.set(s, s, s);
    trunks.setMatrixAt(i, matrix.compose(posVec, quat, scaleVec));

    posVec.set(p.x, p.y + trunkHeight * s * (species === 'tala' ? 0.98 : 0.86), p.z);
    scaleVec.set(s * (0.85 + h * 0.4), s * (species === 'tala' ? 0.5 : 0.8), s * (0.85 + h * 0.4));
    canopyMeshes.setMatrixAt(i, matrix.compose(posVec, quat, scaleVec));

    colliders.push({
      kind: 'cylinder',
      centre: new Vector3(p.x, p.y + trunkHeight * s * 0.5, p.z),
      radius: trunkRadius * s * 1.1,
      height: trunkHeight * s,
    });
    canopies.push({
      kind: 'sphere',
      centre: new Vector3(p.x, p.y + trunkHeight * s * (species === 'tala' ? 0.98 : 0.86), p.z),
      radius: 2.6 * s,
    });
  });

  trunks.instanceMatrix.needsUpdate = true;
  canopyMeshes.instanceMatrix.needsUpdate = true;
  group.add(trunks, canopyMeshes);

  return {
    group,
    colliders,
    canopies,
    dispose(): void {
      trunks.dispose();
      canopyMeshes.dispose();
      canopyMat.dispose();
    },
  };
}

export interface GrassOptions {
  terrain: Terrain;
  count: number;
  seed?: number;
  /** Grass fades out past this distance, so the count can stay high near camera. */
  fadeDistance?: number;
  colour?: number;
}

/**
 * Ground cover, as low rounded tufts.
 *
 * This started out as thin tapered blades and that failed for two separate
 * reasons. Visually, the reference art has no individual blades at all -- ground
 * is a flat fill with occasional clumps standing on it. Technically, a blade is
 * one or two pixels wide at any distance, so the ink pass outlined it entirely
 * and a field of grass turned into a field of black spikes.
 *
 * Squashed spheres solve both: they read as clumps, and they are wide enough
 * that the outline sits around them instead of consuming them.
 */
export function buildGrass(opts: GrassOptions): Grove {
  const spots = opts.terrain.scatter(opts.count, opts.seed ?? 11);

  const material = windMaterial({
    colour: opts.colour ?? PALETTE.leaf,
    amount: 0.1,
    pivot: 0.5,
  });

  // Distance fade, so the tuft field ends in haze rather than a hard ring.
  const fade = uniform(float(opts.fadeDistance ?? 70));
  const dist = positionWorld.sub(cameraPosition).length();
  material.opacityNode = float(1).sub(dist.div(fade).clamp(0, 1).pow(3));
  material.transparent = true;

  const mesh = new InstancedMesh(sphere(0.26, 10), material, spots.length);
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  spots.forEach((p, i) => {
    const h = Math.sin(i * 33.7) * 0.5 + 0.5;
    const s = 0.7 + h * 0.8;
    posVec.set(p.x, p.y + 0.05 * s, p.z);
    quat.setFromAxisAngle(new Vector3(0, 1, 0), h * Math.PI * 2);
    // Flattened hard: a clump hugging the ground, not a ball sitting on it.
    // Roughly spherical. Squashed hard, these read as discs lying on the ground
    // rather than as clumps growing out of it.
    scaleVec.set(s * 1.05, s * 0.85, s * 1.05);
    mesh.setMatrixAt(i, matrix.compose(posVec, quat, scaleVec));
  });
  mesh.instanceMatrix.needsUpdate = true;

  const group = new Group();
  group.add(mesh);

  return {
    group,
    colliders: [],
    canopies: [],
    dispose(): void {
      mesh.dispose();
      material.dispose();
    },
  };
}

/** A single hero tree, for landmarks like the twin arjuna trees. */
export function buildTree(species: 'kadamba' | 'arjuna' | 'tala', scale = 1): Group {
  const group = new Group();
  const trunkHeight = species === 'tala' ? 9 : 5;
  const trunk = new Mesh(
    cylinder(0.3 * scale, 0.5 * scale, trunkHeight * scale, 9),
    mat({ colour: species === 'arjuna' ? PALETTE.parchment : PALETTE.earth, roughness: 0.9, flat: true }),
  );
  trunk.position.y = (trunkHeight * scale) / 2;
  trunk.castShadow = true;
  group.add(trunk);

  const canopy = new Mesh(
    species === 'tala' ? cylinder(0.2 * scale, 3 * scale, 0.6 * scale, 8) : sphere(2.4 * scale, 12),
    mat({ colour: PALETTE.leaf, roughness: 0.82, flat: true }),
  );
  canopy.position.y = trunkHeight * scale * (species === 'tala' ? 1 : 0.92);
  canopy.scale.y = species === 'tala' ? 1 : 0.78;
  canopy.castShadow = true;
  group.add(canopy);

  return group;
}
