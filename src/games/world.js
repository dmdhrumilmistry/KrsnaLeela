// Krsna Leela - helpers for the minigames played in the 3D world: ground decals
// that follow the terrain (rings, shadows, view cones), floating icon beacons,
// 3D particle bursts, screen-space bubbles, the "use" prompt and the per-frame
// update, all cleaned up when the game ends.
import * as THREE from 'three';
import { el, icon, clamp } from './kit.js';
import { iconImage } from './icons.js';

const DECAL_VS = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const DECAL_FS = `
uniform int uKind; uniform vec3 uColor; uniform float uAlpha; uniform float uRadius; uniform float uTime; uniform float uSpread;
varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = 0.0;
  if (uKind == 0) {            // soft shadow disc of radius uRadius (0..1)
    float e = smoothstep(uRadius, uRadius * 0.55, r);
    float rim = smoothstep(uRadius - 0.06, uRadius - 0.02, r) * smoothstep(uRadius + 0.02, uRadius - 0.02, r);
    a = e * 0.85 + rim * 0.6;
  } else if (uKind == 1) {     // ornamental ring
    float band = smoothstep(0.80, 0.86, r) * smoothstep(0.98, 0.92, r);
    float ang = atan(p.y, p.x);
    float dash = step(0.0, sin(ang * 24.0 + uTime * 1.5));
    float inner = smoothstep(0.62, 0.66, r) * smoothstep(0.70, 0.66, r) * dash;
    float fill = smoothstep(0.9, 0.0, r) * 0.18 * (0.75 + 0.25 * sin(uTime * 3.0));
    a = band + inner * 0.8 + fill;
  } else {                     // view cone: uv.x = along (0 at eye .. 1 at the far edge), uv.y = across (0..1)
    float along = vUv.x; float across = abs(vUv.y * 2.0 - 1.0);
    float edge = smoothstep(1.0, 0.86, across);
    float far = smoothstep(1.0, 0.82, along);
    float stripes = 0.85 + 0.15 * sin(along * 30.0 - uTime * 4.0);
    a = (0.75 - along * 0.4) * edge * far * stripes + smoothstep(0.9, 1.0, across) * far * 0.5;
  }
  gl_FragColor = vec4(uColor, a * uAlpha);
  if (gl_FragColor.a < 0.004) discard;
}`;

let _soft = null;
function softTexture() {
  if (_soft) return _soft;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(255,255,255,0.8)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  _soft = new THREE.CanvasTexture(c);
  _soft.colorSpace = THREE.SRGBColorSpace;
  return _soft;
}

export class WorldKit {
  constructor(ctx, S) {
    this.ctx = ctx; this.S = S; this.w = ctx.world || {};
    this.scene = this.w.scene;
    this.group = new THREE.Group(); this.group.name = 'minigame';
    if (this.scene) this.scene.add(this.group);
    this.markers = []; this.decals = []; this.parts = []; this.bubbles = []; this.time = 0;
    this.disposables = [];
  }
  get player() { return this.w.player; }
  pos() { const p = this.player?.global_position; return p ? new THREE.Vector3(p.x, p.y, p.z) : new THREE.Vector3(); }
  resolve(at) {
    if (at && typeof at === 'object' && 'x' in at && 'z' in at && !('global_position' in at)) return new THREE.Vector3(at.x, at.y || 0, at.z);
    if (at && at.global_position) { const p = at.global_position; return new THREE.Vector3(p.x, p.y, p.z); }
    try { const v = this.w.resolve?.(at); if (v) return new THREE.Vector3(v.x, v.y, v.z); } catch { /* fall through */ }
    return this.pos();
  }
  ground(x, z) { try { const h = this.w.heightAt?.(x, z); return Number.isFinite(h) ? h : 0; } catch { return 0; } }
  control(on) { try { this.w.control?.(on); } catch { /* ignore */ } }
  objective(text) { try { this.w.objective?.(text ? this.S.t(text) : ''); } catch { /* ignore */ } }
  marker(at, label = '', iconName = 'star') {
    let m = null;
    try { m = this.w.marker?.(at, label ? this.S.t(label) : '', iconName); } catch { m = null; }
    const h = { remove: () => { try { m?.remove?.(); } catch { /* ignore */ } const i = this.markers.indexOf(h); if (i >= 0) this.markers.splice(i, 1); } };
    this.markers.push(h);
    return h;
  }
  teleport(fig, v) {
    try { if (typeof fig.teleport === 'function') fig.teleport(v); else fig.global_position = v; } catch { /* ignore */ }
  }

  /** Per-frame update through the director's loop (falls back to our own). Resolves when fn returns false. */
  run(fn) {
    return new Promise((resolve) => {
      let stopped = false;
      const tick = (dt) => {
        if (stopped || this.S.dead) return false;
        dt = Math.min(0.1, dt || 0.016);
        this.time += dt;
        this._step(dt);
        const r = fn(dt);
        if (r === false) { stopped = true; un?.(); resolve(); return false; }
        return true;
      };
      let un = null;
      if (typeof this.w.onUpdate === 'function') {
        un = this.w.onUpdate((dt) => { tick(dt); });
        this.disposables.push(() => { stopped = true; un?.(); resolve(); });
      } else {
        this.S.loop((dt) => tick(dt)).then(resolve);
      }
    });
  }

  // -------------------------------------------------------------- decals
  /** A terrain-hugging decal. kind: 'disc' | 'ring' | 'cone'. */
  decal(kind, { color = '#ffcf6a', alpha = 1, segs = 14, size = 2, radius = 1, spread = 0.6 } = {}) {
    const geo = new THREE.PlaneGeometry(1, 1, segs, segs);
    const mat = new THREE.ShaderMaterial({
      vertexShader: DECAL_VS, fragmentShader: DECAL_FS, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      blending: kind === 'disc' ? THREE.NormalBlending : THREE.AdditiveBlending,
      uniforms: { uKind: { value: kind === 'disc' ? 0 : kind === 'ring' ? 1 : 2 }, uColor: { value: new THREE.Color(color) }, uAlpha: { value: alpha }, uRadius: { value: radius }, uTime: { value: 0 }, uSpread: { value: spread } },
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = 5;
    this.group.add(mesh);
    const d = { kind, mesh, mat, geo, size, spread, segs };
    this.decals.push(d);
    return d;
  }
  /** Lay a disc/ring decal centred at x,z with the given world size (diameter). */
  placeDecal(d, x, z, size = d.size, lift = 0.07) {
    d.size = size; d.x = x; d.z = z;
    const pos = d.geo.attributes.position, uv = d.geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      const wx = x + (u - 0.5) * size, wz = z - (v - 0.5) * size;
      pos.setXYZ(i, wx, this.ground(wx, wz) + lift, wz);
    }
    pos.needsUpdate = true; d.geo.computeBoundingSphere();
  }
  /** Lay a cone decal from (x,z) facing yaw (radians, 0 = +z), length len, half-angle via spread (tan). */
  placeCone(d, x, z, yaw, len, spread = d.spread, lift = 0.08) {
    const pos = d.geo.attributes.position, uv = d.geo.attributes.uv;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      const along = u * len, across = (v * 2 - 1) * along * spread;
      const wx = x + fx * along + rx * across, wz = z + fz * along + rz * across;
      pos.setXYZ(i, wx, this.ground(wx, wz) + lift, wz);
    }
    pos.needsUpdate = true; d.geo.computeBoundingSphere();
  }
  removeDecal(d) { this.group.remove(d.mesh); d.geo.dispose(); d.mat.dispose(); const i = this.decals.indexOf(d); if (i >= 0) this.decals.splice(i, 1); }

  // -------------------------------------------------------------- beacons
  /** A floating icon with a soft glow and a light shaft, bobbing above `at`. */
  beacon(at, iconName = 'star', { color = '#ffd27a', height = 1.1, scale = 0.75 } = {}) {
    const v = this.resolve(at);
    const g = new THREE.Group();
    g.position.set(v.x, this.ground(v.x, v.z), v.z);
    const glowMat = new THREE.SpriteMaterial({ map: softTexture(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85, fog: false });
    const glow = new THREE.Sprite(glowMat); glow.scale.set(1.6 * scale, 1.6 * scale, 1); glow.position.y = height; g.add(glow);
    const iconMat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, opacity: 0, fog: false });
    const ic = new THREE.Sprite(iconMat); ic.scale.set(scale, scale, 1); ic.position.y = height; ic.renderOrder = 6; g.add(ic);
    iconImage(iconName, 128).then((img) => {
      if (!img) return;
      const c = document.createElement('canvas'); c.width = c.height = 128;
      c.getContext('2d').drawImage(img, 0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      iconMat.map = tex; iconMat.opacity = 1; iconMat.needsUpdate = true;
      this.disposables.push(() => tex.dispose());
    });
    const shaftGeo = new THREE.CylinderGeometry(0.05, 0.32, 2.6, 16, 1, true);
    const shaftMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const shaft = new THREE.Mesh(shaftGeo, shaftMat); shaft.position.y = 1.3; g.add(shaft);
    this.group.add(g);
    const b = { g, glow, ic, shaft, height, phase: Math.random() * 6, alive: true };
    b.update = (t) => {
      ic.position.y = glow.position.y = height + Math.sin(t * 2.2 + b.phase) * 0.12;
      glowMat.opacity = 0.65 + Math.sin(t * 3 + b.phase) * 0.2;
      ic.material.rotation = Math.sin(t * 1.5 + b.phase) * 0.12;
    };
    b.remove = () => {
      b.alive = false; this.group.remove(g);
      glowMat.dispose(); iconMat.dispose(); shaftGeo.dispose(); shaftMat.dispose();
    };
    this._beacons = this._beacons || []; this._beacons.push(b);
    return b;
  }

  // -------------------------------------------------------------- particles
  /** 3D burst of glowing motes. kind: spark | petal | dust | splash | ember | leaf */
  burst(at, { kind = 'spark', count = 24, speed = 3, color, up = 2, size = 0.18, life = 1.1, gravity } = {}) {
    if (!this.scene) return;
    const v = this.resolve(at);
    const cols = color ? [color] : ({ spark: ['#fff3b0', '#ffd27a', '#ffb347'], petal: ['#ffb3cc', '#f58bb0', '#ffd27a', '#ffffff'], dust: ['#c8b090', '#a88a68', '#e0d0b0'], splash: ['#e8f8ff', '#a8dcf0', '#ffffff'], ember: ['#ffb040', '#ff7020', '#ffe080'], leaf: ['#8fd46a', '#5aa64a', '#c6e88a'] }[kind] || ['#ffffff']);
    const geo = new THREE.BufferGeometry();
    const P = new Float32Array(count * 3), C = new Float32Array(count * 3), Vv = [];
    const col = new THREE.Color();
    for (let i = 0; i < count; i++) {
      P[i * 3] = v.x; P[i * 3 + 1] = v.y + 0.2; P[i * 3 + 2] = v.z;
      const a = Math.random() * Math.PI * 2, s = speed * (0.3 + Math.random() * 0.8);
      Vv.push(new THREE.Vector3(Math.cos(a) * s, up * (0.5 + Math.random()), Math.sin(a) * s));
      col.set(cols[Math.floor(Math.random() * cols.length)]); C[i * 3] = col.r; C[i * 3 + 1] = col.g; C[i * 3 + 2] = col.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const additive = kind !== 'dust' && kind !== 'leaf' && kind !== 'petal';
    const mat = new THREE.PointsMaterial({ size, map: softTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true, fog: false });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 7;
    this.group.add(pts);
    this.parts.push({ pts, geo, mat, V: Vv, t: 0, life, g: gravity ?? (kind === 'ember' ? -0.5 : kind === 'petal' || kind === 'leaf' ? 2.5 : 6) });
  }

  // -------------------------------------------------------------- screen space
  project(v) {
    const cam = this.w.camera;
    if (!cam) return null;
    const p = new THREE.Vector3(v.x, v.y, v.z).project(cam);
    if (p.z > 1 || p.z < -1) return null;
    const r = (this.ctx.layer || document.body).getBoundingClientRect();
    return { x: (p.x * 0.5 + 0.5) * (r.width || window.innerWidth), y: (-p.y * 0.5 + 0.5) * (r.height || window.innerHeight) };
  }
  /** A text bubble that floats over a world point (function returning a Vector3). */
  bubble(getPos, text = '?') {
    const b = el('div', 'kg-bubble'); b.textContent = text; this.S.root.appendChild(b);
    const h = { el: b, getPos, set: (t, cls = '') => { b.textContent = t; b.className = 'kg-bubble ' + cls; }, hide: (v) => { b.style.opacity = v ? 0 : 1; }, remove: () => { b.remove(); const i = this.bubbles.indexOf(h); if (i >= 0) this.bubbles.splice(i, 1); } };
    this.bubbles.push(h);
    return h;
  }
  banner(title, hint = '') {
    const b = el('div', 'kg-banner', `<div class="t"></div><div class="h"></div>`);
    b.querySelector('.t').textContent = this.S.t(title); b.querySelector('.h').textContent = this.S.t(hint);
    this.S.root.appendChild(b);
    setTimeout(() => b.remove(), 5300);
  }
  /** Bottom "use" prompt: show(text) / hide(). onUse fires on E / Enter / F or a tap on it. */
  prompt(onUse) {
    const pr = el('div', 'kg-prompt'); this.S.root.appendChild(pr);
    let on = false;
    this.S.on(pr, 'pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (on) onUse(); });
    this.S.keyDown((e) => { if (on && !e.repeat && (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'KeyF' || e.code === 'NumpadEnter')) { onUse(); return true; } return false; });
    return {
      show: (text) => { const k = this.S.pad ? '<kbd>X</kbd> ' : this.S.touch ? '' : '<kbd>E</kbd> '; const html = `${k}${text}`; if (pr.innerHTML !== html) pr.innerHTML = html; pr.classList.add('on'); on = true; },
      hide: () => { pr.classList.remove('on'); on = false; },
    };
  }
  meter(iconName, text = '') {
    const m = el('div', 'kg-meter', `<span class="i">${icon(iconName)}</span><span class="v"></span><span class="bar"><i></i></span>`);
    this.S.root.appendChild(m);
    const v = m.querySelector('.v'), bar = m.querySelector('.bar i');
    v.textContent = text;
    return { el: m, set: (t, f) => { v.textContent = t; if (f != null) bar.style.transform = `scaleX(${clamp(f, 0, 1)})`; }, noBar: () => { m.querySelector('.bar').remove(); } };
  }

  /** End-of-game flourish in the world: a banner, petals around the player, a chime. */
  async flourish(title, sub = '', won = true) {
    this.S.sfx(won ? 'success' : 'chime', 0.7);
    const at = this.pos(); at.y += 1.4;
    this.burst(at, { kind: 'petal', count: 40, speed: 2.2, up: 3 });
    this.burst(at, { kind: 'spark', count: 30, speed: 2.8, up: 3 });
    const b = el('div', 'kg-banner', '<div class="t"></div><div class="h"></div>');
    b.style.animationDuration = '2.4s';
    b.querySelector('.t').textContent = this.S.t(title); b.querySelector('.h').textContent = this.S.t(sub);
    this.S.root.appendChild(b);
    const r = this.S.root.getBoundingClientRect();
    if (won) this.S.fx.rain(36, 1.2);
    else this.S.fx.burst(r.width / 2, r.height * 0.25, { kind: 'spark', count: 16, speed: 200 });
    await this.S.wait(this.ctx.fastResult ? 0.4 : 2.0);
  }

  _step(dt) {
    const t = this.time;
    for (const d of this.decals) d.mat.uniforms.uTime.value = t;
    if (this._beacons) for (const b of this._beacons) if (b.alive) b.update(t);
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.t += dt;
      const pos = p.geo.attributes.position;
      for (let k = 0; k < p.V.length; k++) {
        const v = p.V[k];
        v.y -= p.g * dt; v.multiplyScalar(0.985);
        pos.setXYZ(k, pos.getX(k) + v.x * dt, pos.getY(k) + v.y * dt, pos.getZ(k) + v.z * dt);
      }
      pos.needsUpdate = true;
      p.mat.opacity = Math.max(0, 1 - p.t / p.life);
      if (p.t >= p.life) { this.group.remove(p.pts); p.geo.dispose(); p.mat.dispose(); this.parts.splice(i, 1); }
    }
    for (const b of this.bubbles) {
      const s = this.project(b.getPos());
      if (!s) { b.el.style.display = 'none'; continue; }
      b.el.style.display = ''; b.el.style.left = s.x + 'px'; b.el.style.top = s.y + 'px';
    }
  }

  dispose() {
    for (const f of this.disposables.splice(0)) { try { f(); } catch { /* ignore */ } }
    for (const m of this.markers.slice()) m.remove();
    for (const d of this.decals.slice()) this.removeDecal(d);
    if (this._beacons) for (const b of this._beacons) if (b.alive) b.remove();
    for (const p of this.parts) { p.geo.dispose(); p.mat.dispose(); }
    this.parts = [];
    for (const b of this.bubbles.slice()) b.remove();
    if (this.scene) this.scene.remove(this.group);
    this.objective('');
  }
}

/** Move a figure toward a point: through its own walk_to when it has one (so it animates), else by hand. */
export function steer(fig, target, dt, speed, state) {
  const p = fig.global_position;
  const dx = target.x - p.x, dz = target.z - p.z;
  const d = Math.hypot(dx, dz);
  if (typeof fig.walk_to === 'function' && !fig.__kgManual) {
    state.t = (state.t || 0) - dt;
    if (state.t <= 0 || (state.last && Math.hypot(state.last.x - target.x, state.last.z - target.z) > 1.2)) {
      state.t = 0.3; state.last = { x: target.x, z: target.z };
      if (d > 0.25) {
        try { if ('speed' in fig) fig.speed = speed; const r = fig.walk_to(new THREE.Vector3(target.x, target.y, target.z), speed > 3); if (r && r.catch) r.catch(() => {}); } catch { fig.__kgManual = true; }
      } else { try { fig.stop?.(); } catch { /* ignore */ } }
    }
    return d;
  }
  if (d > 0.2) {
    const step = Math.min(d - 0.15, speed * dt);
    const nx = p.x + dx / d * step, nz = p.z + dz / d * step;
    const v = new THREE.Vector3(nx, p.y, nz);
    try { fig.global_position = v; } catch { /* ignore */ }
    try { fig.face?.(new THREE.Vector3(target.x, p.y, target.z)); } catch { /* ignore */ }
  }
  return d;
}

export { THREE };
