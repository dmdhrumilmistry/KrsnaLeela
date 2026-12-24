// Sprung chase camera clamped safely above both terrain AND Yamuna water surface.

import * as THREE from 'three';
import { clamp, damp } from '../core/math.js';
import { heightAt, waterAt } from '../world/terrain.js';

export class ChaseCam {
  constructor(camera, collider) {
    this.cam = camera;
    this.collider = collider;
    this.yaw = Math.PI + 0.3;
    this.pitch = 0.24;
    this.zoom = 7.4;
    this.arm = 7.4;
    this.pivot = new THREE.Vector3();
    this.ready = false;
    this.override = null; // optional { pos, look } for title or automated shots
  }

  update(dt, lookDX, lookDY, zoomDelta, motor) {
    if (this.override) {
      this.cam.position.copy(this.override.pos);
      this.cam.lookAt(this.override.look);
      return;
    }

    this.yaw -= lookDX;
    this.pitch = clamp(this.pitch + lookDY, -0.35, 1.05);
    this.zoom = clamp(this.zoom + zoomDelta, 3.6, 15.0);

    const target = new THREE.Vector3(motor.pos.x, motor.pos.y + 1.45, motor.pos.z);
    if (!this.ready) {
      this.pivot.copy(target);
      this.ready = true;
    } else {
      this.pivot.lerp(target, 1 - Math.exp(-dt * 14));
    }

    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);
    const dir = new THREE.Vector3(Math.sin(this.yaw) * cp, sp, Math.cos(this.yaw) * cp);
    const hit = this.collider.raycast(this.pivot.x, this.pivot.y, this.pivot.z, dir.x, dir.y, dir.z, this.zoom);
    const wantArm = hit !== null ? Math.max(2.0, hit - 0.45) : this.zoom;
    this.arm = damp(this.arm, wantArm, wantArm < this.arm ? 24 : 5, dt);

    const eye = this.pivot.clone().addScaledVector(dir, this.arm);
    const groundY = heightAt(eye.x, eye.z) + 0.65;
    const wY = waterAt(eye.x, eye.z);
    const minY = Math.max(groundY, wY > -100 ? wY + 0.72 : -Infinity);
    if (eye.y < minY) eye.y = minY;

    this.cam.position.copy(eye);
    this.cam.lookAt(this.pivot.x, this.pivot.y + 0.25, this.pivot.z);
  }
}
