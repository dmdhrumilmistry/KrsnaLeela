import type { PerspectiveCamera } from 'three';
import { Vector3 } from 'three';
import type { Input } from '../core/Input';
import type { Collider, Ground } from './Physics';
import { damp } from './Physics';

/**
 * Third-person spring arm.
 *
 * The camera orbits a point above the player, lags behind on a spring, and pulls
 * in when something is between it and the target. It also refuses to go below
 * the ground, which a naive orbit does constantly on sloped terrain.
 */
export interface RigOptions {
  distance?: number;
  minDistance?: number;
  maxDistance?: number;
  /** Height above the player's feet that the camera looks at. */
  height?: number;
  pitch?: number;
  yaw?: number;
  sensitivity?: number;
  /** Larger is snappier. */
  stiffness?: number;
}

const MIN_PITCH = -0.35;
const MAX_PITCH = 1.15;

const desired = new Vector3();
const focus = new Vector3();
const offset = new Vector3();

export class CameraRig {
  yaw: number;
  pitch: number;
  private distance: number;
  private currentDistance: number;
  private readonly minDistance: number;
  private readonly maxDistance: number;
  private readonly height: number;
  private readonly sensitivity: number;
  private readonly stiffness: number;
  private readonly smoothed = new Vector3();
  private initialised = false;
  /** Additive shake offset, decayed each frame. */
  private shake = 0;
  private shakeTime = 0;

  constructor(opts: RigOptions = {}) {
    this.distance = opts.distance ?? 7.5;
    this.currentDistance = this.distance;
    this.minDistance = opts.minDistance ?? 2.2;
    this.maxDistance = opts.maxDistance ?? 14;
    this.height = opts.height ?? 1.5;
    this.yaw = opts.yaw ?? 0;
    this.pitch = opts.pitch ?? 0.34;
    this.sensitivity = opts.sensitivity ?? 0.0032;
    this.stiffness = opts.stiffness ?? 10;
  }

  /** Nudges the camera, e.g. for an impact or a landing. */
  addShake(amount: number): void {
    this.shake = Math.min(1, this.shake + amount);
  }

  /** Snaps the orbit behind a heading without interpolating. */
  faceFrom(heading: number): void {
    this.yaw = heading;
    this.initialised = false;
  }

  /**
   * @param target Player feet position.
   * @param ground Used to keep the camera above the terrain.
   * @param blockers Optional occluders to pull the camera in front of.
   */
  update(
    camera: PerspectiveCamera,
    target: Vector3,
    dt: number,
    input: Input,
    ground: Ground | null,
    blockers: readonly Collider[] = [],
  ): void {
    this.yaw -= input.look.x * this.sensitivity;
    this.pitch += input.look.y * this.sensitivity;
    this.pitch = Math.max(MIN_PITCH, Math.min(MAX_PITCH, this.pitch));

    if (input.wheel !== 0) {
      this.distance = Math.max(
        this.minDistance,
        Math.min(this.maxDistance, this.distance + input.wheel * 0.8),
      );
    }

    focus.set(target.x, target.y + this.height, target.z);
    if (!this.initialised) {
      this.smoothed.copy(focus);
      this.initialised = true;
    } else {
      // Smooth the look-at point rather than the camera position: the player
      // stays pinned in frame while the world eases, which reads as intentional
      // camera work instead of lag.
      this.smoothed.x = damp(this.smoothed.x, focus.x, this.stiffness, dt);
      this.smoothed.y = damp(this.smoothed.y, focus.y, this.stiffness * 0.6, dt);
      this.smoothed.z = damp(this.smoothed.z, focus.z, this.stiffness, dt);
    }

    const cosPitch = Math.cos(this.pitch);
    offset.set(
      Math.sin(this.yaw) * cosPitch,
      Math.sin(this.pitch),
      Math.cos(this.yaw) * cosPitch,
    );

    // Pull in if a blocker sits between the focus and the ideal camera point.
    let allowed = this.distance;
    for (const c of blockers) {
      const radius = c.kind === 'box' ? Math.max(c.half.x, c.half.z) : c.radius;
      desired.copy(c.centre).sub(this.smoothed);
      const along = desired.dot(offset);
      if (along <= 0 || along > allowed) continue;
      const perpendicular = Math.sqrt(Math.max(0, desired.lengthSq() - along * along));
      if (perpendicular < radius + 0.5) allowed = Math.min(allowed, along - 0.4);
    }
    allowed = Math.max(this.minDistance, allowed);

    // Snap in immediately, ease back out -- the reverse is nauseating.
    this.currentDistance =
      allowed < this.currentDistance ? allowed : damp(this.currentDistance, allowed, 4, dt);

    desired.copy(this.smoothed).addScaledVector(offset, this.currentDistance);

    if (ground) {
      const floor = ground.heightAt(desired.x, desired.z) + 0.8;
      if (desired.y < floor) desired.y = floor;
    }

    if (this.shake > 0) {
      this.shakeTime += dt * 34;
      const amp = this.shake * this.shake * 0.35;
      desired.x += Math.sin(this.shakeTime * 1.7) * amp;
      desired.y += Math.sin(this.shakeTime * 2.3) * amp;
      this.shake = Math.max(0, this.shake - dt * 2.4);
    }

    camera.position.copy(desired);
    camera.lookAt(this.smoothed);
  }
}
