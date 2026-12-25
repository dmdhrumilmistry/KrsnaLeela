// The trodden ways of Vraja: the village lanes, the cow paths to the river and
// the pastures, the road down to Mathurā. They are only worn earth on the
// ground (terrain.js), and keep the undergrowth off (vraja.js `bare`).

import { PLACES, toWorld } from './places.js';
import { GOVARDHANA, TALAVANA, FOREST, MATHURA, KALIYA } from './layout.js';

const W = (id, x, z) => { const p = toWorld(PLACES[id], x, 0, z); return [p.x, p.z]; };

/** Each way: { w: half width, pts: [[x, z], ...] }. */
export const PATHS = [];
const way = (w, pts) => PATHS.push({ w, pts });

for (const id of ['vrindavan', 'gokula']) {
  // The lane in front of Nanda's house, out to the fields at both ends.
  way(2.6, [W(id, -70, 9), W(id, -40, 7.5), W(id, -20, 7), W(id, 0, 7), W(id, 20, 7), W(id, 40, 7.5), W(id, 70, 10)]);
  // Down past the houses to the water.
  way(1.3, [W(id, -3, 4), W(id, -3, -16), W(id, -4, -26)]);
  // A lane between the far houses.
  way(1.6, [W(id, -26, 7), W(id, -30, 24), W(id, -36, 44)]);
  way(1.6, [W(id, 28, 8), W(id, 32, 26), W(id, 30, 46)]);
}
const vr = (x, z) => W('vrindavan', x, z);
// Vṛndāvana to its ghāṭ, along the bank.
way(1.7, [vr(70, 10), W('yamuna', -16, 10), W('yamuna', 0, 6)]);
// North along the bank to the rāsa sands and Kāliya's pool.
way(1.4, [vr(-70, 9), W('rasa', 16, 14), W('rasa', 0, 4)]);
way(1.2, [W('rasa', -16, 14), W('kaliya', 18, 16), W('kaliya', 0, 4)]);
// Into the forest.
way(1.3, [vr(-36, 44), [(vr(-36, 44)[0] + FOREST.x) / 2 + 40, (vr(-36, 44)[1] + FOREST.z) / 2], [FOREST.x + 18, FOREST.z + 10]]);
// West to Govardhana, the cows' road.
way(1.8, [vr(30, 46), [-420, -620], [-760, -480], W('govardhana', 20, 8), W('govardhana', 0, 3)]);
// South to the pastures, Tālavana and Mathurā's north gate.
way(1.6, [vr(70, 10), W('pasture', 26, 8), W('pasture', 0, 4)]);
way(2.2, [W('pasture', 26, 8), [-120, -40], [-330, 180], [TALAVANA.x + 30, TALAVANA.z + 20]]);
way(2.4, [[-330, 180], [-300, 600], [-250, 960], [MATHURA.x, MATHURA.z - 125]]);
// Kāliya's pool to the forest edge.
way(1.0, [W('kaliya', -14, 6), [KALIYA.x - 160, KALIYA.z + 30], [FOREST.x + 120, FOREST.z - 20]]);
// Gokula: its ghāṭ path and the way east into Mahāvana.
way(1.6, [W('gokula', 70, 10), W('gokula', 140, 60), W('gokula', 220, 90)]);
void GOVARDHANA;

// Segments in cells of 120 m, so a question only looks at its neighbours.
const CELL = 120, cells = new Map();
for (const p of PATHS) {
  for (let i = 0; i + 1 < p.pts.length; i++) {
    const [ax, az] = p.pts[i], [bx, bz] = p.pts[i + 1], seg = { ax, az, bx, bz, w: p.w };
    const pad = p.w + 6;
    for (let cx = Math.floor((Math.min(ax, bx) - pad) / CELL); cx <= Math.floor((Math.max(ax, bx) + pad) / CELL); cx++) {
      for (let cz = Math.floor((Math.min(az, bz) - pad) / CELL); cz <= Math.floor((Math.max(az, bz) + pad) / CELL); cz++) {
        const k = cx * 100003 + cz;
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(seg);
      }
    }
  }
}

/** How worn the ground is at (x, z) by the ways, 0..1. */
export function pathAt(x, z) {
  const list = cells.get(Math.floor(x / CELL) * 100003 + Math.floor(z / CELL));
  if (!list) return 0;
  let best = 0;
  for (const s of list) {
    const dx = s.bx - s.ax, dz = s.bz - s.az, l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / l2));
    const d = Math.hypot(x - s.ax - dx * t, z - s.az - dz * t);
    // A hard middle and a ragged, grassy edge.
    const k = 1 - Math.max(0, Math.min(1, (d - s.w * 0.55) / (s.w * 0.9)));
    if (k > best) best = k;
  }
  return best;
}
