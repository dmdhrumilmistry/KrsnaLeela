// The animals of Vraja that are no part of any scene: cows grazing round the
// villages and out in the pastures, calves near their mothers, peacocks in
// the open land. Each herd keeps to its ground, wanders, grazes and lies
// down; only those near the camera are moved and drawn.

import * as THREE from 'three';
import { Herd } from '../world/creatures.js';
import { ground } from '../core/ground.js';
import { damp, angleDelta } from '../core/math.js';
import { PLACES, toWorld } from '../world/places.js';

const HEIGHT = { cow: 1.45, calf: 0.95, peacock: 1.0, goat: 0.8, deer: 1.2, bird: 0.3, swan: 0.7, elephant: 3 };
const COWS = [0xf4efe6, 0xe9dcc6, 0xb98a5a, 0x8a6a4e, 0xd8d2c8, 0x6e5a4a, 0xfaf6ee];
const MAX = { low: 40, medium: 90, high: 160 };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);

/** Something solid where an animal's body would be. */
function blocked(x, y, z) {
  const C = ground.collider;
  return !!C?.within && (C.within(x, y + 0.7, z) || C.within(x, y + 1.2, z));
}

export class Pastures {
  constructor(scene, world, tier = 'medium') {
    this.scene = scene;
    this.max = MAX[tier] ?? 90;
    this.kinds = new Map();
    this.animals = [];
    let groups = world.herds?.length ? world.herds : null;
    if (!groups) {
      // The stand-in land: cows by every cowshed, and some in the pastures.
      groups = [];
      for (const P of Object.values(PLACES)) {
        const c = P.marks?.cowshed ?? P.marks?.cows ?? P.marks?.herd;
        if (c) { const w = toWorld(P, c.x + 5, 0, c.z + 3); groups.push({ kind: 'cow', x: w.x, z: w.z, n: 5, r: 6, place: P.id }); }
      }
      if (PLACES.pasture) { const o = PLACES.pasture.origin; groups.push({ kind: 'cow', x: o.x + 25, z: o.z - 20, n: 8, r: 16 }); }
    }
    let seed = 7;
    const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const g of groups) {
      const kind = g.kind ?? 'cow';
      if (!this.kind(kind)) continue;
      for (let i = 0; i < (g.n ?? 4); i++) {
        const young = kind === 'cow' && R() < 0.25;
        // On the ground, not on a roof or in a wall: a few tries for an open spot.
        let x = g.x, z = g.z, y = NaN;
        for (let k = 0; k < 8; k++) {
          const a = R() * 6.283, r = Math.sqrt(R()) * (g.r ?? 6);
          x = g.x + Math.cos(a) * r; z = g.z + Math.sin(a) * r;
          y = ground.floor(x, z, ground.heightAt(x, z) + 0.5);
          if (!blocked(x, y, z)) break;
          y = NaN;
        }
        if (!Number.isFinite(y)) continue;
        this.animals.push({
          kind, young, home: { x: g.x, z: g.z, r: g.r ?? 6 }, pos: new THREE.Vector3(x, y, z), yaw: R() * 6.283,
          tint: new THREE.Color(kind === 'cow' ? COWS[Math.floor(R() * COWS.length)] : 0xffffff),
          goal: null, wait: R() * 8, phase: R() * 10, t: R() * 10, neck: 1, lie: g.rest && R() < g.rest * 0.5 ? 1 : 0, moving: false,
        });
      }
    }
  }

  kind(name) {
    if (this.kinds.has(name)) return this.kinds.get(name);
    let k = null;
    try {
      const herd = new Herd(name, this.max);
      herd.mesh.geometry.computeBoundingBox();
      const bb = herd.mesh.geometry.boundingBox;
      this.scene.add(herd.mesh);
      k = { herd, height: Math.max(0.2, bb.max.y - bb.min.y) };
    } catch { k = null; }
    this.kinds.set(name, k);
    return k;
  }

  setTier(t) { this.max = Math.min(MAX[t] ?? 90, this.max); }

  /** shot: the film camera's { pos, look } while a scene is filmed: no stray cow stands before the lens or among the people. */
  update(dt, cam, time, shot = null) {
    for (const k of this.kinds.values()) k?.herd.begin();
    let drawn = 0;
    const sx = shot?.pos.x, sz = shot?.pos.z, lx = shot ? shot.look.x - sx : 0, lz = shot ? shot.look.z - sz : 0, ll = lx * lx + lz * lz;
    for (const a of this.animals) {
      const d2 = (a.pos.x - cam.x) ** 2 + (a.pos.z - cam.z) ** 2;
      if (d2 > 230 * 230 || drawn >= this.max) continue;
      drawn++;
      this.think(a, dt);
      if (shot && ll > 0.01) {
        const t = Math.max(0, Math.min(1.25, ((a.pos.x - sx) * lx + (a.pos.z - sz) * lz) / ll));
        const ex = sx + lx * t - a.pos.x, ez = sz + lz * t - a.pos.z;
        if (ex * ex + ez * ez < (a.kind === 'peacock' ? 1.2 : 2.4) ** 2 || (a.pos.x - shot.look.x) ** 2 + (a.pos.z - shot.look.z) ** 2 < 16) continue;
      }
      const k = this.kinds.get(a.kind);
      const s = (HEIGHT[a.kind] ?? 1.2) / k.height * (a.young ? 1.05 : 1);
      _m.compose(a.pos, _q.setFromAxisAngle(UP, a.yaw), _s.set(s, s, s));
      k.herd.put(_m, _c.copy(a.tint), [a.phase, a.moving ? 1 : 0, a.neck, a.neck * 0.6], [Math.sin(a.t * 0.3) * 0.3 * (1 - a.neck), 0, a.young ? 1 : 0, a.lie], [time + a.t, 0, 0, 0]);
    }
    for (const k of this.kinds.values()) k?.herd.end();
  }

  think(a, dt) {
    a.t += dt;
    if (a.goal) {
      const dx = a.goal.x - a.pos.x, dz = a.goal.z - a.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.3) { a.goal = null; a.moving = false; a.wait = 6 + Math.random() * 16; }
      else {
        const want = Math.atan2(dx, dz);
        a.yaw += angleDelta(a.yaw, want) * Math.min(1, dt * 2.5);
        const v = (a.kind === 'peacock' ? 0.6 : 0.75) * dt;
        // A wall, a plinth or a step higher than a hoof can take turns it back (else, a step at a time, it climbs onto the roofs).
        const nx = a.pos.x + Math.sin(a.yaw) * v, nz = a.pos.z + Math.cos(a.yaw) * v;
        const ax = a.pos.x + Math.sin(a.yaw) * 0.8, az = a.pos.z + Math.cos(a.yaw) * 0.8;
        if ((a.chk = (a.chk ?? 0) - dt) <= 0) { a.chk = 0.3; a.stop = ground.floor(ax, az, a.pos.y + 0.5) - a.pos.y > 0.4 || blocked(ax, a.pos.y, az); }
        if (a.stop) { a.goal = null; a.moving = false; a.stop = false; a.wait = 2 + Math.random() * 6; }
        else {
          a.pos.x = nx; a.pos.z = nz;
          a.phase += v / 1.2;
          a.moving = true;
        }
      }
    } else if ((a.wait -= dt) <= 0) {
      if (a.lie > 0.5 && Math.random() < 0.6) { a.wait = 10 + Math.random() * 20; }
      else {
        const r = Math.sqrt(Math.random()) * a.home.r, t = Math.random() * 6.283;
        a.goal = { x: a.home.x + Math.cos(t) * r, z: a.home.z + Math.sin(t) * r };
      }
    }
    a.lie = damp(a.lie, !a.moving && a.wait > 18 ? 1 : 0, 0.6, dt);
    a.neck = damp(a.neck, a.moving ? 0 : 1, 2, dt);
    a.pos.y = damp(a.pos.y, ground.floor(a.pos.x, a.pos.z, a.pos.y + 0.5), 10, dt);
    void _p;
  }
}
