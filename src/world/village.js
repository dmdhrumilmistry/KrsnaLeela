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
import { assets } from './assets.js';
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
    along(k, 'v_eave', -W, e0 + 0.02, D, W, D, { tint });
    along(k, 'v_eave', W, e0 + 0.02, -D, -W, -D, { tint });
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
  if (tile === 'thatch') along(k, 'v_eave', -w / 2, y - fall + 0.02, d / 2, w / 2, d / 2, { tint });
  k.solid(x, y - fall / 2 - 0.1, z, w, fall * 0.4 + 0.25, d, 'roof');
  const foot = 0.0;
  for (let i = 0; i < posts; i++) {
    const px = posts === 1 ? 0 : -w / 2 + 0.3 + ((w - 0.6) * i) / (posts - 1);
    vpost(k, x + px, foot, z + d / 2 - 0.35, y - fall - 0.25);
  }
  // The beam the posts carry.
  k.box('beam', VC.post, x, y - fall - 0.2, z + d / 2 - 0.35, w - 0.2, 0.18, 0.2, { solid: false });
}

/** A mud house: plinth, walls (limewashed above a red-earth dado, or bare
 * mud), a plank door on its front (+z), grille windows, a thatched gable
 * roof and, if asked, a veranda. */
export function house(k, x, z, yaw, w, d, o = {}) {
  const h = o.h ?? 2.7, ply = o.ply ?? 0.45, R = o.rnd ?? Math.random;
  k.push(x, 0, z, yaw);
  const ver = o.veranda ?? 0;
  // Plinth of beaten earth, founded below the ground in case it dips; the veranda floor on it.
  k.box('earth', VC.mud, 0, ply / 2 - 0.4, ver / 2, w + 0.6, ply + 0.8, d + 0.6 + ver, { bay: 2.4, topTile: 'floor' });
  // Walls: red earth to the knee and limewash above (the dado), or bare mud.
  const wash = o.wash ?? (R() < 0.6 ? 'dado' : 'mud');
  const tint = wash === 'dado' ? (R() < 0.5 ? VC.lime : VC.limeDusty) : (R() < 0.5 ? VC.mud : VC.mudPale);
  if (wash === 'dado') {
    k.walls(0, ply, 0, w, 2.0, d, 'dado', tint, { bay: 2.0, ao0: 0.8 });
    k.walls(0, ply + 2.0, 0, w, h - 2.0, d, 'lime', tint, { bay: 2.0, ao0: 1, ao1: 0.85 });
  } else k.walls(0, ply, 0, w, h, d, 'mud', tint, { bay: 2.0, ao0: 0.75 });
  k.solid(0, ply + h / 2, 0, w, h, d, 'wall');
  // The door and the windows, modelled in Blender, laid on the front wall.
  const dz = d / 2, dx = o.door ?? 0;
  k.part('v_door', dx, ply, dz + 0.1, 1, 1, 1, { soft: true });
  for (const s of [-1, 1]) if (w > 4.6) {
    const wx = dx + s * Math.min(w / 2 - 0.9, 2.2);
    k.part('v_window', wx, ply + 1.1, dz + 0.08, 1, 1, 1, { soft: true });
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

/** The village hearth under the banyan: a ring of stones, logs to sit on, reed mats. */
export function hearth(k, x, z, seats) {
  k.push(x, 0, z, 0);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    k.box('sandstone', VC.stone, Math.cos(a) * 0.75, 0.05, Math.sin(a) * 0.75, 0.32, 0.3, 0.28, { solid: false });
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26;
    k.box('beam', C('#5a4030'), Math.cos(a) * 0.2, 0.16, Math.sin(a) * 0.2, 0.9, 0.12, 0.12, { solid: false });
  }
  k.box('soot', VC.none, 0, 0.02, 0, 1.2, 0.04, 1.2, { solid: false });
  k.pop();
  for (const [sx, sz, a] of seats) {
    k.push(sx, 0, sz, a);
    k.box('beam', VC.post, 0, 0.22, 0, 1.7, 0.36, 0.36, { bay: 1.4 });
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
  house(k, -6, -10.5, 0, 16, 6, { veranda: 2.4, wash: 'dado', door: 0, rnd: R });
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
