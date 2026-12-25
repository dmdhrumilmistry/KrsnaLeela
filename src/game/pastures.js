// The animals of Vraja that are no part of any scene: cows grazing round the
// villages and out in the pastures, calves near their mothers, peacocks in
// the open land. Each herd keeps to its ground, wanders, grazes and lies
// down; only those near the camera are moved and drawn.
//
// They move as heavy animals do: they take a few steps to get going and to
// stop, turn in arcs (or pivot on the spot when the way is behind them), keep
// a body's length from one another, step aside from a child who comes too
// close, graze a step at a time with the head down, and stand tilted with
// the slope under their hooves. Their legs swing as far and as fast as their
// pace needs, so the hooves do not slide.

import * as THREE from 'three';
import { Herd } from '../world/creatures.js';
import { ground } from '../core/ground.js';
import { damp, angleDelta, clamp, smoothstep } from '../core/math.js';
import { PLACES, toWorld } from '../world/places.js';

const HEIGHT = { cow: 1.45, calf: 0.95, peacock: 1.0, goat: 0.8, deer: 1.2, bird: 0.3, swan: 0.7, elephant: 3 };
const COWS = [0xf4efe6, 0xe9dcc6, 0xb98a5a, 0x8a6a4e, 0xd8d2c8, 0x6e5a4a, 0xfaf6ee];
const MAX = { low: 40, medium: 90, high: 160 };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
// Body length, in heights, and room each keeps about itself, in metres at its height.
const LONG = { cow: 1.35, peacock: 0.9, goat: 1.1, deer: 1.2, elephant: 1.3 };

const HIPS = new WeakMap();
/** The height of a herd's hips, as a share of its model's height: from the tops of its legs. */
export function hipOf(herd) {
  const g = herd.mesh.geometry;
  if (HIPS.has(g)) return HIPS.get(g);
  const P = g.attributes.position, R = g.attributes.rig;
  let lo = Infinity, hi = -Infinity, top = -Infinity;
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i);
    lo = Math.min(lo, y); hi = Math.max(hi, y);
    const part = Math.round(R?.getX(i) ?? 0);
    if (part >= 1 && part <= 4) top = Math.max(top, y);
  }
  const k = Number.isFinite(top) && hi > lo ? clamp((top - lo) / (hi - lo), 0.25, 0.8) : 0.6;
  HIPS.set(g, k);
  return k;
}

/**
 * How an animal steps at v m/s with its hips `hip` metres up: how far its
 * legs swing (radians, the stride the herd shader takes) and how far one
 * cycle of them carries it. A leg on the ground sweeps back 2 hip sin(swing)
 * while the body goes half a cycle, so the hoof stays where it was put.
 */
export function gaitFor(v, hip, run = 0) {
  const r = Math.sqrt(Math.max(0.05, hip));
  const cycle = hip * (run ? 2.3 + 0.45 * v / r : 1.15 + 0.6 * v / r);
  const swing = Math.asin(Math.min(0.8, cycle / (4 * hip)));
  return { stride: swing * smoothstep(0, 0.25, v), cycle };
}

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
      const home = { x: g.x, z: g.z, r: g.r ?? 6, all: [] };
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
        const a = {
          kind, young, home, pos: new THREE.Vector3(x, y, z), yaw: R() * 6.283,
          tint: new THREE.Color(kind === 'cow' ? COWS[Math.floor(R() * COWS.length)] : 0xffffff),
          goal: null, wait: R() * 8, phase: R() * 10, t: R() * 10, neck: 1, lie: g.rest && R() < g.rest * 0.5 ? 1 : 0, moving: false,
          v: 0, stride: 0, pitch: 0, aside: 0, tall: young ? HEIGHT.calf : HEIGHT[kind] ?? 1.2, look: R() * 2,
        };
        home.all.push(a);
        this.animals.push(a);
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

  /**
   * shot: the film camera's { pos, look } while a scene is filmed: no stray cow stands before the lens or among the people.
   * player: where the player is while they roam (the animals make way), or null.
   */
  update(dt, cam, time, shot = null, player = null) {
    for (const k of this.kinds.values()) k?.herd.begin();
    let drawn = 0;
    const sx = shot?.pos.x, sz = shot?.pos.z, lx = shot ? shot.look.x - sx : 0, lz = shot ? shot.look.z - sz : 0, ll = lx * lx + lz * lz;
    const frame = (this.frame = (this.frame ?? 0) + 1), live = (this.live ??= []);
    live.length = 0;
    for (const a of this.animals) {
      const d2 = (a.pos.x - cam.x) ** 2 + (a.pos.z - cam.z) ** 2;
      if (d2 > 230 * 230 || drawn >= this.max) continue;
      drawn++;
      a.seen = frame;
      a.d2 = d2;
      live.push(a);
    }
    for (const a of live) {
      this.think(a, dt, player, a.d2 < 70 * 70);
      if (shot && ll > 0.01) {
        const t = Math.max(0, Math.min(1.25, ((a.pos.x - sx) * lx + (a.pos.z - sz) * lz) / ll));
        const ex = sx + lx * t - a.pos.x, ez = sz + lz * t - a.pos.z;
        if (ex * ex + ez * ez < (a.kind === 'peacock' ? 1.2 : 2.4) ** 2 || (a.pos.x - shot.look.x) ** 2 + (a.pos.z - shot.look.z) ** 2 < 16) continue;
      }
      const k = this.kinds.get(a.kind);
      const s = a.tall / k.height;
      _m.compose(a.pos, _q.setFromEuler(_e.set(a.pitch, a.yaw, 0, 'YXZ')), _s.set(s, s, s));
      // Grazing: the head pulls at the grass now and then.
      const pull = a.grazing || !a.moving ? Math.pow(0.5 + 0.5 * Math.sin(a.t * 1.7 + a.look), 6) * 0.14 * a.neck : 0;
      k.herd.put(_m, _c.copy(a.tint), [a.phase, a.stride, a.neck, a.neck * 0.6 + pull], [a.aside, a.run ?? 0, a.young ? 1 : 0, a.lie], [time + a.t, 0, 0, 0]);
    }
    for (const k of this.kinds.values()) k?.herd.end();
  }

  think(a, dt, player, near) {
    a.t += dt;
    const bird = a.kind === 'peacock', hip = a.tall * (a.hip ??= hipOf(this.kinds.get(a.kind).herd));
    const len = a.tall * (LONG[a.kind] ?? 1.2), room = a.tall * (bird ? 0.35 : 0.42);
    // A child close by: lying ones get up, standing ones walk off a little way.
    let toward = null;
    if (player) {
      const dx = player.x - a.pos.x, dz = player.z - a.pos.z, d2 = dx * dx + dz * dz;
      if (d2 < 49 && Math.abs(player.y - a.pos.y) < 2.5) toward = { dx, dz, d: Math.sqrt(d2) };
      const shy = bird ? 3.2 : 2.1;
      if (toward && toward.d < shy && !a.fleeing) {
        if (a.lie > 0.3) a.rise = true;
        else {
          const ux = -dx / (toward.d || 1), uz = -dz / (toward.d || 1), go = bird ? 4 : 3 + Math.random();
          a.goal = { x: a.pos.x + ux * go + (Math.random() - 0.5), z: a.pos.z + uz * go + (Math.random() - 0.5) };
          a.fleeing = true; a.grazing = false; a.walkT = 0;
        }
      }
    }
    let speedWant = 0;
    if (a.goal) {
      const dx = a.goal.x - a.pos.x, dz = a.goal.z - a.pos.z, d = Math.hypot(dx, dz);
      a.walkT = (a.walkT ?? 0) + dt;
      if (d < 0.35 || a.walkT > 40) this.arrive(a);
      else {
        const err = angleDelta(a.yaw, Math.atan2(dx, dz));
        // A heavy body turns in an arc as it goes, or pivots where it stands.
        const turn = (bird ? 2.6 : a.fleeing ? 1.3 : 0.8) * (1 + 0.8 * (1 - clamp(a.v / 0.6, 0, 1)));
        a.yaw += clamp(err, -turn * dt, turn * dt);
        const top = a.fleeing ? (bird ? 1.3 : 1.25) : a.grazing ? 0.28 : bird ? 0.6 : 0.8;
        const facing = Math.pow(clamp(Math.cos(err), 0, 1), 1.5);
        speedWant = Math.min(top * facing, Math.max(Math.sqrt(2 * 0.45 * Math.max(0, d - 0.3)), 0.1));
      }
    } else if ((a.wait -= dt) <= 0) {
      if (a.lie > 0.5 && Math.random() < 0.6) { a.wait = 10 + Math.random() * 20; }
      else if (!bird && a.lie < 0.5 && Math.random() < 0.55) {
        // A step or two on along the grass, the head kept down.
        const t = a.yaw + (Math.random() - 0.5) * 1.4, r = 0.6 + Math.random() * 1.2;
        a.goal = { x: a.pos.x + Math.sin(t) * r, z: a.pos.z + Math.cos(t) * r };
        a.grazing = true; a.walkT = 0;
      } else {
        const r = Math.sqrt(Math.random()) * a.home.r, t = Math.random() * 6.283;
        a.goal = { x: a.home.x + Math.cos(t) * r, z: a.home.z + Math.sin(t) * r };
        a.grazing = false; a.walkT = 0;
      }
    }
    if (a.lie > 0.1) speedWant = 0; // up first
    // Not into one another: one behind waits, and those too close drift apart.
    let ahead = 1;
    for (const b of a.home.all) {
      if (b === a || b.seen !== this.frame) continue;
      const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d2 = dx * dx + dz * dz, R = room + b.tall * (b.kind === 'peacock' ? 0.35 : 0.42);
      if (d2 > (len + 1) * (len + 1)) continue;
      const d = Math.sqrt(d2) || 1e-3;
      if (d < R) { const k = (R - d) * Math.min(1, dt * 3) * 0.5; a.pos.x += (dx / d) * k; a.pos.z += (dz / d) * k; }
      if (speedWant > 0 && !a.fleeing) {
        const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), along = -(dx * fx + dz * fz), side = Math.abs(dx * fz - dz * fx);
        if (along > 0 && side < R * 1.2) ahead = Math.min(ahead, smoothstep(R, R + len * 0.8, along));
      }
    }
    speedWant *= ahead;
    if (ahead < 0.05 && a.goal) a.walkT += dt * 4; // blocked: soon thinks better of it
    // Weight: slow to get going, slower still to stop.
    const acc = a.fleeing ? 1.4 : 0.55, dec = a.fleeing ? 1.6 : 0.9;
    a.v = a.v < speedWant ? Math.min(speedWant, a.v + acc * dt) : Math.max(speedWant, a.v - dec * dt);
    if (a.v > 0.005) {
      const v = a.v * dt, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
      // A wall, a plinth or a step higher than a hoof can take turns it back (else, a step at a time, it climbs onto the roofs).
      const ax = a.pos.x + fx * len * 0.6, az = a.pos.z + fz * len * 0.6;
      if ((a.chk = (a.chk ?? 0) - dt) <= 0) { a.chk = 0.3; a.stop = ground.floor(ax, az, a.pos.y + 0.5) - a.pos.y > 0.4 || blocked(ax, a.pos.y, az); }
      if (a.stop) { this.arrive(a, 2 + Math.random() * 6); a.v = 0; a.stop = false; }
      else { a.pos.x += fx * v; a.pos.z += fz * v; }
      const g = gaitFor(a.v, hip, a.run = a.v > (bird ? 1.0 : 1.05) ? smoothstep(1.05, 1.25, a.v) : 0);
      a.phase += v / g.cycle;
      a.stride = damp(a.stride, g.stride, 8, dt);
    } else a.stride = damp(a.stride, 0, 6, dt);
    a.moving = a.v > 0.04;
    if (a.rise) { a.lie = damp(a.lie, 0, 2.5, dt); if (a.lie < 0.05) a.rise = false; }
    else a.lie = damp(a.lie, !a.moving && !a.goal && a.wait > 18 ? 1 : 0, 0.6, dt);
    a.neck = damp(a.neck, a.moving && !a.grazing ? 0 : a.fleeing ? 0 : 1, 2, dt);
    // The head turns to whoever comes near; else it looks about now and then.
    let aside = Math.sin(a.t * 0.3 + a.look) * 0.3 * (1 - a.neck);
    if (toward && toward.d < 6 && a.lie < 0.5) aside = clamp(angleDelta(a.yaw, Math.atan2(toward.dx, toward.dz)), -1.1, 1.1) * (1 - 0.6 * a.neck);
    a.aside = damp(a.aside, aside, 3, dt);
    // Hooves on the ground front and back, and the body along the slope between.
    if (near && !bird && (a.moving || (a.chkG = (a.chkG ?? 0) - dt) <= 0)) {
      a.chkG = 1;
      const fx = Math.sin(a.yaw) * len * 0.4, fz = Math.cos(a.yaw) * len * 0.4, top = a.pos.y + 0.5;
      const f = ground.floor(a.pos.x + fx, a.pos.z + fz, top), b = ground.floor(a.pos.x - fx, a.pos.z - fz, top);
      a.slope = clamp(Math.atan2(f - b, len * 0.8), -0.35, 0.35);
      a.mid = (f + b) / 2;
    } else if (!near) { a.slope = 0; a.mid = null; }
    a.pitch = damp(a.pitch, -(a.slope ?? 0) * (1 - a.lie), 5, dt);
    const c = ground.floor(a.pos.x, a.pos.z, a.pos.y + 0.5);
    a.pos.y = damp(a.pos.y, a.mid != null && Math.abs(a.mid - c) < 0.3 ? Math.max(c - 0.05, (a.mid + c) / 2) : c, 10, dt);
    void _p;
  }

  arrive(a, wait = null) {
    a.goal = null;
    a.wait = wait ?? (a.grazing ? 3 + Math.random() * 7 : a.fleeing ? 1 + Math.random() * 3 : 6 + Math.random() * 16);
    a.fleeing = false;
  }
}
