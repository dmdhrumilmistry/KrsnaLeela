import { Vector3 } from 'three';

/**
 * Just enough physics for this game, and deliberately no more.
 *
 * Levels are heightfields with a handful of solid props, and the player is a
 * capsule. That does not need a full rigid-body engine -- it needs ground
 * height, capsule-vs-shape pushout, and a swept step so nobody tunnels through
 * a hut at sprint speed. Keeping it here means no physics dependency and no
 * fixed-step mismatch between the simulation and the solver.
 */

/** Anything that can answer "how high is the ground at (x, z)". */
export interface Ground {
  heightAt(x: number, z: number): number;
  /** Surface normal, used to tilt the player and to block steep slopes. */
  normalAt(x: number, z: number, out: Vector3): Vector3;
}

/** Flat ground at a fixed height -- interiors, arenas, the river surface. */
export class FlatGround implements Ground {
  constructor(private readonly y = 0) {}

  heightAt(): number {
    return this.y;
  }

  normalAt(_x: number, _z: number, out: Vector3): Vector3 {
    return out.set(0, 1, 0);
  }
}

export type Collider =
  | { kind: 'sphere'; centre: Vector3; radius: number }
  /** Axis-aligned; `half` is the half-extent on each axis. */
  | { kind: 'box'; centre: Vector3; half: Vector3 }
  /** Upright cylinder -- tree trunks, pillars, pots. */
  | { kind: 'cylinder'; centre: Vector3; radius: number; height: number };

export interface Body {
  position: Vector3;
  velocity: Vector3;
  radius: number;
  /** Total height of the capsule, including both caps. */
  height: number;
  onGround: boolean;
  /** Ground normal under the body last step. */
  groundNormal: Vector3;
}

export function makeBody(x: number, y: number, z: number, radius = 0.32, height = 1.5): Body {
  return {
    position: new Vector3(x, y, z),
    velocity: new Vector3(),
    radius,
    height,
    onGround: false,
    groundNormal: new Vector3(0, 1, 0),
  };
}

export const GRAVITY = -24;
/** Slopes steeper than this cannot be stood on. */
const MAX_SLOPE_COS = Math.cos(0.92);
/** Steps below this are climbed rather than blocked. */
const STEP_HEIGHT = 0.42;

const tmpA = new Vector3();
const tmpB = new Vector3();
const tmpN = new Vector3();

/** Horizontal pushout of a capsule out of one collider. Mutates `position`. */
function resolveOne(position: Vector3, radius: number, height: number, c: Collider): boolean {
  const bottom = position.y;
  const top = position.y + height;

  if (c.kind === 'sphere') {
    const d = tmpA.copy(position).sub(c.centre);
    // Treat the capsule as its centre line: clamp the sphere centre onto it.
    const centreY = Math.max(bottom + radius, Math.min(top - radius, c.centre.y));
    d.set(position.x - c.centre.x, centreY - c.centre.y, position.z - c.centre.z);
    const reach = radius + c.radius;
    const dist = d.length();
    if (dist >= reach || dist === 0) return false;
    d.multiplyScalar((reach - dist) / dist);
    position.x += d.x;
    position.z += d.z;
    return true;
  }

  if (c.kind === 'cylinder') {
    const halfH = c.height / 2;
    if (top < c.centre.y - halfH || bottom > c.centre.y + halfH) return false;
    const dx = position.x - c.centre.x;
    const dz = position.z - c.centre.z;
    const reach = radius + c.radius;
    const dist = Math.hypot(dx, dz);
    if (dist >= reach) return false;
    if (dist === 0) {
      position.x += reach;
      return true;
    }
    const push = (reach - dist) / dist;
    position.x += dx * push;
    position.z += dz * push;
    return true;
  }

  // Box: find the closest point on the AABB to the capsule axis, then push out
  // along whichever horizontal axis has the least penetration.
  const minY = c.centre.y - c.half.y;
  const maxY = c.centre.y + c.half.y;
  if (top < minY || bottom > maxY) return false;

  const dx = position.x - c.centre.x;
  const dz = position.z - c.centre.z;
  const overlapX = c.half.x + radius - Math.abs(dx);
  const overlapZ = c.half.z + radius - Math.abs(dz);
  if (overlapX <= 0 || overlapZ <= 0) return false;

  // Low boxes are stepped onto instead of walked into.
  if (maxY - bottom <= STEP_HEIGHT) return false;

  if (overlapX < overlapZ) {
    position.x += Math.sign(dx || 1) * overlapX;
  } else {
    position.z += Math.sign(dz || 1) * overlapZ;
  }
  return true;
}

export interface StepResult {
  /** True if the body was pushed out of something this step. */
  blocked: boolean;
  /** True on the step the body landed. */
  landed: boolean;
}

/**
 * Integrates one body for one fixed step.
 *
 * Horizontal motion is swept in slices no longer than the body radius: at a
 * sprint plus a dash the per-step displacement exceeds the capsule width, and a
 * single-shot pushout would let the player pass clean through a wall.
 */
export function stepBody(
  body: Body,
  ground: Ground,
  colliders: readonly Collider[],
  step: number,
): StepResult {
  body.velocity.y += GRAVITY * step;

  const move = tmpB.copy(body.velocity).multiplyScalar(step);
  const horizontal = Math.hypot(move.x, move.z);
  const slices = Math.max(1, Math.ceil(horizontal / Math.max(body.radius, 0.05)));
  let blocked = false;

  for (let i = 0; i < slices; i += 1) {
    body.position.x += move.x / slices;
    body.position.z += move.z / slices;
    for (const c of colliders) {
      if (resolveOne(body.position, body.radius, body.height, c)) blocked = true;
    }
  }

  body.position.y += move.y;

  const floor = ground.heightAt(body.position.x, body.position.z);
  const wasAirborne = !body.onGround;
  let landed = false;

  if (body.position.y <= floor) {
    body.position.y = floor;
    if (body.velocity.y < 0) body.velocity.y = 0;
    body.onGround = true;
    landed = wasAirborne;
  } else if (body.position.y - floor > 0.02) {
    body.onGround = false;
  }

  ground.normalAt(body.position.x, body.position.z, body.groundNormal);

  // Standing on a wall is not standing. Slide instead.
  if (body.onGround && body.groundNormal.y < MAX_SLOPE_COS) {
    tmpN.copy(body.groundNormal);
    const slide = 12 * step;
    body.velocity.x += tmpN.x * slide;
    body.velocity.z += tmpN.z * slide;
    body.onGround = false;
  }

  return { blocked, landed };
}

/** Horizontal distance between two points, ignoring height. */
export function planarDistance(a: Vector3, b: Vector3): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

/** Frame-rate independent exponential smoothing towards a target. */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return target + (current - target) * Math.exp(-lambda * dt);
}

export function dampVector(current: Vector3, target: Vector3, lambda: number, dt: number): void {
  const f = Math.exp(-lambda * dt);
  current.x = target.x + (current.x - target.x) * f;
  current.y = target.y + (current.y - target.y) * f;
  current.z = target.z + (current.z - target.z) * f;
}
