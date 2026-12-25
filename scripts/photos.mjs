// Fetches the photographed surfaces the world is built with: rock, grass,
// trodden earth, river sand, bark; thatch, mud plaster, clay floors, planks,
// bamboo, brick and red sandstone for the villages and Mathurā. All from
// Poly Haven (polyhaven.com), CC0.
//
//   npm run photos      into .cache/world/photo

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', '.cache', 'world', 'photo');
mkdirSync(dir, { recursive: true });
const NAMES = [
  // the ground
  'rock_face_03', 'leafy_grass', 'dirt', 'coast_sand_01',
  // bark
  'bark_brown_02', 'palm_tree_bark', 'bark_willow_02', 'marble_01',
  // the villages and the city
  'thatch_roof_angled', 'clay_plaster', 'patterned_clay_plaster', 'clay_floor_001', 'old_planks_02', 'rough_wood', 'bamboo_wall',
  'red_bricks_04', 'red_sandstone_wall', 'hessian_230', 'brown_mud_dry', 'white_stucco',
];
await Promise.all(NAMES.flatMap((n) => ['diff', 'nor_gl', 'disp'].map(async (k) => {
  const file = join(dir, `${n}_${k}.jpg`);
  if (existsSync(file)) return;
  const res = await fetch(`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${n}/${n}_${k}_1k.jpg`);
  if (!res.ok) throw new Error(`${n} ${k}: ${res.status}`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
})));
console.log(`${NAMES.length} surfaces in ${dir}`);
