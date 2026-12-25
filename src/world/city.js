// Mathurā: the walled city of red stone on the west bank, its river gate, the
// main street of shops running west to Kaṁsa's fort, the wrestling arena
// with its stands and the king's dais, and the prison where Devakī and
// Vasudeva were kept.

import * as THREE from 'three';
import { MATHURA } from './layout.js';
import { PLACES } from './places.js';
import { FORT } from './paving.js';
import { gable, leanTo, pot, pierced, VC } from './village.js';
import { chhatri, PAL } from './architecture.js';
import { rng } from '../core/math.js';

const C = (h) => new THREE.Color(h);
const STONEW = C('#fff4ec'), RED = C('#c98a6a'), REDDARK = C('#a8684e'), RSTONE = C('#f6ebe2'), AWNING = [C('#c8281f'), C('#e0a020'), C('#2a4eb0'), C('#e8dcc4'), C('#a01c68')];

/** A stretch of city wall from (x0, z0) to (x1, z1) with merlons and a walk. */
function wall(k, x0, z0, x1, z1, y, h = 9) {
  const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z0 - z1, x1 - x0);
  k.site((x0 + x1) / 2, (z0 + z1) / 2);
  k.push((x0 + x1) / 2, y, (z0 + z1) / 2, a);
  k.box('sandstone', RSTONE, 0, h / 2 - 3, 0, L, h + 6, 3.2, { topTile: 'stone', bay: 2.6 });
  const n = Math.floor(L / 2.4);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) k.box('sandstone', RSTONE, -L / 2 + 1.2 + i * 2.4, h + 0.55, s * 1.45, 1.2, 1.1, 0.35, { solid: false });
  k.solid(0, h + 0.55, 1.45, L, 1.1, 0.35); k.solid(0, h + 0.55, -1.45, L, 1.1, 0.35);
  k.pop();
}

/** A gatehouse: two towers and an arch over the road, facing along +z of its frame. */
function gatehouse(k, x, z, y, yaw, span = 7) {
  k.site(x, z);
  k.push(x, y, z, yaw);
  for (const s of [-1, 1]) {
    k.box('sandstone', RSTONE, s * (span / 2 + 3), 5.5, 0, 6, 17, 7, { topTile: 'stone', bay: 2.6 });
    k.box('cornice', PAL.none, s * (span / 2 + 3), 14.2, 0, 6.6, 0.6, 7.6, { solid: false });
    chhatri(k, s * (span / 2 + 3), 14.5, 0, 4.2, false);
  }
  k.box('sandstone', RSTONE, 0, 11.5, 0, span, 5, 7, { topTile: 'stone', bay: 2.6 });
  k.part('arch', 0, 6.6, 3.6, span * 0.95, span * 0.55, 6, { tint: RED });
  k.part('arch', 0, 6.6, -3.6, span * 0.95, span * 0.55, 6, { tint: RED });
  k.lamp(-span / 2 + 0.4, 5, 3.8, 0.22); k.lamp(span / 2 - 0.4, 5, 3.8, 0.22);
  k.pop();
}

/** A town house, two kinds: of red sandstone, with carved eaves (chhajjas)
 * and a balcony window (jharokhā) over the door; or whitewashed, with string
 * courses of red stone. Doors and windows are cut through the walls and set
 * back in them; a flat roof behind a parapet, sometimes a kiosk on it. */
export function townHouse(k, x, z, y, yaw, w, d, storeys, R) {
  k.site(x, z);
  k.push(x, y, z, yaw);
  const red = R() < 0.5;
  const tile = red ? 'sandstone' : (R() < 0.5 ? 'stucco' : 'lime');
  const tint = red ? [C('#fff6ee'), C('#f4e6da'), C('#ffeee0')][Math.floor(R() * 3)] : [C('#ffffff'), C('#fbf3e4'), C('#f6e8cc'), C('#eef0ec')][Math.floor(R() * 4)];
  const H = 3.6, Y0 = 0.7;
  k.box('sandstone', STONEW, 0, 0.1, 0, w + 0.8, 1.2, d + 0.8, { topTile: 'sandstone', bay: 2.6 });
  for (let side = 0; side < 4; side++) {
    const width = side % 2 ? d : w, half = side % 2 ? w / 2 : d / 2;
    k.push(0, 0, 0, [0, Math.PI / 2, Math.PI, -Math.PI / 2][side]);
    for (let st = 0; st < storeys; st++) {
      const y0 = Y0 + st * (H + 0.2), holes = [], parts = [];
      const n = Math.max(1, Math.floor(width / (st === 0 ? 3.4 : 2.8)));
      for (let i = 0; i < n; i++) {
        const cx = -width / 2 + width * (i + 0.5) / n;
        if (st === 0 && side === 0 && i === Math.floor(n / 2)) {
          holes.push({ x0: cx - 0.66, x1: cx + 0.66, y0, y1: y0 + 2.34 });
          parts.push(['v_door', cx, y0, 1.2]);
        } else if (st === storeys - 1 && st > 0 && red && side === 0 && i === Math.floor(n / 2)) {
          k.part('v_jharokha', cx, y0 + 0.6, half + 0.02, 1.2, 1.2, 1.2, { tint: STONEW });
        } else if (st > 0 || side === 0 || R() < 0.5) {
          const s = st === 0 ? 1.15 : 1.35, wy = y0 + (st === 0 ? 1.3 : 1.0);
          holes.push({ x0: cx - 0.325 * s, x1: cx + 0.325 * s, y0: wy, y1: wy + 0.6 * s });
          parts.push(['v_window', cx, wy, s]);
        }
      }
      pierced(k, -width / 2, width / 2, y0, y0 + H + (st < storeys - 1 ? 0.2 : 0), half, tile, tint, holes, { reveal: 0.3, ao0: st === 0 ? 0.75 : 0.9 });
      for (const [name, px, py, sc] of parts) k.part(name, px, py, half - 0.3 + 0.12, sc, sc, sc, { soft: true, tint: red ? STONEW : undefined });
      // A string course of red stone between the storeys.
      if (st < storeys - 1) k.box('sandstone', STONEW, 0, y0 + H + 0.1, half + 0.06, width + 0.12, 0.26, 0.14, { solid: false });
    }
    const top = Y0 + storeys * (H + 0.2) - 0.2;
    // Carved stone eaves along the top of the street fronts.
    if (red && side % 2 === 0) for (let i = 0, n = Math.max(1, Math.round(width / 2.5)); i < n; i++) k.part('v_chhajja', -width / 2 + width * (i + 0.5) / n, top - 0.35, half, width / n, 1, 1, { tint: STONEW });
    k.pop();
  }
  const yy = Y0 + storeys * (H + 0.2) - 0.2;
  k.solid(0, Y0 + (yy - Y0) / 2, 0, w, yy - Y0, d, 'wall');
  k.floor(0, yy - 0.05, 0, w, d, 'floor', PAL.none, 2.4);
  for (const [px, pz, a, b] of [[0, d / 2 - 0.15, w, 0.3], [0, -d / 2 + 0.15, w, 0.3], [w / 2 - 0.15, 0, 0.3, d], [-w / 2 + 0.15, 0, 0.3, d]]) k.box(tile, tint, px, yy + 0.4, pz, a, 0.9, b, { topTile: 'sandstone', bay: 2 });
  if (R() < 0.35) chhatri(k, w / 2 - 1.8, yy - 0.05, -d / 2 + 1.8, 3, false);
  k.lamp(0.95, Y0 + 1.7, d / 2 + 0.1, 0.12);
  k.anchor(0, yy, 0, 'eave');
  k.pop();
}

/** A shop: an open front under a striped awning, goods on its raised floor. */
export function shop(k, x, z, y, yaw, w, R) {
  k.site(x, z);
  k.push(x, y, z, yaw);
  const d = 4.2;
  k.box('plinth', PAL.none, 0, 0.3, 0, w, 0.6, d, { topTile: 'wood', bay: 4.6 });
  k.walls(0, 0.6, -d / 2 + 0.2, w, 3.2, 0.4, 'brick', VC.none, { bay: 2.0, rows: 2 });
  for (const s of [-1, 1]) k.box('brick', VC.none, s * (w / 2 - 0.2), 2.2, 0, 0.4, 3.2, d, { bay: 2.0 });
  k.solid(0, 2.2, -d / 2 + 0.2, w, 3.2, 0.4);
  gable(k, 0, 3.8, -0.2, w, d - 0.4, 1.1, 0.5, VC.thatchOld, 'lime');
  const aw = AWNING[Math.floor(R() * AWNING.length)];
  leanTo(k, 0, 3.0, d / 2 + 0.8, w, 1.8, 0.6, aw, 2, 'cloth');
  // Goods: pots, cloth bales, baskets of grain.
  for (let i = 0; i < 4; i++) {
    const px = -w / 2 + 0.8 + i * (w - 1.6) / 3;
    if (R() < 0.5) pot(k, px, 0.6, 0.6, 0.45 + R() * 0.2, R() < 0.5 ? VC.clay : VC.brass);
    else k.box('cloth', AWNING[Math.floor(R() * 5)], px, 0.85, 0.5, 0.6, 0.5, 0.5, { solid: false });
  }
  k.lamp(0, 2.6, d / 2 - 0.2, 0.16);
  k.pop();
}

/** Mathurā. Returns { trees, rooms, glows, pools, bare } (world coordinates). */
export function buildMathura(k) {
  const R = rng(1311);
  const { x: cx, z: cz, w: W, d: D, y: Y } = MATHURA;
  const x0 = cx - W / 2, x1 = cx + W / 2, z0 = cz - D / 2, z1 = cz + D / 2;
  const out = { trees: [], rooms: [], glows: [], bare: [] };
  // The walls, broken for the four gates.
  const g = 7;
  wall(k, x1, z0, x1, cz - g, Y); wall(k, x1, cz + g, x1, z1, Y);
  wall(k, x0, z0, x0, cz - g, Y); wall(k, x0, cz + g, x0, z1, Y);
  wall(k, x0, z0, cx - g, z0, Y); wall(k, cx + g, z0, x1, z0, Y);
  wall(k, x0, z1, cx - g, z1, Y); wall(k, cx + g, z1, x1, z1, Y);
  gatehouse(k, x1, cz, Y, Math.PI / 2); gatehouse(k, x0, cz, Y, Math.PI / 2);
  gatehouse(k, cx, z0, Y, 0); gatehouse(k, cx, z1, Y, 0);
  // Corner towers.
  for (const [tx, tz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
    k.site(tx, tz); k.push(tx, Y, tz, 0);
    k.box('ashlar', RED, 0, 4.5, 0, 8, 19, 8, { topTile: 'stone' });
    chhatri(k, 0, 14, 0, 5, false);
    k.pop();
  }
  const P = PLACES.mathura.origin;
  // Kaṁsa's fort, north of the main street, near the river gate.
  const F = FORT;
  k.site(F.x, F.z);
  k.push(F.x, Y, F.z, 0);
  for (const [px, pz, a, b] of [[0, -F.d / 2, F.w, 2], [-F.w / 2, 0, 2, F.d], [F.w / 2, 0, 2, F.d], [-F.w / 4 - 4, F.d / 2, F.w / 2 - 8, 2], [F.w / 4 + 4, F.d / 2, F.w / 2 - 8, 2]]) k.box('ashlar', REDDARK, px, 3, pz, a, 12, b, { topTile: 'stone' });
  // Its gate on the street and the great hall within.
  k.box('ashlar', REDDARK, 0, 8.5, F.d / 2, 10, 5, 3, { topTile: 'stone' });
  k.part('arch', 0, 3.8, F.d / 2 + 1.6, 7.2, 4.4, 4, { tint: REDDARK });
  for (const s of [-1, 1]) chhatri(k, s * 6.5, 11, F.d / 2, 4.6, true);
  k.box('plinth', PAL.none, 0, 0.6, -6, 44, 2.2, 40, { topTile: 'marble', bay: 4.6 });
  k.walls(0, 1.7, -6, 40, 9, 34, (side, i, n) => (side === 0 && i === Math.floor(n / 2) ? 'door' : (i % 2 ? 'triple' : 'panel')), C('#e8c4a0'));
  k.solid(0, 6.2, -6, 40, 9, 34, 'wall');
  k.band('cornice', PAL.none, 0, 10.4, -6, 40, 34, 0.8, 0.5);
  k.floor(0, 11.2, -6, 41, 35, 'stone', PAL.none);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) chhatri(k, a * 16, 11.2, -6 + b * 13, 6, true);
  k.part('dome', 0, 11.2, -6, 16, 14, 16, { tint: C('#f4e2c4') });
  k.anchor(0, 26, -6, 'finial');
  k.pop();
  // Shops along both sides of the main street, west of the square; town houses behind.
  for (let x = P.x + 12; x > x0 + 14; x -= 6.6) {
    if (Math.abs(x - cx) < 9) continue;
    shop(k, x, cz + 6.5 + 2.4, Y, Math.PI, 6.2, R);
    if (x < F.x - F.w / 2 - 4) shop(k, x, cz - 6.5 - 2.4, Y, 0, 6.2, R);
  }
  // Blocks of houses between the streets.
  const arena = { x: PLACES.arena.origin.x, z: PLACES.arena.origin.z, r: 30 };
  for (let bx = x0 + 14; bx < x1 - 10; bx += 15) for (let bz = z0 + 14; bz < z1 - 10; bz += 15) {
    if (Math.abs(bz - cz) < 16 || Math.abs(bx - cx) < 14) continue;
    if (bx > F.x - F.w / 2 - 6 && bx < F.x + F.w / 2 + 6 && bz > F.z - F.d / 2 - 6 && bz < F.z + F.d / 2 + 6) continue;
    if (Math.hypot(bx - arena.x, bz - arena.z) < arena.r + 8) continue;
    if (Math.hypot(bx - PLACES.prison.origin.x, bz - PLACES.prison.origin.z) < 16) continue;
    if (R() < 0.12) { out.trees.push({ type: R() < 0.5 ? 'neem' : 'ashoka', x: bx, z: bz, s: 0.9 }); continue; }
    townHouse(k, bx + (R() - 0.5) * 2, bz + (R() - 0.5) * 2, Y, Math.round(R() * 4) * Math.PI / 2, 9 + R() * 3, 9 + R() * 3, 1 + Math.floor(R() * 3), R);
  }
  buildArena(k, out);
  buildPrison(k, out);
  out.bare.push({ x0, z0, x1, z1 });
  return out;
}

/** The arena: a sanded pit, tiers of stands all round, the king's dais on the west. */
function buildArena(k, out) {
  const A = PLACES.arena, o = A.origin;
  k.site(o.x, o.z);
  k.push(o.x, o.y, o.z, A.yaw);
  // Stands: four tiers in a ring, broken at the gate (local +z, -x side) and the dais (-z).
  const tiers = 4;
  for (let t = 0; t < tiers; t++) {
    const r = 12 + t * 1.9;
    for (let s = 0; s < 32; s++) {
      const a0 = (s / 32) * Math.PI * 2, a1 = ((s + 1) / 32) * Math.PI * 2, mid = (a0 + a1) / 2;
      const dx = Math.cos(mid), dz = Math.sin(mid);
      if (dz < -0.85) continue; // the dais
      if (dz > 0.55 && dx < -0.35) continue; // the gate
      k.arc(r, 1.9, a0, a1, -1, 1 + (t + 1) * 0.55, { out: 'ashlar', inn: 'steps', top: 'stone' }, RED, { bays: 1, solid: 'stand' });
    }
  }
  // The king's dais: a raised platform with a canopied throne.
  k.box('ashlar', RED, 0, 1.6, -18, 10, 4.2 + 1, 5, { topTile: 'marble' });
  for (let i = 0; i < 8; i++) { const sh = (4.2 * (8 - i)) / 8; k.box('steps', PAL.none, 0, sh / 2 - 0.3, -15.5 + 0.55 * (i + 0.5), 4, sh + 0.6, 0.55, { topTile: 'stone' }); }
  chhatri(k, 0, 4.2, -18.2, 4.4, true);
  k.part('throne', 0, 4.2, -18.6, 1, 1, 1, { yaw: 0 });
  for (const s of [-1, 1]) { k.part('lamppost', s * 4.4, 4.2, -16, 0.8, 0.8, 0.8, { detail: true }); k.lamp(s * 4.4, 5.8, -16, 0.2); }
  // Banners round the rim.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, r = 20.6;
    k.part('post', Math.cos(a) * r, 3, Math.sin(a) * r, 2.6, 6, 2.6);
    k.part('pennant', Math.cos(a) * r + 0.1, 7.2, Math.sin(a) * r, 2.4, 1.4, 2.4, { tint: AWNING[i % 5], cloth: true });
  }
  k.pop();
}

/** The prison: a closed room of dark stone, a barred window high in its back wall. */
function buildPrison(k, out) {
  const Pr = PLACES.prison, o = Pr.origin;
  const w = 14, d = 8, h = 5.4;
  k.site(o.x, o.z);
  k.unlit(true);
  k.push(o.x, o.y, o.z, Pr.yaw);
  k.box('stone', C('#9a8c7c'), 0, -0.3, 0, w + 2, 0.6, d + 2, { topTile: 'pave' });
  // Inner faces: four walls seen from inside (normals inward), a ceiling.
  const T = 0.6, wallC = C('#8a7a6a');
  for (const [px, pz, a, b] of [[0, -d / 2 - T / 2, w + 2 * T, T], [0, d / 2 + T / 2, w + 2 * T, T], [-w / 2 - T / 2, 0, T, d], [w / 2 + T / 2, 0, T, d]]) k.box('ashlar', wallC, px, h / 2, pz, a, h, b, { topTile: 'stone' });
  k.box('stone', wallC, 0, h + 0.3, 0, w + 2 * T, 0.6, d + 2 * T, { topTile: 'stone', under: true });
  // The window: bars against the light, high in the back wall.
  for (let i = 0; i < 5; i++) k.box('steel', C('#5a5550'), -0.6 + i * 0.3, 4.0, -d / 2 + 0.05, 0.05, 1.0, 0.05, { solid: false });
  k.face(k.world(-0.8, 3.5, -d / 2 + 0.02), k.world(0.8, 3.5, -d / 2 + 0.02), k.world(0.8, 4.5, -d / 2 + 0.02), k.world(-0.8, 4.5, -d / 2 + 0.02), 'lit', C('#fff2d0'));
  // The door, of iron-bound planks, on the right of the back wall.
  k.face(k.world(4.6, 0, -d / 2 + 0.03), k.world(5.8, 0, -d / 2 + 0.03), k.world(5.8, 2.4, -d / 2 + 0.03), k.world(4.6, 2.4, -d / 2 + 0.03), 'door', C('#7a5a40'));
  // Straw and a lamp in a niche.
  k.box('plaster', VC.straw, -4.5, 0.06, -2.4, 2.4, 0.12, 1.6, { solid: false });
  k.lamp(-6.6, 2.0, 0, 0.14);
  k.glow(-6.6, 2.0, 0, 9);
  k.glow(0, 4.0, -3.6, 6);
  k.pop();
  k.unlit(false);
  out.rooms.push({ at: new THREE.Vector3(o.x, o.y + h / 2, o.z), half: new THREE.Vector3(w / 2 + 0.3, h / 2 + 0.4, d / 2 + 0.3), name: 'prison' });
}
