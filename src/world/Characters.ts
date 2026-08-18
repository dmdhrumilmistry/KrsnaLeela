import { Group, Mesh, type Object3D } from 'three';
import { box, capsule, cone, cylinder, mat, sphere, torus } from '../core/Factory';
import { PALETTE } from './palette';

/**
 * Procedural cast.
 *
 * Nobody here is a skinned mesh. Each figure is a small hierarchy of primitives
 * with named joints, and `pose()` rotates those joints from a phase counter --
 * a hand-written walk cycle. It costs a few lines per character and buys a
 * readable silhouette with no rig, no animation data and no asset pipeline.
 */
export interface Figure {
  root: Group;
  /** Advance the animation. `speed` is 0 at rest, 1 at a run. */
  pose(time: number, speed: number): void;
  /** Roughly half the figure's height, for camera and collision framing. */
  halfHeight: number;
}

function limb(radius: number, length: number, colour: number, pivotAtTop = true): Group {
  const joint = new Group();
  const mesh = new Mesh(capsule(radius, length, 8), mat({ colour, roughness: 0.62 }));
  mesh.position.y = pivotAtTop ? -length / 2 : length / 2;
  mesh.castShadow = true;
  joint.add(mesh);
  return joint;
}

interface BipedParts {
  hips: Group;
  torso: Mesh;
  head: Group;
  armL: Group;
  armR: Group;
  legL: Group;
  legR: Group;
}

/**
 * The shared humanoid skeleton. `scale` is a straight multiplier on every
 * dimension, so an infant and an adult come out of the same code.
 */
function biped(opts: {
  scale: number;
  skin: number;
  cloth: number;
  clothLower?: number;
}): { root: Group; parts: BipedParts; halfHeight: number } {
  const s = opts.scale;
  const root = new Group();
  const hips = new Group();
  hips.position.y = 0.92 * s;
  root.add(hips);

  const torso = new Mesh(capsule(0.2 * s, 0.42 * s, 10), mat({ colour: opts.cloth, roughness: 0.68 }));
  torso.position.y = 0.24 * s;
  torso.castShadow = true;
  hips.add(torso);

  // Bare chest above the waist wrap: a second, slightly narrower capsule in
  // skin tone, so the dhoti reads as clothing rather than a painted band.
  const chest = new Mesh(capsule(0.185 * s, 0.2 * s, 10), mat({ colour: opts.skin, roughness: 0.5 }));
  chest.position.y = 0.42 * s;
  hips.add(chest);

  const skirt = new Mesh(
    cylinder(0.22 * s, 0.3 * s, 0.34 * s, 12),
    mat({ colour: opts.clothLower ?? opts.cloth, roughness: 0.72 }),
  );
  skirt.position.y = -0.06 * s;
  skirt.castShadow = true;
  hips.add(skirt);

  const head = new Group();
  head.position.y = 0.62 * s;
  hips.add(head);
  const skull = new Mesh(sphere(0.16 * s, 16), mat({ colour: opts.skin, roughness: 0.48 }));
  skull.castShadow = true;
  head.add(skull);
  const hair = new Mesh(sphere(0.17 * s, 16), mat({ colour: PALETTE.ink, roughness: 0.85 }));
  hair.scale.set(1, 0.82, 1);
  hair.position.y = 0.035 * s;
  head.add(hair);

  const armL = limb(0.055 * s, 0.4 * s, opts.skin);
  const armR = limb(0.055 * s, 0.4 * s, opts.skin);
  armL.position.set(-0.21 * s, 0.44 * s, 0);
  armR.position.set(0.21 * s, 0.44 * s, 0);
  hips.add(armL, armR);

  const legL = limb(0.07 * s, 0.44 * s, opts.skin);
  const legR = limb(0.07 * s, 0.44 * s, opts.skin);
  legL.position.set(-0.09 * s, -0.16 * s, 0);
  legR.position.set(0.09 * s, -0.16 * s, 0);
  hips.add(legL, legR);

  return {
    root,
    parts: { hips, torso, head, armL, armR, legL, legR },
    halfHeight: 0.62 * s,
  };
}

/** Drives a walk/run cycle plus an idle sway on a biped. */
function bipedPose(parts: BipedParts, time: number, speed: number, scale: number): void {
  const stride = time * (6 + speed * 5);
  const swing = Math.sin(stride) * (0.15 + speed * 0.75);
  const counter = Math.sin(stride + Math.PI) * (0.15 + speed * 0.75);

  parts.legL.rotation.x = swing;
  parts.legR.rotation.x = counter;
  parts.armL.rotation.x = counter * 0.75;
  parts.armR.rotation.x = swing * 0.75;

  // Vertical bob at twice stride frequency, plus a breathing idle at rest.
  const bob = Math.abs(Math.sin(stride)) * 0.045 * speed;
  const breathe = Math.sin(time * 1.6) * 0.012 * (1 - speed);
  parts.hips.position.y = (0.92 + bob + breathe) * scale;
  parts.hips.rotation.z = Math.sin(stride) * 0.035 * speed;
  parts.head.rotation.y = Math.sin(time * 0.7) * 0.16 * (1 - speed);
}

/** Krsna as the player character: blue skin, yellow dhoti, peacock crown, flute. */
export function buildKrsna(scale = 1): Figure & { flute: Object3D; crown: Object3D } {
  const { root, parts, halfHeight } = biped({
    scale,
    skin: PALETTE.krsnaSkin,
    cloth: PALETTE.marigold,
    clothLower: PALETTE.saffron,
  });

  const crown = new Group();
  crown.position.y = 0.16 * scale;
  parts.head.add(crown);
  const band = new Mesh(torus(0.15 * scale, 0.022 * scale, 8, 20), mat({
    colour: PALETTE.gold,
    roughness: 0.3,
    metalness: 0.7,
    emissive: PALETTE.gold,
    emissiveIntensity: 0.18,
  }));
  band.rotation.x = Math.PI / 2;
  crown.add(band);

  // The feather, as a tapered blade rather than a textured quad -- it has to
  // read from behind at third-person distance, which a flat card does not.
  const quill = new Mesh(cone(0.032 * scale, 0.34 * scale, 6), mat({ colour: PALETTE.peacock, roughness: 0.55 }));
  quill.position.set(0.05 * scale, 0.19 * scale, -0.05 * scale);
  quill.rotation.set(-0.32, 0, -0.24);
  crown.add(quill);
  const eye = new Mesh(sphere(0.038 * scale, 10), mat({ colour: PALETTE.marigold, roughness: 0.4 }));
  eye.position.set(0.075 * scale, 0.32 * scale, -0.08 * scale);
  eye.scale.set(1, 1.35, 0.4);
  crown.add(eye);

  const garland = new Mesh(torus(0.16 * scale, 0.026 * scale, 6, 18), mat({ colour: PALETTE.lotus, roughness: 0.8 }));
  garland.position.y = 0.4 * scale;
  garland.rotation.x = Math.PI / 2.1;
  parts.hips.add(garland);

  const flute = new Mesh(cylinder(0.018 * scale, 0.018 * scale, 0.52 * scale, 8), mat({
    colour: PALETTE.sandstone,
    roughness: 0.55,
  }));
  flute.rotation.z = Math.PI / 2;
  flute.position.set(0, -0.34 * scale, 0.04 * scale);
  parts.armR.add(flute);

  return {
    root,
    halfHeight,
    flute,
    crown,
    pose(time, speed) {
      bipedPose(parts, time, speed, scale);
    },
  };
}

/** A cowherd boy or a gopi, depending on the colours passed in. */
export function buildVillager(opts: { scale?: number; skin?: number; cloth?: number; seed?: number }): Figure {
  const scale = opts.scale ?? 1;
  const seed = opts.seed ?? 0;
  const { root, parts, halfHeight } = biped({
    scale,
    skin: opts.skin ?? PALETTE.sandstone,
    cloth: opts.cloth ?? PALETTE.peacock,
  });
  // Phase offset per villager so a crowd does not march in lockstep.
  const offset = (Math.sin(seed * 78.233) * 0.5 + 0.5) * Math.PI * 2;
  return {
    root,
    halfHeight,
    pose(time, speed) {
      bipedPose(parts, time + offset, speed, scale);
    },
  };
}

/** A cow or a calf. Quadruped, so it gets its own cycle. */
export function buildCow(opts: { scale?: number; colour?: number; seed?: number } = {}): Figure {
  const s = opts.scale ?? 1;
  const colour = opts.colour ?? PALETTE.cow;
  const seed = opts.seed ?? 0;
  const root = new Group();

  const body = new Mesh(capsule(0.34 * s, 0.62 * s, 10), mat({ colour, roughness: 0.72 }));
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.72 * s;
  body.castShadow = true;
  root.add(body);

  const neck = new Group();
  neck.position.set(0, 0.86 * s, 0.44 * s);
  root.add(neck);
  const skull = new Mesh(box(0.26 * s, 0.24 * s, 0.36 * s), mat({ colour, roughness: 0.7 }));
  skull.position.z = 0.14 * s;
  skull.castShadow = true;
  neck.add(skull);
  const muzzle = new Mesh(box(0.18 * s, 0.14 * s, 0.12 * s), mat({ colour: PALETTE.lotus, roughness: 0.6 }));
  muzzle.position.set(0, -0.04 * s, 0.35 * s);
  neck.add(muzzle);
  for (const side of [-1, 1]) {
    const horn = new Mesh(cone(0.035 * s, 0.16 * s, 6), mat({ colour: PALETTE.parchment, roughness: 0.5 }));
    horn.position.set(side * 0.1 * s, 0.16 * s, 0.06 * s);
    horn.rotation.z = side * -0.5;
    neck.add(horn);
  }

  const legs: Group[] = [];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]] as const) {
    const leg = limb(0.06 * s, 0.44 * s, colour);
    leg.position.set(x * 0.2 * s, 0.5 * s, z * 0.3 * s);
    root.add(leg);
    legs.push(leg);
  }

  const tail = limb(0.03 * s, 0.4 * s, colour);
  tail.position.set(0, 0.82 * s, -0.5 * s);
  tail.rotation.x = 0.5;
  root.add(tail);

  const offset = (Math.sin(seed * 45.164) * 0.5 + 0.5) * Math.PI * 2;
  return {
    root,
    halfHeight: 0.72 * s,
    pose(time, speed) {
      const t = time * (5 + speed * 4) + offset;
      // Diagonal pairs, which is what reads as a walking quadruped.
      legs[0]!.rotation.x = Math.sin(t) * (0.1 + speed * 0.6);
      legs[3]!.rotation.x = Math.sin(t) * (0.1 + speed * 0.6);
      legs[1]!.rotation.x = Math.sin(t + Math.PI) * (0.1 + speed * 0.6);
      legs[2]!.rotation.x = Math.sin(t + Math.PI) * (0.1 + speed * 0.6);
      tail.rotation.z = Math.sin(time * 2.2 + offset) * 0.3;
      neck.rotation.x = Math.sin(time * 0.8 + offset) * 0.1 + speed * 0.12;
      body.position.y = (0.72 + Math.abs(Math.sin(t)) * 0.03 * speed) * s;
    },
  };
}
