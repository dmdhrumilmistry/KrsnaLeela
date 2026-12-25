// Govardhana: a long, low hill of red-grey rock, a thing apart from the land
// round it, because Kṛṣṇa lifts it on one finger and holds it up for seven
// days. Its object stands on a pivot at the middle of its foot; the trees,
// rocks and caves on it are its children. While it stands on the plain it is
// solid; lifted, its solids are switched off (the director moves the object).
//
// The rock is a heightfield over an oval foot, eroded by scripts/land.mjs
// when the baked region 'hill' is there (else plain noise), with a skirt that
// runs into the ground and, under it all, a rough underside of torn earth
// and roots that only shows when it is lifted.

import * as THREE from 'three';
import { makeNoise2, fbm, smoothstep, clamp, rng } from '../core/math.js';
import { GOVARDHANA } from './layout.js';
import { landRegions } from './terrain.js';
import { meshSolid } from './solid.js';
import { painted } from '../render/paint.js';
import { plantTrees, scatterRocks } from './nature.js';
import { FAR } from '../render/farshade.js';

import { footAt, hillShape } from './hillshape.js';

export { footAt, hillShape };
const n1 = makeNoise2(71), n2 = makeNoise2(83), n3 = makeNoise2(97);
const { len: LEN, wid: WID, h: H } = GOVARDHANA;

/** The hill's height above its foot, eroded where the baked region has it. */
function hillAt(u, v) {
  const r = landRegions.hill;
  if (r) {
    const fu = (u - r.x0) / r.step, fv = (v - r.z0) / r.step;
    if (fu >= 0 && fv >= 0 && fu < r.n - 1 && fv < r.n - 1) {
      const i = Math.floor(fu), j = Math.floor(fv), a = fu - i, b = fv - j, k = j * r.n + i, A = r.h;
      const s = (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + r.n] * (1 - a) + A[k + r.n + 1] * a) * b;
      return r.lo + (s / 65535) * (r.hi - r.lo);
    }
  }
  return hillShape(u, v);
}

/**
 * Build the hill. y0: the level of the plain it stands on. Returns
 * { object, rest, base, foot, topAt(x, z), solid(on), solids, under, bare(x, z), spots }.
 */
export function buildHill(mats, collider, y0, quality = 1) {
  const R = rng(5150);
  const object = new THREE.Group();
  object.name = 'govardhana';
  object.position.set(GOVARDHANA.x, y0, GOVARDHANA.z);
  object.rotation.y = -GOVARDHANA.yaw; // local -z (north) turned east by yaw
  object.updateMatrixWorld(true);

  // -- the rock: a grid over the foot, skirted into the ground --
  const step = clamp(2.4 / Math.max(quality, 0.5), 2, 4.8);
  const nu = Math.ceil((WID * 1.5) / step), nv = Math.ceil((LEN * 1.18) / step);
  const u0 = -nu * step / 2, v0 = -nv * step / 2, w = nu + 1;
  const hs = new Float32Array((nu + 1) * (nv + 1));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) hs[j * w + i] = hillAt(u0 + i * step, v0 + j * step);
  const pos = [], nor = [], col = [], lay = [], idx = [], solidIdx = [];
  const vid = new Int32Array(hs.length).fill(-1);
  const vert = (i, j) => {
    const k = j * w + i;
    if (vid[k] >= 0) return vid[k];
    const u = u0 + i * step, v = v0 + j * step, h = hs[k];
    const i0 = Math.max(0, i - 1), i1 = Math.min(nu, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(nv, j + 1);
    const gx = (hs[j * w + i1] - hs[j * w + i0]) / ((i1 - i0) * step), gz = (hs[j1 * w + i] - hs[j0 * w + i]) / ((j1 - j0) * step);
    const l = Math.hypot(gx, 1, gz), slope = Math.hypot(gx, gz);
    vid[k] = pos.length / 3;
    pos.push(u, h, v);
    nor.push(-gx / l * 127, 1 / l * 127, -gz / l * 127, 0);
    // Rock where it is steep or high; thin grass and scrub in the hollows.
    const n = fbm(n1, u * 0.05, v * 0.05, 3) * 0.5 + 0.5;
    const rock = clamp(smoothstep(0.45, 0.9, slope + (n - 0.5) * 0.5) + smoothstep(H * 0.7, H * 1.1, h) * 0.6 + 0.25 * smoothstep(0.55, 0.75, n), 0, 1);
    const earth = (1 - rock) * smoothstep(0.5, 0.2, n) * 0.6;
    const t = 0.9 + 0.2 * n;
    col.push(Math.round(255 * t * 1.10 / 1.5), Math.round(255 * t * 0.98 / 1.5), Math.round(255 * t * 0.86 / 1.5), 0);
    lay.push(Math.round(rock * 255), Math.round(earth * 255), 0, Math.round(255 * (0.75 + 0.25 * smoothstep(0, H, h))));
    return vid[k];
  };
  const inside = (i, j) => hs[j * w + i] > -1.9;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    if (!(inside(i, j) || inside(i + 1, j) || inside(i, j + 1) || inside(i + 1, j + 1))) continue;
    const a = vert(i, j), b = vert(i + 1, j), d = vert(i, j + 1), e = vert(i + 1, j + 1);
    idx.push(a, d, b, b, d, e);
  }
  // The underside: a shallow dome of torn earth, rock and roots below the foot.
  const under = [];
  const ring = 72, rings = 7;
  const footR = (th) => {
    // Walk out along th to where the rock ends.
    let lo = 0, hi = LEN;
    for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2; (footAt(Math.cos(th) * m, Math.sin(th) * m) < 1.06 ? (lo = m) : (hi = m)); }
    return lo;
  };
  const base = pos.length / 3;
  const DEEP = 9;
  for (let r = 0; r <= rings; r++) for (let s = 0; s < ring; s++) {
    const th = (s / ring) * Math.PI * 2, k = 1 - r / rings, R0 = footR(th) * k;
    const u = Math.cos(th) * R0, v = Math.sin(th) * R0;
    const y = -2 - DEEP * Math.sqrt(1 - k * k) * (0.85 + 0.3 * n2(u * 0.04, v * 0.04)) - 1.2 * n3(u * 0.2, v * 0.2) * (1 - k);
    pos.push(u, y, v);
    nor.push(0, -127, 0, 0);
    col.push(Math.round(255 * 0.62 / 1.5), Math.round(255 * 0.50 / 1.5), Math.round(255 * 0.40 / 1.5), 0);
    lay.push(90, 200, 0, 40);
    under.push(y);
  }
  for (let r = 0; r < rings; r++) for (let s = 0; s < ring; s++) {
    const a = base + r * ring + s, b = base + r * ring + ((s + 1) % ring), c = a + ring, d = b + ring;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(nor), 4, true));
  g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(col), 4, true));
  g.setAttribute('land', new THREE.BufferAttribute(new Uint8Array(lay), 4, true));
  g.setIndex(idx);
  g.computeBoundingSphere();
  const mat = painted({ vertexColors: true, roughness: 0.95 }, { surface: 'ground' });
  const rock = new THREE.Mesh(g, mat);
  rock.castShadow = rock.receiveShadow = true;
  rock.layers.enable(FAR);
  object.add(rock);
  for (let i = 0; i < idx.length; i++) solidIdx.push(idx[i]);

  // -- what stands on it: scrub trees, boulders, two caves and a spring --
  const topLocal = (u, v) => hillAt(u, v);
  const trees = [], rocks = [];
  for (let t = 0; t < 900 && trees.length < 150; t++) {
    const u = (R() - 0.5) * WID * 1.3, v = (R() - 0.5) * LEN * 1.1;
    if (footAt(u, v) > 0.9) continue;
    const h = topLocal(u, v), gx = topLocal(u + 2, v) - topLocal(u - 2, v), gz = topLocal(u, v + 2) - topLocal(u, v - 2);
    if (Math.hypot(gx, gz) / 4 > 0.55) continue;
    if (fbm(n2, u * 0.02 + 9, v * 0.02, 2) < -0.1 && R() < 0.7) continue;
    const r = R();
    trees.push({ type: r < 0.4 ? 'neem' : r < 0.7 ? 'kadamba' : r < 0.85 ? 'tamala' : 'banyan', x: u, y: h - 0.15, z: v, s: 0.55 + R() * 0.45, yaw: R() * 6.28 });
  }
  for (let t = 0; t < 500 && rocks.length < 160; t++) {
    const u = (R() - 0.5) * WID * 1.3, v = (R() - 0.5) * LEN * 1.15;
    const q = footAt(u, v);
    if (q > 1.02) continue;
    const s = 0.8 + R() * R() * 4.5;
    rocks.push({ x: u, y: topLocal(u, v) + s * 0.25, z: v, s, yaw: R() * 6 });
  }
  // Trees and rocks are planted in the hill's own frame, with solids of their
  // own that go off when it is lifted.
  const own = new (collider.constructor)();
  const forest = plantTrees(trees, mats, own, []);
  object.add(forest);
  const boulders = scatterRocks(rocks, mats.rock, own);
  object.add(boulders);

  // -- solids: the rock itself, and its trees and boulders, moved into the world --
  const set = { off: false };
  const solids = [];
  const M = object.matrixWorld, yaw = -GOVARDHANA.yaw;
  const S = meshSolid(pos, solidIdx);
  const o = new THREE.Vector3().setFromMatrixPosition(M);
  solids.push(collider.addMesh(S, o.x, o.y, o.z, 1, 1, 1, yaw, 'hill'));
  const p = new THREE.Vector3();
  for (const b of own.boxes) {
    p.set(b.shape === 3 ? b.x : b.cx, b.shape === 3 ? b.y : b.cy, b.shape === 3 ? b.z : b.cz).applyMatrix4(M);
    let nb;
    if (b.shape === 3) nb = collider.addMesh(b.solid, p.x, p.y, p.z, b.sx, b.sy, b.sz, b.yaw + yaw, b.tag);
    else if (b.shape === 2) nb = collider.addDome(p.x, p.y - b.hy, p.z, b.hx, b.h, b.tag, b.hz, b.yaw + yaw);
    else if (b.shape === 1) nb = collider.addCylinder(p.x, p.y, p.z, b.r, b.hy, b.tag);
    else nb = collider.add(p.x, p.y, p.z, b.hx, b.hy, b.hz, b.yaw + yaw, b.tag);
    if (b.tree) nb.tree = b.tree; // (in the hill's frame; a climber only reads its girth)
    solids.push(nb);
  }
  for (const b of solids) b.set = set;

  const toWorld = (u, y, v) => new THREE.Vector3(u, y, v).applyMatrix4(M);
  const toLocal = new THREE.Matrix4().copy(M).invert();
  const _l = new THREE.Vector3();
  return {
    object,
    /** Where it stands on the plain: put it back with object.position/quaternion.copy(...). */
    rest: { position: object.position.clone(), quaternion: object.quaternion.clone(), scale: 1 },
    /** Its foot: centre (world), half length, half width, height of the crest, its yaw. */
    base: { x: GOVARDHANA.x, y: y0, z: GOVARDHANA.z, len: LEN, wid: WID, h: H, yaw: GOVARDHANA.yaw },
    /** How far its underside hangs below the pivot (local y, negative): to rest it on a hand. */
    under: Math.min(...under),
    /** The top of the rock at world (x, z), at rest (-Infinity off it). */
    topAt(x, z) {
      _l.set(x, 0, z).applyMatrix4(toLocal);
      if (footAt(_l.x, _l.z) > 1.05) return -Infinity;
      return y0 + topLocal(_l.x, _l.z);
    },
    /** Whether (x, z) is under its foot (where nothing else should stand). */
    covers(x, z, pad = 0) {
      _l.set(x, 0, z).applyMatrix4(toLocal);
      return footAt(_l.x, _l.z) < 1.05 + pad / (WID / 2);
    },
    /** Solid on the plain (true) or not (lifted). */
    solid(on) { set.off = !on; },
    get lifted() { return set.off; },
    solids,
    toWorld,
    update(cam) {
      _l.copy(cam).applyMatrix4(object.matrixWorld.clone().invert());
      forest.update(_l);
      boulders.update?.(_l);
    },
  };
}
