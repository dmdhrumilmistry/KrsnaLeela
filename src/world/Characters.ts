import { Group, Mesh, type Object3D } from 'three';
import { box, capsule, cone, cylinder, mat, sphere, torus } from '../core/Factory';
import { PALETTE } from './palette';
import { Assets, type DetailLevel } from '../core/AssetLibrary';
import {
  ADULT,
  CHILD,
  buildHumanoid,
  feminine,
  headRadiusOf,
  type Humanoid,
  type Proportions,
} from './Humanoid';

/**
 * The cast.
 *
 * Bodies come from `Humanoid`: one continuous skinned surface over a real
 * skeleton, rather than the stack of capsules this started as. What is assembled
 * here is everything that sits *on* the body -- head, face, hair, cloth and
 * ornament -- because those want hard shapes and their own colours, and a head
 * does not deform.
 *
 * Krsna's attributes follow the traditional iconography rather than being
 * invented: a blue-toned body, a yellow dhoti, the peacock feather at the crown,
 * the bansuri, and the sacred thread worn diagonally from the left shoulder down
 * to the right hip. That last one matters -- an earlier pass had it as a
 * horizontal ring around the chest, which is wrong twice over: it is not how the
 * thread is worn, and at this scale a hoop across the torso read as a mouth.
 */
export interface Figure {
  root: Group;
  /** Advance the animation. `speed` is 0 at rest, 1 at a run. */
  pose(time: number, speed: number): void;
  /** Roughly half the figure's height, for camera and collision framing. */
  halfHeight: number;
}

/* ---------------------------------------------------------------------- head */

interface HeadOptions {
  skin: number;
  hairColour: number;
  /** Vaishnava forehead marking. */
  tilaka?: boolean;
  /** A tied bun at the crown, which the feather is set into. */
  topknot?: boolean;
  longHair?: boolean;
}

/**
 * Head, face and hair, parented to the head bone.
 *
 * The face is a small number of hard shapes. Traditional images give Krsna large
 * lotus-shaped eyes, so these are wide almonds rather than dots -- they are the
 * strongest identifying feature at any distance the camera actually reaches.
 */
function buildHead(r: number, opts: HeadOptions): Group {
  const head = new Group();
  const skin = mat({ colour: opts.skin });
  const hair = mat({ colour: opts.hairColour });

  // Cranium plus a tapered jaw. A single sphere reads as a ball; the jaw is what
  // gives a chin, and therefore a face.
  const cranium = new Mesh(sphere(r, 20), skin);
  cranium.scale.set(1, 1.04, 0.97);
  cranium.castShadow = true;
  head.add(cranium);

  const jaw = new Mesh(sphere(r * 0.82, 16), skin);
  jaw.scale.set(0.94, 0.78, 1.0);
  jaw.position.set(0, -r * 0.44, r * 0.06);
  head.add(jaw);

  for (const side of [-1, 1]) {
    const ear = new Mesh(sphere(r * 0.2, 10), skin);
    ear.scale.set(0.42, 1, 0.7);
    ear.position.set(side * r * 0.94, -r * 0.06, -r * 0.04);
    head.add(ear);
  }

  /* -- eyes: wide almonds, dark, with a catch-light -- */
  for (const side of [-1, 1]) {
    const white = new Mesh(sphere(r * 0.28, 12), mat({ colour: PALETTE.paper }));
    white.scale.set(1, 0.58, 0.34);
    white.position.set(side * r * 0.38, -r * 0.02, r * 0.86);
    head.add(white);

    const iris = new Mesh(sphere(r * 0.17, 12), mat({ colour: PALETTE.ink }));
    iris.scale.set(1, 1.05, 0.4);
    iris.position.set(side * r * 0.4, -r * 0.03, r * 0.94);
    head.add(iris);

    const spark = new Mesh(sphere(r * 0.052, 8), mat({
      colour: PALETTE.paper,
      emissive: PALETTE.paper,
      emissiveIntensity: 0.4,
    }));
    spark.position.set(side * r * 0.34, r * 0.05, r * 0.99);
    head.add(spark);

    const brow = new Mesh(box(r * 0.42, r * 0.055, r * 0.07), hair);
    brow.position.set(side * r * 0.4, r * 0.27, r * 0.87);
    brow.rotation.z = side * -0.14;
    head.add(brow);
  }

  const nose = new Mesh(cone(r * 0.09, r * 0.2, 6), skin);
  nose.rotation.x = Math.PI / 2.1;
  nose.position.set(0, -r * 0.22, r * 0.92);
  head.add(nose);

  // A small mouth, in a deep warm tone rather than a colour of its own.
  const mouth = new Mesh(sphere(r * 0.14, 10), mat({ colour: PALETTE.crimsonShade }));
  mouth.scale.set(1.25, 0.42, 0.3);
  mouth.position.set(0, -r * 0.52, r * 0.78);
  head.add(mouth);

  if (opts.tilaka) {
    // Two upright clay strokes on the brow: a strong marker for two boxes.
    for (const side of [-1, 1]) {
      const stroke = new Mesh(box(r * 0.075, r * 0.4, r * 0.05), mat({ colour: PALETTE.parchment }));
      stroke.position.set(side * r * 0.12, r * 0.42, r * 0.84);
      head.add(stroke);
    }
  }

  /* -- hair: a cap set back off the brow, with curls at the hairline -- */
  const cap = new Mesh(sphere(r * 1.04, 20), hair);
  cap.scale.set(1.03, 1, 1.02);
  cap.position.set(0, r * 0.14, -r * 0.2);
  cap.castShadow = true;
  head.add(cap);

  // Curls round the hairline. Traditional images give Krsna curling hair, and a
  // cluster of spheres reads as curl where a smooth cap reads as a swim hat.
  for (let i = 0; i < 11; i += 1) {
    const a = (i / 11) * Math.PI * 2;
    const curl = new Mesh(sphere(r * 0.24, 10), hair);
    curl.position.set(
      Math.sin(a) * r * 0.82,
      r * 0.5 - Math.abs(Math.cos(a)) * r * 0.16,
      Math.cos(a) * r * 0.72 - r * 0.1,
    );
    head.add(curl);
  }

  if (opts.longHair) {
    const fall = new Mesh(capsule(r * 0.6, r * 1.3, 12), hair);
    fall.scale.set(1.2, 1, 0.6);
    fall.position.set(0, -r * 0.9, -r * 0.62);
    fall.castShadow = true;
    head.add(fall);
  }

  if (opts.topknot) {
    const bun = new Mesh(sphere(r * 0.42, 14), hair);
    bun.position.set(0, r * 0.96, -r * 0.24);
    bun.castShadow = true;
    head.add(bun);
  }

  return head;
}

/* ------------------------------------------------------------------- garments */

/**
 * A dhoti: wrapped cloth, widest at the hip and drawn back in at the hem.
 *
 * A single cylinder cannot do this, and both earlier attempts showed why -- one
 * flared straight out and read as a bucket, the other stayed parallel and read as
 * a drum. Real wrapped cloth swells over the hip and then gathers inwards towards
 * the knee, so it takes two tapered sections meeting at the widest point.
 */
function buildDhoti(p: Proportions, scale: number, colour: number, short: boolean): Group {
  const hip = p.hipWidth * scale;
  const drop = p.height * scale * (short ? 0.3 : 0.44);
  const cloth = mat({ colour });
  const group = new Group();

  const upper = new Mesh(cylinder(hip * 1.02, hip * 1.3, drop * 0.42, 18), cloth);
  upper.position.y = -drop * 0.21;
  upper.castShadow = true;
  group.add(upper);

  const lower = new Mesh(cylinder(hip * 1.3, hip * 0.98, drop * 0.6, 18), cloth);
  lower.position.y = -drop * 0.72;
  lower.castShadow = true;
  group.add(lower);

  return group;
}

/**
 * The sacred thread, over the left shoulder and down to the right hip.
 *
 * A ring rotated off two axes and flattened, which is how the thread actually
 * lies -- and unlike a horizontal band it reads as a thread rather than as a
 * stripe across the chest.
 */
function buildSacredThread(p: Proportions, scale: number): Mesh {
  const r = p.shoulderWidth * scale * 0.92;
  const thread = new Mesh(torus(r, r * 0.038, 5, 24), mat({ colour: PALETTE.parchment }));
  thread.rotation.set(0.32, 0, 0.6);
  thread.scale.set(1, 1.12, 0.42);
  return thread;
}

/* --------------------------------------------------------------- pose driving */

interface PoseTargets {
  humanoid: Humanoid;
  /** Radians the arms are held out from the body at rest. */
  armRest: number;
}

/**
 * Walk, run and idle, applied to bones.
 *
 * Knees and elbows only ever bend one way. That is the detail separating an
 * animated skeleton from a waggled puppet: the lower leg lags the upper and
 * never hyperextends, so `Math.max(0, ...)` rather than a raw sine.
 */
function poseBones(t: PoseTargets, time: number, speed: number): void {
  const b = t.humanoid.bones;
  const stride = time * (5 + speed * 5.5);
  const swing = Math.sin(stride);
  const amp = 0.1 + speed * 0.72;

  b.upperLegL.rotation.x = swing * amp;
  b.upperLegR.rotation.x = -swing * amp;
  b.lowerLegL.rotation.x = Math.max(0, -swing) * (0.15 + speed * 0.95);
  b.lowerLegR.rotation.x = Math.max(0, swing) * (0.15 + speed * 0.95);

  b.footL.rotation.x = -b.lowerLegL.rotation.x * 0.4;
  b.footR.rotation.x = -b.lowerLegR.rotation.x * 0.4;

  b.upperArmL.rotation.x = -swing * amp * 0.62;
  b.upperArmR.rotation.x = swing * amp * 0.62;
  b.upperArmL.rotation.z = t.armRest + speed * 0.06;
  b.upperArmR.rotation.z = -t.armRest - speed * 0.06;
  b.lowerArmL.rotation.x = -0.16 - speed * 0.5;
  b.lowerArmR.rotation.x = -0.16 - speed * 0.5;

  // Counter-rotation through the spine: shoulders lead, hips follow.
  b.chest.rotation.y = swing * 0.1 * speed;
  b.hips.rotation.y = -swing * 0.06 * speed;
  b.spine.rotation.x = speed * 0.07;

  const bob = Math.abs(swing) * 0.022 * speed;
  const breathe = Math.sin(time * 1.4) * 0.006 * (1 - speed);
  b.hips.position.y = t.humanoid.restHipY + bob + breathe;

  b.head.rotation.y = speed > 0.05 ? swing * -0.05 : Math.sin(time * 0.55) * 0.28;
  b.head.rotation.x = -speed * 0.05 + Math.sin(time * 0.85) * 0.02;
  b.neck.rotation.x = speed * 0.06;
}

/* ----------------------------------------------------------------- characters */

/** Krsna: blue-toned body, yellow dhoti, peacock feather, bansuri. */
export function buildKrsna(scale = 1): Figure & { flute: Object3D; crown: Object3D } {
  const p = CHILD;
  const humanoid = buildHumanoid({
    scale,
    proportions: p,
    // Vertex colours carry the occlusion baked at build time.
    material: mat({ colour: PALETTE.krsnaSkin, vertexColours: true }),
    radial: 18,
    baked: Assets.detail('body.child', 'high'),
  });

  // Unit scale: these hang off bones and inherit the root's scale.
  const r = headRadiusOf(p, 1);
  const head = buildHead(r, {
    skin: PALETTE.krsnaSkin,
    hairColour: PALETTE.hair,
    tilaka: true,
    topknot: true,
  });
  humanoid.bones.head.add(head);

  humanoid.bones.hips.add(buildDhoti(p, 1, PALETTE.marigold, true));
  humanoid.bones.chest.add(buildSacredThread(p, 1));

  const waist = new Mesh(
    torus(p.hipWidth * 1.14, p.hipWidth * 0.075, 6, 20),
    mat({ colour: PALETTE.peacock }),
  );
  waist.rotation.x = Math.PI / 2;
  humanoid.bones.hips.add(waist);

  // Armlets and anklets: the ornament traditional images give him, as small bands.
  for (const side of ['L', 'R'] as const) {
    const armlet = new Mesh(
      torus(p.limbThickness * 1.2, p.limbThickness * 0.2, 5, 12),
      mat({ colour: PALETTE.gold }),
    );
    armlet.rotation.x = Math.PI / 2;
    armlet.position.y = -p.height * 0.07;
    humanoid.bones[`upperArm${side}`].add(armlet);

    const anklet = new Mesh(
      torus(p.limbThickness * 0.9, p.limbThickness * 0.19, 5, 12),
      mat({ colour: PALETTE.gold }),
    );
    anklet.rotation.x = Math.PI / 2;
    anklet.position.y = p.limbThickness * 0.9;
    humanoid.bones[`foot${side}`].add(anklet);
  }

  /* -- crown: circlet with the peacock feather set into the topknot -- */
  const crown = new Group();
  head.add(crown);

  const circlet = new Mesh(torus(r * 0.99, r * 0.075, 6, 22), mat({ colour: PALETTE.gold }));
  circlet.position.set(0, r * 0.04, -r * 0.04);
  circlet.rotation.set(Math.PI / 2 - 0.14, 0, 0);
  crown.add(circlet);

  // A flat blade, not a cone. A cone has a circular section and therefore reads
  // as a hat from every angle, however far it is swept back. A feather is a card.
  // Broad and flat, presenting its face to the viewer. At half the head radius
  // wide this was six centimetres across in world units -- a line rather than a
  // plume, and it read as an aerial however it was angled.
  const shaft = new Mesh(
    cylinder(r * 0.035, r * 0.05, r * 0.66, 6),
    mat({ colour: PALETTE.peacockShade }),
  );
  shaft.position.set(r * 0.1, r * 0.62, -r * 0.3);
  shaft.rotation.set(-0.3, 0, -0.1);
  crown.add(shaft);

  const blade = new Mesh(box(r * 0.92, r * 1.05, r * 0.05), mat({ colour: PALETTE.peacock }));
  blade.position.set(r * 0.16, r * 1.34, -r * 0.5);
  blade.rotation.set(-0.3, 0, -0.1);
  blade.castShadow = true;
  crown.add(blade);

  // The eye of the feather, lying in the blade's plane near its tip.
  const eyeOuter = new Mesh(sphere(r * 0.3, 14), mat({ colour: PALETTE.indigo }));
  eyeOuter.scale.set(1, 1.15, 0.14);
  eyeOuter.position.set(r * 0.19, r * 1.55, -r * 0.42);
  eyeOuter.rotation.x = -0.3;
  crown.add(eyeOuter);

  const eyeInner = new Mesh(sphere(r * 0.15, 12), mat({ colour: PALETTE.marigold }));
  eyeInner.scale.set(1, 1.15, 0.14);
  eyeInner.position.set(r * 0.19, r * 1.55, -r * 0.4);
  eyeInner.rotation.x = -0.3;
  crown.add(eyeInner);

  /* -- the bansuri, held in the right hand -- */
  const flute = new Mesh(
    cylinder(p.limbThickness * 0.3, p.limbThickness * 0.3, p.height * 0.34, 10),
    mat({ colour: PALETTE.parchment }),
  );
  flute.rotation.z = Math.PI / 2;
  flute.position.set(0, -p.height * 0.05, p.limbThickness * 0.9);
  humanoid.bones.handR.add(flute);

  const targets: PoseTargets = { humanoid, armRest: 0.14 };
  return {
    root: humanoid.root,
    halfHeight: humanoid.halfHeight,
    flute,
    crown,
    pose(time, speed) {
      poseBones(targets, time, speed);
    },
  };
}

/** A cowherd boy or a gopi, depending on the options. */
export function buildVillager(opts: {
  scale?: number;
  skin?: number;
  cloth?: number;
  clothLower?: number;
  hairColour?: number;
  longHair?: boolean;
  /** Adults get adult proportions; boys and girls use the child set. */
  adult?: boolean;
  female?: boolean;
  /**
   * Baked detail level. Background crowds default to `low`, because at the
   * distance they stand a halved radial resolution is indistinguishable and there
   * are usually a dozen or more of them.
   */
  detail?: DetailLevel;
  seed?: number;
}): Figure {
  const scale = opts.scale ?? 1;
  const seed = opts.seed ?? 0;
  const base = opts.adult ? ADULT : CHILD;
  const p = opts.female ? feminine(base) : base;

  const skin = opts.skin ?? PALETTE.skin;
  const detail: DetailLevel = opts.detail ?? 'low';
  const bakedName = opts.adult
    ? (opts.female ? 'body.gopi' : 'body.adult')
    : 'body.child';
  const humanoid = buildHumanoid({
    scale,
    proportions: p,
    material: mat({ colour: skin, vertexColours: true }),
    radial: detail === 'high' ? 16 : 10,
    baked: Assets.detail(bakedName, detail),
  });

  // Unit scale: these hang off bones and inherit the root's scale.
  const r = headRadiusOf(p, 1);
  const head = buildHead(r, {
    skin,
    hairColour: opts.hairColour ?? PALETTE.hair,
    longHair: opts.longHair ?? opts.female ?? seed % 2 === 0,
    topknot: !opts.female && seed % 3 === 0,
  });
  humanoid.bones.head.add(head);

  humanoid.bones.hips.add(buildDhoti(
    p, 1,
    opts.clothLower ?? opts.cloth ?? PALETTE.indigo,
    !opts.female,
  ));

  // A wrapped upper cloth, so the torso is not bare skin from the waist up.
  const upper = new Mesh(
    capsule(p.shoulderWidth * 0.88, p.height * 0.15, 14),
    mat({ colour: opts.cloth ?? PALETTE.peacock }),
  );
  upper.scale.set(1.06, 1, 0.86);
  upper.position.y = p.height * 0.05;
  upper.castShadow = true;
  humanoid.bones.chest.add(upper);

  // Phase offset per villager, so a crowd does not march in lockstep.
  const offset = (Math.sin(seed * 78.233) * 0.5 + 0.5) * Math.PI * 2;
  const targets: PoseTargets = { humanoid, armRest: 0.12 };
  return {
    root: humanoid.root,
    halfHeight: humanoid.halfHeight,
    pose(time, speed) {
      poseBones(targets, time + offset, speed);
    },
  };
}

/**
 * A cow or a calf.
 *
 * Still primitives rather than a skinned mesh. A quadruped's read comes from its
 * stance far more than from surface continuity, and the cattle are never the
 * subject of a shot -- the skinning work belongs on the figures the camera frames.
 */
export function buildCow(opts: { scale?: number; colour?: number; seed?: number } = {}): Figure {
  const s = opts.scale ?? 1;
  const colour = opts.colour ?? PALETTE.cow;
  const seed = opts.seed ?? 0;
  const root = new Group();
  const hide = mat({ colour });

  const body = new Mesh(capsule(0.33 * s, 0.66 * s, 14), hide);
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.74 * s;
  body.scale.set(1, 1, 0.88);
  body.castShadow = true;
  root.add(body);

  const neck = new Group();
  neck.position.set(0, 0.86 * s, 0.42 * s);
  root.add(neck);

  const skull = new Mesh(sphere(0.19 * s, 14), hide);
  skull.scale.set(0.92, 0.86, 1.25);
  skull.position.z = 0.16 * s;
  skull.castShadow = true;
  neck.add(skull);

  const muzzle = new Mesh(sphere(0.1 * s, 12), mat({ colour: PALETTE.lotus }));
  muzzle.scale.set(1, 0.8, 0.8);
  muzzle.position.set(0, -0.04 * s, 0.38 * s);
  neck.add(muzzle);

  for (const side of [-1, 1]) {
    const ear = new Mesh(sphere(0.06 * s, 10), hide);
    ear.scale.set(0.5, 1, 1.5);
    ear.position.set(side * 0.17 * s, 0.1 * s, 0.06 * s);
    neck.add(ear);

    const horn = new Mesh(cone(0.032 * s, 0.14 * s, 7), mat({ colour: PALETTE.parchment }));
    horn.position.set(side * 0.1 * s, 0.19 * s, 0.08 * s);
    horn.rotation.z = side * -0.45;
    neck.add(horn);

    const eye = new Mesh(sphere(0.034 * s, 8), mat({ colour: PALETTE.ink }));
    eye.scale.set(0.6, 1, 0.6);
    eye.position.set(side * 0.15 * s, 0.03 * s, 0.26 * s);
    neck.add(eye);
  }

  const legs: Group[] = [];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]] as const) {
    const leg = new Group();
    const shank = new Mesh(capsule(0.055 * s, 0.46 * s, 8), hide);
    shank.position.y = -0.23 * s;
    shank.castShadow = true;
    leg.add(shank);
    const hoof = new Mesh(sphere(0.06 * s, 8), mat({ colour: PALETTE.ink }));
    hoof.position.y = -0.48 * s;
    leg.add(hoof);
    leg.position.set(x * 0.19 * s, 0.52 * s, z * 0.3 * s);
    root.add(leg);
    legs.push(leg);
  }

  const tail = new Group();
  const tailMesh = new Mesh(capsule(0.026 * s, 0.42 * s, 6), hide);
  tailMesh.position.y = -0.21 * s;
  tail.add(tailMesh);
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
