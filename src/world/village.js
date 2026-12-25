// The villages of the cowherds, Gokula and Vṛndāvana: mud-walled houses with
// deep thatch and verandas on wooden posts, Nanda's house round its
// courtyard (Yaśodā's churning post, the butter pots hung high in their
// rope slings, the wooden mortar, the cart, the tulasī on her platform), the
// cowsheds and pens, the twin arjuna trees, wells and haystacks, and, across
// the lane under the great banyan, the hearth where the village sits by night.
//
// Everything is laid out in the place's own frame (places.js), so the marks
// fall where the story needs them.

import * as THREE from 'three';
import { meshSolid } from './solid.js';
import { assets, vtiles } from './assets.js';
import { rng } from '../core/math.js';

const C = (h) => new THREE.Color(h);
// Tints over the photographed sheet: near white, so the photographs show;
// the old and the new thatch, limewash fresh or dusty, mud dark or pale.
export const VC = {
  mud: C('#ffffff'), mudDark: C('#eee2d4'), mudPale: C('#fff4e6'), lime: C('#ffffff'), limeDusty: C('#eadfce'), geru: C('#b8603f'),
  thatch: C('#ffffff'), thatchOld: C('#d8ccbc'), wood: C('#ffffff'), post: C('#ffffff'), clay: C('#c2714a'), clayPale: C('#dca07a'),
  straw: C('#ffffff'), brass: C('#e8b850'), cloth: C('#c8281f'), stone: C('#c8b49a'), none: C('#ffffff'),
};

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();

/** Run a stretchable piece (1 m long along x) from local (x0, z0) to (x1, z1) at y. */
function along(k, name, x0, y, z0, x1, z1, o = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0);
  k.part(name, (x0 + x1) / 2, y, (z0 + z1) / 2, L, o.h ?? 1, o.d ?? 1, { yaw: Math.atan2(z0 - z1, x1 - x0) + (o.turn ?? 0), soft: true, tint: o.tint });
}

/** A thatched gable roof over a box w x d whose walls top out at y: ridge
 * along x, `rise` above the eaves, overhanging by `over`. Solid. */
export function gable(k, x, y, z, w, d, rise, over = 0.7, tint = VC.thatch, ends = 'mud', tile = 'thatch') {
  const W = w / 2 + over, D = d / 2 + over, drop = over * (rise / (d / 2));
  const e0 = y - drop, top = y + rise;
  const P = (px, py, pz, out) => k.world(x + px, py, z + pz, out);
  const n = Math.max(1, Math.round((2 * W) / 2.2)), slope = Math.hypot(D, rise + drop), m = Math.max(1, Math.round(slope / 2.2));
  for (let i = 0; i < n; i++) {
    const x0 = -W + (2 * W * i) / n, x1 = -W + (2 * W * (i + 1)) / n;
    for (let j = 0; j < m; j++) {
      const t0 = j / m, t1 = (j + 1) / m, y0 = e0 + (top - e0) * t0, y1 = e0 + (top - e0) * t1;
      // Front slope (+z) and back slope (-z), darker low down where the rain runs off.
      k.face(P(x0, y0, D * (1 - t0), _a), P(x1, y0, D * (1 - t0), _b), P(x1, y1, D * (1 - t1), _c), P(x0, y1, D * (1 - t1), _d), tile, tint, 0.62 + 0.3 * t0, 0.62 + 0.3 * t1);
      k.face(P(x1, y0, -D * (1 - t0), _a), P(x0, y0, -D * (1 - t0), _b), P(x0, y1, -D * (1 - t1), _c), P(x1, y1, -D * (1 - t1), _d), tile, tint, 0.62 + 0.3 * t0, 0.62 + 0.3 * t1);
    }
    if (tile !== 'thatch') continue;
    // Under the eaves: the straw seen from below, in shadow.
    k.face(P(x1, e0 - 0.25, D, _a), P(x0, e0 - 0.25, D, _b), P(x0, top - 0.25, 0, _c), P(x1, top - 0.25, 0, _d), 'straw', VC.thatchOld, 0.3, 0.45);
    k.face(P(x0, e0 - 0.25, -D, _a), P(x1, e0 - 0.25, -D, _b), P(x1, top - 0.25, 0, _c), P(x0, top - 0.25, 0, _d), 'straw', VC.thatchOld, 0.3, 0.45);
  }
  // The shaggy hanging edges and the ridge roll, modelled in Blender.
  if (tile === 'thatch') {
    along(k, 'v_eave', x - W, e0 + 0.02, z + D, x + W, z + D, { tint });
    along(k, 'v_eave', x + W, e0 + 0.02, z - D, x - W, z - D, { tint });
    along(k, 'v_ridge', -W - 0.1, top - 0.08, 0, W + 0.1, 0, { tint });
  }
  // Gable ends, up to the ridge (a triangle: a face with two corners at the top).
  for (const s of [-1, 1]) {
    const gx = s * w / 2;
    k.face(P(gx, y, s * d / 2, _a), P(gx, y, -s * d / 2, _b), P(gx, top - 0.2, 0, _c), P(gx, top - 0.2, 0, _d), ends, VC.mudDark, 1, 0.8);
  }
  const Pt = [], I = [];
  for (const [px, py, pz] of [[-W, e0, D], [W, e0, D], [W, top, 0], [-W, top, 0], [-W, e0, -D], [W, e0, -D], [-W, e0 - 0.3, D], [W, e0 - 0.3, D], [-W, e0 - 0.3, -D], [W, e0 - 0.3, -D], [-W, top - 0.3, 0], [W, top - 0.3, 0]]) Pt.push(px, py, pz);
  I.push(0, 1, 2, 0, 2, 3, 5, 4, 3, 5, 3, 2, 6, 10, 7, 7, 10, 11, 9, 11, 8, 8, 11, 10, 0, 6, 1, 1, 6, 7, 4, 5, 8, 5, 9, 8);
  const c = k.world(x, 0, z);
  k.collider.addMesh(meshSolid(Pt, I), c.x, c.y, c.z, 1, 1, 1, k.yaw(), 'roof');
}

/** A carved wooden post standing on y0, its capital at y1. */
function vpost(k, x, y0, z, y1, yaw = 0) {
  k.part('v_vpost', x, y0, z, 1, (y1 - y0) / 2.3, 1, { yaw });
  k.solid(x, (y0 + y1) / 2, z, 0.25, y1 - y0, 0.25, 'post');
}

/** A sloping lean-to roof from a wall at -z out to +z, carved posts at its front. */
export function leanTo(k, x, y, z, w, d, fall, tint = VC.thatch, posts = 3, tile = 'thatch') {
  const P = (px, py, pz, out) => k.world(x + px, py, z + pz, out);
  const n = Math.max(1, Math.round(w / 2.2));
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + (w * i) / n, x1 = -w / 2 + (w * (i + 1)) / n;
    k.face(P(x0, y - fall, d / 2, _a), P(x1, y - fall, d / 2, _b), P(x1, y, -d / 2, _c), P(x0, y, -d / 2, _d), tile, tint, 0.68, 0.95);
    if (tile === 'thatch') k.face(P(x1, y - fall - 0.2, d / 2, _a), P(x0, y - fall - 0.2, d / 2, _b), P(x0, y - 0.2, -d / 2, _c), P(x1, y - 0.2, -d / 2, _d), 'straw', VC.thatchOld, 0.3, 0.5);
  }
  // (at the lean-to's own front edge: x and z place it, as they place its faces)
  if (tile === 'thatch') along(k, 'v_eave', x - w / 2, y - fall + 0.02, z + d / 2, x + w / 2, z + d / 2, { tint });
  k.solid(x, y - fall / 2 - 0.1, z, w, fall * 0.4 + 0.25, d, 'roof');
  const foot = 0.0;
  for (let i = 0; i < posts; i++) {
    const px = posts === 1 ? 0 : -w / 2 + 0.3 + ((w - 0.6) * i) / (posts - 1);
    vpost(k, x + px, foot, z + d / 2 - 0.35, y - fall - 0.25);
  }
  // The beam the posts carry.
  k.box('beam', VC.post, x, y - fall - 0.2, z + d / 2 - 0.35, w - 0.2, 0.18, 0.2, { solid: false });
}

const T = 0.35; // how thick a mud wall is

/**
 * A wall face across local x from x0 to x1, y0 to y1, standing at z and facing
 * +z (or -z), with `holes` [{ x0, x1, y0, y1 }] cut through it. Each piece
 * takes its own share of the tile, so the texture runs on unbroken round the
 * openings; with `reveal`, the sides of each opening go back that deep.
 */
export function pierced(k, x0, x1, y0, y1, z, tile, tint, holes = [], { facing = 1, ao0 = 0.8, ao1 = 1, reveal = 0 } = {}) {
  const t = tileSize(tile), tw = t[0], th = t[1];
  const xs = new Set([x0, x1]), ys = new Set([y0, y1]);
  for (let x = x0 + tw; x < x1 - 1e-3; x += tw) xs.add(x);
  for (let y = y0 + th; y < y1 - 1e-3; y += th) ys.add(y);
  for (const h of holes) { xs.add(Math.max(x0, Math.min(x1, h.x0))); xs.add(Math.max(x0, Math.min(x1, h.x1))); ys.add(Math.max(y0, Math.min(y1, h.y0))); ys.add(Math.max(y0, Math.min(y1, h.y1))); }
  const X = [...xs].sort((a, b) => a - b), Y = [...ys].sort((a, b) => a - b);
  const W = (px, py, out) => k.world(px, py, z, out);
  for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < X.length - 1; i++) {
    const xa = X[i], xb = X[i + 1], ya = Y[j], yb = Y[j + 1];
    if (xb - xa < 1e-3 || yb - ya < 1e-3) continue;
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2;
    if (holes.some((h) => cx > h.x0 && cx < h.x1 && cy > h.y0 && cy < h.y1)) continue;
    const iu = Math.floor((xa - x0) / tw + 1e-6), iv = Math.floor((ya - y0) / th + 1e-6);
    const part = [(xa - x0) / tw - iu, (ya - y0) / th - iv, (xb - x0) / tw - iu, (yb - y0) / th - iv];
    const f0 = ao0 + (ao1 - ao0) * (ya - y0) / (y1 - y0), f1 = ao0 + (ao1 - ao0) * (yb - y0) / (y1 - y0);
    if (facing > 0) k.face(W(xa, ya, _a), W(xb, ya, _b), W(xb, yb, _c), W(xa, yb, _d), tile, tint, f0, f1, false, part);
    else k.face(W(xb, ya, _a), W(xa, ya, _b), W(xa, yb, _c), W(xb, yb, _d), tile, tint, f0, f1, false, part);
  }
  if (reveal) for (const h of holes) {
    const P = (px, py, pz, out) => k.world(px, py, pz, out), zb = z - reveal * facing;
    k.face(P(h.x0, h.y0, z, _a), P(h.x0, h.y0, zb, _b), P(h.x0, h.y1, zb, _c), P(h.x0, h.y1, z, _d), tile, tint, 0.55, 0.7, false, [0, 0, 0.15, 0.9]);
    k.face(P(h.x1, h.y0, zb, _a), P(h.x1, h.y0, z, _b), P(h.x1, h.y1, z, _c), P(h.x1, h.y1, zb, _d), tile, tint, 0.55, 0.7, false, [0.5, 0, 0.65, 0.9]);
    k.face(P(h.x0, h.y1, zb, _a), P(h.x1, h.y1, zb, _b), P(h.x1, h.y1, z, _c), P(h.x0, h.y1, z, _d), tile, tint, 0.5, 0.6, false, [0, 0.2, 0.5, 0.35]);
    if (h.y0 > y0 + 0.05) k.face(P(h.x0, h.y0, z, _a), P(h.x1, h.y0, z, _b), P(h.x1, h.y0, zb, _c), P(h.x0, h.y0, zb, _d), tile, tint, 0.7, 0.6, false, [0, 0.4, 0.5, 0.55]);
  }
}
const tileSize = (name) => { const v = vtiles[name]; return v ? [v[4], v[5]] : [2, 2]; };

/** A mud house: plinth, walls (limewashed above a red-earth dado, or bare
 * mud) with a doorway and windows cut through them, a thatched gable roof
 * and, if asked, a veranda. `inside: { x0, x1 }` opens a room between those
 * walls behind the door, its inner walls, floor and ceiling made, so one can
 * look in or walk in; it returns { room } then. */
export function house(k, x, z, yaw, w, d, o = {}) {
  const h = o.h ?? 2.7, ply = o.ply ?? 0.45, R = o.rnd ?? Math.random;
  k.push(x, 0, z, yaw);
  const ver = o.veranda ?? 0, inside = o.inside;
  // Plinth of beaten earth, founded below the ground in case it dips; the veranda floor on it.
  k.box('earth', VC.mud, 0, ply / 2 - 0.4, ver / 2, w + 0.6, ply + 0.8, d + 0.6 + ver, { bay: 2.4, topTile: 'floor' });
  // Walls: red earth to the knee and limewash above (the dado), or bare mud.
  const wash = o.wash ?? (R() < 0.6 ? 'dado' : 'mud');
  const tint = wash === 'dado' ? (R() < 0.5 ? VC.lime : VC.limeDusty) : (R() < 0.5 ? VC.mud : VC.mudPale);
  const dz = d / 2, dx = o.door ?? 0;
  // The openings in the front wall: the doorway, and a window either side.
  const door = { x0: dx - 0.55, x1: dx + 0.55, y0: ply, y1: ply + 1.95 }, holes = [door], wins = [];
  for (const s of [-1, 1]) if (w > 4.6) {
    const wx = dx + s * Math.min(w / 2 - 0.9, 2.2);
    wins.push(wx);
    holes.push({ x0: wx - 0.325, x1: wx + 0.325, y0: ply + 1.1, y1: ply + 1.7 });
  }
  const others = (side, tile) => (side === 0 ? null : tile); // the front is pierced, below
  if (wash === 'dado') {
    pierced(k, -w / 2, w / 2, ply, ply + 2.0, dz, 'dado', tint, holes, { reveal: T });
    pierced(k, -w / 2, w / 2, ply + 2.0, ply + h, dz, 'lime', tint, [], { ao0: 1, ao1: 0.85 });
    k.walls(0, ply, 0, w, 2.0, d, (side) => others(side, 'dado'), tint, { bay: 2.0, ao0: 0.8 });
    k.walls(0, ply + 2.0, 0, w, h - 2.0, d, (side) => others(side, 'lime'), tint, { bay: 2.0, ao0: 1, ao1: 0.85 });
  } else {
    pierced(k, -w / 2, w / 2, ply, ply + h, dz, 'mud', tint, holes, { reveal: T, ao0: 0.75 });
    k.walls(0, ply, 0, w, h, d, (side) => others(side, 'mud'), tint, { bay: 2.0, ao0: 0.75 });
  }
  let room = null;
  if (!inside) {
    k.solid(0, ply + h / 2, 0, w, h, d, 'wall');
    // Behind the openings it is dark: a recess, the room beyond in shadow.
    k.part('v_door', dx, ply, dz - T + 0.12, 1, 1, 1, { soft: true });
    for (const wx of wins) k.part('v_window', wx, ply + 1.1, dz - T + 0.1, 1, 1, 1, { soft: true });
  } else {
    // A room one can walk into: the house is walls, not a block, here.
    const { x0, x1 } = inside, rw = x1 - x0, rd = d - 2 * T, cx = (x0 + x1) / 2;
    const inner = wash === 'dado' ? 'lime' : 'mud';
    k.solid(0, ply + h / 2, -dz + T / 2, w, h, T, 'wall');
    k.solid(-w / 2 + T / 2, ply + h / 2, 0, T, h, d, 'wall'); k.solid(w / 2 - T / 2, ply + h / 2, 0, T, h, d, 'wall');
    k.solid((-w / 2 + door.x0) / 2, ply + h / 2, dz - T / 2, door.x0 + w / 2, h, T, 'wall');
    k.solid((door.x1 + w / 2) / 2, ply + h / 2, dz - T / 2, w / 2 - door.x1, h, T, 'wall');
    k.solid(dx, ply + 1.95 + (h - 1.95) / 2, dz - T / 2, 1.1, h - 1.95, T, 'wall');
    // The rest of the house either side of the room: closed.
    if (x0 > -w / 2 + T) k.solid((-w / 2 + x0) / 2, ply + h / 2, 0, x0 + w / 2, h, d, 'wall');
    if (x1 < w / 2 - T) k.solid((x1 + w / 2) / 2, ply + h / 2, 0, w / 2 - x1, h, d, 'wall');
    // Inner walls, limewashed; the partitions; floor of beaten clay; a ceiling of bamboo on beams.
    pierced(k, x0, x1, ply, ply + h, -dz + T, inner, VC.limeDusty, [], { ao0: 0.6, ao1: 0.9 });
    pierced(k, x0, x1, ply, ply + h, dz - T, inner, VC.limeDusty, holes.filter((q) => q.x1 > x0 && q.x0 < x1), { facing: -1, ao0: 0.6, ao1: 0.9 });
    k.sheet(x0, ply, dz - T, 0, 0, -rd, 0, h, 0, Math.max(1, Math.round(rd / 2)), 1, inner, VC.limeDusty, 0.6, 0.9);
    k.sheet(x1, ply, -dz + T, 0, 0, rd, 0, h, 0, Math.max(1, Math.round(rd / 2)), 1, inner, VC.limeDusty, 0.6, 0.9);
    k.floor(cx, ply + 0.01, 0, rw, rd, 'floor', VC.none, 2.4);
    k.sheet(x0, ply + h, -dz + T, rw, 0, 0, 0, 0, rd, Math.max(1, Math.round(rw / 2)), Math.max(1, Math.round(rd / 2)), 'bamboo', VC.none, 0.5, 0.5);
    for (let bx = x0 + 1.2; bx < x1 - 0.6; bx += 1.8) k.box('beam', VC.post, bx, ply + h - 0.1, 0, 0.16, 0.18, rd, { solid: false });
    // The doorway with its leaves open, and grilles that let the light in.
    k.part('v_doorway', dx, ply, dz - T + 0.12, 1, 1, 1, { soft: true });
    for (const wx of wins) k.part(wx > x0 && wx < x1 ? 'v_grille' : 'v_window', wx, ply + 1.1, dz - T + 0.1, 1, 1, 1, { soft: true });
    // Rooms are boxes along the world's axes: the largest one inside this room as it is turned.
    const c = k.world(cx, ply + h / 2, 0), co = Math.abs(Math.cos(k.yaw())), si = Math.abs(Math.sin(k.yaw())), a = rw / 2, b = rd / 2;
    const [hx, hz] = si > co ? [si * b - co * a, si * a - co * b] : [co * a - si * b, co * b - si * a];
    room = { at: c, half: new THREE.Vector3(Math.max(0.8, hx - 0.05), h / 2 + 0.1, Math.max(0.8, hz - 0.05)), name: inside.name ?? 'room', frame: { x0, x1, ply, h, d: rd } };
  }
  if (w > 7 && R() < 0.7) k.part('v_window', 0, ply + 1.1, -dz - 0.08, 1, 1, 1, { soft: true, yaw: Math.PI });
  gable(k, 0, ply + h, 0, w, d, o.rise ?? Math.min(2.4, d * 0.42), 0.75, o.thatch ?? (R() < 0.55 ? VC.thatch : VC.thatchOld), wash === 'dado' ? 'lime' : 'mud');
  if (ver) {
    leanTo(k, 0, ply + h - 0.15, d / 2 + ver / 2, w, ver, 0.75, VC.thatch, Math.max(2, Math.round(w / 2.6)));
    // Life on the veranda: a rope bed, pots by the wall.
    if (R() < 0.5) k.part('v_bed', -w / 2 + 1.2, ply, d / 2 + ver / 2, 1, 1, 1, { yaw: Math.PI / 2 + (R() - 0.5) * 0.2 });
    if (R() < 0.7) k.part('v_pots', w / 2 - 0.8, ply, d / 2 + 0.45, 1, 1, 1, { yaw: R() * 6, soft: true, tint: R() < 0.5 ? VC.clay : VC.clayPale });
  }
  // Round the back: a grain bin, firewood.
  if (R() < 0.45) k.part('v_bin', w / 2 + 0.7, 0, -d / 2 + 0.8, 1, 1, 1, { yaw: R() * 6 });
  if (R() < 0.4) k.part('v_woodpile', -w / 2 - 0.5, 0, -0.4, 1, 1, 1, { yaw: Math.PI / 2, soft: true });
  k.lamp(dx + 0.95, ply + 1.6, dz + 0.12, 0.12);
  k.pop();
  return { room };
}

/** Yaśodā's storeroom in Nanda's house: butter pots hung high in their slings
 * from a beam, curd pots and the churning vessels on the floor, a shelf of
 * pots, a lamp in a niche. In the house's own frame (call inside its push). */
function storeroom(k, f) {
  const { x0, x1, ply, h, d } = f, cx = (x0 + x1) / 2;
  k.box('beam', VC.post, cx, ply + h - 0.45, -0.2, x1 - x0 - 0.1, 0.16, 0.16, { solid: false });
  for (let i = 0; i < 4; i++) {
    const px = x0 + 0.9 + i * (x1 - x0 - 1.8) / 3, drop = 1 + (i % 2) * 0.15;
    k.part('v_sikya', px, ply + h - 0.45 - drop, -0.2, 1, drop, 1, { soft: true, tint: i % 2 ? VC.clayPale : VC.clay, yaw: i * 1.7 });
  }
  // A shelf along the back wall, pots on it.
  k.box('planks', VC.post, cx, ply + 1.2, -d / 2 + 0.25, x1 - x0 - 0.6, 0.06, 0.45, { solid: false });
  for (let i = 0; i < 5; i++) k.part('v_matka', x0 + 0.7 + i * (x1 - x0 - 1.4) / 4, ply + 1.23, -d / 2 + 0.25, 0.55, 0.55, 0.55, { soft: true, tint: i % 2 ? VC.clayPale : VC.clay, yaw: i });
  k.part('v_pots', x0 + 0.6, ply, -d / 2 + 0.6, 1, 1, 1, { soft: true, tint: VC.clay });
  k.part('v_pots', x1 - 0.7, ply, -d / 2 + 0.55, 1, 1, 1, { soft: true, tint: VC.clayPale, yaw: 2 });
  k.part('v_bin', x1 - 0.6, ply, d / 2 - 0.9, 0.8, 0.8, 0.8, { yaw: 1 });
  pot(k, x0 + 0.7, ply, d / 2 - 0.8, 0.6, VC.clay);
  k.lamp(cx + 0.9, ply + 1.5, -d / 2 + 0.05, 0.08);
  k.glow(cx, ply + 1.6, 0, 14);
}

/** A round mud hut under a conical thatch, its door to its front. */
export function hut(k, x, z, yaw, s = 1) {
  k.part('v_hut', x, -0.05, z, s, s, s, { yaw });
}

/** A wattle fence from (x0, z0) to (x1, z1) in 2.4 m panels. */
export function fence(k, x0, z0, x1, z1, h = 1.2) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.4)), a = Math.atan2(z0 - z1, x1 - x0);
  k.push((x0 + x1) / 2, 0, (z0 + z1) / 2, a);
  for (let i = 0; i < n; i++) k.part('v_fence', -L / 2 + (L * (i + 0.5)) / n, 0, 0, L / n / 2.4, h / 1.2, 1, { soft: true });
  k.solid(0, h / 2, 0, L, h, 0.2, 'fence');
  k.pop();
}

/** A low wall of mud, capped with thatch, from (x0, z0) to (x1, z1). */
export function mudWall(k, x0, z0, x1, z1, h = 1.6) {
  const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z0 - z1, x1 - x0);
  k.push((x0 + x1) / 2, 0, (z0 + z1) / 2, a);
  k.box('mud', VC.mudDark, 0, h / 2 - 0.4, 0, L, h + 0.8, 0.45, { bay: 2.0, topTile: 'earth' });
  k.box('straw', VC.thatchOld, 0, h + 0.07, 0, L + 0.1, 0.16, 0.7, { bay: 1.0, solid: false });
  k.pop();
}

/** A clay pot, its height s (about half a metre). */
export function pot(k, x, y, z, s = 0.5, tint = VC.clay) { k.part('v_matka', x, y, z, s * 2, s * 2, s * 2, { tint, soft: true, yaw: x * 7.1 }); }

/** A haystack: straw combed down round a pole. */
function haystack(k, x, z, s) {
  k.part('v_haystack', x, -0.1, z, s, s, s, { yaw: x * 3.3 });
}

/** A well: a brick ring with a plastered lip, posts, a pulley and a pot. */
function well(k, x, z) {
  k.part('v_well', x, 0, z, 1, 1, 1, { soft: true });
  k.solidCyl(x, -0.4, z, 1.2, 1.4, 'well');
}

/** The bullock cart (śakaṭa). */
export function cart(k, x, z, yaw) {
  k.part('v_cart', x, 0, z, 1, 1, 1, { yaw: yaw + Math.PI, soft: true });
  k.push(x, 0, z, yaw);
  k.solid(0, 0.9, -0.2, 1.8, 1.2, 3.0, 'cart');
  k.pop();
}

/** Yaśodā's churning post: a stout post, the great curd pot at its foot with
 * the rod standing in it, roped to the post. */
function churn(k, x, z) {
  k.box('beam', VC.post, x, 0.9, z, 0.22, 2.2, 0.22, { bay: 1.4 });
  k.part('v_churn', x + 0.06, 0, z + 0.2, 1, 1, 1, { soft: true, tint: VC.clay });
}

/** Butter pots hung high in rope slings (śikya) from a beam. */
function sikya(k, x, z, yaw) {
  k.push(x, 0, z, yaw);
  k.box('beam', VC.post, 0, 3.0, 0, 2.8, 0.16, 0.16, { solid: false });
  for (let i = 0; i < 3; i++) {
    const px = (i - 1) * 0.8, py = 1.95 + (i % 2) * 0.15;
    k.part('v_sikya', px, py, 0, 1, (2.95 - py), 1, { soft: true, tint: i === 1 ? VC.clayPale : VC.clay, yaw: i * 2 });
  }
  k.pop();
}

/** The tulasī altar with the plant on top. */
function tulasi(k, x, z, tree) {
  k.part('v_tulasi', x, 0, z, 1, 1, 1);
  if (tree) tree(x, 1.1, z);
  k.lamp(x, 0.4, z + 0.5, 0.07);
}

/** The wooden mortar (ulūkhala), its pestle leaning on it. */
function mortar(k, x, z) {
  k.part('v_mortar', x, 0, z, 1, 1, 1, { soft: true });
  k.solidCyl(x, 0, z, 0.3, 0.62);
}

/**
 * An open log fire at local (x, z), `s` its size (1: a ring of stones about
 * two metres across): the ash bed, the stones, and round logs leaning
 * together with two more laid by. The flames are fire.js's.
 */
export function logfire(k, x, z, s = 1, stone = VC.stone) {
  k.blob('soot', C('#a09080'), x, 0.0, z, 1.7 * s, 0.07 * s, 1.7 * s, { rough: 0.08, seed: 3 });
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.2 * Math.sin(i * 7.3);
    const r = 0.9 * s, w = (0.3 + 0.08 * Math.sin(i * 3.7)) * s;
    k.blob('sandstone', stone, x + Math.cos(a) * r, 0.07 * s, z + Math.sin(a) * r, w, w * 0.62, w * 0.8, { seed: i * 1.9 + x, yaw: -a });
  }
  // The leaning logs, charred toward their tops.
  const char = C('#6a5040'), logs = 6;
  for (let i = 0; i < logs; i++) {
    const a = (i / logs) * Math.PI * 2 + 0.3, tilt = 0.92 + 0.08 * Math.sin(i * 2.9), len = (0.98 + 0.08 * Math.cos(i * 1.7)) * s;
    const c = (len / 2) * Math.cos(tilt) * 0.92;
    k.log('beam', i % 2 ? char : VC.post, x + Math.cos(a) * c, (len / 2) * Math.sin(tilt) + 0.03 * s, z + Math.sin(a) * c, len, 0.055 * s, { yaw: Math.PI - a, tilt, seed: i + 2, sides: 9, solid: false, taper: 0.75 });
  }
  // Two more for later, laid by the stones.
  k.log('beam', VC.post, x + 1.25 * s, 0.07 * s, z - 0.55 * s, 0.9 * s, 0.07 * s, { yaw: 0.4, seed: 9, sides: 10, solid: false });
  k.log('beam', VC.post, x + 1.32 * s, 0.07 * s, z - 0.3 * s, 0.8 * s, 0.065 * s, { yaw: 0.25, seed: 4, sides: 10, solid: false });
}

/** The village hearth under the banyan: a ring of stones, logs to sit on, reed mats. */
export function hearth(k, x, z, seats) {
  logfire(k, x, z, 1.1);
  for (const [sx, sz, a] of seats) {
    k.push(sx, 0, sz, a);
    // A round log to sit on (sawn, its bark worn smooth where people sit).
    k.log('beam', VC.post, 0, 0.19, 0, 1.75, 0.19, { seed: sx * 3.1 + sz });
    k.part('v_mat', 0, 0.01, 0.75, 1, 1, 1, { yaw: Math.PI / 2, soft: true });
    k.pop();
  }
}

/**
 * Lay out a village round Nanda's house, in place P's frame. `opts.fire`:
 * the hearth across the lane. Returns { trees, lamps, fires, rooms, bare,
 * herds } in world coordinates.
 */
export function buildVillage(k, P, opts = {}) {
  const R = rng(opts.seed ?? 7);
  const out = { trees: [], fires: [], bare: [], herds: [], rooms: [] };
  const o = P.origin;
  k.site(o.x, o.z);
  k.push(o.x, o.y, o.z, P.yaw);
  const tree = (type, x, z, s = 1, yaw = R() * 6.28) => { const p = k.world(x, 0, z); out.trees.push({ type, x: p.x, z: p.z, s, yaw, at: true }); };

  // -- Nanda's house: the long house at the back, its veranda over the yard --
  const nanda = house(k, -6, -10.5, 0, 16, 6, { veranda: 2.4, wash: 'dado', door: 0, rnd: R, inside: { x0: -3.2, x1: 3.2, name: 'storeroom' } });
  k.push(-6, 0, -10.5, 0); storeroom(k, nanda.room.frame); k.pop();
  out.rooms.push(nanda.room);
  k.part('v_lampstand', -3.2, 0.45, -6.3, 1, 1, 1, { soft: true });
  k.lamp(-3.2, 1.55, -6.3, 0.1);
  k.part('v_ladder', 2.6, 0.45, -7.4, 1, 1, 1, { rx: -0.32, soft: true });
  // The kitchen wing on the west of the yard, open to it under its thatch.
  house(k, -11.5, -1.5, Math.PI / 2, 8, 4.2, { veranda: 1.6, wash: 'mud', rnd: R });
  sikya(k, -8.6, -0.6, Math.PI / 2);
  churn(k, -6.4, -1.4);
  tulasi(k, -1.5, -3.0, (x, y, z) => { const p = k.world(x, y, z); out.trees.push({ type: 'tulasi', x: p.x, z: p.z, y: p.y, s: 1, yaw: 0, at: true, force: true }); });
  mortar(k, 3.6, -1.6);
  cart(k, -11.5, 4.4, 0.25);
  pot(k, -8.0, 0, -6.4, 0.55); pot(k, -7.3, 0, -6.6, 0.45, VC.lime); pot(k, -4.2, 0, -6.5, 0.5);
  // Yard walls: low mud walls round the back, a wattle fence along the lane.
  mudWall(k, -16, -15, 1.6, -15);
  mudWall(k, -16, -15, -16, 5);
  mudWall(k, -16, 5, -2.4, 5);
  mudWall(k, 3.4, 5, 9, 5);
  // The twin arjuna trees, close together in the yard.
  tree('arjuna', 8.0, -5.6, 1.0); tree('arjuna', 10.0, -5.0, 0.95);
  // -- the cowshed and the pen --
  k.push(16, 0, -6, 0);
  k.box('mud', VC.mudDark, 0, 1.0, -2.3, 8, 2.8, 0.4, { bay: 2.0, topTile: 'straw' });
  for (const s of [-1, 1]) k.box('mud', VC.mudDark, s * 3.8, 1.0, -0.4, 0.4, 2.8, 4.2, { bay: 2.0, topTile: 'straw' });
  k.box('straw', VC.none, 0, 0.03, -0.2, 7.2, 0.06, 3.6, { solid: false });
  k.part('v_trough', 0, 0.2, -1.6, 1, 1, 1);
  k.pop();
  leanTo(k, 16, 2.75, -5.7, 8.6, 5.6, 0.9, VC.thatchOld, 4);
  fence(k, 10.5, -3, 10.5, 4.4); fence(k, 10.5, 4.4, 15.6, 4.4); fence(k, 18.4, 4.4, 21.6, 4.4); fence(k, 21.6, 4.4, 21.6, -8.6);
  // The pen gate, standing open.
  k.push(15.6, 0, 4.4, -0.9);
  k.part('v_gate', 1.4, 0, 0, 1, 1, 1, { soft: true });
  k.pop();
  k.part('v_trough', 13.2, 0.2, 2.6, 1, 1, 1, { yaw: Math.PI / 2 });
  haystack(k, 24, -3, 1); haystack(k, 25.5, 1.2, 0.8);
  for (let i = 0; i < 3; i++) pot(k, 12 + i * 0.7, 0, -1.6, 0.48, VC.clay);
  out.herds.push({ kind: 'cow', ...xz(k.world(15.5, 0, 0)), n: 6, r: 4, rest: 0.6, place: P.id });
  out.herds.push({ kind: 'cow', ...xz(k.world(16, 0, -6)), n: 3, r: 2, rest: 0.9, place: P.id });
  // -- the neighbours behind, and the rest of the village round the lane --
  house(k, 6.5, -13.5, 0, 7, 5, { veranda: 1.8, rnd: R });
  house(k, 15.5, -14.6, 0, 7, 4.6, { veranda: 1.6, rnd: R });
  const lots = [
    [-24, -6, Math.PI / 2, 7, 5], [-25, 2, Math.PI / 2, 6, 4.6], [-27, 18, Math.PI / 2 + 0.1, 7, 5], [-15, 17, Math.PI, 7, 5], [-6, 26, Math.PI, 6, 4.5],
    [12, 18, Math.PI, 7, 5], [21, 19, Math.PI - 0.1, 6.5, 4.6], [29, 6, -Math.PI / 2, 6, 4.6], [31, -8, -Math.PI / 2, 7, 5], [28, -20, -Math.PI / 2 + 0.2, 6, 4.4],
    [-10, -24, 0.05, 7, 5], [4, -25, -0.05, 6, 4.6], [-26, -18, Math.PI / 2, 6, 4.6], [-38, 8, Math.PI / 2, 7, 5], [-36, 26, 2.0, 6, 4.6],
    [36, 22, -2.2, 6.5, 4.8], [40, -2, -Math.PI / 2, 6, 4.6], [-4, 38, Math.PI, 7, 5], [16, 34, Math.PI + 0.2, 6, 4.6], [-22, 34, Math.PI - 0.3, 6, 4.4],
  ];
  for (const [x, z, a, w, d] of lots) {
    if (opts.fire && Math.hypot(x - 2, z - 15) < 9) continue;
    house(k, x, z, a, w, d, { veranda: R() < 0.6 ? 1.6 : 0, rnd: R });
  }
  // Round huts and sheds at the edges.
  for (const [x, z] of [[-33, -10], [36, 12], [-44, 18], [30, 30], [-14, 44]]) hut(k, x, z, R() * 6, 0.9 + R() * 0.2);
  well(k, -20, 11.5);
  well(k, 26, 12.5);
  // The village gate at the east end of the lane.
  k.push(23.5, 0, 7, Math.PI / 2);
  for (const s of [-1, 1]) k.box('beam', VC.post, s * 2.8, 1.6, 0, 0.3, 3.6, 0.3, { bay: 1.4 });
  k.box('beam', VC.post, 0, 3.4, 0, 6.4, 0.24, 0.3, { bay: 1.4, solid: false });
  k.part('garland', 0, 3.05, 0.2, 3.2, 1.2, 1.5, { soft: true });
  k.pop();
  // -- the hearth across the lane --
  if (opts.fire) {
    hearth(k, 2, 15, [[-0.9, 14.4, 1.2], [4.9, 14.4, -1.2], [-0.5, 16.9, 0.6], [4.5, 16.9, -0.6], [2, 18.0, 0]]);
    out.fires.push({ ...k.world(2, 0.15, 15), size: 1, place: 'firelight' });
    tree('banyan', 7.5, 21, 1.1);
  }
  // Shade trees through the village: neem, mango, kadamba, aśoka.
  for (const [x, z, t] of [[-20, -10, 'neem'], [-30, 12, 'mango'], [34, -14, 'neem'], [-18, 26, 'kadamba'], [24, 26, 'mango'], [-8, -30, 'kadamba'], [12, -28, 'neem'], [-40, -4, 'mango'], [42, 10, 'kadamba'], [-2, 46, 'neem']]) tree(t, x + R() * 2, z + R() * 2, 0.85 + R() * 0.3);
  // The bare earth of the yards and lane.
  const bareBox = (x0, z0, x1, z1) => out.bare.push({ x0, z0, x1, z1 });
  bareBox(-16, -15, 10.5, 5); bareBox(10.5, -8.6, 21.6, 4.4); bareBox(-60, 4, 60, 10);
  k.pop();
  out.frame = { origin: o.clone(), yaw: P.yaw };
  return out;
}

const xz = (p) => ({ x: p.x, z: p.z });
void assets;
