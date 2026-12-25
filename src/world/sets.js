// The places far from Vraja, set out on the same ground but well beyond the
// hills that close its view: Dvārakā, the golden city on its island in the
// western sea; the plain of Kurukṣetra with the camps of the kings and the
// pond Syamantapañcaka; the battlefield; Indra's court above the clouds;
// Jāmbavān's cave in its knot of crags; and a royal hall of audience.

import * as THREE from 'three';
import { DVARAKA, KURUKSHETRA, BATTLEFIELD, HEAVEN, CAVE, HALL } from './layout.js';
import { PLACES } from './places.js';
import { DVARAKA_WALL } from './paving.js';
import { heightAt } from './terrain.js';
import { meshSolid } from './solid.js';
import { leanTo, pot, cart, VC } from './village.js';
import { shop } from './city.js';
import { mansion, gopura, goldenWall, chhatri, torana, PAL, seeded } from './architecture.js';
import { painted } from '../render/paint.js';
import { makeNoise2, rng } from '../core/math.js';

const C = (h) => new THREE.Color(h);
const CLOTH = [C('#c8281f'), C('#e0a020'), C('#efe4cc'), C('#2a4eb0'), C('#a01c68'), C('#3f7a52')];
const nz = makeNoise2(131);

/** Dvārakā: a golden wall round the island's heart, mansions within, the sea front outside. */
function dvaraka(k, out) {
  const R = rng(808), { x: cx, z: cz, y: Y } = DVARAKA, WALL = DVARAKA.r - 36;
  const gates = [{ a: 0, name: 'east' }, { a: Math.PI / 2, name: 'south' }, { a: Math.PI, name: 'west' }, { a: -Math.PI / 2, name: 'north' }];
  goldenWall(k, cx, cz, WALL, Y, gates);
  for (const g of gates) gopura(k, cx + Math.cos(g.a) * WALL, Y, cz + Math.sin(g.a) * WALL, -g.a + Math.PI / 2, 1, g.name);
  // Avenues from the gates to the palace in the middle.
  for (const g of gates) {
    const c = Math.cos(g.a), s = Math.sin(g.a);
    for (let r = 80; r < WALL - 30; r += 52) torana(k, cx + c * r, Y, cz + s * r, -g.a - Math.PI / 2, 14);
  }
  // Mansions on a polar grid, gold and white.
  for (const row of [{ r0: 110, r1: 160, h: [3, 5] }, { r0: 172, r1: 228, h: [2, 4] }, { r0: 240, r1: 300, h: [2, 3] }]) {
    const rm = (row.r0 + row.r1) / 2, depth = row.r1 - row.r0;
    let a = R() * 0.2;
    while (a < Math.PI * 2) {
      const lotW = 30 + R() * 12, da = lotW / rm, am = a + da / 2;
      a += da;
      if (gates.some((g) => Math.abs(Math.atan2(Math.sin(am - g.a), Math.cos(am - g.a))) * rm < 16)) continue;
      const x = cx + Math.cos(am) * rm, z = cz + Math.sin(am) * rm;
      const room = lotW * (rm - (depth - 14) / 2 - 5) / rm - 4.4;
      mansion(k, { x, z, y: Y, yaw: -am - Math.PI / 2, w: Math.min(lotW - 7, room), d: depth - 14, storeys: 2 + Math.floor(R() * (row.h[1] - row.h[0] + 1)) + row.h[0] - 2, rnd: seeded(Math.floor(am * 1000) + row.r0), gold: R() < 0.4, pale: true, name: 'mansion', district: 'dvaraka' });
    }
  }
  // Kṛṣṇa's palace in the middle, on its terrace.
  mansion(k, { x: cx, z: cz, y: Y, yaw: Math.PI / 2, w: 60, d: 60, storeys: 5, rnd: seeded(1), gold: true, form: 0, name: 'palace', district: 'dvaraka' });
  // The palace the story shows at the sea gate: Sudharmā, the hall of the Yadus.
  const D = PLACES.dvaraka;
  const hp = new THREE.Vector3();
  const at = (x, z) => { const c = Math.cos(D.yaw), s = Math.sin(D.yaw); return hp.set(D.origin.x + x * c + z * s, Y, D.origin.z - x * s + z * c); };
  at(6, -46);
  mansion(k, { x: hp.x, z: hp.z, y: Y, yaw: D.yaw, w: 30, d: 22, storeys: 3, rnd: seeded(7), gold: true, form: 1, name: 'sudharma', district: 'dvaraka' });
  // The sea front: a paved promenade, stalls, lamps.
  for (let i = -4; i <= 4; i++) {
    if (Math.abs(i) < 1) continue;
    at(i * 7.2, -7.5);
    shop(k, hp.x, hp.z, Y, D.yaw, 6.4, R);
  }
  for (let i = -6; i <= 6; i++) {
    at(i * 9, 8);
    k.site(hp.x, hp.z); k.push(hp.x, Y, hp.z, D.yaw);
    k.part('lamppost', 0, 0, 0, 1, 1, 1, { detail: true }); k.lamp(0, 3.3, 0, 0.24); k.solidCyl(0, 0, 0, 0.14, 3.2);
    k.pop();
  }
  // Palms all round the island's edge.
  for (let i = 0; i < 140; i++) {
    const a = R() * Math.PI * 2, r = WALL + 8 + R() * 30;
    out.trees.push({ type: 'palm', x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r, s: 0.8 + R() * 0.35 });
  }
  out.bare.push({ cx, cz, r: WALL + 6 });
}

/** A camp tent of cloth (modelled in Blender: sagging roof, curtain walls,
 * flaps tied back, poles and guy ropes), a pennant on its ridge pole. */
function tent(k, x, z, y, yaw, w, d, tint) {
  k.site(x, z);
  k.push(x, y, z, yaw);
  const sx = w / 5, sz = d / 4, sy = Math.min(1.25, (sx + sz) / 2);
  k.part('v_tent', 0, 0, 0, sx, sy, sz, { tint });
  k.solid(0, 0.95 * sy, 0.25 * sz, w * 0.96, 1.9 * sy, d * 0.8, 'tent');
  for (const e of [-1, 1]) k.part('pennant', e * w / 2 + 0.05, 3.55 * sy, 0, 1.4, 0.9, 1.4, { tint: CLOTH[(Math.abs(Math.round(x * 7 + z + e)) % CLOTH.length)], cloth: true });
  k.pop();
}

/** A war chariot (modelled in Blender: spoked wheels, the car and its rails,
 * a canopy, the pole and yoke), its banner on the staff behind. */
function chariot(k, x, z, y, yaw, flag, canopy = C('#f2e6cc')) {
  k.site(x, z);
  k.push(x, y, z, yaw);
  k.part('v_chariot', 0, 0, 0, 1, 1, 1, { tint: canopy });
  k.solid(0, 1.2, 0, 2.2, 2.4, 1.6, 'chariot');
  k.part('pennant', -0.57, 5.0, -0.6, 1.8, 1.1, 1.8, { tint: flag, cloth: true });
  k.pop();
}

/** A tall war banner, its long flag in the wind. */
function banner(k, x, z, y, yaw, tint) {
  k.site(x, z);
  k.push(x, y, z, yaw);
  k.part('v_banner', 0, 0, 0, 1, 1, 1, { tint });
  k.solidCyl(0, 0, 0, 0.12, 8);
  k.pop();
}

/** Kurukṣetra: the plain, the camps of the kings, the stepped pond. */
function kurukshetra(k, out) {
  const R = rng(111), { x: cx, z: cz, y: Y } = KURUKSHETRA;
  // The pond Syamantapañcaka with stone steps all round.
  const px = cx, pz = cz - 19, pr = 11;
  k.site(px, pz);
  k.push(px, Y, pz, 0);
  for (let s = 0; s < 4; s++) for (let i = 0; i < 24; i++) {
    const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
    k.arc(pr + 1.2 - s * 0.55, 0.62, a0, a1, -2.9, 2.9 - s * 0.45, { inn: 'steps', out: 'stone', top: 'stone' }, C('#d8c8b0'), { bays: 1, solid: 'step' });
  }
  k.pop();
  out.pools.push({ x: px, z: pz, r: pr + 0.6, y: Y - 0.55 });
  // The Yadus' camp to the east, the other kings' to the west.
  const camp = (x0, z0, n, tint) => {
    for (let i = 0; i < n; i++) {
      const a = R() * Math.PI * 2, r = 6 + Math.sqrt(R()) * 40;
      const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r;
      if (Math.hypot(x - px, z - pz) < pr + 8 || Math.hypot(x - cx, z - cz) < 9) continue;
      tent(k, x, z, Y, R() * 6, 3 + R() * 2.5, 3 + R() * 2, tint[Math.floor(R() * tint.length)]);
    }
  };
  const yaduC = [C('#fff8ec'), C('#fff0d0'), C('#ffe0a0'), C('#ffd27a')], otherC = [C('#fffbf4'), C('#f4ece0'), C('#fff4e4'), C('#f0a890'), C('#d8e0f0')];
  // The two camps the marks name, near the place, then the rest further out.
  const P = PLACES.kurukshetra;
  tent(k, cx + 18, cz - 4, Y, -1.4, 6, 5, C('#ffe0a0'));
  tent(k, cx - 17, cz + 3, Y, 1.5, 6, 5, C('#fffbf4'));
  camp(cx + 60, cz - 10, 26, yaduC);
  camp(cx - 64, cz + 6, 30, otherC);
  camp(cx, cz + 70, 20, otherC);
  for (let i = 0; i < 6; i++) chariot(k, cx + 26 + R() * 30, cz + 14 + R() * 20, Y, R() * 6, CLOTH[i % CLOTH.length]);
  // Banners over the kings' camps.
  for (let i = 0; i < 10; i++) banner(k, cx + (i < 5 ? 60 : -64) + (R() - 0.5) * 50, cz + (R() - 0.5) * 50, Y, 0.5 + (R() - 0.5) * 0.3, CLOTH[i % CLOTH.length]);
  for (let i = 0; i < 40; i++) {
    const a = R() * Math.PI * 2, r = 90 + R() * 160;
    out.trees.push({ type: R() < 0.5 ? 'banyan' : 'neem', x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r, s: 0.8 + R() * 0.5 });
  }
  void P;
}

/** The battlefield: chariots in their ranks under banners, nothing worse. */
function battlefield(k, out) {
  const R = rng(222), { x: cx, z: cz, y: Y } = BATTLEFIELD;
  for (const side of [-1, 1]) for (let i = 0; i < 16; i++) {
    const x = cx + (i - 7.5) * 9 + (R() - 0.5) * 3, z = cz + side * (32 + (i % 2) * 8);
    chariot(k, x, z, Y + 0.2, side > 0 ? Math.PI : 0, side > 0 ? C('#c8281f') : C('#e0a020'));
  }
  for (let i = 0; i < 24; i++) {
    const x = cx + (R() - 0.5) * 220, z = cz + (R() < 0.5 ? -1 : 1) * (60 + R() * 60);
    banner(k, x, z, Y, 0.5 + (R() - 0.5) * 0.4, CLOTH[i % CLOTH.length]);
  }
  void out;
}

/** Indra's court above the clouds: a round floor of white stone, a pavilion, the throne. */
function heaven(k, out) {
  const { x: cx, z: cz, y: Y } = HEAVEN;
  k.site(cx, cz);
  k.push(cx, Y, cz, 0);
  for (const [r, t, y, h] of [[30, 30, -2.5, 2.5], [31, 1.6, -3.4, 1.4]]) for (let i = 0; i < 32; i++) {
    const a0 = (i / 32) * Math.PI * 2, a1 = ((i + 1) / 32) * Math.PI * 2;
    k.arc(r, t, a0, a1, y, h, { out: r > 30 ? 'lotus' : 'marble', inn: 'marble', top: 'marble', under: 'plaster' }, PAL.none, { bays: 1, solid: 'floor' });
  }
  k.floor(0, 0.01, 0, 60, 60, 'pave', PAL.none, 6);
  k.solid(0, -1, 0, 58, 2, 58, 'floor');
  // A ring of golden pillars carrying a dome over the throne.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    if (Math.abs(Math.sin(a)) < 0.3 && Math.cos(a) > 0) continue;
    k.part('pillar', Math.cos(a) * 12, 0, Math.sin(a) * 12, 9, 9.6, 9, { tint: C('#f4dc9a') });
  }
  k.part('throne', 0, 0, -9, 1, 1, 1);
  k.part('dome', 0, 9.5, -2, 26, 14, 26, { tint: C('#fff4dc') });
  // The lotus seat where the Lord is honoured.
  k.part('dome_white', 0, -0.2, -6, 2.2, 0.8, 2.2, { tint: C('#f6c8d4') });
  for (let i = 0; i < 8; i++) chhatri(k, Math.cos(i * 0.785) * 26, 0, Math.sin(i * 0.785) * 26, 4.2, true);
  // Banks of cloud round and below the floor.
  for (let i = 0; i < 26; i++) {
    const a = i * 0.9, r = 30 + (i % 4) * 9;
    k.part('dome_white', Math.cos(a) * r, -9 - (i % 3) * 5, Math.sin(a) * r, 26 + (i % 5) * 6, 14, 22, { tint: C('#ffffff'), soft: true });
  }
  for (let i = 0; i < 12; i++) k.glow(Math.cos(i * 0.52) * 12, 4, Math.sin(i * 0.52) * 12, 10);
  k.pop();
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39; out.trees.push({ type: i % 2 ? 'golden' : 'silver', x: cx + Math.cos(a) * 21, z: cz + Math.sin(a) * 21, y: Y, s: 0.9 }); }
}

/** A rough shell of rock over a hollow: the cave. Open toward +z. */
function rockShell(mats, collider, cx, cy, cz, rx, rz, h, open = 0.7) {
  const rings = 14, segs = 48, pos = [], col = [], lay = [], idx = [];
  for (let j = 0; j <= rings; j++) for (let i = 0; i <= segs; i++) {
    const th = (i / segs) * Math.PI * 2, ph = (j / rings) * Math.PI / 2;
    const nn = 1 + 0.16 * nz(Math.cos(th) * 3, Math.sin(th) * 3 + j * 0.4) + 0.08 * nz(th * 4, j * 0.9);
    pos.push(cx + Math.sin(th) * Math.cos(ph) * rx * nn, cy - 1 + Math.sin(ph) * h * nn, cz + Math.cos(th) * Math.cos(ph) * rz * nn);
    col.push(150, 135, 120, 0); lay.push(255, 60, 0, 60);
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < segs; i++) {
    const th = ((i + 0.5) / segs) * Math.PI * 2;
    // The mouth: an arch cut in the shell, low at the sides and high in the middle.
    const off = Math.atan2(Math.sin(th), Math.cos(th));
    if (Math.abs(off) < open && j < rings * (0.62 - Math.abs(off) / open * 0.3)) continue;
    const a = j * (segs + 1) + i, b = a + 1, c = a + segs + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(col), 4, true));
  g.setAttribute('land', new THREE.BufferAttribute(new Uint8Array(lay), 4, true));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal, q = new Int8Array(n.count * 4);
  for (let i = 0; i < n.count; i++) { q[i * 4] = n.getX(i) * 127; q[i * 4 + 1] = n.getY(i) * 127; q[i * 4 + 2] = n.getZ(i) * 127; }
  g.setAttribute('normal', new THREE.BufferAttribute(q, 4, true));
  const mesh = new THREE.Mesh(g, painted({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }, { surface: 'ground' }));
  mesh.castShadow = mesh.receiveShadow = true;
  collider.addMesh(meshSolid(pos, idx), 0, 0, 0, 1, 1, 1, 0, 'rock');
  return mesh;
}

/** Jāmbavān's cave: a shell of rock in the crags, a fire, the jewel's light. */
function cave(k, out, mats, collider) {
  const P = PLACES.cave, { x: cx, z: cz, y: Y } = CAVE;
  out.meshes.push(rockShell(mats, collider, cx, Y, cz - 2, 11, 10, 7.5, 0.62));
  k.site(cx, cz);
  k.push(cx, Y, cz, 0);
  // The fire, a bed of skins, a heap of stones; the jewel on a ledge at the back.
  k.part('v_logfire', -4, 0, -1.2, 1.1, 1.1, 1.1, { soft: true, tint: C('#c8bcb0') });
  k.box('plaster', C('#8a6a50'), 3.5, 0.05, -4.5, 2.4, 0.1, 1.6, { solid: false });
  k.box('stone', C('#7a6a5a'), 0, 0.6, -8.4, 3, 1.2, 1.2, { topTile: 'stone' });
  k.part('gem', 0, 1.25, -8.4, 0.5, 0.5, 0.5, { tint: C('#ff8a30') });
  k.glow(0, 1.6, -8.2, 14);
  k.glow(-4, 0.8, -1.2, 22);
  k.pop();
  out.fires.push({ x: cx - 4, y: Y + 0.15, z: cz - 1.2, size: 0.8, place: 'cave' });
  out.rooms.push({ at: new THREE.Vector3(cx, Y + 3.5, cz - 2), half: new THREE.Vector3(11, 4.5, 10), name: 'cave' });
  void P;
}

/** A royal hall of audience: pillars in two rows, a throne on its dais, lamps. */
function hall(k, out) {
  const { x: cx, z: cz, y: Y } = HALL, w = 24, d = 30, h = 9;
  k.site(cx, cz);
  k.unlit(true);
  k.push(cx, Y, cz, 0);
  k.box('plinth', PAL.none, 0, -0.5, 0, w + 6, 1.6, d + 6, { topTile: 'marble', bay: 4.6 });
  k.floor(0, 0.31, 0, w, d, 'pave', PAL.none, 3);
  const T = 1;
  for (const [px, pz, a, b, door] of [[0, -d / 2 - T / 2, w + 2 * T, T], [-w / 2 - T / 2, 0, T, d], [w / 2 + T / 2, 0, T, d]]) k.box('panel', PAL.none, px, h / 2, pz, a, h, b, { topTile: 'stone', bay: 4.6 });
  // The front wall, with its door in the middle.
  for (const s of [-1, 1]) k.box('niche', PAL.cream, s * (w / 4 + 1.2), h / 2, d / 2 + T / 2, w / 2 - 2.4 + T, h, T, { topTile: 'stone', bay: 4.6 });
  k.box('cornice', PAL.none, 0, h - 1.5, d / 2 + T / 2, 4.8, 3, T, { topTile: 'stone' });
  k.box('stone', PAL.cream, 0, h + 0.4, 0, w + 2 * T, 0.8, d + 2 * T, { topTile: 'stone', under: true });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const z = -d / 2 + 3.5 + i * 4.6;
    k.part('pillar', s * 6.5, 0.3, z, 8, h - 0.3, 8);
    k.solidCyl(s * 6.5, 0.3, z, 0.45, h - 0.3);
  }
  k.box('marble', PAL.none, 0, 0.3, -11.5, 10, 1.2, 5, { topTile: 'marble' });
  k.part('throne', 0, 0.9, -11.6, 0.85, 0.85, 0.85);
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1, z = -d / 2 + 3.5 + Math.floor(i / 2) * 6;
    k.part('lamppost', s * 10.5, 0.3, z, 0.9, 0.9, 0.9, { detail: true });
    k.lamp(s * 10.5, 2.5, z, 0.2);
    k.glow(s * 10.5, 2.6, z, 12);
  }
  k.part('chandelier', 0, h - 0.4, -3, 1, 1, 1, { soft: true });
  k.glow(0, h - 2, -3, 20);
  k.pop();
  k.unlit(false);
  out.rooms.push({ at: new THREE.Vector3(cx, Y + h / 2, cz), half: new THREE.Vector3(w / 2 + 0.5, h / 2 + 0.6, d / 2 + 0.5), name: 'hall' });
}

/** Build every remote set. Returns { trees, rooms, pools, fires, bare, meshes }. */
export function buildSets(k, mats, collider) {
  const out = { trees: [], rooms: [], pools: [], fires: [], bare: [], meshes: [] };
  dvaraka(k, out);
  kurukshetra(k, out);
  battlefield(k, out);
  heaven(k, out);
  cave(k, out, mats, collider);
  hall(k, out);
  return out;
}
void heightAt; void leanTo; void pot; void cart; void VC;
