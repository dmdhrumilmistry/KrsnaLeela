// Articulated 3D Krsna avatar driven by Blender pivot nodes with idle,
// walk, sprint, jump, swim, and iconic tribhanga flute-playing poses.

import * as THREE from 'three';
import { loadGLB } from '../world/vraja.js';
import { paintGLB } from '../render/paint.js';
import { damp } from '../core/math.js';

export async function createKrsnaAvatar() {
  const root = new THREE.Group();
  const model = await loadGLB('krsna');
  paintGLB(model, { isCharacter: true });
  root.add(model);

  const find = (name) => model.getObjectByName(name);
  const parts = {
    body: find('body_root'),
    head: find('head'),
    armL: find('arm_l'),
    armR: find('arm_r'),
    legL: find('leg_l'),
    legR: find('leg_r'),
    flute: find('flute'),
    sashL: find('sash_l'),
    sashR: find('sash_r'),
  };

  // Store rest positions/rotations for clean blending.
  const rest = {};
  for (const [k, obj] of Object.entries(parts)) {
    if (!obj) continue;
    rest[k] = {
      pos: obj.position.clone(),
      rot: obj.rotation.clone(),
    };
  }

  let phase = 0;

  return {
    root,
    parts,
    update(dt, state) {
      const speed = Math.hypot(state.vel.x, state.vel.z);
      const moving = speed > 0.35;
      const sprinting = speed > 7.8;
      const swimming = state.swimming;
      const playing = state.fluteTimer > 0;
      const grounded = state.grounded;

      phase += dt * (swimming ? 5.2 : sprinting ? 11.5 : moving ? 7.8 : 2.2);

      // Gentle squash/bob & tribhanga flute tilt.
      if (parts.body && rest.body) {
        const bob = swimming
          ? Math.sin(phase * 0.9) * 0.05
          : moving && grounded
            ? Math.abs(Math.sin(phase)) * (sprinting ? 0.065 : 0.038)
            : Math.sin(phase) * 0.012;
        parts.body.position.y = damp(parts.body.position.y, rest.body.pos.y + bob, 14, dt);
        const targetPitch = swimming ? 0.52 : sprinting ? 0.16 : moving ? 0.07 : 0;
        const targetRoll = playing && !moving ? -0.09 : Math.sin(phase) * (moving ? 0.04 : 0.01);
        parts.body.rotation.x = damp(parts.body.rotation.x, targetPitch, 10, dt);
        parts.body.rotation.z = damp(parts.body.rotation.z, targetRoll, 9, dt);
      }

      if (parts.head && rest.head) {
        const wantX = playing ? 0.08 : swimming ? -0.35 : Math.sin(phase * 0.7) * 0.03;
        const wantY = playing ? Math.sin(phase * 0.9) * 0.14 : 0;
        const wantZ = playing ? 0.14 : Math.sin(phase * 0.5) * 0.03;
        parts.head.rotation.x = damp(parts.head.rotation.x, wantX, 10, dt);
        parts.head.rotation.y = damp(parts.head.rotation.y, wantY, 8, dt);
        parts.head.rotation.z = damp(parts.head.rotation.z, wantZ, 8, dt);
      }

      if (parts.legL && parts.legR && rest.legL && rest.legR) {
        if (playing && !moving && grounded) {
          // Graceful crossed ankle pose (tribhanga).
          parts.legL.rotation.x = damp(parts.legL.rotation.x, -0.08, 10, dt);
          parts.legR.rotation.x = damp(parts.legR.rotation.x, -0.22, 10, dt);
          parts.legR.rotation.z = damp(parts.legR.rotation.z, -0.18, 10, dt);
          parts.legL.rotation.z = damp(parts.legL.rotation.z, 0.04, 10, dt);
        } else if (!grounded && !swimming) {
          parts.legL.rotation.x = damp(parts.legL.rotation.x, -0.45, 10, dt);
          parts.legR.rotation.x = damp(parts.legR.rotation.x, 0.35, 10, dt);
          parts.legL.rotation.z = damp(parts.legL.rotation.z, 0, 10, dt);
          parts.legR.rotation.z = damp(parts.legR.rotation.z, 0, 10, dt);
        } else {
          const swing = moving || swimming ? (sprinting ? 0.78 : swimming ? 0.42 : 0.54) : 0;
          parts.legL.rotation.x = damp(parts.legL.rotation.x, Math.sin(phase) * swing, 14, dt);
          parts.legR.rotation.x = damp(parts.legR.rotation.x, -Math.sin(phase) * swing, 14, dt);
          parts.legL.rotation.z = damp(parts.legL.rotation.z, 0, 10, dt);
          parts.legR.rotation.z = damp(parts.legR.rotation.z, 0, 10, dt);
        }
      }

      if (parts.armL && parts.armR) {
        if (playing) {
          // Arms lifted sideways holding the bansuri to lips.
          parts.armL.rotation.x = damp(parts.armL.rotation.x, -1.35, 12, dt);
          parts.armL.rotation.z = damp(parts.armL.rotation.z, 0.52, 12, dt);
          parts.armR.rotation.x = damp(parts.armR.rotation.x, -1.42, 12, dt);
          parts.armR.rotation.z = damp(parts.armR.rotation.z, -0.32, 12, dt);
        } else if (swimming) {
          parts.armL.rotation.x = damp(parts.armL.rotation.x, -1.1 + Math.sin(phase) * 0.85, 10, dt);
          parts.armR.rotation.x = damp(parts.armR.rotation.x, -1.1 + Math.cos(phase) * 0.85, 10, dt);
          parts.armL.rotation.z = damp(parts.armL.rotation.z, 0.35, 10, dt);
          parts.armR.rotation.z = damp(parts.armR.rotation.z, -0.35, 10, dt);
        } else {
          const swing = moving ? (sprinting ? 0.68 : 0.44) : 0.06;
          parts.armL.rotation.x = damp(parts.armL.rotation.x, -Math.sin(phase) * swing, 12, dt);
          parts.armR.rotation.x = damp(parts.armR.rotation.x, Math.sin(phase) * swing, 12, dt);
          parts.armL.rotation.z = damp(parts.armL.rotation.z, 0.08, 10, dt);
          parts.armR.rotation.z = damp(parts.armR.rotation.z, -0.08, 10, dt);
        }
      }

      if (parts.flute && rest.flute) {
        if (playing) {
          parts.flute.position.x = damp(parts.flute.position.x, 0.09, 14, dt);
          parts.flute.position.y = damp(parts.flute.position.y, 0.56, 14, dt);
          parts.flute.position.z = damp(parts.flute.position.z, 0.16, 14, dt);
          parts.flute.rotation.z = damp(parts.flute.rotation.z, -0.18, 14, dt);
        } else {
          parts.flute.position.x = damp(parts.flute.position.x, rest.flute.pos.x, 12, dt);
          parts.flute.position.y = damp(parts.flute.position.y, rest.flute.pos.y, 12, dt);
          parts.flute.position.z = damp(parts.flute.position.z, rest.flute.pos.z, 12, dt);
          parts.flute.rotation.z = damp(parts.flute.rotation.z, 0.55, 12, dt);
        }
      }

      if (parts.sashL && parts.sashR) {
        const billow = 0.08 + Math.min(speed * 0.06, 0.55);
        parts.sashL.rotation.x = damp(parts.sashL.rotation.x, billow + Math.sin(phase * 1.4) * 0.12, 8, dt);
        parts.sashR.rotation.x = damp(parts.sashR.rotation.x, billow + Math.cos(phase * 1.3) * 0.12, 8, dt);
      }
    },
  };
}
