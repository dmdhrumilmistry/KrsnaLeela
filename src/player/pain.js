// Bodies not their own masters: a hand brought to a point in the world (the
// flute, a held thing), and sleep, which lays a figure down and lets its
// limbs fall.

import * as THREE from 'three';
import { clamp } from '../core/math.js';
import { turnWorld } from './body.js';
import { aimBone } from './character.js';

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _k = new THREE.Vector3(), _q = new THREE.Quaternion();

/** A hand to a place in the world: the elbow stays out, down and to its side. */
export function handTo(B, side, to, D, w) {
  const S = B[side + 'Arm'], E = B[side + 'ForeArm'], H = B[side + 'Hand'];
  if (!S || !E || !H || w < 0.01) return;
  _a.setFromMatrixPosition(S.matrixWorld);
  _b.setFromMatrixPosition(E.matrixWorld);
  const l1 = _a.distanceTo(_b), l2 = _b.distanceTo(_d.setFromMatrixPosition(H.matrixWorld)) * 1.12; // the palm, not the wrist
  _d.subVectors(to, _a);
  const L = clamp(_d.length(), Math.abs(l1 - l2) + 0.01, (l1 + l2) * 0.995);
  _d.normalize();
  _k.copy(D(side === 'Left' ? -0.8 : 0.8, -0.75, -0.25));
  _k.addScaledVector(_d, -_k.dot(_d)).normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const elbow = _k.multiplyScalar(y).addScaledVector(_d, x);
  const upper = elbow.clone().normalize(), fore = _d.multiplyScalar(L).sub(elbow).normalize().clone();
  aimBone(S, E, upper, w);
  aimBone(E, H, fore, w);
}

// ---- sleep ---------------------------------------------------------------------------------

const _x = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();

/** Lay the figure down at `at` (the bedding under his middle), his head along
 * yaw. side: 0 on his back, -1 or 1 rolled onto his right or left. */
export function layDown(root, at, yaw, side, scale) {
  const h = _a.set(Math.sin(yaw), 0, Math.cos(yaw));
  _z.set(0, 1, 0).applyAxisAngle(h, side * 1.18);
  _x.crossVectors(h, _z);
  root.quaternion.setFromRotationMatrix(_m.makeBasis(_x, h, _z));
  root.position.copy(at).addScaledVector(h, -0.90 * scale);
  root.position.y += (side ? 0.185 : 0.105) * scale;
  root.updateMatrixWorld(true);
}

/** Asleep: which way the limbs fell. Directions in the sleeper's own terms. */
export function sleepPose(char, D, side, t, holds) {
  const B = char.bones, turn = (n, axis, a) => { if (B[n]) turnWorld(B[n], _q.setFromAxisAngle(axis, a).clone()); };
  const aim = (a, b, x, y, z) => aimBone(B[a], B[b], D(x, y, z), 1);
  const breath = 0.022 * Math.sin(t * 1.35);
  turn('Spine1', D(1, 0, 0), breath);
  if (!side) {
    aim('LeftUpLeg', 'LeftLeg', -0.16, -1, 0.03); aim('LeftLeg', 'LeftFoot', -0.05, -1, -0.05);
    aim('RightUpLeg', 'RightLeg', 0.42, -0.90, 0.22); aim('RightLeg', 'RightFoot', -0.42, -0.90, -0.24);
    aim('LeftFoot', 'LeftToeBase', -0.35, -0.55, 0.75); aim('RightFoot', 'RightToeBase', 0.6, -0.55, 0.55);
    aim('LeftArm', 'LeftForeArm', -0.55, -0.82, -0.05); aim('LeftForeArm', 'LeftHand', 0.86, -0.18, 0.46 + breath);
    aim('RightArm', 'RightForeArm', 0.93, 0.34, -0.04); aim('RightForeArm', 'RightHand', -0.05, 1, 0.02);
    turn('Neck', D(0, 1, 0), 0.30); turn('Head', D(0, 1, 0), 0.38);
    turn('Neck', D(1, 0, 0), -0.12);
    return;
  }
  // On one side: that arm goes under the cheek, the knees are drawn up.
  const [dn, up, s] = side > 0 ? ['Left', 'Right', -1] : ['Right', 'Left', 1];
  aim(dn + 'UpLeg', dn + 'Leg', 0.03 * s, -0.86, 0.50); aim(dn + 'Leg', dn + 'Foot', 0.02 * s, -0.86, -0.52);
  aim(up + 'UpLeg', up + 'Leg', 0.12 * s, -0.62, 0.78); aim(up + 'Leg', up + 'Foot', 0.20 * s, -0.84, -0.50);
  aim(dn + 'Foot', dn + 'ToeBase', 0, -0.8, 0.6); aim(up + 'Foot', up + 'ToeBase', 0.1 * s, -0.8, 0.6);
  aim(dn + 'Arm', dn + 'ForeArm', 0.12 * s, 0.10, 1); aim(dn + 'ForeArm', dn + 'Hand', -0.04 * s, 0.96, -0.32);
  if (holds) { aim(up + 'Arm', up + 'ForeArm', 0.10 * s, -0.45, 0.88); aim(up + 'ForeArm', up + 'Hand', 0.55 * s, 0.05, 0.84); }
  else { aim(up + 'Arm', up + 'ForeArm', 0.05 * s, -0.80, 0.58); aim(up + 'ForeArm', up + 'Hand', 0.50 * s, 0.10, 0.80); }
  turn('Spine', D(1, 0, 0), -0.16); turn('Neck', D(1, 0, 0), -0.14);
  turn('Head', D(0, 0, 1), s * -0.10);
}
