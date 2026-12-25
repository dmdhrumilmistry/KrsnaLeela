// The plain shape of Govardhana, apart from everything else so that the
// land baker (scripts/land.mjs) can read it without a renderer.

import { makeNoise2, fbm, smoothstep, clamp } from '../core/math.js';
import { GOVARDHANA } from './layout.js';

const n1 = makeNoise2(71), n2 = makeNoise2(83), n3 = makeNoise2(97);
const { len: LEN, wid: WID, h: H } = GOVARDHANA;

/** Where (u, v) lies in the oval foot: 0 at the middle, 1 at the edge. u runs
 * across (east +), v along (north -), metres. */
export function footAt(u, v) {
  const th = Math.atan2(v, u);
  const wob = 1 + 0.10 * Math.sin(3 * th + 0.7) + 0.06 * Math.sin(5 * th + 2.1) + 0.06 * n1(Math.cos(th) * 1.5, Math.sin(th) * 1.5);
  // A peacock's shape, they say: a long body, thicker to the north.
  const a = WID / 2 * (1 + 0.18 * smoothstep(LEN * 0.4, -LEN * 0.4, v)), b = LEN / 2;
  return Math.hypot(u / a, v / b) / wob;
}

/** The hill's own height above its foot at (u, v), plain (before erosion). */
export function hillShape(u, v) {
  const q = footAt(u, v);
  if (q >= 1.08) return -2;
  // A broad back with a crest along it, and tors standing on the crest.
  const along = v / (LEN / 2);
  const crest = Math.exp(-Math.pow((u + 6 * Math.sin(along * 2.4)) / (WID * 0.24), 2));
  const back = Math.pow(clamp(1 - q, 0, 1), 0.75);
  let h = H * (0.55 * back + 0.45 * back * crest) * (0.82 + 0.18 * Math.cos(along * 2.2 - 0.6));
  const ridged = 1 - Math.abs(n2(u * 0.03, v * 0.03));
  h += back * (5 * ridged * ridged + 2.6 * fbm(n3, u * 0.08, v * 0.08, 3));
  // Tors: blocks of rock standing up out of the back.
  const tor = smoothstep(0.62, 0.8, fbm(n1, u * 0.045 + 3.3, v * 0.045 - 1.1, 3) * 0.5 + 0.5);
  h += tor * 4.5 * back;
  // The edge falls off steeply in broken ledges.
  const ledge = smoothstep(1.08, 0.86, q);
  return h * ledge + (ledge - 1) * 2;
}

