import {
  Group,
  Mesh,
  PointLight,
  Vector3,
} from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { float, mix, mx_noise_float, positionLocal, time, vec3 } from 'three/tsl';
import { box, cone, cylinder, mat, rock, sphere, torus } from '../core/Factory';
import type { Collider } from '../gameplay/Physics';
import type { Terrain } from './Terrain';
import { PALETTE } from './palette';

export interface Prop {
  group: Group;
  colliders: Collider[];
}

/** A cowherd's hut: mud walls, thatched cone roof. */
export function buildHut(at: Vector3, yaw = 0, scale = 1): Prop {
  const group = new Group();
  group.position.copy(at);
  group.rotation.y = yaw;

  const wallHeight = 2.4 * scale;
  const radius = 2.2 * scale;

  const walls = new Mesh(
    cylinder(radius, radius * 1.05, wallHeight, 10),
    mat({ colour: PALETTE.sandstone, roughness: 0.94, flat: true }),
  );
  walls.position.y = wallHeight / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  const roof = new Mesh(
    cone(radius * 1.42, 1.8 * scale, 10),
    mat({ colour: PALETTE.earth, roughness: 0.96, flat: true }),
  );
  roof.position.y = wallHeight + 0.9 * scale;
  roof.castShadow = true;
  group.add(roof);

  // Doorway, as a dark recess rather than a hole in the geometry.
  const door = new Mesh(box(0.9 * scale, 1.5 * scale, 0.12), mat({ colour: PALETTE.ink, roughness: 1 }));
  door.position.set(0, 0.75 * scale, radius * 0.99);
  group.add(door);

  return {
    group,
    colliders: [{
      kind: 'cylinder',
      centre: new Vector3(at.x, at.y + wallHeight / 2, at.z),
      radius: radius * 1.02,
      height: wallHeight,
    }],
  };
}

/** A clay butter pot. Returns the mesh so levels can track and remove them. */
export function buildPot(scale = 1): Mesh {
  const pot = new Mesh(sphere(0.34 * scale, 12), mat({ colour: 0x9c5a3c, roughness: 0.88, flat: true }));
  pot.scale.set(1, 1.18, 1);
  pot.castShadow = true;

  const rim = new Mesh(torus(0.2 * scale, 0.05 * scale, 6, 12), mat({ colour: 0x7d4530, roughness: 0.9 }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.34 * scale;
  pot.add(rim);

  const butter = new Mesh(sphere(0.19 * scale, 10), mat({
    colour: PALETTE.parchment,
    roughness: 0.55,
    emissive: PALETTE.marigold,
    emissiveIntensity: 0.12,
  }));
  butter.position.y = 0.3 * scale;
  butter.scale.y = 0.55;
  pot.add(butter);

  return pot;
}

/** The wooden grinding mortar Krsna is tied to in the Damodara pastime. */
export function buildMortar(scale = 1): Mesh {
  const mortar = new Mesh(
    cylinder(0.42 * scale, 0.5 * scale, 0.86 * scale, 12),
    mat({ colour: 0x6b4a2f, roughness: 0.92, flat: true }),
  );
  mortar.castShadow = true;
  const hollow = new Mesh(cylinder(0.3 * scale, 0.3 * scale, 0.2 * scale, 12), mat({ colour: PALETTE.ink, roughness: 1 }));
  hollow.position.y = 0.36 * scale;
  mortar.add(hollow);
  return mortar;
}

/**
 * A lamp shrine. One stands for each pastime in the hub, unlit until the
 * pastime has been played, and the flame is a TSL-animated cone rather than a
 * particle system -- one draw call for something that only has to flicker.
 */
export interface Shrine extends Prop {
  /** Lights the flame and turns the halo on. */
  light(): void;
  readonly lit: boolean;
  /** World position of the interaction point. */
  readonly anchor: Vector3;
}

export function buildShrine(at: Vector3, startLit: boolean): Shrine {
  const group = new Group();
  group.position.copy(at);

  const plinth = new Mesh(
    cylinder(0.5, 0.62, 1.1, 10),
    mat({ colour: PALETTE.sandstone, roughness: 0.86, flat: true }),
  );
  plinth.position.y = 0.55;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const bowl = new Mesh(sphere(0.3, 12), mat({ colour: 0x7d4530, roughness: 0.8 }));
  bowl.scale.set(1, 0.45, 1);
  bowl.position.y = 1.16;
  group.add(bowl);

  const flameMat = new MeshStandardNodeMaterial();
  flameMat.transparent = true;
  flameMat.depthWrite = false;
  // A flame is emissive, not lit -- shading it makes it look like plastic.
  flameMat.roughness = 1;

  const flicker = mx_noise_float(vec3(positionLocal.y.mul(3), time.mul(5.5), 0));
  const heat = positionLocal.y.mul(2.6).add(0.45).clamp(0, 1);
  flameMat.colorNode = mix(vec3(1.0, 0.86, 0.42), vec3(1.0, 0.35, 0.06), heat);
  flameMat.emissiveNode = mix(vec3(1.0, 0.72, 0.24), vec3(0.9, 0.2, 0.02), heat).mul(2.2);
  flameMat.opacityNode = float(1).sub(heat).mul(flicker.mul(0.25).add(0.8));
  // Squash and lean the flame from the same noise, so it dances.
  flameMat.positionNode = positionLocal.mul(vec3(
    flicker.mul(0.12).add(0.94),
    flicker.mul(0.22).add(1.0),
    flicker.mul(0.12).add(0.94),
  )).add(vec3(flicker.mul(0.06), 0, flicker.mul(0.05).negate()));

  const flame = new Mesh(cone(0.13, 0.44, 8), flameMat);
  flame.position.y = 1.42;
  flame.visible = startLit;
  group.add(flame);

  const halo = new PointLight(PALETTE.marigold, startLit ? 6 : 0, 9, 2);
  halo.position.y = 1.5;
  group.add(halo);

  let lit = startLit;

  return {
    group,
    anchor: at.clone(),
    get lit(): boolean {
      return lit;
    },
    light(): void {
      lit = true;
      flame.visible = true;
      halo.intensity = 6;
    },
    colliders: [{
      kind: 'cylinder',
      centre: new Vector3(at.x, at.y + 0.55, at.z),
      radius: 0.62,
      height: 1.1,
    }],
  };
}

/**
 * Govardhana Hill.
 *
 * Built as one displaced icosahedron rather than terrain, because the hill has
 * to be liftable: the level picks the whole group up and tilts it, which a
 * heightfield cannot do.
 */
export function buildGovardhana(scale = 1): { group: Group; radius: number; height: number } {
  const group = new Group();
  const radius = 26 * scale;
  const height = 15 * scale;

  const body = new Mesh(rock(radius, 3), mat({ colour: 0x6f5a48, roughness: 0.95, flat: true }));
  body.scale.set(1, (height / radius) * 1.1, 0.86);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Scrub and trees on the flanks, thinning towards the top.
  for (let i = 0; i < 34; i += 1) {
    const a = i * 2.399963;
    const r = radius * (0.35 + ((i * 37) % 55) / 100);
    const y = height * 0.55 * (1 - r / radius) + 1.5;
    const bush = new Mesh(rock(1.2 + ((i * 13) % 9) / 10, 0), mat({ colour: PALETTE.leafDark, roughness: 0.9, flat: true }));
    bush.position.set(Math.cos(a) * r, y, Math.sin(a) * r * 0.86);
    bush.castShadow = true;
    group.add(bush);
  }

  return { group, radius, height };
}

/**
 * Places a village of huts on walkable ground, leaving the centre clear.
 * Returns everything as one prop so the caller has a single dispose path.
 */
export function buildVillage(terrain: Terrain, count: number, seed: number, centre = new Vector3()): Prop {
  const group = new Group();
  const colliders: Collider[] = [];
  const spots = terrain.scatter(count * 3, seed, 9, 34);

  let placed = 0;
  for (const spot of spots) {
    if (placed >= count) break;
    if (spot.distanceTo(centre) < 9) continue;
    const yaw = Math.atan2(centre.x - spot.x, centre.z - spot.z);
    const hut = buildHut(spot, yaw, 0.85 + ((placed * 29) % 40) / 100);
    group.add(hut.group);
    colliders.push(...hut.colliders);
    placed += 1;
  }

  // A well at the centre, so the village reads as having a middle.
  const well = new Mesh(cylinder(1.1, 1.2, 1, 12), mat({ colour: PALETTE.sandstone, roughness: 0.9, flat: true }));
  well.position.copy(centre).setY(terrain.heightAt(centre.x, centre.z) + 0.5);
  well.castShadow = true;
  group.add(well);
  colliders.push({
    kind: 'cylinder',
    centre: well.position.clone(),
    radius: 1.25,
    height: 1,
  });

  return { group, colliders };
}
