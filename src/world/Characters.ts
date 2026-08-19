import { Group, Mesh, type Object3D } from 'three';
import { box, capsule, cone, cylinder, mat, sphere, torus } from '../core/Factory';
import { PALETTE } from './palette';

/**
 * The cast, drawn rather than modelled.
 *
 * Three rules do most of the work in getting these to read as comic characters
 * rather than as stacked primitives:
 *
 * 1. **Anime proportion.** The head is roughly a fifth of standing height, not
 *    the eighth a real adult is. Oversizing the head and shrinking the hands and
 *    feet is most of what separates a drawn figure from a mannequin.
 *
 * 2. **Smooth surfaces, hard part boundaries.** Every piece is a smooth
 *    primitive, so the ink pass finds the silhouette and the seams where parts
 *    meet -- and nothing else. Faceted geometry makes the outline pass draw
 *    every triangle, which is what wrecked the first attempt at the trees.
 *
 * 3. **A face is three shapes.** Two dark eyes and a highlight. No nose, no
 *    mouth, no modelling. At the distance a third-person camera actually sits,
 *    anything more is mush, and the reference art does exactly this.
 *
 * Still no skinned meshes: joints are groups and `pose()` rotates them. It costs
 * a few lines per character and buys a readable walk with no rig and no assets.
 */
export interface Figure {
  root: Group;
  /** Advance the animation. `speed` is 0 at rest, 1 at a run. */
  pose(time: number, speed: number): void;
  /** Roughly half the figure's height, for camera and collision framing. */
  halfHeight: number;
}

/** A limb that pivots at its top, with a smooth taper and a small hand or foot. */
function limb(opts: {
  radius: number;
  length: number;
  colour: number;
  /** Cloth covering the upper half -- a sleeve or trouser leg. */
  sleeve?: { colour: number; fraction: number };
  extremity?: { radius: number; colour: number; flatten?: boolean };
}): Group {
  const joint = new Group();

  const flesh = new Mesh(capsule(opts.radius, opts.length, 10), mat({ colour: opts.colour }));
  flesh.position.y = -opts.length / 2;
  flesh.castShadow = true;
  joint.add(flesh);

  if (opts.sleeve) {
    const length = opts.length * opts.sleeve.fraction;
    const sleeve = new Mesh(
      capsule(opts.radius * 1.16, length, 10),
      mat({ colour: opts.sleeve.colour }),
    );
    sleeve.position.y = -length / 2;
    sleeve.castShadow = true;
    joint.add(sleeve);
  }

  if (opts.extremity) {
    const e = new Mesh(sphere(opts.extremity.radius, 10), mat({ colour: opts.extremity.colour }));
    e.position.y = -opts.length - opts.extremity.radius * 0.3;
    if (opts.extremity.flatten) {
      e.scale.set(1.15, 0.62, 1.5);
      e.position.z = opts.extremity.radius * 0.35;
    }
    e.castShadow = true;
    joint.add(e);
  }

  return joint;
}

/**
 * A face, as flat shapes on the front of the head.
 *
 * The eyes are squashed spheres rather than decals, so they hold their shape
 * from any angle the camera can reach and catch the ink outline like everything
 * else does.
 */
function face(head: Group, scale: number, opts: { eye?: number; brow?: number } = {}): void {
  const eyeColour = opts.eye ?? PALETTE.ink;
  const r = 0.19 * scale;

  for (const side of [-1, 1]) {
    const eye = new Mesh(sphere(r * 0.3, 10), mat({ colour: eyeColour }));
    eye.scale.set(0.72, 1.15, 0.42);
    eye.position.set(side * r * 0.4, r * 0.02, r * 0.94);
    head.add(eye);

    // The catch-light. One small bright dot is what stops the eyes reading as
    // holes punched in the head.
    const spark = new Mesh(sphere(r * 0.1, 8), mat({
      colour: PALETTE.paper,
      emissive: PALETTE.paper,
      emissiveIntensity: 0.35,
    }));
    spark.position.set(side * r * 0.32, r * 0.12, r * 1.0);
    head.add(spark);

    if (opts.brow !== undefined) {
      const brow = new Mesh(box(r * 0.34, r * 0.07, r * 0.08), mat({ colour: opts.brow }));
      brow.position.set(side * r * 0.42, r * 0.3, r * 0.9);
      brow.rotation.z = side * -0.12;
      head.add(brow);
    }
  }
}

/**
 * Layered hair.
 *
 * A cap plus a fringe of tapered points plus side locks. The points are the
 * whole trick: a smooth cap alone reads as a swimming cap, and it is the hard
 * silhouette of clumped strands that says "drawn".
 */
function hair(head: Group, scale: number, colour: number, opts: { long?: boolean } = {}): void {
  const r = 0.19 * scale;

  // Crown and back of the head only. Sized and centred like the skull, this
  // enclosed the face entirely and the eyes ended up inside the hair.
  const cap = new Mesh(sphere(r * 0.99, 18), mat({ colour }));
  cap.scale.set(1.04, 0.98, 1);
  // Far enough back to leave the front third of the skull clear. At -0.16r the
  // cap still reached to 0.87r and the face was effectively inside the hair.
  cap.position.set(0, r * 0.12, -r * 0.34);
  cap.castShadow = true;
  head.add(cap);

  // Fringe: a short row of points across the brow, sitting above the eyes rather
  // than over them, so the face stays open.
  for (let i = 0; i < 5; i += 1) {
    const t = (i / 4 - 0.5) * 2;
    const point = new Mesh(cone(r * 0.2, r * 0.5, 6), mat({ colour }));
    point.position.set(t * r * 0.62, r * 0.62, r * 0.58 - Math.abs(t) * r * 0.12);
    point.rotation.set(2.75, 0, t * 0.45);
    head.add(point);
  }

  for (const side of [-1, 1]) {
    const lock = new Mesh(cone(r * 0.3, r * (opts.long ? 1.9 : 1.05), 6), mat({ colour }));
    lock.position.set(side * r * 0.92, r * (opts.long ? -0.55 : -0.1), r * 0.1);
    lock.rotation.set(0.16, 0, side * 0.16 + Math.PI);
    head.add(lock);
  }

  if (opts.long) {
    const fall = new Mesh(capsule(r * 0.66, r * 1.5, 10), mat({ colour }));
    fall.position.set(0, -r * 1.05, -r * 0.5);
    fall.scale.set(1.15, 1, 0.62);
    fall.castShadow = true;
    head.add(fall);
  }
}

interface BipedParts {
  hips: Group;
  head: Group;
  armL: Group;
  armR: Group;
  legL: Group;
  legR: Group;
  chest: Mesh;
}

interface BipedOptions {
  scale: number;
  skin: number;
  /** Upper garment. */
  cloth: number;
  /** Lower garment: dhoti, skirt or trousers. */
  clothLower?: number;
  hairColour?: number;
  longHair?: boolean;
  /** Bare-chested, as the cowherd boys are. */
  bareChest?: boolean;
}

/**
 * The shared humanoid.
 *
 * Height comes out at about 1.65 * scale, with the head about a fifth of it.
 */
function biped(opts: BipedOptions): { root: Group; parts: BipedParts; halfHeight: number } {
  const s = opts.scale;
  const lower = opts.clothLower ?? opts.cloth;
  const hairColour = opts.hairColour ?? PALETTE.hair;

  const root = new Group();
  const hips = new Group();
  hips.position.y = 0.74 * s;
  root.add(hips);

  // Torso: a smooth tapered trunk. Narrow waist, wider chest.
  const chest = new Mesh(capsule(0.155 * s, 0.32 * s, 12), mat({
    colour: opts.bareChest ? opts.skin : opts.cloth,
  }));
  chest.position.y = 0.29 * s;
  // Wider at the shoulder than at the waist, and shallow front-to-back.
  chest.scale.set(1.2, 1, 0.8);
  chest.castShadow = true;
  hips.add(chest);


  // Dhoti: tapered, with a crisp hem. Points at the hem keep the silhouette
  // from reading as a bucket.
  const skirt = new Mesh(cylinder(0.21 * s, 0.3 * s, 0.42 * s, 14), mat({ colour: lower }));
  skirt.position.y = -0.02 * s;
  skirt.castShadow = true;
  hips.add(skirt);

  const belt = new Mesh(torus(0.2 * s, 0.022 * s, 6, 18), mat({ colour: opts.cloth }));
  belt.position.y = 0.12 * s;
  belt.rotation.x = Math.PI / 2;
  hips.add(belt);

  // Head, oversized on purpose.
  const head = new Group();
  head.position.y = 0.68 * s;
  hips.add(head);

  const skull = new Mesh(sphere(0.19 * s, 18), mat({ colour: opts.skin }));
  skull.scale.set(1, 1.05, 0.97);
  skull.castShadow = true;
  head.add(skull);

  const neck = new Mesh(cylinder(0.055 * s, 0.065 * s, 0.1 * s, 8), mat({ colour: opts.skin }));
  neck.position.y = 0.5 * s;
  hips.add(neck);

  hair(head, s, hairColour, { long: opts.longHair });
  face(head, s, { brow: hairColour });

  const armL = limb({
    radius: 0.05 * s, length: 0.42 * s, colour: opts.skin,
    sleeve: opts.bareChest ? undefined : { colour: opts.cloth, fraction: 0.45 },
    extremity: { radius: 0.058 * s, colour: opts.skin },
  });
  const armR = limb({
    radius: 0.05 * s, length: 0.42 * s, colour: opts.skin,
    sleeve: opts.bareChest ? undefined : { colour: opts.cloth, fraction: 0.45 },
    extremity: { radius: 0.058 * s, colour: opts.skin },
  });
  // Set out past the shoulder so there is daylight between arm and torso -- flush
  // against it, and in the same colour, the whole upper body read as one block.
  armL.position.set(-0.235 * s, 0.44 * s, 0);
  armR.position.set(0.235 * s, 0.44 * s, 0);
  hips.add(armL, armR);

  const legL = limb({
    radius: 0.066 * s, length: 0.5 * s, colour: opts.skin,
    extremity: { radius: 0.072 * s, colour: PALETTE.ink, flatten: true },
  });
  const legR = limb({
    radius: 0.066 * s, length: 0.5 * s, colour: opts.skin,
    extremity: { radius: 0.072 * s, colour: PALETTE.ink, flatten: true },
  });
  legL.position.set(-0.085 * s, -0.18 * s, 0);
  legR.position.set(0.085 * s, -0.18 * s, 0);
  hips.add(legL, legR);

  return {
    root,
    parts: { hips, head, armL, armR, legL, legR, chest },
    halfHeight: 0.8 * s,
  };
}

/** Walk, run and idle, driven from a phase counter. */
function bipedPose(parts: BipedParts, time: number, speed: number, scale: number): void {
  const stride = time * (5.5 + speed * 5.5);
  const swing = Math.sin(stride) * (0.12 + speed * 0.8);
  const counter = Math.sin(stride + Math.PI) * (0.12 + speed * 0.8);

  parts.legL.rotation.x = swing;
  parts.legR.rotation.x = counter;
  parts.armL.rotation.x = counter * 0.7;
  parts.armR.rotation.x = swing * 0.7;
  // A little outward flare so the arms do not clip the dhoti at a run.
  parts.armL.rotation.z = 0.1 + speed * 0.12;
  parts.armR.rotation.z = -0.1 - speed * 0.12;

  const bob = Math.abs(Math.sin(stride)) * 0.05 * speed;
  const breathe = Math.sin(time * 1.5) * 0.014 * (1 - speed);
  parts.hips.position.y = (0.74 + bob + breathe) * scale;
  parts.hips.rotation.z = Math.sin(stride) * 0.03 * speed;
  parts.chest.rotation.y = Math.sin(stride) * 0.09 * speed;

  // The head leads: it counter-rotates against the shoulders when moving and
  // glances around when still.
  parts.head.rotation.y = speed > 0.05
    ? Math.sin(stride) * -0.06
    : Math.sin(time * 0.6) * 0.3;
  parts.head.rotation.x = -speed * 0.06 + Math.sin(time * 0.9) * 0.02;
}

/** Krsna: blue-skinned, yellow dhoti, peacock crown, flute in hand. */
export function buildKrsna(scale = 1): Figure & { flute: Object3D; crown: Object3D } {
  const { root, parts, halfHeight } = biped({
    scale,
    skin: PALETTE.krsnaSkin,
    cloth: PALETTE.peacock,
    clothLower: PALETTE.marigold,
    hairColour: PALETTE.hair,
    longHair: true,
    bareChest: true,
  });
  const s = scale;

  const crown = new Group();
  crown.position.y = 0.14 * s;
  parts.head.add(crown);

  // A gold circlet worn round the hair. Flat on top of the head it read as a
  // plate, so it is tilted back and sits low, like a band rather than a lid.
  const band = new Mesh(torus(0.15 * s, 0.014 * s, 6, 20), mat({ colour: PALETTE.gold }));
  band.position.set(0, -0.02 * s, -0.01 * s);
  band.rotation.set(Math.PI / 2 - 0.18, 0, 0);
  crown.add(band);

  // The plume, as a genuinely flat blade rather than a cone.
  //
  // A cone read as a party hat from every angle no matter how far it was swept
  // back -- a cone has a circular section, and that is the shape of a hat. A
  // feather is a flat card: broad from the side, a line from the front. Laid
  // almost horizontal along the back of the head it reads as tucked into the
  // band, which is where it belongs.
  const blade = new Mesh(box(0.1 * s, 0.34 * s, 0.012 * s), mat({ colour: PALETTE.peacock }));
  blade.position.set(0.02 * s, 0.13 * s, -0.2 * s);
  blade.rotation.set(-1.15, 0.1, -0.08);
  blade.castShadow = true;
  crown.add(blade);

  const eye = new Mesh(sphere(0.04 * s, 12), mat({ colour: PALETTE.indigo }));
  eye.scale.set(1, 1, 0.28);
  eye.position.set(0.035 * s, 0.24 * s, -0.34 * s);
  eye.rotation.x = -1.15;
  crown.add(eye);

  // No garland.
  //
  // A torus at the collarbone read as a red bar across the chest -- at this scale
  // and viewed head-on it looked like a mouth, not a flower chain. A necklace
  // needs to be a flat strung shape, not a ring of tube, and until it is drawn
  // that way the figure is stronger without it. The crown and the flute already
  // carry the identification.

  const flute = new Mesh(
    cylinder(0.017 * s, 0.017 * s, 0.5 * s, 8),
    mat({ colour: PALETTE.parchment }),
  );
  flute.rotation.z = Math.PI / 2;
  flute.position.set(0, -0.4 * s, 0.05 * s);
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
export function buildVillager(opts: {
  scale?: number;
  skin?: number;
  cloth?: number;
  clothLower?: number;
  hairColour?: number;
  longHair?: boolean;
  seed?: number;
}): Figure {
  const scale = opts.scale ?? 1;
  const seed = opts.seed ?? 0;
  const { root, parts, halfHeight } = biped({
    scale,
    skin: opts.skin ?? PALETTE.skin,
    cloth: opts.cloth ?? PALETTE.peacock,
    clothLower: opts.clothLower,
    hairColour: opts.hairColour,
    longHair: opts.longHair ?? seed % 2 === 0,
  });

  // Phase offset per villager, so a crowd does not march in lockstep.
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
  const material = mat({ colour });

  const body = new Mesh(capsule(0.33 * s, 0.66 * s, 12), material);
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.74 * s;
  body.scale.set(1, 1, 0.88);
  body.castShadow = true;
  root.add(body);

  const neck = new Group();
  neck.position.set(0, 0.86 * s, 0.42 * s);
  root.add(neck);

  const skull = new Mesh(sphere(0.19 * s, 14), material);
  skull.scale.set(0.92, 0.86, 1.25);
  skull.position.z = 0.16 * s;
  skull.castShadow = true;
  neck.add(skull);

  const muzzle = new Mesh(sphere(0.1 * s, 12), mat({ colour: PALETTE.lotus }));
  muzzle.scale.set(1, 0.8, 0.8);
  muzzle.position.set(0, -0.04 * s, 0.38 * s);
  neck.add(muzzle);

  for (const side of [-1, 1]) {
    const ear = new Mesh(sphere(0.06 * s, 10), material);
    ear.scale.set(0.5, 1, 1.5);
    ear.position.set(side * 0.17 * s, 0.1 * s, 0.06 * s);
    neck.add(ear);

    const horn = new Mesh(cone(0.032 * s, 0.14 * s, 7), mat({ colour: PALETTE.parchment }));
    horn.position.set(side * 0.1 * s, 0.19 * s, 0.08 * s);
    horn.rotation.z = side * -0.45;
    neck.add(horn);

    const eye = new Mesh(sphere(0.032 * s, 8), mat({ colour: PALETTE.ink }));
    eye.scale.set(0.6, 1, 0.6);
    eye.position.set(side * 0.15 * s, 0.03 * s, 0.26 * s);
    neck.add(eye);
  }

  const legs: Group[] = [];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]] as const) {
    const leg = limb({
      radius: 0.055 * s,
      length: 0.46 * s,
      colour,
      extremity: { radius: 0.06 * s, colour: PALETTE.ink },
    });
    leg.position.set(x * 0.19 * s, 0.52 * s, z * 0.3 * s);
    root.add(leg);
    legs.push(leg);
  }

  const tail = limb({ radius: 0.026 * s, length: 0.42 * s, colour });
  tail.position.set(0, 0.84 * s, -0.52 * s);
  tail.rotation.x = 0.45;
  root.add(tail);

  const offset = (Math.sin(seed * 45.164) * 0.5 + 0.5) * Math.PI * 2;
  return {
    root,
    halfHeight: 0.74 * s,
    pose(time, speed) {
      const t = time * (4.5 + speed * 4) + offset;
      const amp = 0.08 + speed * 0.55;
      // Diagonal pairs, which is what reads as a walking quadruped.
      legs[0]!.rotation.x = Math.sin(t) * amp;
      legs[3]!.rotation.x = Math.sin(t) * amp;
      legs[1]!.rotation.x = Math.sin(t + Math.PI) * amp;
      legs[2]!.rotation.x = Math.sin(t + Math.PI) * amp;
      tail.rotation.z = Math.sin(time * 2 + offset) * 0.28;
      neck.rotation.x = Math.sin(time * 0.7 + offset) * 0.09 + speed * 0.14;
      body.position.y = (0.74 + Math.abs(Math.sin(t)) * 0.025 * speed) * s;
    },
  };
}
