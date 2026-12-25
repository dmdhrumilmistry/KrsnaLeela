// The land of Vraja and every place the story visits, built into one world:
// the Yamunā and its banks, Gokula and Vṛndāvana, the pastures and the woods,
// Kāliya's pool, the rāsa sands, Govardhana (which can be lifted), Tālavana,
// the deep forest, Mathurā, and, far off on the same ground, Dvārakā,
// Kurukṣetra, the battlefield, Indra's court, Jāmbavān's cave and the hall.
//
// buildVraja(mats) returns everything the game needs to know about it; see
// docs/WORLD_API.md.

import * as THREE from 'three';
import { Kit } from './kit.js';
import { assets } from './assets.js';
import { Collider } from './collide.js';
import { groundRing, heightAt, normalAt, landAt, fieldAt, pave } from './terrain.js';
import { plantTrees, scatterRocks } from './nature.js';
import { PLACES, TALAVANA_PALMS, WATER_MARKS, resolveMark, toWorld, toLocal } from './places.js';
import { WATER_Y, WORLD, VRINDAVAN, GOKULA, KALIYA, GOVARDHANA, TALAVANA, FOREST, MATHURA, HILLS, SANDS, KURUKSHETRA, DVARAKA,
  riverSide, riverHalf, riverX, bankPoint, COAST_X, kaliyaDist } from './layout.js';
import { pathAt } from './paths.js';
import { buildVillage, pot, VC } from './village.js';
import { buildMathura } from './city.js';
import { buildSets } from './sets.js';
import { buildHill } from './hill.js';
import { ROOMS } from './indoors.js';
import { buildFires } from './fire.js';
import { PAL, chhatri } from './architecture.js';
import { rng, makeNoise2, fbm, smoothstep } from '../core/math.js';

export { heightAt, normalAt, landAt, fieldAt, groundRing } from './terrain.js';
export { PLACES, WATER_MARKS, resolveMark, toWorld, toLocal } from './places.js';

const copse = makeNoise2(41);
const C = (h) => new THREE.Color(h);

/** The still water pools the land holds above the river's level: { x, z, r, y }. */
export const POOLS = [];

/**
 * The surface of the water over (x, z), or -Infinity where there is none:
 * the Yamunā, Kāliya's pool and the western sea are all at WATER_Y; the
 * pools of the remote sets at their own levels.
 */
export function waterAt(x, z) {
  for (const p of POOLS) if (Math.hypot(x - p.x, z - p.z) < p.r) return p.y;
  return fieldAt(x, z) < WATER_Y ? WATER_Y : -Infinity;
}

let worldRef = null;
/** What one would stand on at (x, z), coming down from y: the ground, a floor, a roof, the hill. */
export function groundAt(x, z, y = 1e4) {
  const h = heightAt(x, z);
  return worldRef ? Math.max(h, worldRef.collider.floorAt(x, z, y)) : h;
}

/** Where the lotuses grow: still water off the stream, in the bends and the pools. */
export const LOTUS = [];

export function buildVraja(mats, { quality = 1 } = {}) {
  const collider = new Collider();
  const kit = new Kit(mats, collider);
  const group = new THREE.Group();
  group.name = 'vraja';
  const R = rng(1234);
  const trees = [], rocks = [], fires = [], herds = [], bareBoxes = [], bareDiscs = [];
  ROOMS.length = 0;
  POOLS.length = 0;
  LOTUS.length = 0;

  // ---- the villages ----
  const vr = buildVillage(kit, PLACES.vrindavan, { fire: true, seed: 11 });
  const go = buildVillage(kit, PLACES.gokula, { seed: 23 });
  for (const [v, P] of [[vr, PLACES.vrindavan], [go, PLACES.gokula]]) {
    for (const t of v.trees) trees.push({ ...t, force: true });
    fires.push(...v.fires);
    herds.push(...v.herds);
    for (const b of v.bare) bareBoxes.push({ ...b, P });
    ROOMS.push(...v.rooms.map((r) => ({ ...r, name: `${P.id}_${r.name}` })));
  }
  // The open hearth under the banyan is lit by night.
  const F = resolveMark('firelight', 'fire');
  ROOMS.push({ at: new THREE.Vector3(F.x, F.y + 2, F.z), half: new THREE.Vector3(9, 4, 9), open: true, glows: [{ x: F.x, y: F.y + 0.6, z: F.z, power: 26 }], name: 'firelight' });

  // ---- the ghāṭ at Vṛndāvana: a stone platform and steps down into the stream ----
  {
    const P = PLACES.yamuna, o = P.origin;
    kit.site(o.x, o.z);
    kit.push(o.x, o.y, o.z, P.yaw);
    const stoneC = C('#d6c2a2');
    kit.box('stone', stoneC, 0, -2, 2.6, 14, 4, 7.2, { topTile: 'pave', bay: 1.55 });
    for (let i = 0; i < 8; i++) {
      const top = -0.34 * (i + 1), z = -1 - 0.62 * (i + 0.5);
      kit.box('steps', PAL.none, 0, (top - 4.5) / 2, z, 10, top + 4.5, 0.62, { topTile: 'stone', bay: 4.6 });
    }
    for (const s of [-1, 1]) kit.box('stone', stoneC, s * 5.6, -1.6, -3.5, 1.2, 4, 5.2, { topTile: 'stone', bay: 1.55 });
    chhatri(kit, 5.2, 0, 4.4, 3.2, false);
    for (const s of [-1, 1]) { kit.part('lamppost', s * 6.4, 0, 0, 0.7, 0.7, 0.7, { detail: true }); kit.lamp(s * 6.4, 2.3, 0, 0.16); }
    pot(kit, -2.5, 0, 1.2, 0.5, VC.brass); pot(kit, -1.9, 0, 1.5, 0.42, VC.clay);
    kit.pop();
    const k = toWorld(P, -6.5, 0, 0.3);
    trees.push({ type: 'kadamba', x: k.x, z: k.z, s: 1.05, yaw: P.yaw + Math.PI / 2, force: true });
    bareDiscs.push({ x: o.x, z: o.z, r: 9 });
  }

  // ---- the rāsa sands: a ring of trees round a circle of soft sand, two bowers ----
  {
    const P = PLACES.rasa;
    kit.site(P.origin.x, P.origin.z);
    kit.push(P.origin.x, P.origin.y, P.origin.z, P.yaw);
    kit.pop();
    // Two jasmine bowers facing each other across the sand, the bower marks at their mouths.
    for (const s of [-1, 1]) {
      const p = toWorld(P, s * 15.5, 0, -4.2);
      trees.push({ type: 'bower', x: p.x, z: p.z, s: 1, yaw: P.yaw + (s > 0 ? Math.PI / 2 : -Math.PI / 2) + 0.4 * s, force: true });
    }
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.05 + 0.9 * (i / 10)), r = 24 + (i % 3) * 4;
      const p = toWorld(P, Math.cos(a) * r, 0, Math.sin(a) * r * 0.8 + 6);
      trees.push({ type: i % 3 === 1 ? 'tamala' : 'kadamba', x: p.x, z: p.z, s: 0.95 + R() * 0.2, force: true });
      // Creepers in flower climbing at their feet.
      const q = toWorld(P, Math.cos(a) * (r - 1.6), 0, Math.sin(a) * (r - 1.6) * 0.8 + 6);
      trees.push({ type: 'creeper', x: q.x, z: q.z, s: 0.9 + R() * 0.4, yaw: R() * 6.28, force: true });
    }
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.15 + 0.7 * R()), r = 19 + R() * 6;
      const q = toWorld(P, Math.cos(a) * r, 0, Math.sin(a) * r * 0.7);
      trees.push({ type: 'creeper', x: q.x, z: q.z, s: 0.8 + R() * 0.5, yaw: R() * 6.28, force: true });
    }
    bareDiscs.push({ x: P.origin.x, z: P.origin.z, r: 11 });
  }

  // ---- Kāliya's pool: the kadamba leaning out over the dark water ----
  {
    const P = PLACES.kaliya;
    // The kadamba leans out over the water (its lean runs along its own +x,
    // turned here toward the pool), its great limb level above the deep.
    const k = toWorld(P, -2.5, 0, -1.6);
    trees.push({ type: 'kadamba_lean', x: k.x, z: k.z, s: 1, yaw: P.yaw + Math.PI / 2, force: true });
    for (const [x, z, s] of [[6.5, -3.2, 1.6], [8.2, -1.8, 0.8], [-7.5, -3.6, 1.3], [-9, -2, 0.6], [11, 2, 2.2], [16, -2.6, 1.4], [-15, -2.2, 1.8]]) { const p = toWorld(P, x, 0, z); rocks.push({ x: p.x, z: p.z, s }); }
    // Dead, grey trees all round the poisoned water, standing on burnt grass.
    for (let i = 0, n = 0; i < 80 && n < 26; i++) {
      const a = R() * Math.PI * 2, r = KALIYA.r + 5 + R() * 42;
      const x = KALIYA.x + Math.cos(a) * r, z = KALIYA.z + Math.sin(a) * r * KALIYA.rz;
      if (riverSide(x, z) > -riverHalf(z) - 8) continue;
      if (Math.hypot(x - k.x, z - k.z) < 9) continue;
      trees.push({ type: 'deadtree', x, z, s: 0.75 + R() * 0.5, force: true });
      n++;
    }
  }

  // ---- the pasture ----
  {
    const P = PLACES.pasture;
    let p = toWorld(P, -9, 0, -3.4); trees.push({ type: 'kadamba', x: p.x, z: p.z, s: 1.1, force: true });
    p = toWorld(P, 7.4, 0, -4.4); rocks.push({ x: p.x, z: p.z, s: 2.3 });
    p = toWorld(P, 8.6, 0, -3.0); rocks.push({ x: p.x, z: p.z, s: 0.9 });
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      p = toWorld(P, s * (22 + R() * 10), 0, -6 + R() * 14);
      trees.push({ type: R() < 0.5 ? 'kadamba' : R() < 0.5 ? 'neem' : 'banyan', x: p.x, z: p.z, s: 0.85 + R() * 0.3 });
    }
    p = toWorld(P, 9, 0, -1.5);
    herds.push({ kind: 'cow', x: p.x, z: p.z, n: 9, r: 12, rest: 0.4, place: 'pasture' });
    p = toWorld(P, -14, 0, -2);
    herds.push({ kind: 'cow', x: p.x, z: p.z, n: 5, r: 8, rest: 0.3, place: 'pasture' });
  }

  // ---- Govardhana: the hill that can be lifted ----
  const hill = buildHill(mats, collider, PLACES.govardhana.origin.y - 0.3, quality);
  group.add(hill.object);
  {
    const P = PLACES.govardhana;
    kit.site(P.origin.x, P.origin.z);
    kit.push(P.origin.x, P.origin.y, P.origin.z, P.yaw);
    // The offering: heaps of food on leaf plates, pots of milk and ghee, lamps.
    kit.part('dome_white', -4.5, -0.1, -3.4, 1.8, 0.9, 1.6, { tint: C('#f0e0b0'), soft: true });
    kit.part('dome_white', -3.4, -0.1, -2.8, 1.0, 0.55, 1.0, { tint: C('#e8b860'), soft: true });
    for (let i = 0; i < 7; i++) pot(kit, -6.2 + i * 0.55, 0, -1.9 + (i % 2) * 0.4, 0.38 + (i % 3) * 0.06, i % 2 ? VC.brass : VC.clay);
    for (let i = 0; i < 5; i++) kit.lamp(-5.5 + i * 0.6, 0.12, -1.3, 0.06);
    kit.pop();
    herds.push({ kind: 'cow', ...xz(toWorld(P, 14, 0, 6)), n: 8, r: 14, rest: 0.5, place: 'govardhana' });
    herds.push({ kind: 'peacock', ...xz(toWorld(P, -18, 0, -4)), n: 3, r: 6, place: 'govardhana' });
  }

  // ---- Tālavana: palms, and the palms the story names ----
  {
    const P = PLACES.talavana;
    for (const [x, z] of TALAVANA_PALMS) { const p = toWorld(P, x, 0, z); trees.push({ type: 'tala', x: p.x, z: p.z, s: 0.95 + R() * 0.15, force: true }); }
    for (let i = 0, n = 0; n < 220 && i < 2000; i++) {
      const a = R() * Math.PI * 2, r = 16 + Math.sqrt(R()) * TALAVANA.r;
      trees.push({ type: 'tala', x: TALAVANA.x + Math.cos(a) * r, z: TALAVANA.z + Math.sin(a) * r, s: 0.8 + R() * 0.4 });
      n++;
    }
    herds.push({ kind: 'goat', ...xz(toWorld(P, 20, 0, 12)), n: 5, r: 10, place: 'talavana' });
  }

  // ---- the deep forest: a clearing, an outcrop of rock with a cave ----
  {
    const P = PLACES.forest;
    for (const [x, z, s] of [[9.5, -12.5, 4.2], [13.5, -10, 3.4], [6, -13, 2.8], [11, -15, 3.8], [16, -13, 2.6], [4, -10.4, 1.2], [14, -7, 1.6]]) { const p = toWorld(P, x, 0, z); rocks.push({ x: p.x, z: p.z, s }); }
    for (let i = 0; i < 260; i++) {
      const a = R() * Math.PI * 2, r = 17 + Math.sqrt(R()) * FOREST.r;
      const t = R();
      trees.push({ type: t < 0.3 ? 'banyan' : t < 0.55 ? 'tamala' : t < 0.8 ? 'kadamba' : 'ashoka', x: FOREST.x + Math.cos(a) * r, z: FOREST.z + Math.sin(a) * r, s: 0.9 + R() * 0.5 });
    }
    herds.push({ kind: 'deer', ...xz(toWorld(P, -16, 0, -8)), n: 5, r: 10, place: 'forest' });
    herds.push({ kind: 'peacock', ...xz(toWorld(P, 12, 0, 8)), n: 3, r: 6, place: 'forest' });
  }

  // ---- Mathurā ----
  const ma = buildMathura(kit);
  trees.push(...ma.trees);
  ROOMS.push(...ma.rooms);
  for (const b of ma.bare) bareBoxes.push(b);

  // ---- the remote sets ----
  const far = buildSets(kit, mats, collider);
  trees.push(...far.trees);
  ROOMS.push(...far.rooms);
  POOLS.push(...far.pools);
  fires.push(...far.fires);
  for (const m of far.meshes) group.add(m);
  for (const b of far.bare) (b.r ? bareDiscs : bareBoxes).push(b.r ? { x: b.cx, z: b.cz, r: b.r } : b);
  herds.push({ kind: 'elephant', x: DVARAKA.x + DVARAKA.r - 60, z: DVARAKA.z + 30, n: 2, r: 4, place: 'dvaraka' });
  herds.push({ kind: 'cow', x: KURUKSHETRA.x + 40, z: KURUKSHETRA.z + 30, n: 6, r: 10, place: 'kurukshetra' });
  herds.push({ kind: 'swan', x: KURUKSHETRA.x, z: KURUKSHETRA.z - 19, n: 2, r: 7, place: 'kurukshetra', y: KURUKSHETRA.y - 0.55 });

  // ---- where nothing grows underfoot ----
  const inBox = (b, x, z) => {
    if (b.P) { const l = toLocal(b.P, _v.set(x, 0, z)); return l.x > b.x0 && l.x < b.x1 && l.z > b.z0 && l.z < b.z1; }
    return x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
  };
  const _v = new THREE.Vector3();
  const bare = (x, z) => {
    if (pathAt(x, z) > 0.55) return true;
    for (const d of bareDiscs) if (Math.hypot(x - d.x, z - d.z) < d.r) return true;
    for (const b of bareBoxes) if (inBox(b, x, z)) return true;
    for (const p of POOLS) if (Math.hypot(x - p.x, z - p.z) < p.r + 2) return true;
    return hill.covers(x, z, -4);
  };

  // ---- the woods of Vraja ----
  const ring = {}, close = [];
  const wooded = (x, z, bias = 0) => {
    const g = landAt(x, z);
    if (g.rock > 0.7) return R() < 0.05;
    const n = fbm(copse, x * 0.0055, z * 0.0055, 3) * 0.5 + 0.5;
    return R() < 0.02 + 0.98 * smoothstep(0.5, 0.62, n + 0.10 * g.damp + bias);
  };
  const pickTree = (x, z) => {
    const e = Math.abs(riverSide(x, z)) - riverHalf(z), u = R();
    if (Math.hypot(x - TALAVANA.x, z - TALAVANA.z) < TALAVANA.r * 1.5) return u < 0.7 ? 'tala' : 'neem';
    if (e < 90) return u < 0.45 ? 'kadamba' : u < 0.65 ? 'arjuna' : u < 0.8 ? 'banyan' : 'tamala';
    // Vṛndāvana's woods on the west bank, north of the pastures.
    if (z < -600 && riverSide(x, z) < 0) return u < 0.35 ? 'kadamba' : u < 0.55 ? 'tamala' : u < 0.7 ? 'ashoka' : u < 0.82 ? 'bakula' : u < 0.92 ? 'neem' : 'banyan';
    // Mahāvana, the great wood east of Gokula.
    if (riverSide(x, z) > 0 && z > 0 && z < 1100) return u < 0.35 ? 'banyan' : u < 0.6 ? 'neem' : u < 0.8 ? 'kadamba' : 'mango';
    if (z > 700) return u < 0.4 ? 'neem' : u < 0.6 ? 'khejri' : u < 0.8 ? 'mango' : 'banyan';
    return u < 0.35 ? 'neem' : u < 0.55 ? 'banyan' : u < 0.7 ? 'kadamba' : u < 0.85 ? 'khejri' : 'mango';
  };
  const half = WORLD.size / 2 - 120;
  for (let i = 0, n = 0; n < 3600 * Math.min(1, quality + 0.2) && i < 40000; i++) {
    const x = (R() * 2 - 1) * half, z = (R() * 2 - 1) * half;
    const h = fieldAt(x, z);
    if (h < 1.8) continue;
    const e = Math.abs(riverSide(x, z)) - riverHalf(z);
    // Thicker in Vṛndāvana's woods and in Mahāvana; open pastures round the villages.
    let bias = 0;
    if (z < -600 && riverSide(x, z) < 0 && x > -1300) bias += 0.08;
    if (riverSide(x, z) > 0 && z > 0 && z < 1100 && e > 120) bias += 0.1;
    if (e < 70 && e > 4) bias += 0.06;
    if (!wooded(x, z, bias)) continue;
    n++;
    trees.push({ type: pickTree(x, z), x, z, s: 0.8 + R() * 0.55 });
  }
  // Kadambas along both banks of the stream, the tree the Yamunā is known by.
  for (let z = -2600; z < 2600; z += 18 + R() * 30) for (const side of [-1, 1]) {
    if (R() < 0.35) continue;
    const [x, zz] = bankPoint(z, side, 6 + R() * 26);
    trees.push({ type: R() < 0.7 ? 'kadamba' : 'arjuna', x, z: zz, s: 0.85 + R() * 0.35 });
  }
  // The low hills to the north-west: scrub and rock.
  for (const H of HILLS) for (let i = 0; i < 70; i++) {
    const a = R() * Math.PI * 2, r = Math.sqrt(R()) * H.r * 1.2, x = H.x + Math.cos(a) * r, z = H.z + Math.sin(a) * r;
    if (R() < 0.5) rocks.push({ x, z, s: 0.8 + R() * R() * 4 }); else trees.push({ type: R() < 0.5 ? 'khejri' : 'neem', x, z, s: 0.7 + R() * 0.4 });
  }

  // Plant: a tree stands with the downhill side of its root flare in the earth,
  // not in water, not on a road, and not in a wall unless the story put it there.
  const planted = [];
  let crowded = 0;
  for (const t of trees) {
    if (t.y !== undefined) { planted.push(t); continue; }
    // Nothing lives round Kāliya's water but the dead trees.
    if (!t.force && kaliyaDist(t.x, t.z) < KALIYA.r + 50) continue;
    const foot = t.s * (t.type === 'banyan' ? 1.5 : 0.7);
    groundRing(t.x, t.z, foot, ring);
    if (!t.force) {
      if (ring.lo < 1.4 || ring.hi - ring.lo > foot * 1.5) continue;
      if (bare(t.x, t.z) || hill.covers(t.x, t.z, 6)) continue;
      const room = t.s * (t.type === 'tala' || t.type === 'palm' ? 1.6 : 2.6);
      let hit = false;
      for (const b of collider.near(t.x, t.z, room, close)) {
        if (b.cy + b.hy < ring.lo + 1.5 || b.cy - b.hy > ring.lo + 15 * t.s) continue;
        const dx = t.x - b.cx, dz = t.z - b.cz, u = Math.abs(dx * b.c - dz * b.s) - b.hx, v = Math.abs(dx * b.s + dz * b.c) - b.hz;
        if (Math.max(u, v) < room) { hit = true; break; }
      }
      if (hit) { crowded++; continue; }
    }
    planted.push({ type: t.type, x: t.x, y: ring.lo - 0.12, z: t.z, s: t.s, yaw: t.yaw ?? R() * 6.28 });
  }
  if (import.meta.env?.DEV) console.info(`vraja: ${planted.length} trees (${crowded} left out for want of room)`);
  const anchors = kit.anchors;
  const woods = plantTrees(planted, mats, collider, anchors);
  group.add(woods);

  // Rocks: a boulder lies with its whole foot in the ground.
  const laid = [];
  for (const r of rocks) {
    groundRing(r.x, r.z, r.s * 0.85, ring);
    if (ring.hi - ring.lo > r.s * 1.7 || ring.lo < -2) continue;
    laid.push({ x: r.x, y: ring.lo + r.s * 0.34, z: r.z, s: r.s, yaw: R() * 6 });
  }
  const boulders = scatterRocks(laid, mats.rock, collider);
  group.add(boulders);

  kit.build(group);

  // Lamps: one instanced mesh of flames a district; they bloom at night.
  const lampGeo = assets.parts.get('flame');
  const m = new THREE.Matrix4(), lampCells = new Map(), lampMeshes = [];
  for (const l of kit.lamps) { const key = `${Math.floor(l.x / 160)},${Math.floor(l.z / 160)}`; if (!lampCells.has(key)) lampCells.set(key, []); lampCells.get(key).push(l); }
  for (const its of lampCells.values()) {
    const lamps = new THREE.InstancedMesh(lampGeo, mats.lamp, its.length);
    its.forEach((l, i) => { m.makeScale(l.s, l.s * 1.3, l.s); m.setPosition(l.x, l.y, l.z); lamps.setMatrixAt(i, m); });
    lamps.computeBoundingSphere();
    lampMeshes.push(lamps);
    group.add(lamps);
  }
  // Each room keeps the lamps that are inside it.
  for (const r of ROOMS) {
    if (r.glows) continue;
    r.glows = kit.glows.filter((g) => Math.abs(g.x - r.at.x) < r.half.x + 1 && Math.abs(g.y - r.at.y) < r.half.y + 1 && Math.abs(g.z - r.at.z) < r.half.z + 1);
  }

  // Lotus colonies: in the still water off the inside of the bends, and the pools.
  for (const [z, side, len] of SANDS) {
    if (z < -2400 || z > 2400) continue;
    for (const dz of [-len * 0.45, len * 0.5]) {
      const [x, zz] = bankPoint(z + dz, -side, -6);
      LOTUS.push({ x, z: zz, y: WATER_Y, r: 9 + R() * 6, thick: 0.5, lily: 0.4 });
    }
  }
  for (const p of POOLS) LOTUS.push({ x: p.x, z: p.z, y: p.y, r: p.r - 2, thick: 0.35, lily: 0.5 });
  { const [x, z] = bankPoint(MATHURA.z + 60, -1, -5); LOTUS.push({ x, z, y: WATER_Y, r: 10, thick: 0.4, lily: 0.3 }); }

  // Peacocks and herds in the open land between the places.
  for (let i = 0; i < 14; i++) {
    const x = (R() * 2 - 1) * 1600, z = (R() * 2 - 1) * 1600;
    if (fieldAt(x, z) < 2 || bare(x, z) || Math.abs(riverSide(x, z)) < riverHalf(z) + 10) continue;
    herds.push({ kind: i % 3 === 0 ? 'peacock' : 'cow', x, z, n: i % 3 === 0 ? 2 : 4 + (i % 4), r: 10, place: 'vraja' });
  }

  // Flames and embers over the hearths.
  const fireFx = buildFires(fires);
  group.add(fireFx);

  const forest = new THREE.Group();
  forest.add(woods);
  forest.update = (cam) => { woods.update(cam); hill.update(cam); };
  group.add(forest);

  const detail = {
    bodies: kit.bodies,
    update: (cam, dist, shadows) => {
      kit.updateDetail(cam, dist, shadows);
      for (const l of lampMeshes) l.visible = l.boundingSphere.distanceToPoint(cam) < 900;
      boulders.update(cam);
    },
  };

  const world = {
    group, collider, anchors, detail, forest, bare,
    places: PLACES, hill, fires, setFire: fireFx.setFire, herds, rooms: ROOMS, pools: POOLS, lotus: LOTUS,
    lamps: kit.lamps, glows: kit.glows,
    water: { level: WATER_Y, at: waterAt },
    heightAt, normalAt, landAt, waterAt, groundAt,
    mark: (id, at, out) => resolveMark(id, at, groundAt, out),
    // (Sundara's names, empty here.)
    roofs: kit.roofs, moats: [],
  };
  worldRef = world;
  return world;
}

/** Still water above the river's level: discs for the pools of the remote sets. */
export function buildPoolWater(pools, makeWaterMesh) {
  const g = new THREE.Group();
  for (const p of pools) {
    const geo = new THREE.CircleGeometry(p.r + 0.2, 48).rotateX(-Math.PI / 2).translate(p.x, 0, p.z);
    const pa = geo.attributes.position, bed = new Float32Array(pa.count);
    for (let i = 0; i < pa.count; i++) bed[i] = p.y - heightAt(pa.getX(i), pa.getZ(i));
    geo.setAttribute('bed', new THREE.BufferAttribute(bed, 1));
    geo.translate(0, p.y, 0);
    g.add(makeWaterMesh(geo, p.y));
  }
  return g;
}

const xz = (p) => ({ x: p.x, z: p.z });
void GOKULA; void VRINDAVAN; void GOVARDHANA; void riverX; void COAST_X; void pave; void normalAt;
