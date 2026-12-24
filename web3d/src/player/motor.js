// Smooth third-person player motor with camera-relative motion, sprint,
// jump, slope climbing, obstacle collision, Yamuna swimming, and flute pose.

import * as THREE from 'three';
import { angleDelta, clamp, damp } from '../core/math.js';
import { WATER_Y, WORLD } from '../world/layout.js';
import { heightAt, waterAt } from '../world/terrain.js';

export class PlayerMotor {
  constructor(collider) {
    this.collider = collider;
    this.pos = new THREE.Vector3(0, heightAt(0, 8), 8);
    this.vel = new THREE.Vector3();
    this.yaw = Math.PI;
    this.grounded = true;
    this.swimming = false;
    this.fluteTimer = 0;
  }

  triggerFlute() {
    this.fluteTimer = 3.2;
  }

  update(dt, input, camYaw) {
    if (this.fluteTimer > 0) this.fluteTimer = Math.max(0, this.fluteTimer - dt);

    // Camera-relative horizontal basis.
    const fwdX = -Math.sin(camYaw);
    const fwdZ = -Math.cos(camYaw);
    const rightX = Math.cos(camYaw);
    const rightZ = -Math.sin(camYaw);

    let mx = fwdX * input.z + rightX * input.x;
    let mz = fwdZ * input.z + rightZ * input.x;
    const len = Math.hypot(mx, mz);
    if (len > 1e-4) {
      mx /= len;
      mz /= len;
    }

    const groundY = heightAt(this.pos.x, this.pos.z);
    const surfY = waterAt(this.pos.x, this.pos.z);
    const inWater = surfY > -100 && groundY < WATER_Y - 0.35;
    this.swimming = inWater && this.pos.y <= WATER_Y - 0.45;

    const baseSpeed = this.swimming ? 4.4 : input.sprint ? 10.6 : 6.4;
    const accel = this.grounded || this.swimming ? 12.0 : 5.5;
    this.vel.x = damp(this.vel.x, mx * baseSpeed, accel, dt);
    this.vel.z = damp(this.vel.z, mz * baseSpeed, accel, dt);

    if (this.swimming) {
      const targetY = WATER_Y - 0.65;
      this.vel.y = damp(this.vel.y, (targetY - this.pos.y) * 5.0, 6.0, dt);
      this.grounded = false;
      if (input.jumpPressed) {
        this.vel.y = 7.2;
        this.swimming = false;
      }
    } else {
      this.vel.y -= 22.0 * dt;
      if (this.grounded && input.jumpPressed) {
        this.vel.y = 8.4;
        this.grounded = false;
      }
    }

    this.pos.x = clamp(this.pos.x + this.vel.x * dt, -WORLD.half + 10, WORLD.half - 10);
    this.pos.z = clamp(this.pos.z + this.vel.z * dt, -WORLD.half + 10, WORLD.half - 10);
    this.pos.y += this.vel.y * dt;

    // Resolve static obstacles.
    this.collider.pushOut(this.pos, 0.46);

    const newGround = heightAt(this.pos.x, this.pos.z);
    if (this.pos.y <= newGround) {
      this.pos.y = newGround;
      this.vel.y = 0;
      this.grounded = true;
    } else if (this.pos.y - newGround < 0.25 && this.vel.y <= 0 && !this.swimming) {
      this.pos.y = newGround;
      this.vel.y = 0;
      this.grounded = true;
    }

    const hs = Math.hypot(this.vel.x, this.vel.z);
    if (hs > 0.35) {
      const wantYaw = Math.atan2(this.vel.x, this.vel.z);
      this.yaw += angleDelta(this.yaw, wantYaw) * Math.min(1, dt * 11);
    }
  }
}
