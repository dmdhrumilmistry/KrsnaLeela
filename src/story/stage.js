// The Stage: the place the story stands in now, its marks and its actors, as
// the scripts reach it through `this.stage` (resolve, actors, set_water_dark,
// get_meta) and as the director runs it (spawn, fx, tweens).

import * as THREE from 'three';
import { Figure, drawHerds } from './figure.js';
import { PLACES, resolveMark, toWorld, standOn } from '../world/places.js';
import { ground } from '../core/ground.js';
import { Game } from './state.js';

const _v = new THREE.Vector3();

export class Stage {
  constructor(env) {
    this.env = env; // { scene, hud, sfx (StoryFx), world }
    this.scene = env.scene;
    this.figures = [];
    this.tweens = [];
    this.fxList = new Set();
    this.placeId = 'vrindavan';
    this.place = PLACES.vrindavan;
    this.metas = {};
  }

  fast() { return Game.fast(); }

  /** Make `id` the place the marks are read in. */
  setPlace(id) {
    this.placeId = PLACES[id] ? id : 'vrindavan';
    if (!PLACES[id]) console.warn('No place', id);
    this.place = PLACES[this.placeId];
  }

  get actors() { return this.figures.filter((f) => !f.freed); }

  /** A mark name, "mark+dx,dz", a Vector3, a Figure, or [x, z]: the world point. */
  resolve(at) {
    if (at == null) return this.mark('center');
    if (at.isVector3) return at.clone();
    if (at.root && at.global_position) return at.global_position;
    const stand = (x, z) => standOn((gx, gz, gy) => ground.floor(gx, gz, gy), x, z, (this.place?.origin.y ?? ground.heightAt(x, z)) + 2.2);
    if (Array.isArray(at)) return new THREE.Vector3(at[0], stand(at[0], at[1]), at[1]);
    if (typeof at === 'object' && 'x' in at && 'z' in at) return new THREE.Vector3(at.x, at.y ?? stand(at.x, at.z), at.z);
    let s = String(at).trim();
    // "mark-2,1" means "mark+-2,1".
    const m = /^([a-z_0-9]+)-(\d)/.exec(s);
    if (m && !this.place.marks[s]) s = s.replace(/^([a-z_0-9]+)-/, '$1+-');
    const name = s.split('+')[0];
    if (!this.place.marks[name]) console.warn(`Stage: no mark "${name}" in ${this.placeId}`);
    return resolveMark(this.placeId, s, (x, z, y) => ground.floor(x, z, y));
  }
  mark(name) { return this.resolve(name); }

  /** A point in the place's own frame (the old diorama coordinates) as a world point. */
  local(x, y = 0, z = 0) { return toWorld(this.place, x, y, z); }

  /** The point the camera looks at by default. */
  get cam_point() { return this.resolve(this.place.marks.camera ? 'camera' : 'center'); }

  constrain(p) { return p; }

  spawn(rig, at, opts = {}) {
    const f = new Figure(this, rig, opts);
    const p = this.resolve(at);
    f.root.position.copy(p);
    if (opts.snap !== false) {
      // Set down inside a wall or a post (a mark offset that went too far): out of it first.
      const C = ground.collider;
      if (!opts.free && C?.within?.(p.x, p.y + 0.9, p.z) && C.resolveSphere) {
        const q = new THREE.Vector3(p.x, p.y + 0.9, p.z);
        for (let i = 0; i < 6; i++) C.resolveSphere(q, 0.35);
        f.root.position.x = q.x; f.root.position.z = q.z;
      }
      f.root.position.y = f.groundY(f.root.position.x, f.root.position.z, p.y);
    }
    // Turned toward the camera's side unless told otherwise.
    f.yaw = this.place.yaw + (Math.random() - 0.5) * 0.5;
    if (typeof opts.face === 'number') f.face(opts.face);
    else if (opts.face != null) f.face_toward(this.resolve(opts.face));
    this.figures.push(f);
    return f;
  }

  removeFigure(f) {
    if (!f || f.freed) return;
    f.dispose();
    const i = this.figures.indexOf(f);
    if (i >= 0) this.figures.splice(i, 1);
  }

  /** Clear the stage for a new scene (the player figure may be kept). */
  clear(keep = null) {
    for (const f of [...this.figures]) if (f !== keep) this.removeFigure(f);
    for (const h of this.fxList) h.stop();
    this.fxList.clear();
    this.env.sfx.clear();
    for (const t of this.tweens) { t.fn(1); t.res(); }
    this.tweens.length = 0;
    for (const k of Object.keys(this.metas)) { this.metas[k].dispose?.(); delete this.metas[k]; }
    this.env.world?.setWaterDark?.(0);
    this.env.world?.setFire?.(undefined, true);
  }

  fx(kind, at = null, opts = {}) {
    const p = at == null ? this.cam_point : at.root ? at.global_position : this.resolve(at);
    return this.fxAt(kind, p, opts);
  }
  fxAt(kind, p, opts = {}) {
    // A fire where the world already has a hearth: light that one instead of
    // drawing a second over it; stopping the effect puts the hearth out.
    if (kind === 'fire') {
      const W = this.env.world, hearth = W?.fires?.find((f) => Math.hypot(f.x - p.x, f.z - p.z) < 3);
      if (hearth && W.setFire) {
        W.setFire(hearth.place, true);
        const glow = this.env.sfx.make('hearthlight', new THREE.Vector3(hearth.x, hearth.y, hearth.z), { size: hearth.size ?? 1 });
        hearth.lit = (hearth.lit ?? 0) + 1;
        const h = { kind, pos: p.clone(), on: true, stop: () => { if (h.on) { h.on = false; hearth.lit--; glow.stop(); W.setFire(hearth.place, false); } } };
        this.fxList.add(h);
        return h;
      }
    }
    const h = this.env.sfx.make(kind, p, opts);
    this.fxList.add(h);
    return h;
  }
  stop_fx(h) { if (h && h.stop) { h.stop(); this.fxList.delete(h); } }

  emote(f, kind) {
    this.env.hud.emote(kind, () => (f.freed ? null : f.head_position().add(_v.set(0, 0.35, 0))));
    this.env.audio?.sfx(kind === 'love' || kind === 'heart' ? 'heart' : kind === '!' ? 'surprise' : 'pop', 0.25);
  }

  /** Kāliya's lake: the water darkens with his poison and clears after. */
  set_water_dark(v, dur = 1.5) {
    const w = this.env.world;
    if (!w?.setWaterDark) return;
    const from = this.waterDark ?? 0;
    this.waterDark = v;
    this.tween(this.fast() ? 0 : dur, (k) => w.setWaterDark(from + (v - from) * k));
  }

  /** Named objects a script moves: 'hill' (Govardhana, to lift). */
  get_meta(name) {
    if (this.metas[name]) return this.metas[name];
    let o = null;
    if (name === 'hill') o = this.env.makeHill?.(this) ?? null;
    if (!o) o = { position: new THREE.Vector3(), scale: new THREE.Vector3(1, 1, 1), rotation: new THREE.Euler() };
    this.metas[name] = o;
    return o;
  }
  has_meta(name) { return name === 'hill' || !!this.metas[name]; }

  /** Run fn(k) for k from 0 to 1 over `dur` seconds. */
  tween(dur, fn) {
    if (dur <= 0.02 || this.fast()) { fn(1); return Promise.resolve(); }
    return new Promise((res) => this.tweens.push({ t: 0, dur, fn, res }));
  }

  update(dt, camPos) {
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const t = this.tweens[i];
      t.t += dt;
      const k = Math.min(1, t.t / t.dur);
      t.fn(k);
      if (k >= 1) { this.tweens.splice(i, 1); t.res(); }
    }
    for (const f of this.figures) f.update(dt, camPos);
    drawHerds(this.figures);
  }

  near(pos, r) { return this.actors.filter((f) => f.root.position.distanceTo(pos) < r); }
}
