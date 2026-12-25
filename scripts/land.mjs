// Wears down the hills (scripts/blender/world/land.py): writes out the plain
// shapes of the land from src/world/terrain.js and of Govardhana from
// src/world/hillshape.js, has them eroded, and saves the result where the
// game reads it: the low hills of the north-west as a difference laid over
// the plain shape ('delta'), Govardhana whole in its own frame ('object').
//
//   BLENDER_PYTHON=/path/to/python npm run land      (needs numpy and scipy)

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shapeAt, wearAt } from '../src/world/terrain.js';
import { footAt, hillShape } from '../src/world/hillshape.js';
import { HILLS } from '../src/world/layout.js';
import { smoothstep } from '../src/core/math.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = join(root, '.cache', 'world');
mkdirSync(tmp, { recursive: true });

const hx = HILLS.reduce((a, h) => a + h.x, 0) / HILLS.length, hz = HILLS.reduce((a, h) => a + h.z, 0) / HILLS.length;
const REGIONS = {
  // The hills of Nandagāon and Barsānā: only what stands above the plain wears.
  hills: { cx: hx, cz: hz, size: 1500, n: 376, steps: 26, K: 0.045, creep: 0.04, talus: 0.9, seed: 5, relief: 14, delta: true,
    shape: shapeAt, mask: (x, z, e) => wearAt(x, z) * smoothstep(12, 22, e) },
  // Govardhana in its own frame: u across, v along, height above its foot.
  hill: { cx: 0, cz: 0, size: 360, n: 241, steps: 30, K: 0.05, creep: 0.03, talus: 1.1, seed: 9, relief: 8, object: true,
    shape: hillShape, mask: (u, v) => smoothstep(1.0, 0.75, footAt(u, v)) },
};
const meta = {}, blocks = [];
for (const [name, { cx, cz, size, n, shape, mask, ...r }] of Object.entries(REGIONS)) {
  const step = size / (n - 1), x0 = cx - size / 2, z0 = cz - size / 2;
  meta[name] = { ...r, n, step, x0, z0 };
  const E = new Float32Array(n * n), M = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = x0 + i * step, z = z0 + j * step;
    E[j * n + i] = shape(x, z);
    // Nothing moves at the edge, where the plain land takes over.
    const edge = Math.min(i, j, n - 1 - i, n - 1 - j) * step;
    M[j * n + i] = mask(x, z, E[j * n + i]) * Math.min(1, Math.max(0, edge / (size * 0.08)));
  }
  blocks.push(Buffer.from(E.buffer), Buffer.from(M.buffer));
}
const src = join(tmp, 'land.f32');
writeFileSync(src, Buffer.concat(blocks));
writeFileSync(src + '.json', JSON.stringify(meta));
execFileSync(process.env.BLENDER_PYTHON || 'python3', [join(root, 'scripts', 'blender', 'world', 'land.py'), src, join(root, 'public', 'world', 'land.bin'), join(root, 'src', 'world', 'land.json')], { stdio: 'inherit' });
