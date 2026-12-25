// The story's effects, as the scripts name them: dust sparkle petals leaves
// rain fireflies fire smoke splash light whirlwind hearts notes butter glow
// stars mist. Each is made over the GPU particles (particles.js), a few
// sprites and lights, and returns a handle that can be stopped.

import * as THREE from 'three';

const R = Math.random;
const rr = (a, b) => a + (b - a) * R();

// ---------------------------------------------------------------- sprite pictures
function canvasTex(draw, size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d');
  draw(x, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let TEX = null;
function textures() {
  if (TEX) return TEX;
  const glow = (x, s) => { const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,240,200,.55)'); g.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); };
  const heart = (x, s) => {
    x.translate(s / 2, s / 2); x.scale(s / 128, s / 128);
    x.shadowColor = 'rgba(255,80,120,.8)'; x.shadowBlur = 16;
    x.fillStyle = '#ff5f8a';
    x.beginPath(); x.moveTo(0, 38); x.bezierCurveTo(-60, -4, -40, -52, 0, -22); x.bezierCurveTo(40, -52, 60, -4, 0, 38); x.fill();
    x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-20, -18, 9, 6, -0.6, 0, 6.3); x.fill();
  };
  const note = (x, s) => {
    x.translate(s / 2, s / 2); x.scale(s / 128, s / 128);
    x.shadowColor = 'rgba(255,210,120,.9)'; x.shadowBlur = 14;
    x.fillStyle = '#ffe3a0'; x.strokeStyle = '#ffe3a0'; x.lineWidth = 7;
    x.beginPath(); x.ellipse(-16, 28, 16, 11, -0.4, 0, 6.3); x.fill();
    x.beginPath(); x.ellipse(26, 18, 16, 11, -0.4, 0, 6.3); x.fill();
    x.beginPath(); x.moveTo(-3, 26); x.lineTo(-3, -36); x.lineTo(39, -46); x.lineTo(39, 16); x.stroke();
    x.beginPath(); x.moveTo(-3, -24); x.lineTo(39, -34); x.stroke();
  };
  const butter = (x, s) => {
    x.translate(s / 2, s / 2); x.scale(s / 128, s / 128);
    x.shadowColor = 'rgba(255,230,140,.9)'; x.shadowBlur = 12;
    const g = x.createRadialGradient(-12, -14, 4, 0, 0, 40); g.addColorStop(0, '#fffbe0'); g.addColorStop(1, '#f2cf62');
    x.fillStyle = g; x.beginPath(); x.ellipse(0, 4, 38, 30, 0, 0, 6.3); x.fill();
  };
  const star = (x, s) => {
    x.translate(s / 2, s / 2); x.scale(s / 128, s / 128);
    x.shadowColor = 'rgba(255,220,120,1)'; x.shadowBlur = 18; x.fillStyle = '#fff2b8';
    x.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 18 : 44; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    x.closePath(); x.fill();
  };
  TEX = { glow: canvasTex(glow), heart: canvasTex(heart), note: canvasTex(note), butter: canvasTex(butter), star: canvasTex(star) };
  return TEX;
}

const _v = new THREE.Vector3();

// A shaft of light: bright at the foot, gone at the top, soft at the sides.
let SHAFT = null;
function shaftTexture() {
  if (SHAFT) return SHAFT;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const x = c.getContext('2d');
  const v = x.createLinearGradient(0, 0, 0, 128);
  v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(0.55, 'rgba(255,255,255,0.35)'); v.addColorStop(0.93, 'rgba(255,255,255,1)'); v.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = v; x.fillRect(0, 0, 64, 128);
  // Streaks round the shaft.
  x.globalCompositeOperation = 'destination-in';
  const hz = x.createLinearGradient(0, 0, 64, 0);
  for (let i = 0; i <= 8; i++) hz.addColorStop(i / 8, `rgba(255,255,255,${0.55 + 0.45 * Math.abs(Math.sin(i * 1.7))})`);
  x.fillStyle = hz; x.fillRect(0, 0, 64, 128);
  SHAFT = new THREE.CanvasTexture(c);
  return SHAFT;
}

export class StoryFx {
  constructor(scene, particles) {
    this.scene = scene;
    this.P = particles;
    this.live = new Set();
    this.glyphs = [];
    // A few lights always in the scene, lent out and given back: adding and
    // taking lights away would make every material compile again.
    this.pool = [];
    for (let i = 0; i < 4; i++) {
      const l = new THREE.PointLight(0xffffff, 0, 10, 2);
      l.userData.pooled = true;
      l.userData.free = true;
      scene.add(l);
      this.pool.push(l);
    }
  }

  /** Borrow a light (a stand-in that lights nothing when all are lent). */
  light(color, intensity, distance, decay) {
    const l = this.pool.find((x) => x.userData.free) ?? new THREE.Object3D();
    if (l.isLight) { l.userData.free = false; l.color.set(color); l.intensity = intensity; l.distance = distance; l.decay = decay; }
    else { l.color = new THREE.Color(color); l.intensity = 0; l.userData.dummy = true; }
    return l;
  }

  /** opts: amount, color, duration, width, to, from, radius, height. */
  make(kind, at, opts = {}) {
    const pos = at ? at.clone() : new THREE.Vector3();
    const h = { kind, pos, opts, t: 0, on: true, dur: opts.duration ?? DUR[kind] ?? 0, objs: [], stop: () => this.stop(h) };
    const M = MAKERS[kind] ?? MAKERS.sparkle;
    M.start?.(this, h);
    if (M.tick || h.objs.length) this.live.add(h);
    if (!M.tick && !h.objs.length) h.on = false;
    return h;
  }

  stop(h) {
    if (!h || !h.on) return;
    h.on = false;
    h.ending = 0.6;
  }

  clear() {
    for (const h of this.live) this.remove(h);
    this.live.clear();
    for (const g of this.glyphs) this.scene.remove(g.s);
    this.glyphs.length = 0;
  }

  remove(h) {
    for (const o of h.objs) {
      if (o.userData.pooled) { o.intensity = 0; o.userData.free = true; continue; }
      if (o.userData.dummy) continue;
      this.scene.remove(o); o.geometry?.dispose?.(); o.material?.dispose?.();
    }
    h.objs.length = 0;
  }

  glyph(tex, p, vel, life, size, color) {
    const m = new THREE.SpriteMaterial({ map: textures()[tex], transparent: true, depthWrite: false, color: color ?? 0xffffff });
    const s = new THREE.Sprite(m);
    s.position.copy(p);
    s.scale.setScalar(0.01);
    s.renderOrder = 8;
    this.scene.add(s);
    this.glyphs.push({ s, v: vel.clone(), life, t: 0, size, ph: R() * 6 });
  }

  update(dt, time) {
    for (const h of this.live) {
      h.t += dt;
      if (h.on && h.dur && h.t > h.dur) this.stop(h);
      const M = MAKERS[h.kind] ?? MAKERS.sparkle;
      if (h.on) M.tick?.(this, h, dt, time);
      M.anim?.(this, h, dt, time);
      if (!h.on) {
        h.ending -= dt;
        for (const o of h.objs) if (o.material) o.material.opacity = Math.max(0, (o.material.userData.o ?? 1) * h.ending / 0.6);
        for (const o of h.objs) if (o.isLight || o.userData.dummy) o.intensity *= 0.85;
        if (h.ending <= 0) { this.remove(h); this.live.delete(h); }
      }
    }
    for (let i = this.glyphs.length - 1; i >= 0; i--) {
      const g = this.glyphs[i];
      g.t += dt;
      const k = g.t / g.life;
      if (k >= 1) { this.scene.remove(g.s); g.s.material.dispose(); this.glyphs.splice(i, 1); continue; }
      g.s.position.addScaledVector(g.v, dt);
      g.s.position.x += Math.sin(time * 2.4 + g.ph) * dt * 0.25;
      g.s.scale.setScalar(g.size * Math.min(1, k * 6) * (1 - Math.max(0, k - 0.8) * 2));
      g.s.material.opacity = 1 - Math.max(0, k - 0.6) / 0.4;
    }
  }
}

const DUR = { dust: 0.1, splash: 0.1, sparkle: 0.1, stars: 0.1, hearts: 1.2, notes: 2.4, butter: 1.0, petals: 6, leaves: 6, whirlwind: 0, rain: 0, fire: 0, smoke: 0, fireflies: 0, light: 0, glow: 0, mist: 0 };

function addMesh(F, h, o, opacity = 1) {
  if (o.material) { o.material.userData.o = opacity; o.material.opacity = opacity; }
  F.scene.add(o);
  h.objs.push(o);
  return o;
}
function halo(F, h, size, color, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textures().glow, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size);
  s.renderOrder = 7;
  return addMesh(F, h, s, opacity);
}
const colorOf = (c, d) => (c ? new THREE.Color(c.r ?? 1, c.g ?? 1, c.b ?? 1) : new THREE.Color(d));

const MAKERS = {
  dust: { start(F, h) { const n = h.opts.amount ?? 24; for (let i = 0; i < n; i++) { const a = R() * 6.28, v = rr(0.6, 2.4); F.P.spawn('dust', h.pos.x + Math.cos(a) * 0.4, h.pos.y + 0.15, h.pos.z + Math.sin(a) * 0.4, Math.cos(a) * v, rr(0.3, 1.4), Math.sin(a) * v, rr(0.8, 1.6), rr(0.3, 0.7), 2.2); } } },
  splash: { start(F, h) { const n = h.opts.amount ?? 50; for (let i = 0; i < n; i++) { const a = R() * 6.28, v = rr(1, 5); F.P.spawn('splash', h.pos.x + Math.cos(a) * 0.4, h.pos.y, h.pos.z + Math.sin(a) * 0.4, Math.cos(a) * v * 0.5, v * 1.2 + 1, Math.sin(a) * v * 0.5, rr(0.6, 1.1), rr(0.05, 0.16), 0.5); } } },
  sparkle: { start(F, h) { const n = h.opts.amount ?? 24; for (let i = 0; i < n; i++) { const a = R() * 6.28, b = R() * 2 - 1, v = rr(0.4, 1.8), c = Math.sqrt(1 - b * b); F.P.spawn('spark', h.pos.x, h.pos.y + 0.6, h.pos.z, Math.cos(a) * c * v, Math.abs(b) * v + 0.4, Math.sin(a) * c * v, rr(0.7, 1.5), rr(0.08, 0.18), 0.2); } } },
  stars: { start(F, h) { MAKERS.sparkle.start(F, h); for (let i = 0; i < 3; i++) F.glyph('star', _v.copy(h.pos).add(new THREE.Vector3(rr(-0.4, 0.4), 1 + R() * 0.6, rr(-0.4, 0.4))), new THREE.Vector3(0, 0.6, 0), 1.6, 0.35); } },
  hearts: { tick(F, h, dt) { if (R() < dt * 5) F.glyph('heart', _v.copy(h.pos).add(new THREE.Vector3(rr(-0.4, 0.4), rr(0.8, 1.6), rr(-0.4, 0.4))), new THREE.Vector3(rr(-0.1, 0.1), 0.7, rr(-0.1, 0.1)), 2, 0.32); } },
  notes: { tick(F, h, dt) { if (R() < dt * 3) F.glyph('note', _v.copy(h.pos).add(new THREE.Vector3(rr(-0.3, 0.3), rr(1, 1.5), rr(-0.3, 0.3))), new THREE.Vector3(rr(-0.25, 0.25), 0.55, rr(-0.25, 0.25)), 2.6, 0.3); } },
  butter: { start(F, h) { for (let i = 0; i < (h.opts.amount ?? 5); i++) F.glyph('butter', _v.copy(h.pos).add(new THREE.Vector3(rr(-0.5, 0.5), rr(0.6, 1.3), rr(-0.5, 0.5))), new THREE.Vector3(rr(-0.3, 0.3), rr(0.4, 0.9), rr(-0.3, 0.3)), 1.8, 0.26); } },
  petals: {
    tick(F, h, dt) {
      const w = h.opts.width ?? 12, n = dt * (h.opts.amount ?? 40) * (w / 12);
      for (let i = 0; i < n + (R() < n % 1 ? 1 : 0); i++) F.P.spawn('petal', h.pos.x + rr(-w, w) / 2, h.pos.y + rr(7, 12), h.pos.z + rr(-w, w) / 2, rr(-0.3, 0.3), -0.4, rr(-0.3, 0.3), 7, rr(0.08, 0.14), 0);
    },
  },
  leaves: {
    tick(F, h, dt) {
      const w = h.opts.width ?? 10, n = dt * (h.opts.amount ?? 20);
      for (let i = 0; i < n + (R() < n % 1 ? 1 : 0); i++) F.P.spawn('leaf', h.pos.x + rr(-w, w) / 2, h.pos.y + rr(5, 9), h.pos.z + rr(-w, w) / 2, rr(-0.6, 0.6) + 0.5, -0.2, rr(-0.4, 0.4), 6, rr(0.1, 0.17), 0);
    },
  },
  rain: {
    tick(F, h, dt) {
      const w = h.opts.width ?? 26, n = dt * (h.opts.amount ?? 260);
      for (let i = 0; i < n; i++) F.P.spawn('drip', h.pos.x + rr(-w, w) / 2, h.pos.y + rr(8, 14), h.pos.z + rr(-w, w) / 2, 0.6, -9, 0.3, 1.3, rr(0.03, 0.05), 0);
    },
  },
  fireflies: {
    tick(F, h, dt) {
      const w = h.opts.width ?? 14, n = dt * (h.opts.amount ?? 10);
      for (let i = 0; i < n + (R() < n % 1 ? 1 : 0); i++) F.P.spawn('spark', h.pos.x + rr(-w, w) / 2, h.pos.y + rr(0.4, 2.6), h.pos.z + rr(-w, w) / 2, rr(-0.25, 0.25), rr(-0.08, 0.12), rr(-0.25, 0.25), rr(2.5, 4.5), rr(0.05, 0.09), 0);
    },
  },
  fire: {
    start(F, h) {
      const l = F.light(0xff8a3a, 0, 14, 1.6);
      l.position.copy(h.pos).y += 0.8;
      h.objs.push(l); h.light = l;
      halo(F, h, 2.6 * (h.opts.size ?? 1), 0xff9a50, 0.45).position.copy(h.pos).y += 0.5;
    },
    tick(F, h, dt, time) {
      const s = h.opts.size ?? 1, p = h.pos;
      for (let i = 0; i < dt * 34 * s; i++) F.P.spawn('flame', p.x + rr(-0.3, 0.3) * s, p.y + 0.1, p.z + rr(-0.3, 0.3) * s, rr(-0.2, 0.2), rr(0.4, 1), rr(-0.2, 0.2), rr(0.4, 0.7), rr(0.25, 0.5) * s, 0.3);
      if (R() < dt * 8) F.P.spawn('ember', p.x, p.y + 0.5, p.z, 0, 0, 0, rr(0.8, 1.6), rr(0.03, 0.06), 0);
      if (R() < dt * 3) F.P.spawn('smoke', p.x, p.y + 1.2 * s, p.z, rr(-0.2, 0.2), 1.2, rr(-0.2, 0.2), 2.6, 0.4 * s, 2.2);
      h.light.intensity = (5 + Math.sin(time * 13) * 0.8 + Math.sin(time * 7.3) * 1.2) * s;
    },
  },
  // Only the warm, flickering light of a fire the world already draws.
  hearthlight: {
    start(F, h) {
      const l = F.light(0xff8a3a, 0, 16, 1.5);
      l.position.copy(h.pos).y += 1.0;
      h.objs.push(l); h.light = l;
    },
    tick(F, h, dt, time) { h.light.intensity = (5.5 + Math.sin(time * 13) * 0.8 + Math.sin(time * 7.3) * 1.2) * (h.opts.size ?? 1); },
  },
  smoke: { tick(F, h, dt) { if (R() < dt * (h.opts.amount ?? 6)) F.P.spawn('smoke', h.pos.x + rr(-0.5, 0.5), h.pos.y + 0.4, h.pos.z + rr(-0.5, 0.5), rr(-0.3, 0.3), 1, rr(-0.3, 0.3), 3.2, rr(0.5, 0.9), 2.4); } },
  mist: { tick(F, h, dt) { const w = h.opts.width ?? 16; if (R() < dt * 6) F.P.spawn('mist', h.pos.x + rr(-w, w) / 2, h.pos.y + rr(0.2, 1.4), h.pos.z + rr(-w, w) / 2, rr(-0.2, 0.2), 0.02, rr(-0.2, 0.2), 6, rr(2, 4), 1); } },
  whirlwind: {
    tick(F, h, dt, time) {
      for (let i = 0; i < dt * 60; i++) {
        const a = R() * 6.28, y = R() * 7, r = 0.6 + y * 0.45;
        F.P.spawn('dust', h.pos.x + Math.cos(a) * r, h.pos.y + y, h.pos.z + Math.sin(a) * r, -Math.sin(a) * 7 + Math.cos(a), 1.5, Math.cos(a) * 7 + Math.sin(a), 0.9, rr(0.5, 1.1), 1.4);
      }
      if (R() < dt * 10) F.P.spawn('leaf', h.pos.x + rr(-1, 1), h.pos.y + rr(0, 5), h.pos.z + rr(-1, 1), rr(-3, 3), 2, rr(-3, 3), 2, 0.14, 0);
    },
  },
  glow: {
    start(F, h) {
      const c = colorOf(h.opts.color, 0xffe2a0), r = h.opts.radius ?? 1.2;
      // A wide glow (radius over 4) is a soft light filling a place, its halo kept small and high.
      h.halo = halo(F, h, (r > 4 ? 4.5 : r * 3), c, r > 4 ? 0.25 : 0.55);
      h.halo.position.copy(h.pos).y += h.opts.height ?? (r > 4 ? 3.2 : 1);
      const l = F.light(c, r > 4 ? (h.opts.amount ?? 6) : 2.5, (r > 4 ? r * 3.5 : 6), r > 4 ? 1.1 : 2);
      l.position.copy(h.halo.position);
      h.objs.push(l);
      h.l = l;
    },
    anim(F, h, dt, time) { if (h.halo) { h.halo.position.copy(h.pos).y += h.opts.height ?? 1; h.l.position.copy(h.halo.position); h.halo.material.opacity = (h.on ? 0.5 : h.halo.material.opacity) + (h.on ? Math.sin(time * 2) * 0.08 : 0); } },
  },
  light: {
    start(F, h) {
      const c = colorOf(h.opts.color, 0xfff0c0);
      if (h.opts.to) {
        // A soul of light: from the body, up, and into the one it goes to.
        h.from = (h.opts.from ?? h.pos).clone();
        h.to = h.opts.to.clone();
        h.orb = halo(F, h, 1.6, c, 1);
        h.orb.position.copy(h.from);
        const l = F.light(c, 6, 10, 2);
        h.objs.push(l); h.l = l;
        h.flight = h.opts.time ?? 1.4;
      } else {
        const g = new THREE.CylinderGeometry(0.8, 1.4, 30, 20, 1, true);
        g.translate(0, 15, 0);
        const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, alphaMap: shaftTexture() });
        const col = new THREE.Mesh(g, m);
        col.position.copy(h.pos);
        addMesh(F, h, col, 0.18);
        halo(F, h, 4, c, 0.7).position.copy(h.pos).y += 0.6;
      }
    },
    tick(F, h, dt) {
      if (h.orb) {
        const k = Math.min(1, h.t / h.flight), e = k * k * (3 - 2 * k);
        h.orb.position.lerpVectors(h.from, h.to, e);
        h.orb.position.y += Math.sin(k * Math.PI) * 3;
        h.l.position.copy(h.orb.position);
        for (let i = 0; i < dt * 50; i++) F.P.spawn('spark', h.orb.position.x + rr(-0.15, 0.15), h.orb.position.y + rr(-0.15, 0.15), h.orb.position.z + rr(-0.15, 0.15), rr(-0.3, 0.3), rr(-0.2, 0.4), rr(-0.3, 0.3), rr(0.5, 1), rr(0.06, 0.12), 0);
        if (k >= 1) { h.orb.material.opacity = 0; h.on = false; h.ending = 0.3; }
      } else if (R() < dt * 30) {
        F.P.spawn('spark', h.pos.x + rr(-0.8, 0.8), h.pos.y + rr(0, 1), h.pos.z + rr(-0.8, 0.8), 0, rr(1, 3), 0, rr(1.5, 3), rr(0.06, 0.12), 0);
      }
    },
  },
};
