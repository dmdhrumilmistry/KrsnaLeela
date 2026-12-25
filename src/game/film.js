// The camera as a film would use it: shots for talk, chosen by who speaks and
// how they feel.

import * as THREE from 'three';
import { clamp } from '../core/math.js';
import { ground } from '../core/ground.js';

const _d = new THREE.Vector3();

/** How much of the way from `look` to `pos` is open. */
export function open(look, pos) {
  _d.subVectors(pos, look);
  const L = _d.length();
  if (L < 0.3) return 1;
  _d.divideScalar(L);
  const h = ground.collider.raycast(look.x + _d.x * 0.3, look.y + _d.y * 0.3, look.z + _d.z * 0.3, _d.x, _d.y, _d.z, L);
  return h ? clamp((h.t + 0.1) / L, 0, 1) : 1;
}

/** Where someone's head is, and how large they are. */
export function headOf(char, pos, scale) {
  const b = char?.bones?.Head;
  if (b) { const v = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld); if (Math.abs(v.x - pos.x) + Math.abs(v.z - pos.z) < 3 * scale) return v.setY(v.y + 0.07 * scale); }
  return pos.clone().setY(pos.y + 1.62 * scale);
}

/**
 * A shot of a speaker. A, B: { head, size } of the speaker and the listener;
 * n: which line of the talk this is; how: what the speaker feels.
 * side: which side of the line between them the camera keeps to.
 */
export function shoot(A, B, { n, how = '', long = false, side = 1 }) {
  const f = new THREE.Vector3(B.head.x - A.head.x, 0, B.head.z - A.head.z), dist = Math.max(0.6, f.length());
  f.normalize();
  const across = new THREE.Vector3(-f.z * side, 0, f.x * side), a = A.size, b = B.size;
  const alike = Math.max(a, b) / Math.min(a, b) < 3;
  const S = {
    // Both of them, from the side.
    two: () => ({ pos: A.head.clone().lerp(B.head, 0.5).addScaledVector(across, dist * 0.95 + 2.0 * Math.max(a, b)).add(new THREE.Vector3(0, 0.05 * a, 0)), look: A.head.clone().lerp(B.head, 0.5).add(new THREE.Vector3(0, -0.28 * a, 0)), fov: 38, push: 0.10, blur: 0.5 }),
    // Over the listener's shoulder.
    over: () => ({ pos: B.head.clone().addScaledVector(f, 1.35 * b + dist * 0.1).addScaledVector(across, 0.72 * b).add(new THREE.Vector3(0, 0.16 * b, 0)), look: A.head.clone().add(new THREE.Vector3(0, -0.16 * a, 0)), fov: clamp(30 + 14 / dist, 30, 40), push: 0.06, blur: 0.85 }),
    // The face.
    close: () => ({ pos: A.head.clone().addScaledVector(f, 1.42 * a).addScaledVector(across, 0.62 * a).add(new THREE.Vector3(0, -0.02 * a, 0)), look: A.head.clone().add(new THREE.Vector3(0, -0.07 * a, 0)), fov: 33, push: 0.045 * a, blur: 1 }),
    // From the chest up, a little below the eye: strength, or threat.
    low: () => ({ pos: A.head.clone().addScaledVector(f, 1.9 * a).addScaledVector(across, 0.85 * a).add(new THREE.Vector3(0, -0.55 * a, 0)), look: A.head.clone().add(new THREE.Vector3(0, -0.10 * a, 0)), fov: 36, push: 0.09 * a, blur: 0.9 }),
    // From the waist up, square to him.
    mid: () => ({ pos: A.head.clone().addScaledVector(f, 2.3 * a).addScaledVector(across, 1.5 * a).add(new THREE.Vector3(0, 0.02, 0)), look: A.head.clone().add(new THREE.Vector3(0, -0.28 * a, 0)), fov: 36, push: 0.05 * a, blur: 0.9 }),
  };
  const strong = /angry|resolve|stern|scorn/.test(how), tender = /sad|plead|fear|joy|wonder|heart|cry|bliss|love|worried/.test(how);
  let order = n === 0 || how === "teller" ? ['two', 'mid', 'over'] : strong ? ['low', 'close', 'mid', 'over'] : tender ? ['close', 'mid', 'over'] : long ? [n % 2 ? 'mid' : 'close', 'over'] : [['over', 'close', 'mid', 'over', 'two'][n % 5], 'mid', 'close'];
  if (!alike) order = ['over', ...order];
  let best = null, bo = -1;
  for (const k of [...order, 'over', 'mid', 'close']) {
    const s = S[k](), o = open(s.look, s.pos), low = ground.floor(s.pos.x, s.pos.z, s.pos.y + 0.5) + 0.35;
    if (s.pos.y < low) s.pos.y = low;
    if (o > bo + 0.08) { best = s; bo = o; best.kind = k; }
    if (o >= 1) break;
  }
  if (bo < 1) best.pos.sub(best.look).multiplyScalar(Math.max(0.35, bo * 0.94)).add(best.look);
  return { ...best, cut: true, rate: 9 };
}
