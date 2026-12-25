// Light indoors: in Kaṁsa's prison, the hall of audience, Jāmbavān's cave,
// under a veranda by night. Which lamps are near enough to matter, how they
// gutter, and how far the eye has opened to the dimness.
//
// A room is a box { at: Vector3 (its middle), half: Vector3, glows: [{x, y, z,
// power}], open: bool }. Closed rooms are lit from within all day; open ones
// (a pavilion, a veranda, the hearth under the banyan) only by night. The
// world fills ROOMS as it builds (vraja.js).

import * as THREE from 'three';
import { U } from '../render/look.js';
import { damp, smoothstep, clamp } from '../core/math.js';

export const ROOMS = [];

const _p = new THREE.Vector3();

export class Indoors {
  // (places and glows are taken for the old call `new Indoors(world.places, world.glows)`.)
  constructor(places = null, glows = [], rooms = ROOMS) {
    this.rooms = rooms.map((r) => ({ ...r, glows: (r.glows ?? []).map((g) => ({ ph: Math.random() * 40, ...g, d: 0 })) }));
    this.loose = glows.map((g) => ({ ...g, d: 0 }));
    this.glows = [];
    this.eye = 0; // 0 outside .. 1 used to the lamplight
    this.here = null;
  }

  /** The room (closed or open) a point is in, or null. */
  room(p) {
    for (const r of this.rooms) if (Math.abs(p.x - r.at.x) < r.half.x && Math.abs(p.y - r.at.y) < r.half.y && Math.abs(p.z - r.at.z) < r.half.z) return r;
    return null;
  }

  has(p) { const r = this.room(p); return !!r && !r.open; }

  /** lens: the camera; look: the way it faces. */
  update(dt, lens, look) {
    const about = _p.copy(lens).addScaledVector(look, 7);
    const night = U.uNight.value;
    // The nearest room within reach: inside one, or by night beside an open one.
    let best = null, bd = 1e9;
    for (const r of this.rooms) {
      const d = Math.max(Math.abs(lens.x - r.at.x) - r.half.x, Math.abs(lens.z - r.at.z) - r.half.z, 0);
      const reach = r.open ? 60 : 6;
      if (d < reach && d < bd && (!r.open || night > 0.02)) { best = r; bd = d; }
    }
    this.here = best;
    U.uIndoors.value = best ? (best.open ? 2 + night : 1) : 0;
    if (best) { U.uHouse.value[0].copy(best.at); U.uHouse.value[1].copy(best.half); }
    this.eye = damp(this.eye, best && !best.open && this.has(lens) ? 1 : 0, 2.6, dt);
    if (!best) return;
    this.glows = best.glows.length ? best.glows : this.loose;
    for (const g of this.glows) g.d = Math.hypot(g.x - about.x, (g.y - about.y) * 0.5, g.z - about.z) - g.power * 0.12;
    this.glows.sort((a, b) => a.d - b.d);
    const L = U.uLamps.value, edge = Math.max(4, this.glows[L.length]?.d ?? 1e3), t = U.uTime.value;
    for (let i = 0; i < L.length; i++) {
      const g = this.glows[i];
      if (!g) { L[i].w = 0; continue; }
      // The furthest fade out before another takes their place.
      const k = 1 - smoothstep(edge * 0.72, edge, g.d);
      const gutter = 0.93 + 0.05 * Math.sin(t * 9 + g.ph) * Math.sin(t * 5.3 + g.ph * 2) + 0.03 * Math.sin(t * 23 + g.ph);
      L[i].set(g.x, g.y, g.z, clamp(g.power * k * gutter, 0, 80));
    }
  }
}
