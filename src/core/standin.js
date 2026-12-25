// A stand-in Vraja, used only until the real land (src/world/vraja.js) exists:
// rolling ground levelled at every place the story visits, the Yamunā in its
// bed, Govardhana as a long hill, trodden paths, kadamba and palm trees one
// can climb, huts round Nanda's courtyard and a fire by the banyan. It builds
// in a moment from places.js and layout.js and gives the engine the same
// interface the real world does (heightAt, normalAt, waterAt, collider).

import * as THREE from 'three';
import { Collider } from '../world/collide.js';
import { PLACES, toWorld } from '../world/places.js';
import { PADS, WATER_Y, riverX, riverHalf, KALIYA, GOVARDHANA, YAMUNA } from '../world/layout.js';
import { clamp, smoothstep } from './math.js';
import { painted } from '../render/paint.js';

let PATHS = [];
const pathMods = import.meta.glob('../world/paths.js', { eager: true });
for (const m of Object.values(pathMods)) PATHS = m.PATHS ?? [];

// ---------------------------------------------------------------- noise
function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, z) => vnoise(x, z) * 0.55 + vnoise(x * 2.1 + 7, z * 2.1 + 3) * 0.28 + vnoise(x * 4.3 + 1, z * 4.3 + 9) * 0.17;

// ---------------------------------------------------------------- the shape of the land
// Every place stands on its own level, even the remote sets.
const LEVELS = [...PADS];
for (const [id, P] of Object.entries(PLACES)) {
  if (!LEVELS.some((p) => Math.hypot(p.x - P.origin.x, p.z - P.origin.z) < 10)) LEVELS.push({ x: P.origin.x, z: P.origin.z, r: (P.bounds ?? 20) + 12, y: P.origin.y, edge: id === 'heaven' ? 6 : 36, kind: id });
}
const inRiver = (z) => z > YAMUNA.z0 && z < YAMUNA.z1;

function natural(x, z) {
  let h = 8 + (fbm(x / 260, z / 260) - 0.5) * 9 + (fbm(x / 60, z / 60) - 0.5) * 1.6;
  // The river cuts its bed, with banks sloping down to it.
  if (inRiver(z)) {
    const d = Math.abs(x - riverX(z)) - riverHalf(z);
    if (d < 40) h = h + (WATER_Y - 2.6 - h) * (1 - smoothstep(-6, 40, d)) ** 1.1;
  }
  // Kāliya's pool.
  const dk = Math.hypot(x - KALIYA.x, z - KALIYA.z) - KALIYA.r;
  if (dk < 25) h = h + (WATER_Y - KALIYA.depth * 0.4 - h) * (1 - smoothstep(-8, 25, dk));
  // Govardhana, a long ridge of rock.
  const c = Math.cos(GOVARDHANA.yaw), s = Math.sin(GOVARDHANA.yaw);
  const gx = x - GOVARDHANA.x, gz = z - GOVARDHANA.z;
  const across = gx * c + gz * s, along = -gx * s + gz * c;
  const e = (across / (GOVARDHANA.wid / 2)) ** 2 + (along / (GOVARDHANA.len / 2)) ** 2;
  if (e < 1.6) h += GOVARDHANA.h * Math.max(0, 1 - e) ** 0.8 * (0.85 + 0.3 * fbm(x / 18, z / 18));
  return h;
}

export function heightAt(x, z) {
  let h = natural(x, z);
  for (const p of LEVELS) {
    const d = Math.hypot(x - p.x, z - p.z);
    if (d > p.r + p.edge) continue;
    const k = 1 - smoothstep(p.r, p.r + p.edge, d);
    h += (p.y - 0.02 - h) * k;
  }
  return h;
}

export function waterAt(x, z) {
  if (inRiver(z) && Math.abs(x - riverX(z)) < riverHalf(z) + 30) return WATER_Y;
  if (Math.hypot(x - KALIYA.x, z - KALIYA.z) < KALIYA.r + 20) return WATER_Y;
  return -Infinity;
}

export function normalAt(x, z, out = new THREE.Vector3()) {
  const e = 0.6;
  return out.set(heightAt(x - e, z) - heightAt(x + e, z), 2 * e, heightAt(x, z - e) - heightAt(x, z + e)).normalize();
}

function pathAt(x, z) {
  let best = 0;
  for (const P of PATHS) {
    const pts = P.pts;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz;
      if (Math.min(ax, bx) - P.w - 2 > x || Math.max(ax, bx) + P.w + 2 < x || Math.min(az, bz) - P.w - 2 > z || Math.max(az, bz) + P.w + 2 < z) continue;
      const t = clamp(((x - ax) * vx + (z - az) * vz) / (l2 || 1), 0, 1);
      const d = Math.hypot(x - ax - vx * t, z - az - vz * t);
      best = Math.max(best, 1 - smoothstep(P.w * 0.6, P.w + 1.2, d));
    }
  }
  return best;
}

// ---------------------------------------------------------------- colours
const GRASS = new THREE.Color(0.20, 0.33, 0.09), GRASS2 = new THREE.Color(0.36, 0.40, 0.13), EARTH = new THREE.Color(0.50, 0.36, 0.22);
const SAND = new THREE.Color(0.74, 0.64, 0.46), ROCK = new THREE.Color(0.42, 0.37, 0.32), MUD = new THREE.Color(0.25, 0.20, 0.14), CLOUD = new THREE.Color(0.92, 0.93, 0.98);
const _c = new THREE.Color(), _n = new THREE.Vector3();
function colourAt(x, z, h) {
  const n = fbm(x / 14, z / 14);
  _c.copy(GRASS).lerp(GRASS2, smoothstep(0.35, 0.75, n));
  normalAt(x, z, _n);
  const steep = 1 - _n.y;
  for (const p of LEVELS) {
    const d = Math.hypot(x - p.x, z - p.z);
    if (d > p.r) continue;
    if (p.kind === 'village' || p.kind === 'mathura' || p.kind === 'arena' || p.kind === 'dvaraka' || p.kind === 'prison' || p.kind === 'hall') _c.lerp(EARTH, (1 - smoothstep(p.r * 0.35, p.r, d)) * 0.75);
    if (p.kind === 'sand' || p.kind === 'ghat') _c.lerp(SAND, (1 - smoothstep(p.r * 0.5, p.r, d)) * 0.8);
    if (p.kind === 'heaven') _c.copy(CLOUD);
  }
  const w = h - WATER_Y;
  if (w < 1.6) _c.lerp(w < 0.2 ? MUD : SAND, 1 - smoothstep(0.2, 1.6, w));
  _c.lerp(EARTH, pathAt(x, z) * 0.85);
  _c.lerp(ROCK, smoothstep(0.25, 0.5, steep));
  const v = 0.9 + 0.2 * vnoise(x * 0.7, z * 0.7);
  return _c.multiplyScalar(v);
}

// ---------------------------------------------------------------- the ground mesh, following the eye
class Patch {
  constructor(size, n, mat, hole = 0) {
    this.size = size; this.n = n; this.hole = hole;
    const g = new THREE.PlaneGeometry(size, size, n, n);
    g.rotateX(-Math.PI / 2);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    this.base = Float32Array.from(g.attributes.position.array);
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.at = new THREE.Vector2(1e9, 1e9);
  }
  update(x, z, force = false) {
    const step = this.size / this.n * 8;
    const cx = Math.round(x / step) * step, cz = Math.round(z / step) * step;
    if (!force && cx === this.at.x && cz === this.at.y) return false;
    this.at.set(cx, cz);
    const g = this.mesh.geometry, P = g.attributes.position.array, C = g.attributes.color.array, B = this.base;
    for (let i = 0; i < P.length; i += 3) {
      const wx = B[i] + cx, wz = B[i + 2] + cz;
      let h = heightAt(wx, wz);
      if (this.hole && Math.abs(B[i]) < this.hole && Math.abs(B[i + 2]) < this.hole) h -= 3; // the near patch covers this
      P[i] = wx; P[i + 1] = h; P[i + 2] = wz;
      const c = colourAt(wx, wz, h);
      C[i] = c.r; C[i + 1] = c.g; C[i + 2] = c.b;
    }
    g.attributes.position.needsUpdate = true;
    g.attributes.color.needsUpdate = true;
    g.computeVertexNormals();
    return true;
  }
}

// ---------------------------------------------------------------- trees
function treeGeometries() {
  const trunk = new THREE.CylinderGeometry(0.16, 0.3, 1, 7, 1);
  trunk.translate(0, 0.5, 0);
  const crown = new THREE.IcosahedronGeometry(1, 1);
  const p = crown.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 0.82 + 0.36 * hash(p.getX(i) * 9.1, p.getZ(i) * 7.3 + p.getY(i)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.78, p.getZ(i) * k); }
  crown.computeVertexNormals();
  const frond = new THREE.ConeGeometry(2.6, 1.2, 9, 1, true);
  frond.translate(0, -0.3, 0);
  return { trunk, crown, frond };
}

/** Build the stand-in land. Returns the world interface. */
export function buildStandin(scene, quality = 'medium') {
  const group = new THREE.Group();
  group.name = 'standin';
  scene.add(group);
  const collider = new Collider();
  const mat = painted({ vertexColors: true, roughness: 0.95, metalness: 0 });
  const near = new Patch(quality === 'low' ? 360 : 480, quality === 'low' ? 120 : 200, mat);
  const far = new Patch(6000, 150, mat, 170);
  group.add(near.mesh, far.mesh);

  // Water: one sheet at the level of the Yamunā, under the land, following the eye.
  const waterMat = painted({ color: 0x1d4a52, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.86, depthWrite: false });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000, 1, 1).rotateX(-Math.PI / 2), waterMat);
  water.position.y = WATER_Y;
  water.renderOrder = 2;
  group.add(water);

  // Trees: kadambas, banyans and palms, near the places and along the river.
  const G = treeGeometries();
  const barkMat = painted({ color: 0x4a3626, roughness: 1 });
  const leafMat = painted({ color: 0xffffff, roughness: 0.9, flatShading: true });
  const palmMat = painted({ color: 0x3e6a22, roughness: 0.9, side: THREE.DoubleSide, flatShading: true });
  const trees = [];
  const free = (x, z) => {
    if (waterAt(x, z) > heightAt(x, z) - 0.5) return false;
    if (pathAt(x, z) > 0.1) return false;
    for (const p of LEVELS) if (Math.hypot(x - p.x, z - p.z) < p.r * 0.55) return false;
    return true;
  };
  const plant = (x, z, kind, s) => { const y = heightAt(x, z); trees.push({ x, z, y, kind, s }); };
  // Named trees at the marks.
  for (const [id, P] of Object.entries(PLACES)) {
    for (const m of ['kadamba', 'twin_trees']) {
      if (!P.marks[m]) continue;
      const w = toWorld(P, P.marks[m].x + (m === 'kadamba' ? -1.4 : 0), 0, P.marks[m].z - 1.6);
      plant(w.x, w.z, 'kadamba', 1.15);
      if (m === 'twin_trees') { const w2 = toWorld(P, P.marks[m].x + 2.6, 0, P.marks[m].z - 1.2); plant(w2.x, w2.z, 'kadamba', 1.05); }
    }
    if (id === 'firelight') { const w = toWorld(P, P.marks.fire.x - 5, 0, P.marks.fire.z + 4); plant(w.x, w.z, 'banyan', 1.5); }
    // A ring of trees just outside each place.
    const R = (P.bounds ?? 20) + 6, n = Math.round(R * 0.9);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + hash(i, R) * 0.4, r = R + hash(i * 3, R) * 22;
      const x = P.origin.x + Math.cos(a) * r, z = P.origin.z + Math.sin(a) * r;
      if (free(x, z) && id !== 'heaven') plant(x, z, id === 'talavana' ? 'palm' : hash(x, z) < 0.25 ? 'palm' : 'kadamba', 0.8 + hash(z, x) * 0.6);
    }
  }
  // Scattered groves across Vraja.
  const count = quality === 'low' ? 700 : 1600;
  for (let i = 0; i < count * 3 && trees.length < count; i++) {
    const x = -1500 + hash(i, 1.7) * 1900, z = -2000 + hash(i, 9.1) * 3600;
    if (fbm(x / 120, z / 120) < 0.52) continue;
    if (free(x, z)) plant(x, z, hash(x, z) < 0.18 ? 'palm' : 'kadamba', 0.75 + hash(z, x) * 0.7);
  }
  const N = trees.length;
  const trunkIM = new THREE.InstancedMesh(G.trunk, barkMat, N);
  const crownIM = new THREE.InstancedMesh(G.crown, leafMat, N * 3);
  const palmIM = new THREE.InstancedMesh(G.frond, palmMat, N);
  trunkIM.castShadow = crownIM.castShadow = palmIM.castShadow = true;
  crownIM.receiveShadow = true;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), T = new THREE.Vector3(), E = new THREE.Euler();
  let nc = 0, np = 0;
  const tint = new THREE.Color();
  trees.forEach((t, i) => {
    const palm = t.kind === 'palm', banyan = t.kind === 'banyan';
    const h = (palm ? 9 : banyan ? 5 : 4.2) * t.s, girth = (palm ? 0.55 : banyan ? 1.6 : 1) * t.s;
    E.set((hash(i, 2) - 0.5) * (palm ? 0.18 : 0.06), hash(i, 3) * 6.28, (hash(i, 4) - 0.5) * (palm ? 0.18 : 0.06));
    Q.setFromEuler(E);
    M.compose(T.set(t.x, t.y - 0.2, t.z), Q, S.set(girth, h + 0.2, girth));
    trunkIM.setMatrixAt(i, M);
    const top = new THREE.Vector3(0, h, 0).applyQuaternion(Q).add(T.set(t.x, t.y, t.z));
    if (palm) {
      M.compose(top, Q, S.set(t.s, t.s, t.s));
      palmIM.setMatrixAt(np++, M);
    } else {
      const R = (banyan ? 4.6 : 3) * t.s;
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1 + hash(i, k) * 2, o = k ? R * 0.45 : 0;
        M.compose(T.set(top.x + Math.cos(a) * o, top.y + (k ? -R * 0.15 : R * 0.25), top.z + Math.sin(a) * o), Q, S.set(R * (k ? 0.8 : 1), R * (k ? 0.75 : 0.9), R * (k ? 0.8 : 1)));
        crownIM.setMatrixAt(nc, M);
        crownIM.setColorAt(nc, tint.setHSL(0.24 + hash(i, k + 5) * 0.06, 0.55, 0.22 + hash(k, i) * 0.08));
        nc++;
      }
    }
    // What a climber needs: where the stem is, how thick, how high.
    const tree = { girth: [0.3 * girth, 0.26 * girth, 0.22 * girth, 0.18 * girth], s: 1, at: (k, out) => { out.x = t.x + (top.x - t.x) * k; out.z = t.z + (top.z - t.z) * k; return out; }, y: t.y, h, r: 0.25 * girth, top: t.y + h * (palm ? 0.98 : 0.92) };
    collider.addCylinder(t.x, t.y + h / 2, t.z, 0.25 * girth, h / 2, 'trunk').tree = tree;
  });
  trunkIM.count = N; crownIM.count = nc; palmIM.count = np;
  if (crownIM.instanceColor) crownIM.instanceColor.needsUpdate = true;
  group.add(trunkIM, crownIM, palmIM);

  // The village: huts round Nanda's courtyard, a cowshed, a cart, the churn, the fire.
  const wallMat = painted({ color: 0xb08a5e, roughness: 1 });
  const thatch = painted({ color: 0x8a6a34, roughness: 1, flatShading: true });
  const wood = painted({ color: 0x5a3f28, roughness: 0.9 });
  const clay = painted({ color: 0x9a4a2a, roughness: 0.8 });
  const stone = painted({ color: 0xc9b89a, roughness: 0.85 });
  const gold = painted({ color: 0xd8a640, roughness: 0.35, metalness: 0.8 });
  const hut = (P, x, z, r = 2.6, yaw = 0) => {
    const w = toWorld(P, x, 0, z), y = heightAt(w.x, w.z);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, 2.4, 14), wallMat);
    wall.position.set(w.x, y + 1.2, w.z);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(r * 1.35, 2.2, 14), thatch);
    roof.position.set(w.x, y + 3.4, w.z);
    roof.rotation.y = yaw;
    wall.castShadow = roof.castShadow = wall.receiveShadow = true;
    group.add(wall, roof);
    collider.addCylinder(w.x, y + 1.5, w.z, r, 1.5, 'wall');
  };
  const box = (P, x, z, sx, sy, sz, m, yaw = 0, dy = 0) => {
    const w = toWorld(P, x, 0, z), y = heightAt(w.x, w.z);
    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m);
    b.position.set(w.x, y + sy / 2 + dy, w.z);
    b.rotation.y = P.yaw + yaw;
    b.castShadow = b.receiveShadow = true;
    group.add(b);
    collider.add(w.x, y + sy / 2 + dy, w.z, sx / 2, sy / 2, sz / 2, P.yaw + yaw, 'wall');
    return b;
  };
  for (const id of ['gokula', 'vrindavan']) {
    const P = PLACES[id], m = P.marks;
    hut(P, m.home.x - 1.5, m.home.z - 2.5, 3.2);
    hut(P, m.neighbour.x, m.neighbour.z - 3, 2.6);
    hut(P, m.neighbour2.x + 1, m.neighbour2.z - 3, 2.5);
    hut(P, -16, -8, 2.4); hut(P, 24, -6, 2.6); hut(P, -24, 14, 2.4); hut(P, 30, 18, 2.6); hut(P, -10, 24, 2.3);
    // The cowshed: a long roof on posts.
    box(P, m.cowshed.x, m.cowshed.z - 3.5, 9, 0.3, 5, thatch, 0, 2.6);
    for (const [dx, dz] of [[-4.2, -2.2], [4.2, -2.2], [-4.2, 2.2], [4.2, 2.2]]) box(P, m.cowshed.x + dx, m.cowshed.z - 3.5 + dz, 0.25, 2.6, 0.25, wood);
    box(P, m.cart.x, m.cart.z, 1.6, 0.9, 3, wood, 0.4, 0.4);
    box(P, m.mortar.x, m.mortar.z, 0.6, 0.7, 0.6, wood);
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), clay);
    const pw = toWorld(P, m.churn.x + 0.6, 0, m.churn.z - 0.6);
    pot.position.set(pw.x, heightAt(pw.x, pw.z) + 0.4, pw.z);
    pot.castShadow = true;
    group.add(pot);
    for (let k = 0; k < 4; k++) {
      const q = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), clay);
      const bw = toWorld(P, m.butter_pots.x + (k % 2) * 0.7 - 0.3, 0, m.butter_pots.z - 0.8 - Math.floor(k / 2) * 0.7);
      q.position.set(bw.x, heightAt(bw.x, bw.z) + 0.3, bw.z);
      q.castShadow = true;
      group.add(q);
    }
    // A low wall round Nanda's courtyard.
    box(P, -3, -9, 14, 0.9, 0.4, wallMat);
    box(P, 4.2, -5.5, 0.4, 0.9, 7, wallMat);
  }
  // The fire under the banyan.
  {
    const P = PLACES.firelight, f = toWorld(P, P.marks.fire.x, 0, P.marks.fire.z);
    const y = heightAt(f.x, f.z);
    for (let k = 0; k < 7; k++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.9, 6), wood);
      log.position.set(f.x, y + 0.12, f.z);
      log.rotation.set(Math.PI / 2 - 0.35, k * 0.9, 0);
      group.add(log);
    }
    const stones = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.13, 6, 12), stone);
    stones.rotation.x = Math.PI / 2;
    stones.position.set(f.x, y + 0.08, f.z);
    group.add(stones);
    for (const s of ['seat_l', 'seat_r', 'seat_l2', 'seat_r2', 'seat_front', 'teller']) {
      const w = toWorld(P, P.marks[s].x, 0, P.marks[s].z);
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 1.4, 8), wood);
      log.rotation.z = Math.PI / 2;
      log.rotation.y = Math.atan2(w.x - f.x, w.z - f.z) + Math.PI / 2;
      log.position.set(w.x, heightAt(w.x, w.z) + 0.2, w.z);
      log.castShadow = true;
      group.add(log);
    }
  }
  // Mathurā, Dvārakā and the hall: stone fronts and a palace behind; the prison a cell; the arena a ring.
  for (const id of ['mathura', 'dvaraka']) {
    const P = PLACES[id], m = P.marks;
    box(P, m.palace.x, m.palace.z - 6, 26, 9, 8, stone);
    box(P, m.palace.x, m.palace.z - 6, 6, 14, 6, id === 'dvaraka' ? gold : stone, 0, 0);
    for (let k = -3; k <= 3; k++) { box(P, k * 7, -18, 5.5, 5 + (k & 1) * 2, 5, stone); box(P, k * 7, 18, 5.5, 4 + ((k + 1) & 1) * 2, 5, wallMat); }
  }
  {
    const P = PLACES.arena;
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; box(P, Math.cos(a) * 16, Math.sin(a) * 16, 5, 2.5, 1.2, stone, -a + Math.PI / 2); }
    box(P, 0, -18.5, 8, 4.2, 4, stone);
  }
  {
    const P = PLACES.prison;
    box(P, 0, -4.4, 12, 6, 0.5, stone); box(P, -5.8, 0, 0.5, 6, 9, stone); box(P, 5.8, 1, 0.5, 6, 7, stone);
  }
  {
    const P = PLACES.hall;
    for (let k = -2; k <= 2; k++) { box(P, -6, k * 4, 0.7, 6, 0.7, stone); box(P, 6, k * 4, 0.7, 6, 0.7, stone); }
    box(P, 0, -10.4, 3, 1.2, 2, gold);
    box(P, 0, -13, 16, 8, 0.6, stone);
  }
  {
    const P = PLACES.heaven;
    const lotus = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 0.8, 0.6, 16), painted({ color: 0xffb0c8, roughness: 0.6, emissive: 0x401020 }));
    const w = toWorld(P, P.marks.lotus.x, 0, P.marks.lotus.z);
    lotus.position.set(w.x, P.origin.y + 0.3, w.z);
    group.add(lotus);
  }

  let last = new THREE.Vector3(1e9, 0, 0);
  return {
    group, collider, heightAt, normalAt, waterAt, standin: true,
    groundAt: (x, z, y = 1e4) => Math.max(heightAt(x, z), collider.floorAt(x, z, y)),
    setWaterDark(v) { waterMat.color.setRGB(0.11 * (1 - v) + 0.04 * v, 0.29 * (1 - v) + 0.06 * v, 0.32 * (1 - v) + 0.08 * v); },
    update(cam) {
      water.position.x = Math.round(cam.x / 50) * 50; water.position.z = Math.round(cam.z / 50) * 50;
      if (last.distanceToSquared(cam) < 100) return;
      last.copy(cam);
      near.update(cam.x, cam.z);
      far.update(cam.x, cam.z);
    },
    jump(p) { near.update(p.x, p.z, true); far.update(p.x, p.z, true); last.copy(p); },
    drawMap(ctx, cx, cz, scale, size) {
      const R = size, step = 6;
      for (let y = -R; y < R; y += step) for (let x = -R; x < R; x += step) {
        const wx = cx + x / scale, wz = cz + y / scale, h = heightAt(wx, wz);
        const wet = waterAt(wx, wz) > h;
        const c = wet ? '#2c5a66' : pathAt(wx, wz) > 0.4 ? '#8a6a44' : h > 20 ? '#7a6a58' : '#4d6a2c';
        ctx.fillStyle = c;
        ctx.fillRect(x, y, step + 0.5, step + 0.5);
      }
    },
  };
}
