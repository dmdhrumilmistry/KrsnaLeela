// Where the ground is paved with stone: Mathurā's streets, squares and fort
// court, Dvārakā's avenues and its sea front. Known before the land is built
// (terrain.js lays the flagstones into the ground's own colours).

import { MATHURA, DVARAKA } from './layout.js';
import { PLACES } from './places.js';

/** [x, z, half width, half depth, cos yaw, sin yaw] */
export const PAVING = [];
const pave = (x, z, hw, hd, yaw = 0) => PAVING.push([x, z, hw, hd, Math.cos(yaw), Math.sin(yaw)]);

// Mathurā: the main street east to west, the cross street, the square by the
// river gate, and the court of Kaṁsa's fort north of it.
const M = MATHURA, MP = PLACES.mathura.origin;
pave(M.x, M.z, M.w / 2, 6.5);
pave(M.x, M.z, 6, M.d / 2);
pave(MP.x, MP.z, 15, 14);
export const FORT = { x: MP.x - 16, z: M.z - 52, w: 66, d: 76 };
pave(FORT.x, FORT.z, FORT.w / 2 - 1, FORT.d / 2 - 1);

// Dvārakā: four avenues from the gates to the palace, and the sea front.
export const DVARAKA_WALL = DVARAKA.r - 36;
for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
  const c = Math.cos(a), s = Math.sin(a), W = DVARAKA_WALL;
  pave(DVARAKA.x + (c * W) / 2, DVARAKA.z + (s * W) / 2, Math.abs(c) * W / 2 + Math.abs(s) * 7, Math.abs(s) * W / 2 + Math.abs(c) * 7);
}
pave(DVARAKA.x, DVARAKA.z, 40, 40);
{
  const D = PLACES.dvaraka, c = Math.cos(D.yaw), s = Math.sin(D.yaw);
  pave(D.origin.x + -2 * s, D.origin.z - 2 * c, 9, 60, D.yaw);
}
