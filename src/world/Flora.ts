import {
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  Quaternion,
  Vector3,
} from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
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
import { cylinder, mat, rock, sphere } from '../core/Factory';
import type { Collider } from '../gameplay/Physics';
import type { Terrain } from './Terrain';
import { PALETTE } from './palette';

/**
 * Trees, groves and grass.
 *
 * Every plant is an InstancedMesh: a grove of two hundred kadamba trees is four
 * draw calls, not eight hundred. Wind lives in a TSL vertex shader keyed on
 * world position, so each instance sways out of phase with its neighbours
 * without any per-instance data being uploaded.
 */

/** Vertex-shader wind, shared by canopies and grass. */
function windMaterial(opts: {
  colour: number;
  /** How far the top of the mesh moves, in world units. */
  amount: number;
  /** Height at which the sway reaches full strength -- below this it tapers. */
  pivot: number;
  roughness?: number;
}): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial();
  material.color = new Color(opts.colour);
  material.roughness = opts.roughness ?? 0.78;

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
    colour: species === 'arjuna' ? PALETTE.parchment : PALETTE.earth,
    roughness: 0.9,
    flat: true,
  });
  const trunks = new InstancedMesh(trunkGeo, trunkMat, spots.length);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  // Canopy shape carries the species: a broad blob for kadamba, a fan of
  // fronds for tala, a tall column for arjuna.
  const canopyGeo = species === 'tala' ? cylinder(0.1, 2.6, 0.5, 7) : rock(2.5, 1);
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
 * Ground cover. Individually these are just tapered blades; the effect comes
 * from density plus the wind shader, and from fading them out with distance so
 * the field never looks like it ends in a hard line.
 */
export function buildGrass(opts: GrassOptions): Grove {
  const blades = opts.count;
  const spots = opts.terrain.scatter(blades, opts.seed ?? 11);

  const material = windMaterial({
    colour: opts.colour ?? PALETTE.grass,
    amount: 0.22,
    pivot: 0.6,
    roughness: 0.95,
  });

  // Distance fade, done in the shader so no CPU work per blade per frame.
  const fade = uniform(float(opts.fadeDistance ?? 55));
  const dist = positionWorld.sub(cameraPosition).length();
  material.opacityNode = float(1).sub(dist.div(fade).clamp(0, 1)).mul(0.95);
  material.transparent = true;

  const mesh = new InstancedMesh(cylinder(0.0, 0.075, 0.72, 3), material, spots.length);
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  spots.forEach((p, i) => {
    const h = Math.sin(i * 33.7) * 0.5 + 0.5;
    const s = 0.7 + h * 0.9;
    posVec.set(p.x, p.y + 0.36 * s, p.z);
    quat.setFromAxisAngle(new Vector3(0, 1, 0), h * Math.PI * 2);
    scaleVec.set(1, s, 1);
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
