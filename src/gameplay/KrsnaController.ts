import { Vector3 } from 'three';
import type { Input } from '../core/Input';
import { type Body, type Collider, type Ground, damp, makeBody, stepBody } from './Physics';

/**
 * The player. Third-person, camera-relative, and tuned for readability over
 * realism: acceleration is fast, air control is generous, and a couple of
 * forgiveness windows hide the difference between what the player meant and
 * what they pressed.
 */
export interface ControllerTuning {
  walkSpeed: number;
  runSpeed: number;
  acceleration: number;
  /** How fast the figure turns to face its heading, in radians per second. */
  turnRate: number;
  jumpSpeed: number;
  /** Extra jumps allowed after the first. */
  airJumps: number;
  dashSpeed: number;
  dashDuration: number;
  dashCooldown: number;
}

export const DEFAULT_TUNING: ControllerTuning = {
  walkSpeed: 4.2,
  runSpeed: 8.4,
  acceleration: 34,
  turnRate: 12,
  jumpSpeed: 9.2,
  airJumps: 1,
  dashSpeed: 16,
  dashDuration: 0.18,
  dashCooldown: 0.6,
};

/** Grace period after walking off an edge in which a jump still counts. */
const COYOTE_TIME = 0.12;
/** A jump pressed this long before landing fires on touchdown. */
const JUMP_BUFFER = 0.14;

const forward = new Vector3();
const right = new Vector3();
const wish = new Vector3();

export class KrsnaController {
  readonly body: Body;
  /** Heading the figure is facing, in radians. */
  facing = 0;
  /** 0..1, for driving the walk cycle and footstep audio. */
  gait = 0;

  private coyote = 0;
  private buffered = 0;
  private jumpsUsed = 0;
  private dashTimer = 0;
  private dashCooldown = 0;
  private readonly dashDir = new Vector3();
  private frozen = false;

  constructor(
    x: number,
    y: number,
    z: number,
    private readonly tuning: ControllerTuning = DEFAULT_TUNING,
  ) {
    this.body = makeBody(x, y, z);
  }

  get position(): Vector3 {
    return this.body.position;
  }

  /** Suspends player control without freezing the simulation (cutscenes). */
  freeze(): void {
    this.frozen = true;
    this.body.velocity.x = 0;
    this.body.velocity.z = 0;
  }

  unfreeze(): void {
    this.frozen = false;
  }

  get isDashing(): boolean {
    return this.dashTimer > 0;
  }

  get dashReady(): boolean {
    return this.dashCooldown <= 0 && this.dashTimer <= 0;
  }

  teleport(x: number, y: number, z: number): void {
    this.body.position.set(x, y, z);
    this.body.velocity.set(0, 0, 0);
  }

  /**
   * @param cameraYaw Yaw of the camera, so input is camera-relative.
   * @returns `landed` so the caller can play a footfall.
   */
  update(
    step: number,
    input: Input,
    cameraYaw: number,
    ground: Ground,
    colliders: readonly Collider[],
  ): { landed: boolean; blocked: boolean } {
    const t = this.tuning;

    this.dashCooldown = Math.max(0, this.dashCooldown - step);
    this.coyote = this.body.onGround ? COYOTE_TIME : Math.max(0, this.coyote - step);
    this.buffered = Math.max(0, this.buffered - step);
    if (this.body.onGround) this.jumpsUsed = 0;

    // Camera-relative basis, flattened onto the ground plane.
    forward.set(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
    right.set(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));

    const ix = this.frozen ? 0 : input.move.x;
    const iy = this.frozen ? 0 : input.move.y;
    wish.set(0, 0, 0).addScaledVector(forward, iy).addScaledVector(right, ix);
    const wishLength = wish.length();
    if (wishLength > 0) wish.divideScalar(wishLength);

    if (!this.frozen && input.wasPressed('jump')) this.buffered = JUMP_BUFFER;

    // Jump: allowed from the ground, from the coyote window, or as an air jump.
    if (this.buffered > 0) {
      const canGroundJump = this.body.onGround || this.coyote > 0;
      if (canGroundJump || this.jumpsUsed < t.airJumps) {
        if (!canGroundJump) this.jumpsUsed += 1;
        this.body.velocity.y = t.jumpSpeed;
        this.body.onGround = false;
        this.coyote = 0;
        this.buffered = 0;
      }
    }

    if (!this.frozen && this.dashReady && input.wasPressed('act') && wishLength > 0) {
      this.dashTimer = t.dashDuration;
      this.dashCooldown = t.dashCooldown;
      this.dashDir.copy(wish);
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= step;
      // A dash overrides steering entirely -- it is a committed move.
      this.body.velocity.x = this.dashDir.x * t.dashSpeed;
      this.body.velocity.z = this.dashDir.z * t.dashSpeed;
    } else {
      const sprinting = input.isDown('sprint') && !this.frozen;
      const top = sprinting ? t.runSpeed : t.walkSpeed;
      const targetX = wish.x * top * wishLength;
      const targetZ = wish.z * top * wishLength;
      // Less authority in the air, but not none -- zero air control feels broken.
      const grip = t.acceleration * (this.body.onGround ? 1 : 0.42);
      this.body.velocity.x = damp(this.body.velocity.x, targetX, grip / Math.max(top, 1), step);
      this.body.velocity.z = damp(this.body.velocity.z, targetZ, grip / Math.max(top, 1), step);
    }

    if (wishLength > 0.01) {
      const desired = Math.atan2(wish.x, wish.z);
      let delta = desired - this.facing;
      // Shortest way round, so the figure never spins the long way for 181deg.
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      this.facing += delta * Math.min(1, t.turnRate * step);
    }

    const result = stepBody(this.body, ground, colliders, step);

    const planar = Math.hypot(this.body.velocity.x, this.body.velocity.z);
    this.gait = Math.min(1, planar / t.runSpeed);

    return result;
  }
}
