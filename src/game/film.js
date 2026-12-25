// The camera as a film would use it: shots for talk, chosen by who speaks and
// how they feel.

import * as THREE from 'three';
import { clamp } from '../core/math.js';
import { ground } from '../core/ground.js';

const _d = new THREE.Vector3();

let PEOPLE = () => [];
/** Who stands about (feet, height, girth), that a lens should not look through. */
export function setPeople(fn) { PEOPLE = fn; }

/** How much of the way from `look` to `pos` is clear of the people standing about (but those in `skip`). */
export function openOfPeople(look, pos, skip = []) {
  const dx = pos.x - look.x, dz = pos.z - look.z, dy = pos.y - look.y, a = dx * dx + dz * dz;
  if (a < 1e-6) return 1;
  let best = 1;
  for (const p of PEOPLE()) {
    if (skip.some((s) => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < (p.r + 0.15) ** 2)) continue;
    const fx = look.x - p.x, fz = look.z - p.z, b = 2 * (fx * dx + fz * dz), c = fx * fx + fz * fz - p.r * p.r;
    if (c < 0) continue; // the point looked at is within him: he is who is looked at
    const disc = b * b - 4 * a * c;
    if (disc < 0) continue;
    const t = (-b - Math.sqrt(disc)) / (2 * a);
    if (t <= 0.02 || t >= best) continue;
    const y = look.y + dy * t;
    if (y < p.y0 || y > p.y1) continue;
    best = t;
  }
  return best;
}

/** How much of the way from `look` to `pos` is open. */
export function open(look, pos) {
  _d.subVectors(pos, look);
  const L = _d.length();
  if (L < 0.3) return 1;
  _d.divideScalar(L);
  const h = ground.collider.raycast(look.x + _d.x * 0.3, look.y + _d.y * 0.3, look.z + _d.z * 0.3, _d.x, _d.y, _d.z, L, true);
  return h ? clamp((h.t + 0.1) / L, 0, 1) : 1;
}

/**
 * Bring the lens in from `pos` toward `look` until nothing solid stands
 * between it and what it frames: the point looked at and the other points
 * given (the feet, the waist), so a low wall cannot cut the people off at the knee.
 */
export function pullIn(look, pos, lows = []) {
  for (let i = 0; i < 6; i++) {
    let o = open(look, pos);
    for (const l of lows) o = Math.min(o, open(l, pos));
    // Nor may the lens stand against a wall or under its coping, where the
    // thatch fills half the frame: it keeps a hand's breadth clear of all.
    if (o >= 1 && clear(pos, look)) break;
    pos.sub(look).multiplyScalar(o >= 1 ? 0.82 : Math.max(0.3, o * 0.9)).add(look);
    if (pos.distanceTo(look) < 0.8) break;
  }
  return pos;
}

const _c = new THREE.Vector3(), _hits = [], _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3();
const _o = new THREE.Vector3(), _d2 = new THREE.Vector3(), _inv = new THREE.Matrix4();
let SIGHT = [];
/** The built world the lens must see past (meshes without a solid of their own: eaves, copings, fringes). */
export function setSight(meshes) { SIGHT = meshes || []; }

// Each shape's triangles sorted into 4 m columns, made the first time the lens
// comes near it (per index: a far index is a different set). Then a ray tests
// only the few hundred triangles about the lens, not a village's whole sheet.
const CELL = 4, GRIDS = new WeakMap();
function gridOf(mesh) {
  const g = mesh.geometry, I = g.index, P = g.attributes.position;
  const key = I ?? P;
  let G = GRIDS.get(key);
  if (G) return G;
  const pa = P.array, ia = I ? I.array : null;
  if (!pa || (I && !ia)) return null; // its corners let go of once drawn
  const n = ia ? ia.length / 3 : pa.length / 9, cells = new Map();
  for (let t = 0; t < n; t++) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let k = 0; k < 3; k++) {
      const v = (ia ? ia[3 * t + k] : 3 * t + k) * 3, x = pa[v], z = pa[v + 2];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) {
      for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) {
        const c = cx * 73856093 ^ cz * 19349663;
        let l = cells.get(c);
        if (!l) cells.set(c, (l = []));
        l.push(t);
      }
    }
  }
  G = { cells, pa, ia };
  GRIDS.set(key, G);
  return G;
}
/** First hit of a ray (local space) on a shape's triangles near it, within `far`. */
function rayGrid(G, o, d, far) {
  const { pa, ia } = G, seen = new Set();
  for (let cx = Math.floor((o.x - far) / CELL); cx <= Math.floor((o.x + far) / CELL); cx++) {
    for (let cz = Math.floor((o.z - far) / CELL); cz <= Math.floor((o.z + far) / CELL); cz++) {
      const l = G.cells.get(cx * 73856093 ^ cz * 19349663);
      if (!l) continue;
      for (const t of l) {
        if (seen.has(t)) continue;
        seen.add(t);
        const a = (ia ? ia[3 * t] : 3 * t) * 3, b = (ia ? ia[3 * t + 1] : 3 * t + 1) * 3, c = (ia ? ia[3 * t + 2] : 3 * t + 2) * 3;
        // Möller-Trumbore, both faces.
        const e1x = pa[b] - pa[a], e1y = pa[b + 1] - pa[a + 1], e1z = pa[b + 2] - pa[a + 2];
        const e2x = pa[c] - pa[a], e2y = pa[c + 1] - pa[a + 1], e2z = pa[c + 2] - pa[a + 2];
        const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x;
        const det = e1x * px + e1y * py + e1z * pz;
        if (Math.abs(det) < 1e-9) continue;
        const inv = 1 / det, tx = o.x - pa[a], ty = o.y - pa[a + 1], tz = o.z - pa[a + 2];
        const u = (tx * px + ty * py + tz * pz) * inv;
        if (u < 0 || u > 1) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
        const v = (d.x * qx + d.y * qy + d.z * qz) * inv;
        if (v < 0 || u + v > 1) continue;
        const h = (e2x * qx + e2y * qy + e2z * qz) * inv;
        if (h > 0.05 && h < far) return h;
      }
    }
  }
  return null;
}

/**
 * Is there room round the lens: nothing solid within half a metre, and
 * nothing built in the first two metres of the view toward `look` (an eave's
 * fringe a hand before the lens fills half the frame)?
 */
export function clear(pos, look, r = 0.5) {
  if (ground.collider.resolveSphere) {
    _c.copy(pos);
    ground.collider.resolveSphere(_c, r, _hits);
    if (_hits.some((h) => h.box?.tag !== 'canopy')) return false;
  }
  if (!look || !SIGHT.length) return true;
  _f.subVectors(look, pos);
  const L = _f.length();
  if (L < 0.5) return true;
  _f.divideScalar(L);
  _r.set(-_f.z, 0, _f.x).normalize();
  _u.crossVectors(_r, _f);
  const far = Math.min(2.2, L - 0.3);
  for (const m of SIGHT) {
    const g = m.geometry;
    if (!g || !m.visible) continue;
    if (!g.boundingSphere) g.computeBoundingSphere();
    _c.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld);
    if (_c.distanceTo(pos) > g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() + far) continue;
    const G = gridOf(m);
    if (!G) continue;
    _inv.copy(m.matrixWorld).invert();
    _o.copy(pos).applyMatrix4(_inv);
    for (const [a, b] of [[0, 0], [0, 0.3], [-0.42, 0.22], [0.42, 0.22], [0, -0.22]]) {
      _d2.copy(_f).addScaledVector(_r, a).addScaledVector(_u, b).normalize().transformDirection(_inv);
      if (rayGrid(G, _o, _d2, far) !== null) return false;
    }
  }
  return true;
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
  const toB = new THREE.Vector3(B.head.x - A.head.x, 0, B.head.z - A.head.z), dist = Math.max(0.6, toB.length());
  toB.normalize();
  // A speaker turned from the one he speaks to (at the churn, at the fire) is
  // filmed from where his face is, not from behind.
  const away = A.fwd && A.fwd.dot(toB) < 0.25;
  const f = away ? A.fwd.clone().setY(0).normalize() : toB;
  const a = A.size, b = B.size;
  const alike = Math.max(a, b) / Math.min(a, b) < 3;
  const up = (k) => new THREE.Vector3(0, k, 0);
  const S = {
    // Both of them, from the side.
    two: (x) => ({ pos: A.head.clone().lerp(B.head, 0.5).addScaledVector(x, dist * 0.95 + 2.0 * Math.max(a, b)).add(up(0.05 * a)), look: A.head.clone().lerp(B.head, 0.5).add(up(-0.28 * a)), fov: 38, push: 0.10, blur: 0.5 }),
    // Over the listener's shoulder.
    over: (x) => ({ pos: B.head.clone().addScaledVector(f, 1.35 * b + dist * 0.1).addScaledVector(x, 0.72 * b).add(up(0.16 * b)), look: A.head.clone().add(up(-0.16 * a)), fov: clamp(30 + 14 / dist, 30, 40), push: 0.06, blur: 0.85 }),
    // The face.
    close: (x) => ({ pos: A.head.clone().addScaledVector(f, 1.42 * a).addScaledVector(x, 0.62 * a).add(up(-0.02 * a)), look: A.head.clone().add(up(-0.07 * a)), fov: 33, push: 0.045 * a, blur: 1 }),
    // From the chest up, a little below the eye: strength, or threat.
    low: (x) => ({ pos: A.head.clone().addScaledVector(f, 1.9 * a).addScaledVector(x, 0.85 * a).add(up(-0.55 * a)), look: A.head.clone().add(up(-0.10 * a)), fov: 36, push: 0.09 * a, blur: 0.9 }),
    // From the waist up, square to him.
    mid: (x) => ({ pos: A.head.clone().addScaledVector(f, 2.3 * a).addScaledVector(x, 1.5 * a).add(up(0.02)), look: A.head.clone().add(up(-0.28 * a)), fov: 36, push: 0.05 * a, blur: 0.9 }),
    // From above, over whatever walls are round them: the shot of last resort.
    crane: (x) => ({ pos: A.head.clone().addScaledVector(f, 1.6 * a).addScaledVector(x, 1.1 * a).add(up(1.9 * a)), look: A.head.clone().add(up(-0.2 * a)), fov: 40, push: 0.04 * a, blur: 0.7 }),
  };
  const strong = /angry|resolve|stern|scorn/.test(how), tender = /sad|plead|fear|joy|wonder|heart|cry|bliss|love|worried/.test(how);
  let order = n === 0 || how === "teller" ? ['two', 'mid', 'over'] : strong ? ['low', 'close', 'mid', 'over'] : tender ? ['close', 'mid', 'over'] : long ? [n % 2 ? 'mid' : 'close', 'over'] : [['over', 'close', 'mid', 'over', 'two'][n % 5], 'mid', 'close'];
  if (!alike) order = ['over', ...order];
  if (away) order = order.filter((k) => k !== 'over' && k !== 'two');
  order = [...new Set([...order, 'over', 'mid', 'close', 'crane'])];
  // Each kind from this side of the line, then from the other: the first with a
  // clear view of the speaker's face and chest (and of the listener, when he is
  // in it) wins; else the clearest, brought in.
  const chest = A.head.clone().add(up(-0.45 * a));
  const all = [];
  let done = false;
  for (const k of order) {
    for (const sd of [side, -side]) {
      const s = S[k](new THREE.Vector3(-f.z * sd, 0, f.x * sd)), low = ground.floor(s.pos.x, s.pos.z, s.pos.y + 0.5) + 0.35;
      if (s.pos.y < low) s.pos.y = low;
      let o = Math.min(open(s.look, s.pos), open(chest, s.pos));
      if ((k === 'two' || k === 'over') && !away) o = Math.min(o, open(B.head, s.pos));
      // Nor through someone standing by (the listener's shoulder is meant to be there).
      const by = openOfPeople(s.look, s.pos, k === 'over' ? [A.head, B.head] : [A.head]);
      if (by < 1) o = Math.min(o, by < 0.6 ? 0.3 : by);
      // A shot of two that must come in close loses them both: it is worth less.
      s.kind = k; s.side = sd; s.o = o;
      s.worth = o - (k === 'two' ? (1 - o) * 0.6 : 0) - (sd !== side ? 0.02 : 0) - all.length * 0.004;
      all.push(s);
      if (o >= 0.99 && all.filter((q) => q.o >= 0.99).length >= 3) { done = true; break; }
    }
    if (done) break;
  }
  all.sort((p, q) => q.worth - p.worth);
  // Of the best few, the first with nothing built just before the lens.
  const best = all.slice(0, 4).find((q) => q.o >= 0.99 && clear(q.pos, q.look)) ?? all[0];
  pullIn(best.look, best.pos, [chest, ...((best.kind === 'two' || best.kind === 'over') && !away ? [B.head] : [])]);
  return { ...best, cut: true, rate: 9 };
}
