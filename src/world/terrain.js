// The land of Vraja: a wide plain the Yamunā has laid down, low and green by
// the water, rising a little toward Govardhana; sand on the inside of the
// river's bends; low hills on the north-western edge; and, far off on the same
// ground, the remote sets (the western sea and Dvārakā's island, Kurukṣetra,
// the battlefield, the hill of Jāmbavān's cave, the hall).
//
// Plain shapes (shapeAt) are worn down by rain offline (scripts/land.mjs);
// fieldAt gives the result and builds the meshes; heightAt reads back the
// triangles that were actually drawn, so on a coarse phone mesh what you see
// is still exactly what you stand on.

import { FAR } from '../render/farshade.js';
import * as THREE from 'three';
import { makeNoise2, fbm, smoothstep, clamp, lerp } from '../core/math.js';
import { kaliyaDist, WORLD, EARTH, SANDS, KALIYA, HILLS, GOVARDHANA, TALAVANA, FOREST, MATHURA, COAST_X, DVARAKA, KURUKSHETRA, BATTLEFIELD,
  CAVE, HALL, PADS, riverSide, riverHalf } from './layout.js';
import { PLACES } from './places.js';
import { pathAt } from './paths.js';
import { PAVING, DVARAKA_WALL } from './paving.js';
import { painted } from '../render/paint.js';
import LAND from './land.json' with { type: 'json' };

const n2 = makeNoise2(11);
const n3 = makeNoise2(23);
const n4 = makeNoise2(37);

// The worn land: heights, open sky and gathered water, from scripts/land.mjs.
// Regions marked `object` (Govardhana itself) are not ground: hill.js reads them.
const land = [];
export const landRegions = {};

/** Take in the baked land (public/world/land.bin); call before building. */
export function loadLand(buffer) {
  land.length = 0;
  for (const [name, r] of Object.entries(LAND)) {
    const n = r.n * r.n;
    if (r.at + n * 4 > buffer.byteLength) continue; // an older file than the table
    const reg = { ...r, name, h: new Uint16Array(buffer, r.at, n), sky: new Uint8Array(buffer, r.at + n * 2, n), wet: new Uint8Array(buffer, r.at + n * 3, n) };
    landRegions[name] = reg;
    if (!r.object) land.push(reg);
  }
}

const spot = { r: null, k: 0, a: 0, b: 0 };
function find(x, z) {
  for (const r of land) {
    const u = (x - r.x0) / r.step, v = (z - r.z0) / r.step;
    if (u < 0 || v < 0 || u >= r.n - 1 || v >= r.n - 1) continue;
    const i = Math.floor(u), j = Math.floor(v);
    spot.r = r; spot.k = j * r.n + i; spot.a = u - i; spot.b = v - j;
    return true;
  }
  return false;
}
const read = (A) => {
  const { r, k, a, b } = spot;
  return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + r.n] * (1 - a) + A[k + r.n + 1] * a) * b;
};

/** The land's height at (x, z), before meshing. */
export function fieldAt(x, z) {
  const h = shapeAt(x, z);
  if (find(x, z)) {
    // What the rain took away (or laid down), on top of the plain shape: kept
    // as a difference, so the shapes can still be changed after baking.
    const d = spot.r.lo + (read(spot.r.h) / 65535) * (spot.r.hi - spot.r.lo);
    return spot.r.delta ? h + d * Math.min(1, wearAt(x, z) * 4) : d;
  }
  return h;
}

/** How much of the sky is open at (x, z), and how much water runs there, 0..1. */
function weatherAt(x, z, out) {
  if (find(x, z)) { out.sky = read(spot.r.sky) / 255; out.wet = read(spot.r.wet) / 255; } else { out.sky = 0.94; out.wet = 0.12; }
  return out;
}

const cone = (d, r, h, sharp = 1.6) => (d >= r ? 0 : h * Math.pow(1 - d / r, sharp));

/** Where rain may wear the land: the open plain and the hills, not the water,
 * nor anywhere built on. */
export function wearAt(x, z) {
  const e = Math.abs(riverSide(x, z)) - riverHalf(z);
  let k = smoothstep(30, 140, e) * smoothstep(KALIYA.r + 20, KALIYA.r + 90, kaliyaDist(x, z));
  for (const p of PADS) {
    const d = Math.hypot(x - p.x, z - p.z);
    if (d < p.r + p.edge + 80) k *= smoothstep(p.r + p.edge * 0.5, p.r + p.edge + 80, d);
  }
  const m = Math.max(Math.abs(x - MATHURA.x) - MATHURA.w / 2, Math.abs(z - MATHURA.z) - MATHURA.d / 2);
  k *= smoothstep(10, 90, m);
  return k;
}

/** The plain shape of the land, as if nothing had worn it. */
export function shapeAt(x, z) {
  // A wide, nearly level plain, a little higher to the west.
  let h = 8.2 + clamp(-x, -800, 2400) * 0.0017 + 2.4 * fbm(n2, x * 0.0011, z * 0.0011, 3) + 0.8 * fbm(n3, x * 0.0055, z * 0.0055, 2);
  // Lower by the river: the floodplain.
  const side = riverSide(x, z), hw = riverHalf(z), e = Math.abs(side) - hw;
  h -= 2.6 * (1 - smoothstep(40, 520, e));
  // Far from Vraja the land rolls up into hills, which close the view.
  const r = Math.hypot(x, z);
  if (r > 2500) {
    const t = smoothstep(2500, 4300, r) * (1 - remoteCalm(x, z));
    const ridge = 1 - Math.abs(n4(x * 0.0007, z * 0.0007));
    h += t * (8 + 46 * ridge * ridge + 10 * fbm(n3, x * 0.003, z * 0.003, 3));
  }
  // The low hills on the north-west.
  for (const H of HILLS) {
    const d = Math.hypot(x - H.x, z - H.z);
    if (d < H.r * 1.6) {
      const th = Math.atan2(z - H.z, x - H.x);
      const dd = d * (1 - smoothstep(20, H.r, d) * (0.18 * Math.cos(3 * th + H.x) + 0.25 * fbm(n2, x * 0.006, z * 0.006, 2)));
      h += cone(dd, H.r * 1.4, H.h, 1.5);
    }
  }
  // Tālavana stands on a low sandy rise; the deep forest in a hollow.
  h += 1.6 * cone(Math.hypot(x - TALAVANA.x, z - TALAVANA.z), TALAVANA.r * 1.8, 1, 1.2);
  h -= 1.2 * cone(Math.hypot(x - FOREST.x, z - FOREST.z), FOREST.r * 1.6, 1, 1.4);
  // Under Govardhana the ground is the plain's, with the rock showing through
  // (the hill itself is a thing apart: it can be lifted, hill.js).
  {
    const c = Math.cos(GOVARDHANA.yaw), s = Math.sin(GOVARDHANA.yaw), dx = x - GOVARDHANA.x, dz = z - GOVARDHANA.z;
    const u = (dx * c + dz * s) / (GOVARDHANA.wid * 0.5), v = (dx * s - dz * c) / (GOVARDHANA.len * 0.5);
    const q = Math.hypot(u, v);
    if (q < 1.4) h += 1.1 * (1 - smoothstep(0.6, 1.4, q)) * (0.6 + 0.4 * fbm(n4, x * 0.05, z * 0.05, 2));
  }
  // Mathurā stands on its own mound.
  {
    const m = Math.max(Math.abs(x - MATHURA.x) - MATHURA.w / 2, Math.abs(z - MATHURA.z) - MATHURA.d / 2);
    if (m < 90) h = lerp(MATHURA.y, h, smoothstep(4, 90, m));
  }
  // Level pads for what is built.
  for (const p of PADS) {
    const d = Math.hypot(x - p.x, z - p.z);
    if (d > p.r + p.edge) continue;
    const w = 1 - smoothstep(p.r, p.r + p.edge, d);
    const target = p.y + (p.kind === 'village' ? 0.10 * n3(x * 0.08, z * 0.08) : p.kind === 'sand' ? 0.12 * n3(x * 0.05, z * 0.05) : 0);
    h = lerp(h, target, w);
  }
  h = river(x, z, h, side, hw, e);
  h = remote(x, z, h);
  return h;
}

/** 1 where a remote set needs its ground left calm. */
function remoteCalm(x, z) {
  let k = 0;
  for (const S of [KURUKSHETRA, BATTLEFIELD, CAVE, HALL]) k = Math.max(k, 1 - smoothstep(S.r * 1.6, S.r * 3.2, Math.hypot(x - S.x, z - S.z)));
  return k;
}

/** Sand on this bank here: how wide the bar is (0: none). */
function sandAt(z, side) {
  let w = 0;
  for (const [zc, s, len, wid] of SANDS) {
    if (s !== side) continue;
    const d = Math.abs(z - zc);
    if (d < len * 0.5 + 60) w = Math.max(w, wid * (1 - smoothstep(len * 0.25, len * 0.5 + 60, d)));
  }
  return w;
}

/** The Yamunā's channel, its banks and sands, and Kāliya's pool. */
function river(x, z, h, side, hw, e) {
  if (e < 260) {
    const s = side >= 0 ? 1 : -1;
    const sand = sandAt(z, s);
    const wob = 2.2 * n2(x * 0.02, z * 0.02);
    const ee = e + wob;
    let g;
    if (ee < 0) {
      // The bed: shelving off the bank, deepest in the middle of the stream.
      g = -0.45 - 4.6 * smoothstep(0, hw * 0.8, -ee) + 0.5 * n3(x * 0.03, z * 0.03);
      // Shallow over the bars.
      if (sand > 0) g = lerp(g, Math.max(g, -0.9), smoothstep(-hw * 0.5, 0, ee) * smoothstep(0, 30, sand));
    } else if (sand > 2 && ee < sand + 16) {
      // A bar of fine sand: barely above the water, ribbed by the wind, then a low bank.
      const t = smoothstep(0, sand, ee);
      const bar = 0.12 + 1.35 * Math.pow(t, 1.3) + 0.12 * n4(x * 0.11, z * 0.04) * t;
      g = ee < sand ? bar : lerp(1.47, h, smoothstep(sand, sand + 16, ee));
      g = Math.min(g, h);
    } else {
      // An earthen bank, steep where the stream cuts it.
      const bw = 9 + 5 * (0.5 + 0.5 * n3(x * 0.01, z * 0.01));
      const t = smoothstep(0, bw, ee);
      g = lerp(-0.35, h, Math.pow(t, 0.75));
    }
    if (e < 0 || g < h) h = g;
  }
  // Kāliya's pool: a broad, deep bend of the river, its banks cut steep
  // (earth falling sheer to the water), its far side open to the stream.
  const dk = kaliyaDist(x, z);
  if (dk < KALIYA.r + 40) {
    // The bank runs true under the kadamba, so its limb hangs over deep water.
    const K = PLACES.kaliya?.origin, calm = K ? smoothstep(8, 40, Math.hypot(x - K.x, z - K.z)) : 1;
    const rr = KALIYA.r + calm * (5 * n2(x * 0.03, z * 0.03) + 2 * n3(x * 0.12, z * 0.12));
    if (dk < rr) h = Math.min(h, -0.8 - KALIYA.depth * Math.pow(smoothstep(rr, rr * 0.35, dk), 0.55));
    else {
      // A bluff a little above the plain, then a sheer drop of crumbling earth;
      // none where the pool opens into the stream.
      const lip = h + 1.2 * smoothstep(rr + 40, rr + 6, dk);
      const g = lerp(-0.6, lip, smoothstep(rr, rr + 2.6, dk) ** 0.45);
      h = lerp(Math.min(h, g), g, smoothstep(0, 40, e));
    }
  }
  return h;
}

/** The western sea and Dvārakā's island; the remote sets' own ground. */
function remote(x, z, h) {
  if (x < COAST_X + 600) {
    const coast = COAST_X + 160 * n2(z * 0.0012, 3) + 50 * n3(z * 0.005, 9);
    const t = smoothstep(coast + 300, coast - 700, x);
    h = lerp(h, -18 + 3 * fbm(n2, x * 0.002, z * 0.002, 2), t);
    // Dvārakā's island: a low shelf of land with beaches all round.
    const d = Math.hypot(x - DVARAKA.x, z - DVARAKA.z);
    if (d < DVARAKA.r + 420) {
      const th = Math.atan2(z - DVARAKA.z, x - DVARAKA.x);
      const edge = DVARAKA.r + 40 * Math.cos(3 * th + 1) + 25 * n2(Math.cos(th) * 2, Math.sin(th) * 2);
      const isl = d < edge ? DVARAKA.y + 0.4 * n3(x * 0.04, z * 0.04) * smoothstep(edge, edge - 80, d) : lerp(DVARAKA.y, -14, Math.pow(smoothstep(edge, edge + 300, d), 0.55));
      const beach = d > edge - 40 && d < edge + 60 ? lerp(DVARAKA.y, 0.4, smoothstep(edge - 40, edge + 10, d)) : isl;
      h = Math.max(h, Math.min(isl, beach));
    }
  }
  // Jāmbavān's hill: a craggy knot of rock with a hollow at its heart, open to the south.
  const dc = Math.hypot(x - CAVE.x, z - CAVE.z);
  if (dc < CAVE.r * 2.2) {
    const th = Math.atan2(x - CAVE.x, z - CAVE.z); // 0: south, toward the mouth
    const open = smoothstep(0.32, 0.75, Math.abs(th));
    const crag = 52 * cone(dc, CAVE.r * 1.9, 1, 1.1) * (0.75 + 0.5 * fbm(n2, x * 0.012, z * 0.012, 3));
    const ring = smoothstep(24, 46, dc);
    h = lerp(CAVE.y, Math.max(h, CAVE.y + crag * lerp(0.15, 1, open)), ring);
    if (dc < 24) h = CAVE.y;
  }
  for (const S of [KURUKSHETRA, BATTLEFIELD, HALL]) {
    const d = Math.hypot(x - S.x, z - S.z);
    if (d < S.r * 1.5) h = lerp(S.y + (S === BATTLEFIELD ? 0.6 * fbm(n3, x * 0.03, z * 0.03, 2) : 0.08 * n3(x * 0.1, z * 0.1)), h, smoothstep(S.r * 0.8, S.r * 1.5, d));
  }
  // Kurukṣetra's pond, Syamantapañcaka: dug, round, stepped.
  const kp = Math.hypot(x - KURUKSHETRA.x, z - (KURUKSHETRA.z - 19));
  if (kp < 13) h = Math.min(h, KURUKSHETRA.y - 0.5 - 2.2 * smoothstep(12, 6, kp));
  return h;
}

// Tiles built so far, finest first, so heightAt can follow the drawn mesh.
const TILES = [];

/**
 * Height of the rendered ground at (x, z): the triangle of the finest tile
 * that covers the point, interpolated exactly as the GPU draws it. Before any
 * terrain is built, the analytic field.
 */
export function heightAt(x, z) {
  for (const t of TILES) {
    const fx = (x - t.x0) / t.step, fz = (z - t.z0) / t.step;
    const i = Math.floor(fx), j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= t.seg || j >= t.seg) continue;
    if (t.skip && t.skip(t.x0 + (i + 0.5) * t.step, t.z0 + (j + 0.5) * t.step)) continue;
    const u = fx - i, v = fz - j, n = t.seg + 1, hs = t.hs;
    const a = j * n + i, b = a + 1, d = a + n, e = d + 1;
    // Quads are split along b-d: triangles (a, d, b) and (b, d, e).
    if (u + v <= 1) return hs[a] + (hs[b] - hs[a]) * u + (hs[d] - hs[a]) * v;
    return hs[e] + (hs[d] - hs[e]) * (1 - u) + (hs[b] - hs[e]) * (1 - v);
  }
  return fieldAt(x, z);
}

/** Smooth surface normal by central differences of the analytic field. */
export function normalAt(x, z, out = new THREE.Vector3()) {
  const e = 1.5;
  const hx = fieldAt(x + e, z) - fieldAt(x - e, z);
  const hz = fieldAt(x, z + e) - fieldAt(x, z - e);
  return out.set(-hx, 2 * e, -hz).normalize();
}

/** The lowest and highest ground on a ring of radius r about (x, z). */
export function groundRing(x, z, r, out = {}) {
  out.lo = out.hi = heightAt(x, z);
  for (let i = 0; i < 8; i++) {
    const h = heightAt(x + Math.cos(i * Math.PI / 4) * r, z + Math.sin(i * Math.PI / 4) * r);
    if (h < out.lo) out.lo = h;
    if (h > out.hi) out.hi = h;
  }
  return out;
}

/** How far a point is inside a place's pad, 0..1 (1: on the built ground). */
function padAt(x, z, kind) {
  let k = 0;
  for (const p of PADS) {
    if (kind && p.kind !== kind) continue;
    const d = Math.hypot(x - p.x, z - p.z);
    if (d < p.r + p.edge) k = Math.max(k, 1 - smoothstep(p.r * 0.7, p.r + p.edge * 0.4, d));
  }
  return k;
}

/** Paved: Mathurā's streets and squares, the ghāṭ's top, the remote courts. */
/** (Paving is planned in paving.js, before the land is built; this is a no-op kept for callers.) */
export function pave() {}
function pavedAt(x, z) {
  for (const [px, pz, hw, hd, c, s] of PAVING) {
    const dx = x - px, dz = z - pz;
    if (Math.abs(dx * c - dz * s) < hw && Math.abs(dx * s + dz * c) < hd) return 1;
  }
  return 0;
}

const W = { sky: 1, wet: 0 };
const T = { r: 1, g: 1, b: 1 };
const mixT = (r, g, b, k) => { T.r += (r - T.r) * k; T.g += (g - T.g) * k; T.b += (b - T.b) * k; };

/**
 * What covers the ground at a corner of the mesh. col: a tint and, last, how
 * far it is paved; lay: rock, earth (trodden ground), sand (the rest is grass)
 * and open sky.
 */
function cover(x, z, h, grad, col, lay, k) {
  weatherAt(x, z, W);
  const v = fbm(n2, x * 0.02, z * 0.02, 2) * 0.5 + 0.5;
  const paved = pavedAt(x, z);
  let rock = 0, earth = 0, sand = 0;
  T.r = T.g = T.b = 1;
  const e = Math.abs(riverSide(x, z)) - riverHalf(z);
  // Rock where it is steep, and on the crags and the stony ground under Govardhana.
  rock = smoothstep(0.78, 1.05, grad + (v - 0.5) * 0.3);
  const crest = smoothstep(0.82, 0.97, W.sky) * smoothstep(0.25, 0.10, W.wet) * smoothstep(14, 30, h);
  rock = Math.max(rock, crest * smoothstep(0.58, 0.74, fbm(n2, x * 0.045 + 7.1, z * 0.045 - 3.3, 3) * 0.5 + 0.5) * 0.8);
  {
    const c = Math.cos(GOVARDHANA.yaw), s = Math.sin(GOVARDHANA.yaw), dx = x - GOVARDHANA.x, dz = z - GOVARDHANA.z;
    const q = Math.hypot((dx * c + dz * s) / (GOVARDHANA.wid * 0.5), (dx * s - dz * c) / (GOVARDHANA.len * 0.5));
    if (q < 1.3) rock = Math.max(rock, (1 - smoothstep(0.5, 1.3, q)) * smoothstep(0.35, 0.7, fbm(n4, x * 0.04, z * 0.04, 3) * 0.5 + 0.6));
  }
  // Sand by the water, on the bars, and in Tālavana's dry soil.
  sand = smoothstep(2.6, 0.9, h + (v - 0.5) * 1.4) * smoothstep(90, 20, e);
  sand = Math.max(sand, smoothstep(3.0, 1.6, h + (v - 0.5)) * smoothstep(140, 40, e));
  sand = Math.max(sand, padAt(x, z, 'sand') * 0.95);
  sand = Math.max(sand, smoothstep(TALAVANA.r * 1.3, TALAVANA.r * 0.4, Math.hypot(x - TALAVANA.x, z - TALAVANA.z)) * smoothstep(0.35, 0.7, v) * 0.55);
  if (x < COAST_X - 200 || Math.hypot(x - DVARAKA.x, z - DVARAKA.z) < DVARAKA.r + 200) sand = Math.max(sand, smoothstep(3.4, 1.2, h + (v - 0.5)));
  // Earth trodden bare: the village grounds, the lanes, the yards.
  const path = pathAt(x, z);
  earth = Math.max(path, padAt(x, z, 'village') * smoothstep(0.30, 0.62, v * 0.7 + 0.3 * n3(x * 0.15, z * 0.15) + 0.25));
  earth = Math.max(earth, padAt(x, z, 'ghat') * 0.6);
  for (const S of [KURUKSHETRA, BATTLEFIELD]) {
    const d = Math.hypot(x - S.x, z - S.z);
    if (d < S.r * 1.3) earth = Math.max(earth, (1 - smoothstep(S.r * 0.5, S.r * 1.3, d)) * smoothstep(0.3, 0.7, v + (S === BATTLEFIELD ? 0.35 : 0)));
  }
  if (Math.hypot(x - CAVE.x, z - CAVE.z) < 30) earth = 1;
  // Round Kāliya's water the poison has burnt the grass to straw and bare earth.
  const blight = smoothstep(KALIYA.r + 55, KALIYA.r + 6, kaliyaDist(x, z));
  if (blight > 0) {
    earth = Math.max(earth, blight * smoothstep(0.35, 0.7, v + 0.25 * n3(x * 0.2, z * 0.2)) * 0.7);
    sand = Math.max(sand, blight * 0.35);
  }
  // Inside the cities the ground is trodden dust between the paving.
  const inM = Math.max(Math.abs(x - MATHURA.x) - MATHURA.w / 2, Math.abs(z - MATHURA.z) - MATHURA.d / 2);
  if (inM < 6) earth = Math.max(earth, smoothstep(6, -4, inM) * (0.75 + 0.25 * v));
  const dD = Math.hypot(x - DVARAKA.x, z - DVARAKA.z);
  if (dD < DVARAKA_WALL + 30) earth = Math.max(earth, smoothstep(DVARAKA_WALL + 30, DVARAKA_WALL, dD) * (0.6 + 0.3 * v));
  earth *= 1 - rock;
  sand *= 1 - rock * 0.8;
  earth *= 1 - sand * 0.7;
  // Greener where the water gathers and by the river, sere on the dry backs.
  mixT(0.82, 1.04, 0.80, smoothstep(0.14, 0.42, W.wet) * 0.7);
  mixT(0.86, 1.06, 0.82, smoothstep(160, 30, e) * 0.5);
  mixT(1.10, 1.00, 0.80, smoothstep(0.30, 0.10, W.wet) * 0.45 * smoothstep(9, 16, h));
  mixT(1.12, 1.02, 0.78, smoothstep(TALAVANA.r * 1.6, TALAVANA.r * 0.6, Math.hypot(x - TALAVANA.x, z - TALAVANA.z)) * 0.5);
  mixT(1.08, 0.96, 0.82, Math.max(0, Math.hypot(x - BATTLEFIELD.x, z - BATTLEFIELD.z) < BATTLEFIELD.r * 1.4 ? 0.7 : 0));
  if (blight > 0) mixT(1.02, 0.98, 0.84, blight * 0.9);
  // Red-grey rock of Govardhana's kind.
  if (rock > 0.05) mixT(1.16, 0.96, 0.86, 0.5);
  // The forest floor is dark and damp.
  const fo = 1 - smoothstep(FOREST.r * 0.4, FOREST.r * 1.2, Math.hypot(x - FOREST.x, z - FOREST.z));
  if (fo > 0) { mixT(0.78, 0.92, 0.74, fo * 0.6); W.sky *= 1 - fo * 0.35; }
  // The rāsa sands: fine and white, to shine under the moon.
  const rs = padAt(x, z, 'sand');
  if (rs > 0) { mixT(1.5, 1.48, 1.5, rs * 0.92); earth *= 1 - rs; sand = Math.max(sand, rs); }
  const u = (n) => clamp(Math.round(n * 255), 0, 255);
  // Tints run to 1.5, so they are stored at two thirds.
  col[k * 4] = u(T.r / 1.5); col[k * 4 + 1] = u(T.g / 1.5); col[k * 4 + 2] = u(T.b / 1.5); col[k * 4 + 3] = paved * 255;
  lay[k * 4] = u(rock); lay[k * 4 + 1] = u(earth); lay[k * 4 + 2] = u(sand); lay[k * 4 + 3] = u(W.sky);
}

const one = new Uint8Array(4), two = new Uint8Array(4), L = {};
/** What covers the ground at (x, z), for whatever is to grow there. */
export function landAt(x, z) {
  const e = 2, gx = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e), gz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
  cover(x, z, heightAt(x, z), Math.hypot(gx, gz), one, two, 0);
  L.r = T.r; L.g = T.g; L.b = T.b; L.paved = one[3];
  L.rock = two[0] / 255; L.scree = two[1] / 255; L.earth = L.scree; L.sand = two[2] / 255;
  L.sky = W.sky; L.damp = smoothstep(0.14, 0.42, W.wet);
  L.drift = n2(x * 0.09, z * 0.09) * 0.5 + 0.5;
  L.garden = padAt(x, z, 'village') > 0.5;
  return L;
}

/**
 * Build a terrain tile as a mesh with vertex colours and a skirt along its
 * edges so neighbouring tiles of different density never show a crack.
 * `skip(x, z)` lets a coarse tile leave a hole where a fine one sits.
 */
function buildTile(cx, cz, size, seg, mat, skip, outer = 0) {
  const step = size / seg, w = seg + 1, nv = w * w;
  const x0 = cx - size / 2, z0 = cz - size / 2;
  const hs = new Float32Array(nv);
  for (let j = 0; j <= seg; j++) for (let i = 0; i <= seg; i++) hs[j * w + i] = fieldAt(x0 + i * step, z0 + j * step);
  // Set into a coarser tile, its edge runs as straight as that one's does: the
  // two meet with no gap between them.
  if (outer) for (let e = 0; e <= seg; e++) {
    const f = Math.min(Math.floor((e * step) / outer + 1e-6), Math.round(size / outer) - 1), t = (e * step) / outer - f;
    const on = (at) => at(f * outer) * (1 - t) + at((f + 1) * outer) * t;
    hs[e] = on((d) => fieldAt(x0 + d, z0)); hs[seg * w + e] = on((d) => fieldAt(x0 + d, z0 + size));
    hs[e * w] = on((d) => fieldAt(x0, z0 + d)); hs[e * w + seg] = on((d) => fieldAt(x0 + size, z0 + d));
  }
  // The edge, once more, hung below: a skirt over any crack.
  const ring = [];
  for (let i = 0; i <= seg; i++) ring.push(i);
  for (let j = 1; j <= seg; j++) ring.push(j * w + seg);
  for (let i = seg - 1; i >= 0; i--) ring.push(seg * w + i);
  for (let j = seg - 1; j >= 0; j--) ring.push(j * w);
  const all = nv + ring.length;
  const pos = new Float32Array(all * 3), nor = new Int8Array(all * 4), col = new Uint8Array(all * 4), lay = new Uint8Array(all * 4);
  for (let j = 0; j <= seg; j++) for (let i = 0; i <= seg; i++) {
    const k = j * w + i, x = x0 + i * step, z = z0 + j * step;
    pos[k * 3] = x; pos[k * 3 + 1] = hs[k]; pos[k * 3 + 2] = z;
    const i0 = Math.max(0, i - 1), i1 = Math.min(seg, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(seg, j + 1);
    const gx = (hs[j * w + i1] - hs[j * w + i0]) / ((i1 - i0) * step), gz = (hs[j1 * w + i] - hs[j0 * w + i]) / ((j1 - j0) * step);
    const l = 127 / Math.hypot(gx, 1, gz);
    nor[k * 4] = -gx * l; nor[k * 4 + 1] = l; nor[k * 4 + 2] = -gz * l;
    cover(x, z, hs[k], Math.hypot(gx, gz), col, lay, k);
  }
  ring.forEach((k, s) => {
    const t = nv + s;
    pos[t * 3] = pos[k * 3]; pos[t * 3 + 1] = pos[k * 3 + 1] - 25; pos[t * 3 + 2] = pos[k * 3 + 2];
    for (let c = 0; c < 4; c++) { nor[t * 4 + c] = nor[k * 4 + c]; col[t * 4 + c] = col[k * 4 + c]; lay[t * 4 + c] = lay[k * 4 + c]; }
  });
  const A = {
    position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 4, true),
    color: new THREE.BufferAttribute(col, 4, true), land: new THREE.BufferAttribute(lay, 4, true),
  };
  // Drawn in squares, so that what is out of view costs nothing.
  const group = new THREE.Group();
  const add = (idx, lo, hi, X0, Z0, X1, Z1) => {
    if (!idx.length) return;
    const g = new THREE.BufferGeometry();
    for (const [n, a] of Object.entries(A)) g.setAttribute(n, a);
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
    const c = new THREE.Vector3((X0 + X1) / 2, (lo + hi) / 2, (Z0 + Z1) / 2);
    g.boundingSphere = new THREE.Sphere(c, Math.hypot(X1 - X0, hi - lo, Z1 - Z0) / 2 + 1);
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = m.castShadow = true;
    m.layers.enable(FAR);
    m.matrixAutoUpdate = false;
    group.add(m);
  };
  const cells = Math.max(1, Math.round(size / 240)), n = Math.ceil(seg / cells);
  for (let J = 0; J < seg; J += n) for (let I = 0; I < seg; I += n) {
    const idx = [], i1 = Math.min(seg, I + n), j1 = Math.min(seg, J + n);
    let lo = Infinity, hi = -Infinity;
    for (let j = J; j < j1; j++) for (let i = I; i < i1; i++) {
      const a = j * w + i, b = a + 1, d = a + w, e = d + 1;
      if (skip && skip(x0 + (i + 0.5) * step, z0 + (j + 0.5) * step)) continue;
      // Leave out what lies in deep water: the water hides it anyway.
      if (hs[a] < -14 && hs[b] < -14 && hs[d] < -14 && hs[e] < -14) continue;
      idx.push(a, d, b, b, d, e);
      lo = Math.min(lo, hs[a], hs[b], hs[d], hs[e]); hi = Math.max(hi, hs[a], hs[b], hs[d], hs[e]);
    }
    add(idx, lo, hi, x0 + I * step, z0 + J * step, x0 + i1 * step, z0 + j1 * step);
  }
  const skirt = [];
  for (let s = 0; s < ring.length - 1; s++) {
    const a = ring[s], b = ring[s + 1], a2 = nv + s, b2 = a2 + 1;
    if (hs[a] < -14 && hs[b] < -14) continue;
    skirt.push(a, b, a2, b, b2, a2, a, a2, b, b, a2, b2);
  }
  add(skirt, -60, 60, x0, z0, x0 + size, z0 + size);
  TILES.push({ x0, z0, step, seg, hs, skip });
  TILES.sort((p, q) => p.step - q.step);
  return group;
}

/** The squares that are laid finer than the plain: every place, the river's
 * worked banks, Mathurā, the remote sets. { cx, cz, size, step }. */
export function fineTiles() {
  const out = [];
  const near = (p, size, step) => out.push({ cx: p.origin.x, cz: p.origin.z, size, step });
  near(PLACES.vrindavan, 300, 1.5); near(PLACES.gokula, 300, 1.5);
  near(PLACES.yamuna, 150, 1.25); near(PLACES.kaliya, 240, 1.5); near(PLACES.rasa, 170, 1.5); near(PLACES.pasture, 170, 1.75);
  near(PLACES.govardhana, 260, 2); near(PLACES.talavana, 200, 2); near(PLACES.forest, 200, 2);
  out.push({ cx: MATHURA.x, cz: MATHURA.z, size: 460, step: 2 });
  out.push({ cx: DVARAKA.x, cz: DVARAKA.z, size: 1100, step: 4 });
  for (const S of [KURUKSHETRA, BATTLEFIELD, HALL]) out.push({ cx: S.x, cz: S.z, size: 520, step: 3 });
  out.push({ cx: CAVE.x, cz: CAVE.z, size: 420, step: 2.5 });
  return out;
}

export function buildTerrain(quality = 1) {
  TILES.length = 0;
  const mat = painted({ vertexColors: true, roughness: 0.95 }, { surface: 'ground' });
  const group = new THREE.Group();
  const q = quality;
  const inside = (t, x, z) => Math.abs(x - t.cx) < t.size / 2 - 1e-3 && Math.abs(z - t.cz) < t.size / 2 - 1e-3;
  // Each finer tile ends on the lines of the one it is set into.
  const snap = (t, X0, Z0, step) => {
    const a = Math.floor((t.cx - t.size / 2 - X0) / step), b = Math.floor((t.cz - t.size / 2 - Z0) / step);
    const n = Math.max(Math.ceil((t.cx + t.size / 2 - X0) / step) - a, Math.ceil((t.cz + t.size / 2 - Z0) / step) - b);
    t.size = n * step; t.cx = X0 + a * step + t.size / 2; t.cz = Z0 + b * step + t.size / 2;
  };
  const wide = Math.round(400 * q), G = EARTH.size / wide;
  const vraja = { cx: WORLD.cx, cz: WORLD.cz, size: WORLD.size };
  snap(vraja, EARTH.cx - EARTH.size / 2, EARTH.cz - EARTH.size / 2, G);
  const vs = Math.round((vraja.size / 7) * Math.max(q, 0.55)), V = vraja.size / vs;
  const fine = fineTiles();
  const inVraja = fine.filter((t) => inside(vraja, t.cx, t.cz));
  const remote = fine.filter((t) => !inside(vraja, t.cx, t.cz));
  for (const t of inVraja) snap(t, vraja.cx - vraja.size / 2, vraja.cz - vraja.size / 2, V);
  for (const t of remote) snap(t, EARTH.cx - EARTH.size / 2, EARTH.cz - EARTH.size / 2, G);
  // Fine tiles may not overlap: the later of two overlapping ones gives way.
  const kept = [];
  for (const t of inVraja) if (!kept.some((k) => Math.abs(k.cx - t.cx) < (k.size + t.size) / 2 && Math.abs(k.cz - t.cz) < (k.size + t.size) / 2)) kept.push(t);
  group.add(buildTile(EARTH.cx, EARTH.cz, EARTH.size, wide, mat, (x, z) => inside(vraja, x, z) || remote.some((t) => inside(t, x, z))));
  for (const t of remote) group.add(buildTile(t.cx, t.cz, t.size, Math.round((t.size / t.step) * Math.max(q, 0.6)), mat, null, G));
  group.add(buildTile(vraja.cx, vraja.cz, vraja.size, vs, mat, (x, z) => kept.some((t) => inside(t, x, z)), G));
  for (const t of kept) group.add(buildTile(t.cx, t.cz, t.size, Math.round((t.size / t.step) * Math.max(q, 0.6)), mat, null, V));
  return group;
}
