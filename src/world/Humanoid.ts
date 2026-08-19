import {
  Bone,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Skeleton,
  SkinnedMesh,
  Uint16BufferAttribute,
  Vector3,
} from 'three';
import type { Material } from 'three';

/**
 * A procedurally generated skinned humanoid.
 *
 * The previous cast was built by stacking capsules and spheres into a hierarchy
 * of groups. That approach has a hard ceiling, and the figures had hit it: a
 * torso made of one capsule reads as a slab whatever you scale it to, arms
 * butted against it merge into one silhouette, and every joint is a seam where
 * two primitives interpenetrate. No amount of tuning fixes those, because they
 * are properties of the technique.
 *
 * So the body is now a single continuous surface. Rings of vertices are lofted
 * along the spine and the limbs with a per-ring radius, giving a real taper --
 * wide shoulders, narrow waist, swelling hips, thinning wrists. Those vertices
 * are then weighted to a bone skeleton, so bending an elbow deforms one skin
 * rather than rotating a detached tube. One mesh, one draw call, and the ink
 * outline pass finds a single clean silhouette instead of a dozen overlapping
 * ones.
 *
 * Everything is generated. There are still no binary assets: no model file, no
 * rig, no skin weights authored in a DCC tool.
 */

export type BoneName =
  | 'hips' | 'spine' | 'chest' | 'neck' | 'head'
  | 'upperArmL' | 'lowerArmL' | 'handL'
  | 'upperArmR' | 'lowerArmR' | 'handR'
  | 'upperLegL' | 'lowerLegL' | 'footL'
  | 'upperLegR' | 'lowerLegR' | 'footR';

/** One cross-section of the body surface. */
interface Section {
  /** Centre of the ring, in rest pose, mesh space. */
  at: Vector3;
  /** Half-width across the body, and front-to-back. */
  rx: number;
  rz: number;
  /** Bone this ring is weighted to. */
  bone: BoneName;
  /**
   * Optional second bone and its share, for rings that straddle a joint.
   * Blending across a joint is what stops a crease appearing when it bends.
   */
  blend?: { bone: BoneName; weight: number };
}

export interface Proportions {
  /** Standing height in world units before `scale`. */
  height: number;
  /** Head radius as a fraction of height. Larger reads younger. */
  headRatio: number;
  shoulderWidth: number;
  hipWidth: number;
  waist: number;
  chestDepth: number;
  limbThickness: number;
  /** Leg length as a fraction of height. Shorter reads younger. */
  legRatio: number;
}

/** An adult of ordinary build. */
export const ADULT: Proportions = {
  height: 1.72,
  headRatio: 0.072,
  shoulderWidth: 0.2,
  hipWidth: 0.155,
  waist: 0.125,
  chestDepth: 0.105,
  limbThickness: 0.052,
  legRatio: 0.47,
};

/**
 * A boy of eight or so: the head is proportionally much larger and the legs
 * shorter, which is most of what makes a figure read as a child rather than as
 * a short adult.
 */
export const CHILD: Proportions = {
  height: 1.3,
  headRatio: 0.105,
  shoulderWidth: 0.138,
  hipWidth: 0.12,
  waist: 0.105,
  chestDepth: 0.082,
  limbThickness: 0.044,
  legRatio: 0.43,
};

/** Softer shoulders, fuller hips, slighter limbs. */
export function feminine(p: Proportions): Proportions {
  return {
    ...p,
    shoulderWidth: p.shoulderWidth * 0.9,
    hipWidth: p.hipWidth * 1.14,
    waist: p.waist * 0.88,
    limbThickness: p.limbThickness * 0.93,
  };
}

export interface Humanoid {
  /** Contains the skinned mesh and the bone root. */
  root: Group;
  mesh: SkinnedMesh;
  bones: Record<BoneName, Bone>;
  proportions: Proportions;
  /** Rest-pose height, after scale. */
  height: number;
  halfHeight: number;
  /**
   * Rest-pose hip height, after scale.
   *
   * Animation adds bob and breathing on top of this rather than accumulating
   * onto whatever the bone's position happened to be last frame, which would
   * drift the figure into the ground over a few seconds.
   */
  restHipY: number;
  /** Frees the generated geometry. The material is shared and is not touched. */
  dispose(): void;
}

/* ------------------------------------------------------------------ building */

/** Accumulates lofted rings into one geometry with skin weights. */
class SkinBuilder {
  private readonly positions: number[] = [];
  private readonly indices: number[] = [];
  private readonly skinIndices: number[] = [];
  private readonly skinWeights: number[] = [];
  private readonly uvs: number[] = [];
  private vertexCount = 0;

  constructor(private readonly boneOrder: BoneName[]) {}

  private boneIndex(name: BoneName): number {
    const i = this.boneOrder.indexOf(name);
    if (i < 0) throw new Error(`Unknown bone: ${name}`);
    return i;
  }

  /**
   * Lofts a tube through a list of sections.
   *
   * Rings are laid out perpendicular to the local tangent, so a limb angled away
   * from vertical still gets circular cross-sections rather than sheared ovals.
   */
  tube(sections: readonly Section[], radial: number, capEnds = true): void {
    if (sections.length < 2) return;
    const first = this.vertexCount;

    const tangent = new Vector3();
    const side = new Vector3();
    const forward = new Vector3();
    const reference = new Vector3(0, 1, 0);

    sections.forEach((section, s) => {
      const prev = sections[Math.max(0, s - 1)]!;
      const next = sections[Math.min(sections.length - 1, s + 1)]!;
      tangent.copy(next.at).sub(prev.at);
      if (tangent.lengthSq() < 1e-8) tangent.set(0, 1, 0);
      tangent.normalize();

      // A stable frame: pick whichever reference axis is least parallel to the
      // tangent, or a near-vertical limb produces a frame that flips end to end.
      reference.set(0, 1, 0);
      if (Math.abs(tangent.dot(reference)) > 0.9) reference.set(0, 0, 1);
      side.crossVectors(reference, tangent).normalize();
      forward.crossVectors(tangent, side).normalize();

      const boneA = this.boneIndex(section.bone);
      const boneB = section.blend ? this.boneIndex(section.blend.bone) : 0;
      const weightB = section.blend?.weight ?? 0;

      for (let r = 0; r < radial; r += 1) {
        const a = (r / radial) * Math.PI * 2;
        const c = Math.cos(a);
        const sn = Math.sin(a);
        this.positions.push(
          section.at.x + side.x * c * section.rx + forward.x * sn * section.rz,
          section.at.y + side.y * c * section.rx + forward.y * sn * section.rz,
          section.at.z + side.z * c * section.rx + forward.z * sn * section.rz,
        );
        this.uvs.push(r / radial, s / (sections.length - 1));
        this.skinIndices.push(boneA, boneB, 0, 0);
        this.skinWeights.push(1 - weightB, weightB, 0, 0);
        this.vertexCount += 1;
      }
    });

    for (let s = 0; s < sections.length - 1; s += 1) {
      for (let r = 0; r < radial; r += 1) {
        const rn = (r + 1) % radial;
        const a = first + s * radial + r;
        const b = first + s * radial + rn;
        const c = first + (s + 1) * radial + r;
        const d = first + (s + 1) * radial + rn;
        this.indices.push(a, c, b, b, c, d);
      }
    }

    if (capEnds) {
      this.cap(sections[0]!, first, radial, true);
      this.cap(
        sections[sections.length - 1]!,
        first + (sections.length - 1) * radial,
        radial,
        false,
      );
    }
  }

  /** Closes an end of a tube with a fan to a centre vertex. */
  private cap(section: Section, ringStart: number, radial: number, front: boolean): void {
    const centre = this.vertexCount;
    this.positions.push(section.at.x, section.at.y, section.at.z);
    this.uvs.push(0.5, front ? 0 : 1);
    const bone = this.boneIndex(section.bone);
    this.skinIndices.push(bone, 0, 0, 0);
    this.skinWeights.push(1, 0, 0, 0);
    this.vertexCount += 1;

    for (let r = 0; r < radial; r += 1) {
      const rn = (r + 1) % radial;
      if (front) this.indices.push(centre, ringStart + r, ringStart + rn);
      else this.indices.push(centre, ringStart + rn, ringStart + r);
    }
  }

  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(this.uvs, 2));
    geometry.setAttribute('skinIndex', new Uint16BufferAttribute(this.skinIndices, 4));
    geometry.setAttribute('skinWeight', new Float32BufferAttribute(this.skinWeights, 4));
    geometry.setIndex(this.indices);
    // Averaged normals across the whole surface: this is what makes the body read
    // as one smooth form, and it keeps the outline pass from finding interior
    // edges where two sections meet.
    geometry.computeVertexNormals();
    return geometry;
  }
}

const BONE_ORDER: BoneName[] = [
  'hips', 'spine', 'chest', 'neck', 'head',
  'upperArmL', 'lowerArmL', 'handL',
  'upperArmR', 'lowerArmR', 'handR',
  'upperLegL', 'lowerLegL', 'footL',
  'upperLegR', 'lowerLegR', 'footR',
];

/** Rest-pose joint positions, in mesh space, derived from the proportions. */
function skeletonLayout(p: Proportions): Record<BoneName, Vector3> {
  const hipY = p.height * p.legRatio;
  const headR = p.height * p.headRatio;
  const shoulderY = p.height - headR * 2.5;
  const legLen = hipY;
  const armLen = p.height * 0.36;

  return {
    hips: new Vector3(0, hipY, 0),
    spine: new Vector3(0, hipY + (shoulderY - hipY) * 0.34, 0),
    chest: new Vector3(0, hipY + (shoulderY - hipY) * 0.74, 0),
    neck: new Vector3(0, shoulderY + headR * 0.32, 0),
    head: new Vector3(0, shoulderY + headR * 1.05, 0),

    upperArmL: new Vector3(-p.shoulderWidth, shoulderY, 0),
    lowerArmL: new Vector3(-p.shoulderWidth * 1.1, shoulderY - armLen * 0.48, 0),
    handL: new Vector3(-p.shoulderWidth * 1.16, shoulderY - armLen, 0),
    upperArmR: new Vector3(p.shoulderWidth, shoulderY, 0),
    lowerArmR: new Vector3(p.shoulderWidth * 1.1, shoulderY - armLen * 0.48, 0),
    handR: new Vector3(p.shoulderWidth * 1.16, shoulderY - armLen, 0),

    upperLegL: new Vector3(-p.hipWidth * 0.55, hipY, 0),
    lowerLegL: new Vector3(-p.hipWidth * 0.6, hipY - legLen * 0.5, 0),
    footL: new Vector3(-p.hipWidth * 0.6, 0, 0),
    upperLegR: new Vector3(p.hipWidth * 0.55, hipY, 0),
    lowerLegR: new Vector3(p.hipWidth * 0.6, hipY - legLen * 0.5, 0),
    footR: new Vector3(p.hipWidth * 0.6, 0, 0),
  };
}

export interface HumanoidOptions {
  scale?: number;
  proportions?: Proportions;
  material: Material;
  /** Radial resolution. Torso gets this, limbs get roughly two thirds. */
  radial?: number;
  /**
   * A pre-baked body from the asset library.
   *
   * When supplied, the lofting below is skipped entirely -- the geometry is
   * already built, already carries baked occlusion in its vertex colours, and is
   * shared between every character using it. Building it here instead meant one
   * loft, one skinning pass and one normal recomputation per character instance.
   *
   * It must have been baked from the same proportions, or the skin weights will
   * not match the skeleton this builds.
   */
  baked?: BufferGeometry | null;
}

/**
 * Builds the body.
 *
 * Torso, arms and legs are lofted into one geometry. The head is deliberately
 * *not* part of it: the face and hair are assembled as separate pieces parented
 * to the head bone, because they need their own colours and a face wants hard
 * shapes rather than a continuous surface.
 */
export function buildHumanoid(opts: HumanoidOptions): Humanoid {
  const p = opts.proportions ?? ADULT;
  const scale = opts.scale ?? 1;
  const radial = opts.radial ?? 16;
  const limbRadial = Math.max(8, Math.round(radial * 0.66));

  const joints = skeletonLayout(p);

  // Baked path: skip generation entirely.
  if (opts.baked) {
    return assemble(opts.baked, p, scale, joints, opts.material);
  }

  const builder = new SkinBuilder(BONE_ORDER);

  const lerp = (a: Vector3, b: Vector3, t: number): Vector3 =>
    a.clone().lerp(b, t);

  /* -- torso: hips through to the base of the neck, with a real waist -- */
  const shoulder = joints.upperArmL.y;
  const torso: Section[] = [
    { at: new Vector3(0, joints.hips.y - p.height * 0.035, 0), rx: p.hipWidth * 0.95, rz: p.chestDepth * 0.86, bone: 'hips' },
    { at: joints.hips.clone(), rx: p.hipWidth, rz: p.chestDepth * 0.9, bone: 'hips' },
    { at: lerp(joints.hips, joints.spine, 0.6), rx: p.waist, rz: p.chestDepth * 0.78, bone: 'spine', blend: { bone: 'hips', weight: 0.4 } },
    { at: joints.spine.clone(), rx: p.waist * 1.04, rz: p.chestDepth * 0.82, bone: 'spine' },
    { at: lerp(joints.spine, joints.chest, 0.55), rx: p.shoulderWidth * 0.82, rz: p.chestDepth, bone: 'chest', blend: { bone: 'spine', weight: 0.35 } },
    { at: joints.chest.clone(), rx: p.shoulderWidth * 0.94, rz: p.chestDepth, bone: 'chest' },
    { at: new Vector3(0, shoulder, 0), rx: p.shoulderWidth * 0.96, rz: p.chestDepth * 0.9, bone: 'chest' },
    { at: new Vector3(0, shoulder + p.height * 0.012, 0), rx: p.shoulderWidth * 0.7, rz: p.chestDepth * 0.7, bone: 'chest' },
    { at: joints.neck.clone(), rx: p.limbThickness * 1.15, rz: p.limbThickness * 1.1, bone: 'neck', blend: { bone: 'chest', weight: 0.35 } },
  ];
  builder.tube(torso, radial);

  /* -- arms: shoulder to wrist, thinning, with a slight elbow bulge -- */
  for (const side of ['L', 'R'] as const) {
    const up = joints[`upperArm${side}`]!;
    const low = joints[`lowerArm${side}`]!;
    const hand = joints[`hand${side}`]!;
    const t = p.limbThickness;
    builder.tube([
      { at: lerp(up, joints.chest, 0.18), rx: t * 1.28, rz: t * 1.28, bone: `upperArm${side}`, blend: { bone: 'chest', weight: 0.45 } },
      { at: up.clone(), rx: t * 1.12, rz: t * 1.12, bone: `upperArm${side}` },
      { at: lerp(up, low, 0.55), rx: t * 0.94, rz: t * 0.94, bone: `upperArm${side}` },
      { at: low.clone(), rx: t * 0.92, rz: t * 0.92, bone: `lowerArm${side}`, blend: { bone: `upperArm${side}`, weight: 0.42 } },
      { at: lerp(low, hand, 0.6), rx: t * 0.74, rz: t * 0.74, bone: `lowerArm${side}` },
      { at: hand.clone(), rx: t * 0.62, rz: t * 0.62, bone: `hand${side}`, blend: { bone: `lowerArm${side}`, weight: 0.4 } },
      // A hand as a flattened paddle. Fingers are far below the resolution the
      // camera ever resolves, and a mitten silhouette is what drawn figures use.
      { at: hand.clone().add(new Vector3(0, -p.height * 0.045, p.height * 0.004)), rx: t * 0.78, rz: t * 0.5, bone: `hand${side}` },
      { at: hand.clone().add(new Vector3(0, -p.height * 0.075, p.height * 0.006)), rx: t * 0.52, rz: t * 0.38, bone: `hand${side}` },
    ], limbRadial);
  }

  /* -- legs: hip to sole, with calf and ankle -- */
  for (const side of ['L', 'R'] as const) {
    const up = joints[`upperLeg${side}`]!;
    const low = joints[`lowerLeg${side}`]!;
    const foot = joints[`foot${side}`]!;
    const t = p.limbThickness;
    builder.tube([
      { at: up.clone().add(new Vector3(0, p.height * 0.03, 0)), rx: t * 1.55, rz: t * 1.55, bone: 'hips' },
      { at: up.clone(), rx: t * 1.42, rz: t * 1.42, bone: `upperLeg${side}`, blend: { bone: 'hips', weight: 0.45 } },
      { at: lerp(up, low, 0.55), rx: t * 1.18, rz: t * 1.2, bone: `upperLeg${side}` },
      { at: low.clone(), rx: t * 1.04, rz: t * 1.06, bone: `lowerLeg${side}`, blend: { bone: `upperLeg${side}`, weight: 0.42 } },
      // Calf swell, then a narrow ankle. This pair is most of what makes a leg
      // look like a leg rather than a post.
      { at: lerp(low, foot, 0.3), rx: t * 1.06, rz: t * 1.12, bone: `lowerLeg${side}` },
      { at: lerp(low, foot, 0.82), rx: t * 0.66, rz: t * 0.7, bone: `lowerLeg${side}` },
      { at: foot.clone().add(new Vector3(0, p.height * 0.012, 0)), rx: t * 0.7, rz: t * 0.78, bone: `foot${side}`, blend: { bone: `lowerLeg${side}`, weight: 0.4 } },
      { at: foot.clone().add(new Vector3(0, p.height * 0.004, p.height * 0.026)), rx: t * 0.72, rz: t * 1.5, bone: `foot${side}` },
    ], limbRadial);
  }

  const geometry = builder.build();
  return assemble(geometry, p, scale, joints, opts.material);
}

/**
 * Builds the skeleton for a body geometry and binds them.
 *
 * Shared by the generated and the baked paths: the skeleton is seventeen bones
 * and costs microseconds, so there is nothing to gain from baking it, and
 * rebuilding it keeps the baked file to pure geometry.
 */
function assemble(
  geometry: BufferGeometry,
  p: Proportions,
  scale: number,
  joints: Record<BoneName, Vector3>,
  material: Material,
): Humanoid {
  /* -- skeleton, in the same rest pose the mesh was authored in -- */
  const bones: Partial<Record<BoneName, Bone>> = {};
  for (const name of BONE_ORDER) bones[name] = new Bone();

  const parentOf: Partial<Record<BoneName, BoneName>> = {
    spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck',
    upperArmL: 'chest', lowerArmL: 'upperArmL', handL: 'lowerArmL',
    upperArmR: 'chest', lowerArmR: 'upperArmR', handR: 'lowerArmR',
    upperLegL: 'hips', lowerLegL: 'upperLegL', footL: 'lowerLegL',
    upperLegR: 'hips', lowerLegR: 'upperLegR', footR: 'lowerLegR',
  };

  for (const name of BONE_ORDER) {
    const bone = bones[name]!;
    const parent = parentOf[name];
    // Bone positions are relative to their parent, so each is the offset from
    // the joint above it.
    const world = joints[name]!.clone();
    if (parent) {
      const parentWorld = joints[parent]!.clone();
      bone.position.copy(world).sub(parentWorld);
      bones[parent]!.add(bone);
    } else {
      bone.position.copy(world);
    }
  }

  const ordered = BONE_ORDER.map((n) => bones[n]!);

  // The bone tree's world matrices must be current before the skeleton is built.
  //
  // `new Skeleton(bones)` derives each bone's inverse bind matrix from its
  // `matrixWorld`. Straight after construction those are all identity, so the
  // inverses come out as identity too -- and then every vertex gets transformed
  // by its bone's world matrix without ever being un-posed first. The figure
  // explodes into spikes radiating from the origin, which is exactly what this
  // did before the update call was added.
  bones.hips!.updateMatrixWorld(true);
  const skeleton = new Skeleton(ordered);

  const mesh = new SkinnedMesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  // Skinned bounds change every frame as the pose does; without this the mesh
  // pops out of view whenever a limb swings past the rest-pose bounding box.
  mesh.frustumCulled = false;

  const root = new Group();
  // Size lives on the root, not in the geometry and not in the bone layout.
  //
  // Baked bodies arrive at unit scale and are shared between every character
  // using them, so scaling the geometry is not an option -- it would mutate the
  // shared copy. Scaling only the skeleton desynchronised it from the geometry.
  // Scaling the root keeps mesh and skeleton in one space and leaves the shared
  // geometry untouched.
  root.scale.setScalar(scale);
  root.add(bones.hips!);
  root.add(mesh);
  // Bind after parenting, so the mesh's bind matrix is taken in the same space
  // the geometry and the bone rest pose were authored in.
  root.updateMatrixWorld(true);
  mesh.bind(skeleton);

  const height = p.height * scale;
  return {
    root,
    mesh,
    bones: bones as Record<BoneName, Bone>,
    proportions: p,
    height,
    halfHeight: height * 0.5,
    restHipY: bones.hips!.position.y,
    dispose(): void {
      geometry.dispose();
      skeleton.dispose();
    },
  };
}

/** Where the head bone sits, for parenting a face and hair to it. */
export function headRadiusOf(p: Proportions, scale = 1): number {
  return p.height * p.headRatio * scale;
}

/** Convenience for reading a rest-pose joint height, e.g. to place a garment. */
export function jointHeight(p: Proportions, name: BoneName, scale = 1): number {
  return skeletonLayout(p)[name].y * scale;
}
