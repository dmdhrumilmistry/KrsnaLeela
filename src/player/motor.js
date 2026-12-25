// A child of Vraja on foot. A capsule (two spheres and a middle) moving over
// the land and against whatever stands on it, with these modes:
//   ground  walk, run, sprint; slopes slow the climb; water slows the legs
//   air     a jump or a drop, bent a little by the stick
//   climb   arms and legs round a tree trunk: up, down, round, and off
//   swim    out of their depth in the Yamunā; in the shallows they wade
// Low walls and ledges are vaulted in one bound when run at.

import * as THREE from 'three';
import { clamp, smoothstep, damp } from '../core/math.js';
import { ground } from '../core/ground.js';

const G = 20;
const UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _n = new THREE.Vector3();
// How deep a swimmer hangs, in body heights: the water at the collarbones.
export const FLOAT = 0.8;

export class Motor {
  constructor(opts = {}) {
    this.tall = opts.height ?? 1.42;
    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.heading = 0;
    this.mode = 'ground';
    this.age = 0;
    this.size = 1;
    this.grounded = false;
    this.groundNormal = new THREE.Vector3(0, 1, 0);
    this.groundTag = 'earth';
    this.wall = null;
    this.events = [];
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.contacts = [];
    this.waterY = -Infinity;
    this.wade = 0;
    this.prone = 0;
    this.under = 0;
    this.stroke = 0;
    this.speed = 0;
    this.clearance = 0;
    this.locked = false;
    this.tree = null;
    this.reached = 0;
    this.swayed = 0;
    this.recatch = 0;
    this.impact = 0;
    this.airTime = 0;
    // Compatibility with the shared character code.
    this.scaling = false; this.charge = 0; this.flow = 0; this.roll = 0; this.skid = 0;
  }

  get radius() { return 0.27 * this.tall / 1.42; }
  get height() { return this.tall; }

  emit(name, k = 1) { this.events.push({ name, k }); }

  place(p, yaw = 0) {
    this.pos.copy(p);
    const top = ground.collider.floorAt(p.x, p.z, p.y + this.height);
    this.pos.y = Math.max(this.pos.y, ground.heightAt(p.x, p.z), top + 0.02);
    this.vel.set(0, 0, 0);
    this.heading = yaw;
    this.tree = null;
    this.setMode('ground');
    this.grounded = true;
  }

  setMode(m) {
    if (m !== 'climb') this.tree = null;
    if (this.mode !== m) { this.mode = m; this.age = 0; }
  }

  groundAt(x, z, y) { return Math.max(ground.heightAt(x, z), ground.collider.floorAt(x, z, y)); }
  waterAt(x, z) { return ground.waterAt(x, z); }

  /** intent = { move: {x,y} camera-relative, camYaw, held, pressed, released } */
  step(dt, I) {
    this.age += dt;
    this.events.length = 0;
    if (this.locked) {
      this.vel.x = this.vel.z = 0;
      if (this.mode === 'climb') { this.vel.y = 0; return; }
      const gy = Math.max(this.groundAt(this.pos.x, this.pos.z, this.pos.y + 1), this.waterAt(this.pos.x, this.pos.z) - FLOAT * this.tall);
      this.vel.y = Math.max(this.vel.y - G * dt, -30);
      this.pos.y += this.vel.y * dt;
      if (this.pos.y <= gy) { this.pos.y = gy; this.vel.y = 0; if (this.mode === 'air') this.setMode('ground'); }
      return;
    }
    const fx = -Math.sin(I.camYaw), fz = -Math.cos(I.camYaw);
    const rx = Math.cos(I.camYaw), rz = -Math.sin(I.camYaw);
    const wx = fx * I.move.y + rx * I.move.x, wz = fz * I.move.y + rz * I.move.x;
    const wishLen = Math.min(1, Math.hypot(wx, wz));
    I.wish = { x: wx, z: wz, len: wishLen };
    this.jumpBuffer = I.pressed.jump ? 0.14 : Math.max(0, this.jumpBuffer - dt);
    this.recatch = Math.max(0, this.recatch - dt);

    // Water: feet on the bottom they wade, out of their depth they swim.
    this.waterY = this.waterAt(this.pos.x, this.pos.z);
    const deep = this.waterY - this.pos.y;
    const wet = deep > 0.1 * this.tall;
    if (wet && !this.wet && this.vel.y < -2.5) this.emit('splash', clamp(-this.vel.y / 14, 0.15, 1));
    this.wet = wet;
    this.wade = clamp(deep / this.height, 0, 1);
    this.under = Math.max(0, deep - 0.92 * this.tall);
    if (deep > (FLOAT + 0.04) * this.tall && this.mode !== 'swim' && this.mode !== 'climb' && !(this.mode === 'air' && this.vel.y > 0)) {
      this.setMode('swim');
      this.airTime = 0;
    } else if (wet && this.mode === 'air' && this.vel.y < 0) this.vel.y *= Math.exp(-5 * this.wade * dt);

    switch (this.mode) {
      case 'ground': this.stepGround(dt, I); break;
      case 'air': this.stepAir(dt, I); break;
      case 'climb': this.stepTree(dt, I); break;
      case 'swim': this.stepSwim(dt, I); break;
    }
    if (this.mode === 'climb' && !this.tree) this.setMode('air');
    this.integrate(dt, I);
    this.speed = this.vel.length();
    if (this.mode === 'climb') this.reached += (Math.abs(this.vel.y) + Math.hypot(this.vel.x, this.vel.z) * 0.3) * dt;
    // Facing follows travel.
    const hs = Math.hypot(this.vel.x, this.vel.z);
    if (this.mode === 'climb' && this.wall) this.heading = Math.atan2(-this.wall.nx, -this.wall.nz);
    else if (hs > 0.35) {
      let d = Math.atan2(this.vel.x, this.vel.z) - this.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.heading += d * Math.min(1, dt * (this.mode === 'ground' ? 12 : this.mode === 'swim' ? 4.5 : 6));
    } else if (wishLen > 0.1 && this.mode === 'ground') this.heading = Math.atan2(wx, wz);
  }

  // ---------------- ground ----------------
  stepGround(dt, I) {
    const W = I.wish;
    const sprint = I.held.sprint, walk = I.held.walk;
    let top = walk ? 1.5 : sprint ? 7.2 : 4.3;
    const gn = this.groundNormal, gh = Math.hypot(gn.x, gn.z);
    if (W.len > 0.05 && gh > 0.05) {
      const uphill = clamp(-(gn.x * W.x + gn.z * W.z) / (gh * W.len), 0, 1);
      top *= 1 - uphill * 0.75 * (1 - smoothstep(0.55, 0.9, gn.y));
    }
    // Too steep to stand: they slide back down it.
    if (this.groundTag === 'earth' && gn.y < 0.62) {
      this.vel.x += gn.x * G * 0.6 * dt; this.vel.z += gn.z * G * 0.6 * dt;
    }
    top *= 1 - 0.62 * smoothstep(0.1, 0.62, this.wade);
    // A hard landing takes the legs a moment to recover from.
    this.recover = Math.max(0, (this.recover ?? 0) - dt);
    top *= 1 - 0.55 * smoothstep(0, 0.35, this.recover);
    const want = _a.set(W.x, 0, W.z).multiplyScalar(top * (W.len > 0.05 ? W.len ** 0.6 : 0));
    const hv = _b.set(this.vel.x, 0, this.vel.z), hs0 = hv.length();
    // Weight: a sprint takes a few strides to pull up, and water drags at the legs.
    let accel = W.len > 0.05 ? (sprint ? 22 : 18) : 26 - 11 * smoothstep(4.5, 7.2, hs0);
    // Turning hard at speed: the feet are planted and the body brakes before it goes the new way.
    if (W.len > 0.05 && hs0 > 3) accel *= 1 + 0.6 * clamp(-(hv.x * want.x + hv.z * want.z) / (hs0 * (want.length() || 1)), 0, 1);
    accel *= (1 - 0.5 * smoothstep(0.1, 0.6, this.wade)) * dt;
    _c.copy(want).sub(hv);
    const l = _c.length();
    if (l > accel) _c.multiplyScalar(accel / l);
    hv.add(_c);
    this.vel.x = hv.x; this.vel.z = hv.z;
    const n = this.groundNormal;
    this.vel.y = (n.y > 0.3 ? -(n.x * hv.x + n.z * hv.z) / n.y : 0) - 1;

    if (this.jumpBuffer > 0) {
      const run = hv.length();
      this.vel.y = (6.6 + 0.12 * run) * (1 - 0.45 * smoothstep(0.1, 0.6, this.wade));
      this.jumpBuffer = 0;
      this.shortHop = true;
      this.emit('jump', clamp(run / 7, 0.3, 1));
      if (this.wade > 0.08) this.emit('splash', 0.25);
      this.setMode('air');
      this.grounded = false;
      return;
    }
    if (!this.grounded) {
      this.coyote += dt;
      if (this.coyote > 0.12) { this.setMode('air'); this.airTime = 0; }
    } else this.coyote = 0;
  }

  // ---------------- air ----------------
  stepAir(dt, I) {
    this.airTime += dt;
    const W = I.wish;
    let g = G;
    if (this.shortHop) {
      if (this.vel.y <= 0) this.shortHop = false;
      else if (!I.held.jump) g *= 2.2;
    }
    this.vel.y = Math.max(this.vel.y - g * dt, -40);
    if (W.len > 0.05) {
      const hs = Math.hypot(this.vel.x, this.vel.z);
      const want = _a.set(W.x, 0, W.z).multiplyScalar(Math.max(4.3, hs) * W.len);
      _b.set(this.vel.x, 0, this.vel.z);
      _c.copy(want).sub(_b);
      const lim = dt * 10;
      if (_c.length() > lim) _c.setLength(lim);
      this.vel.x += _c.x; this.vel.z += _c.z;
    }
  }

  // ---------------- trees ----------------
  grabTree(tree) {
    this.tree = tree;
    this.swayed = 0;
    this.setMode('climb');
    this.vel.set(0, 0, 0);
    this.emit('grab');
  }

  /**
   * Up a tree: forward is up and back is down whichever way they face, left
   * and right go round the stem, and with the stick at rest they hold on. At
   * the top they climb out onto the crown.
   */
  stepTree(dt, I) {
    const T = this.tree;
    if (!T) return;
    const k = clamp((this.pos.y - T.y) / T.h, 0, 1), c = T.at ? T.at(k, _d) : _d.set(T.x, 0, T.z);
    const pace = (I.held.sprint ? 2.6 : 1.7);
    const up = Math.abs(I.move.y) > 0.15 ? I.move.y : 0, round = Math.abs(I.move.x) > 0.25 ? I.move.x : 0;
    let a = Math.atan2(this.pos.x - c.x, this.pos.z - c.z);
    const girth = T.girth ? T.girth[Math.min(T.girth.length - 1, Math.floor(k * T.girth.length))] * (T.s ?? 1) : (T.r ?? 0.25);
    const R = girth + this.radius * 0.7;
    const facing = Math.sin(a) * Math.sin(I.camYaw) + Math.cos(a) * Math.cos(I.camYaw);
    a += (round * (facing > -0.2 ? 1 : -1) * 2.2 * dt) / Math.max(0.6, R);
    this.vel.set(clamp((c.x + Math.sin(a) * R - this.pos.x) / dt, -6, 6), up * pace, clamp((c.z + Math.cos(a) * R - this.pos.z) / dt, -6, 6));
    this.wall = { nx: Math.sin(a), nz: Math.cos(a), vn: 0, box: { cy: T.y + T.h / 2, hy: T.h / 2, tree: T } };
    this.swayed += (Math.abs(up) + Math.abs(round) * 0.7) * dt;
    const out = (vx, vy, vz) => { this.vel.set(vx, vy, vz); this.tree = null; this.recatch = 0.5; this.setMode('air'); this.airTime = 0; };
    const topY = T.top ?? T.y + T.h;
    if (this.pos.y > topY - 0.6 * this.tall) {
      // At the crown: they cling on there, and only a jump takes them off.
      this.vel.y = Math.min(this.vel.y, 0);
      this.pos.y = Math.min(this.pos.y, topY - 0.6 * this.tall);
      this.atTop = true;
    } else this.atTop = false;
    if (this.jumpBuffer > 0) {
      const W = I.wish, l = W.len > 0.3 && W.x * Math.sin(a) + W.z * Math.cos(a) > -0.3 ? [W.x / W.len, W.z / W.len] : [Math.sin(a), Math.cos(a)];
      this.jumpBuffer = 0;
      out(l[0] * 4.5, 6.5, l[1] * 4.5);
      this.emit('jump', 0.6);
    } else if (I.pressed.dive || (up < 0 && this.pos.y < T.y + 0.25)) out(Math.sin(a) * 1.5, 0, Math.cos(a) * 1.5);
  }

  // ---------------- water ----------------
  stepSwim(dt, I) {
    const W = I.wish, v = this.vel, tall = this.tall;
    const line = this.waterY - FLOAT * tall;
    const bed = this.groundAt(this.pos.x, this.pos.z, this.pos.y + 0.5);
    const over = this.pos.y - line;
    const dive = I.held.dive, up = I.held.jump && over < -0.4 * tall;
    if (line < bed - 0.06 * tall && this.pos.y < bed + 0.1 * tall) {
      this.setMode('ground');
      this.grounded = true;
      this.coyote = 0;
      this.jumpBuffer = 0;
      return;
    }
    let a = clamp(-over * 9, -G, 8);
    if (dive) a = Math.min(a, 0) - 10;
    else if (up) a += 8;
    v.y += a * dt;
    v.y -= (v.y * 3.4 + v.y * Math.abs(v.y) * 0.2) * dt;
    if (dive && this.pos.y < bed + 0.3) v.y = Math.max(v.y, 0);
    const hs = Math.hypot(v.x, v.z);
    this.prone = damp(this.prone, W.len > 0.1 || hs > 1.2 || (dive && this.under > 0.3) ? 1 : 0, 4.5, dt);
    this.stroke += dt * (0.55 + 0.25 * hs);
    const top = (I.held.sprint ? 3.4 : 2.1) * (1 + 0.14 * Math.sin(this.stroke * Math.PI * 4));
    const k = W.len > 0.05 ? 2.6 : 1.5;
    v.x = damp(v.x, W.x * top, k, dt);
    v.z = damp(v.z, W.z * top, k, dt);
    if (this.jumpBuffer > 0 && over > -0.4 * tall) {
      v.y = 6.5;
      this.jumpBuffer = 0;
      this.setMode('air');
      this.airTime = 0;
      this.emit('jump', 0.4);
      this.emit('splash', 0.3);
      return;
    }
    // At a bank too steep to wade up: hands on the edge, and out.
    if (W.len > 0.5 && over > -0.4 * tall && v.x * W.x + v.z * W.z < 0.25 * top * W.len) this.bank = (this.bank ?? 0) + dt; else this.bank = 0;
    if (this.bank > 0.25) for (let reach = 0.4; reach < 1.6; reach += 0.2) {
      const x = this.pos.x + (W.x / W.len) * reach, z = this.pos.z + (W.z / W.len) * reach, edge = this.groundAt(x, z, this.waterY + 1.2);
      if (edge < this.waterY - 0.4 * tall || edge > this.waterY + 1.0) continue;
      const rise = Math.max(0.35, edge - this.pos.y + 0.3), t = Math.sqrt((2 * rise) / G) * 1.7;
      v.set(((W.x / W.len) * (reach + 0.4)) / t, Math.sqrt(2 * G * rise), ((W.z / W.len) * (reach + 0.4)) / t);
      this.bank = 0;
      this.setMode('air');
      this.airTime = 0;
      this.emit('mantle');
      this.emit('splash', 0.25);
      return;
    }
    if (over > 0.9 * tall) this.setMode('air');
  }

  // ---------------- integration and collision ----------------
  integrate(dt, I) {
    const v = this.vel, C = ground.collider;
    const steps = Math.min(8, Math.ceil((v.length() * dt) / (this.radius * 0.9)) || 1);
    const h = dt / steps, r = this.radius;
    const wasGrounded = this.grounded;
    C.skip = this.tree ?? null;
    let onGround = false, wallHit = null, impactV = 0, ceiling = false;
    for (let s = 0; s < steps; s++) {
      this.pos.addScaledVector(v, h);
      for (const off of [r, this.height - r]) {
        _a.set(this.pos.x, this.pos.y + off, this.pos.z);
        const cs = C.resolveSphere(_a, r, this.contacts);
        if (!cs.length) continue;
        this.pos.set(_a.x, _a.y - off, _a.z);
        for (const c of cs) {
          const vn = v.x * c.nx + v.y * c.ny + v.z * c.nz;
          if (c.ny > 0.55) {
            onGround = true;
            if (vn < 0) { impactV = Math.max(impactV, -vn); v.y -= vn / c.ny; }
            this.groundNormal.set(c.nx, c.ny, c.nz);
            this.groundTag = c.box?.tag ?? 'solid';
          } else if (c.ny < -0.55) {
            ceiling = true;
            if (vn < 0) v.y -= c.ny * vn;
          } else {
            const top = (c.box?.cy ?? 0) + (c.box?.hy ?? 0);
            if ((wasGrounded || this.mode === 'ground') && top - this.pos.y < 0.42 && top > this.pos.y && !c.box?.tree) {
              this.pos.y = top + 0.02;
              onGround = true;
              continue;
            }
            if (vn < 0) {
              wallHit = { nx: c.nx, nz: c.nz, vn: -vn, box: c.box };
              v.x -= c.nx * vn; v.z -= c.nz * vn;
            } else if (!wallHit) wallHit = { nx: c.nx, nz: c.nz, vn: 0, box: c.box };
          }
        }
      }
      if (this.mode !== 'climb') {
        const off = this.height / 2;
        _a.set(this.pos.x, this.pos.y + off, this.pos.z);
        for (const c of C.resolveSphere(_a, r * 0.9, this.contacts)) {
          if (Math.abs(c.ny) > 0.9) continue;
          const l = Math.hypot(c.nx, c.nz) || 1, nx = c.nx / l, nz = c.nz / l, vn = v.x * nx + v.z * nz;
          this.pos.x += nx * c.depth; this.pos.z += nz * c.depth;
          if (vn < 0) { v.x -= nx * vn; v.z -= nz * vn; }
          wallHit ??= { nx, nz, vn: Math.max(0, -vn), box: c.box };
        }
      }
      const th = ground.heightAt(this.pos.x, this.pos.z);
      if (this.pos.y < th) {
        ground.normalAt(this.pos.x, this.pos.z, _n);
        this.pos.y = th;
        const vn = v.dot(_n);
        if (vn < 0) {
          impactV = Math.max(impactV, -vn);
          if (_n.y > 0.55) v.y -= vn / _n.y; else v.addScaledVector(_n, -vn);
        }
        onGround = true;
        this.groundNormal.copy(_n);
        this.groundTag = 'earth';
      }
    }
    // Following the ground down small creases instead of hopping off them.
    if (!onGround && this.mode === 'ground') {
      const hs = Math.hypot(v.x, v.z);
      const gy = this.groundAt(this.pos.x, this.pos.z, this.pos.y + 0.05);
      const drop = this.pos.y - gy;
      if (drop > -0.01 && drop < 0.22 + (hs * 1.4 + Math.max(0, v.y)) * dt) {
        this.pos.y = gy;
        v.y = Math.min(v.y, 0);
        onGround = true;
        if (ground.heightAt(this.pos.x, this.pos.z) >= gy - 1e-3) { ground.normalAt(this.pos.x, this.pos.z, this.groundNormal); this.groundTag = 'earth'; }
      }
    }
    // Stuck in the air between things: put them down somewhere clear.
    this.jam = this.mode === 'air' && v.lengthSq() < 0.01 && !onGround ? (this.jam ?? 0) + dt : 0;
    if (this.jam > 0.6) { this.freeUp(); this.jam = 0; }
    this.touchingWall = !!wallHit;
    this.overhead = ceiling;
    if (wallHit) this.wall = wallHit;
    this.clearance = this.pos.y - this.groundAt(this.pos.x + v.x * 0.3, this.pos.z + v.z * 0.3, this.pos.y);
    if (onGround && this.mode === 'air' && this.age > 0.05) {
      this.impact = impactV;
      this.recover = clamp((impactV - 7) / 14, 0, 1) * 0.35;
      this.emit('land', clamp(impactV / 14, 0, 1));
      this.setMode('ground');
      this.airTime = 0;
    }
    this.grounded = onGround;
    if (this.mode === 'ground' && !onGround) v.y = Math.min(v.y, 2);
    C.skip = null;

    // A trunk is taken hold of by going at it.
    // On foot it takes a moment of pushing at it (brushing past a trunk, or a
    // thumb drifting on the stick, should not start a climb); a jump at it takes hold at once.
    const tree = wallHit?.box?.tree;
    let pushing = false;
    if (tree && !this.tree && this.recatch <= 0 && (this.mode === 'ground' || this.mode === 'air') && I.wish) {
      const into = -(I.wish.x * wallHit.nx + I.wish.z * wallHit.nz);
      if (into > (this.mode === 'ground' ? 0.6 : 0.3) * Math.max(0.3, I.wish.len) && this.pos.y < tree.y + tree.h - 1) {
        pushing = true;
        this.pushTree = (this.pushTree ?? 0) + dt;
        if (this.mode === 'air' || this.pushTree > 0.4) { this.pushTree = 0; this.grabTree(tree); return; }
      }
    }
    if (!pushing) this.pushTree = 0;
    // A low wall or ledge run at is vaulted.
    if (wallHit && !tree && (this.mode === 'ground' || this.mode === 'air') && I.wish) {
      const into = -(I.wish.x * wallHit.nx + I.wish.z * wallHit.nz);
      const rise = ((wallHit.box?.cy ?? 0) + (wallHit.box?.hy ?? 0)) - this.pos.y;
      const hv = Math.hypot(v.x, v.z) + wallHit.vn;
      if (into > 0.55 && rise > 0.4 && rise < 1.15 && hv > 1.2 && !ceiling && (this.mode === 'ground' || v.y > -6)
        && !C.raycast(this.pos.x, this.pos.y + this.height * 0.8, this.pos.z, 0, 1, 0, rise + this.height * 0.3)) {
        const fwd = clamp(hv * 0.8, 2.6, 5);
        v.set(-wallHit.nx * fwd, Math.sqrt(2 * G * (rise + 0.35)), -wallHit.nz * fwd);
        this.setMode('air');
        this.airTime = 0;
        this.shortHop = false;
        this.emit('mantle');
      }
    }
  }

  freeUp() {
    const o = this.pos.clone();
    for (const [above, far, step] of [[1.2, 6, 0.6], [5, 8, 1], [14, 12, 1.5]]) for (let r = 0; r < far; r += step) for (let i = 0; i < (r ? 10 : 1); i++) {
      const a = i * 0.628 + r, x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r;
      _n.set(x, this.groundAt(x, z, o.y + above) + 0.06, z);
      if (_n.y < o.y - 12) continue;
      if (!this.fits(_n)) continue;
      this.pos.copy(_n);
      this.vel.set(0, 0, 0);
      this.setMode('ground');
      return;
    }
  }

  fits(p) {
    const r = this.radius, h = this.height;
    for (const off of [r + 0.1, h / 2, h - r]) {
      _d.set(p.x, p.y + off, p.z);
      ground.collider.resolveSphere(_d, r * 0.92, (this._fit ??= []));
      if (Math.hypot(_d.x - p.x, _d.y - p.y - off, _d.z - p.z) > 0.1) return false;
    }
    return true;
  }
}

export { UP };
