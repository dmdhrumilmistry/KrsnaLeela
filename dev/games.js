// Krsna Leela - minigame sandbox (served only by `npm run dev`):
//   /dev/games.html                       menu of games and real chapter presets
//   /dev/games.html?game=rhythm&params={...}
//   /dev/games.html?game=herd&preset=0
// Extra URL flags: bg=static (draw the scene once, for overlay screenshots),
// debug=1 (games publish their state on window.__kg for test bots),
// fast=1 (short result cards), touch=1 (pretend to be a touch device),
// auto=1 (ctx.autoplay). Esc pauses (as in the game).
// The mock ctx follows docs/ARCHITECTURE.md ("Minigame contract").
// (the games' fonts come with src/games/kit.js)
import * as THREE from 'three';
import { GAMES, WORLD_GAMES } from '../src/games/index.js';

const Q = new URLSearchParams(location.search);
const STATIC = Q.get('bg') === 'static';
const ASSET = '/';

// ------------------------------------------------------------------ the little world
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#e8b98a', 30, 140);
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 400);

const heightAt = (x, z) => 0.6 * Math.sin(x * 0.11) * Math.cos(z * 0.09) + 0.35 * Math.sin(x * 0.27 + z * 0.19) + (Math.hypot(x + 60, z + 50) < 40 ? Math.max(0, 14 - Math.hypot(x + 60, z + 50) * 0.35) : 0);

{ // sky dome
  const geo = new THREE.SphereGeometry(300, 32, 16);
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 vP; void main(){ float h = vP.y; vec3 top = vec3(0.30,0.42,0.70); vec3 mid = vec3(0.98,0.70,0.46); vec3 low = vec3(1.0,0.84,0.62); vec3 c = mix(low, mid, smoothstep(-0.02, 0.12, h)); c = mix(c, top, smoothstep(0.12, 0.6, h)); float sun = pow(max(0.0, dot(vP, normalize(vec3(-0.6,0.18,-0.8)))), 220.0); c += vec3(1.0,0.85,0.55) * sun * 2.0 + vec3(1.0,0.6,0.3) * pow(max(0.0, dot(vP, normalize(vec3(-0.6,0.18,-0.8)))), 8.0) * 0.35; gl_FragColor = vec4(c,1.0); }' });
  scene.add(new THREE.Mesh(geo, mat));
}
scene.add(new THREE.HemisphereLight('#ffe8c8', '#5a6a3a', 0.9));
const sun = new THREE.DirectionalLight('#ffd6a0', 2.4);
sun.position.set(-30, 22, -40); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 });
scene.add(sun); scene.add(sun.target);

{ // ground with painted grass colours
  const geo = new THREE.PlaneGeometry(260, 260, 130, 130);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position; const cols = [];
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    pos.setY(i, heightAt(x, z));
    const n = 0.5 + 0.5 * Math.sin(x * 0.7 + Math.sin(z * 0.5) * 2) * Math.cos(z * 0.6);
    const river = Math.abs(x - 22 - Math.sin(z * 0.05) * 6) < 5;
    if (river) c.set('#c9b48a'); else c.setHSL(0.2 + n * 0.06, 0.45, 0.30 + n * 0.12);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const g = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  g.receiveShadow = true; scene.add(g);
  // the Yamunā
  const rg = new THREE.PlaneGeometry(9, 260, 4, 60); rg.rotateX(-Math.PI / 2);
  const rp = rg.attributes.position;
  for (let i = 0; i < rp.count; i++) rp.setX(i, rp.getX(i) + 22 + Math.sin(rp.getZ(i) * 0.05) * 6);
  const river = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: '#2f6f8a', roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.9 }));
  river.position.y = 0.15; scene.add(river);
}
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
{ // trees, huts, a few bushes
  const trunkM = new THREE.MeshStandardMaterial({ color: '#6a4a30', roughness: 1 });
  const leafM = [new THREE.MeshStandardMaterial({ color: '#3f6e2e', roughness: 0.9, flatShading: true }), new THREE.MeshStandardMaterial({ color: '#557f32', roughness: 0.9, flatShading: true }), new THREE.MeshStandardMaterial({ color: '#2f5a2a', roughness: 0.9, flatShading: true })];
  for (let i = 0; i < 70; i++) {
    const x = (rnd() - 0.5) * 200, z = (rnd() - 0.5) * 200;
    if (Math.hypot(x, z) < 14 || Math.abs(x - 22) < 8) continue;
    const t = new THREE.Group();
    const h = 2.5 + rnd() * 3;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, h, 6), trunkM); tr.position.y = h / 2; tr.castShadow = true; t.add(tr);
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + rnd() * 1.2, 0), leafM[k % 3]); l.position.set((rnd() - 0.5) * 1.6, h + rnd() * 1.4, (rnd() - 0.5) * 1.6); l.castShadow = true; t.add(l); }
    t.position.set(x, heightAt(x, z), z); scene.add(t);
  }
  const wall = new THREE.MeshStandardMaterial({ color: '#d8b98a', roughness: 1 });
  const roof = new THREE.MeshStandardMaterial({ color: '#8a6a3a', roughness: 1, flatShading: true });
  for (const [x, z] of [[-9, -10], [-14, -3], [8, -14], [-4, -18]]) {
    const hut = new THREE.Group();
    const w = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 2.2, 14), wall); w.position.y = 1.1; w.castShadow = true; w.receiveShadow = true; hut.add(w);
    const r = new THREE.Mesh(new THREE.ConeGeometry(3, 2.2, 14), roof); r.position.y = 3.3; r.castShadow = true; hut.add(r);
    hut.position.set(x, heightAt(x, z), z); scene.add(hut);
  }
}

// ------------------------------------------------------------------ figures
const RIG_COL = { krsna: '#3a5ab8', krsna_prince: '#3a5ab8', balarama: '#f0ece0', sridama: '#e0a040', subala: '#d06040', stoka: '#a0c050', gopi_c: '#d04a8a', guard: '#7a4a3a', soldier: '#7a4a3a' };
const figures = [];
function makeFigure(rig, at, opts = {}) {
  const g = new THREE.Group();
  const animal = /calf|cow|bull|deer/.test(rig);
  const mats = [];
  const M = (c) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, transparent: true }); mats.push(m); return m; };
  if (animal) {
    const calf = rig.includes('calf');
    const s = calf ? 0.7 : 1;
    const col = rig === 'cow_brown' ? '#9a6a40' : calf ? '#e0c090' : '#f2ead8';
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42 * s, 1.0 * s, 4, 10), M(col)); body.rotation.z = Math.PI / 2; body.position.y = 0.95 * s; g.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32 * s, 0.36 * s, 0.55 * s), M(col)); head.position.set(0, 1.25 * s, 0); g.add(head);
    head.position.set(0, 1.2 * s, 0); head.userData.front = true;
    body.rotation.set(0, 0, 0); body.rotation.x = Math.PI / 2; body.position.z = -0.1;
    head.position.z = 0.75 * s;
    for (const [x, z] of [[-0.25, 0.45], [0.25, 0.45], [-0.25, -0.55], [0.25, -0.55]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.06 * s, 0.75 * s, 6), M(col)); l.position.set(x * s, 0.38 * s, z * s); g.add(l); }
    if (!calf) for (const x of [-0.12, 0.12]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.3, 6), M('#e8dcc0')); h.position.set(x, 1.5, 0.75); h.rotation.x = -0.4; g.add(h); }
  } else {
    const col = RIG_COL[rig] || '#c07040';
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.9, 4, 12), M(col)); body.position.y = 0.75; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), M(rig.startsWith('krsna') ? '#4a6ac8' : '#e0b088')); head.position.y = 1.55; g.add(head);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M('#e0b088')); nose.position.set(0, 1.55, 0.2); g.add(nose);
    if (rig.startsWith('krsna')) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.4, 6), M('#2a9a7a')); f.position.set(0.08, 1.85, 0); f.rotation.z = -0.3; g.add(f); }
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  scene.add(g);
  const fig = {
    rig, display_name: opts.name || { krsna: 'Kṛṣṇa', krsna_prince: 'Kṛṣṇa', stoka: 'Stoka', calf: 'Calf', cow: 'Cow' }[rig] || rig,
    obj: g, speed: 2.2, state: opts.state || 'idle', _target: null,
    get global_position() { return g.position.clone(); },
    set global_position(v) { g.position.set(v.x, heightAt(v.x, v.z), v.z); },
    teleport(v) { const p = resolve(v); g.position.set(p.x, heightAt(p.x, p.z), p.z); this._target = null; },
    face(t) { const p = t && t.x !== undefined ? t : null; if (p) { const a = Math.atan2(p.x - g.position.x, p.z - g.position.z); g.rotation.y = a; } },
    walk_to(p) { this._target = new THREE.Vector3(p.x, 0, p.z); return Promise.resolve(); },
    stop() { this._target = null; },
    flash() { mats.forEach((m) => m.emissive?.set('#ff5030')); setTimeout(() => mats.forEach((m) => m.emissive?.set('#000000')), 250); },
    emote(k) { console.log(`[emote] ${rig}: ${k}`); },
    set_alpha(a) { mats.forEach((m) => { m.opacity = a; }); g.visible = a > 0.01; },
    fade(a) { this.set_alpha(a); },
    get visible() { return g.visible; }, set visible(v) { g.visible = v; },
    head_position() { return g.position.clone().add(new THREE.Vector3(0, animal ? 1.4 : 1.75, 0)); },
    height_m() { return animal ? 1.4 : 1.7; },
  };
  const p = resolve(at);
  g.position.set(p.x, heightAt(p.x, p.z), p.z);
  figures.push(fig);
  return fig;
}
function removeFigure(f) { scene.remove(f.obj); const i = figures.indexOf(f); if (i >= 0) figures.splice(i, 1); }

// ------------------------------------------------------------------ marks
const MARKS = {
  center: [0, 0], courtyard: [0, -4], pen_gate: [-10, 8], cowshed: [-12, 4], door: [-6, -12], neighbour: [8, -10], neighbour2: [12, -4],
  left: [-9, 0], right: [9, 0], front: [0, 7], back: [0, -10], clearing: [-4, -12], camp: [6, -8], pond: [-8, -8], yadu_camp: [10, 6],
  kadamba: [14, 4], ghat: [16, -2], tulasi: [-3, -6], twin_trees: [-8, -4], path_west: [-14, 0], yard_left: [-6, 2], yard_right: [6, 2],
  herd: [-6, 10], far_left: [-16, 4], far_right: [16, 4], bower: [-7, -8], bower2: [7, -8], hill: [-10, -14], foot: [-8, -10], under: [-9, -12],
  shop: [5, -6], shop2: [-5, -6], palace: [0, -16], street: [0, -6], butter_pots: [2, -6], cart: [4, 4], fire: [0, -3],
};
function resolve(at) {
  if (!at && at !== 0) return new THREE.Vector3();
  if (at.global_position) return at.global_position;
  if (typeof at === 'object' && 'x' in at) return new THREE.Vector3(at.x, at.y || 0, at.z);
  const s = String(at);
  const [name, off] = s.split('+');
  let base = MARKS[name];
  if (!base) { let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0; base = [((h % 17) + 17) % 17 - 8, (((h >> 5) % 15) + 15) % 15 - 7]; }
  let [x, z] = base;
  if (off) { const [dx, dz] = off.split(',').map(Number); x += dx || 0; z += dz || 0; }
  return new THREE.Vector3(x, heightAt(x, z), z);
}

// ------------------------------------------------------------------ player and controls
const player = makeFigure('gopa', 'front');
player.display_name = 'Gopāla';
let control = false;
const keys = new Set();
addEventListener('keydown', (e) => keys.add(e.code));
addEventListener('keyup', (e) => keys.delete(e.code));
const stick = document.querySelector('.stick'), knob = stick.querySelector('i');
let touchVec = null, touchId = null, touchOrigin = null;
canvas.addEventListener('pointerdown', (e) => { if (!control) return; touchId = e.pointerId; touchOrigin = { x: e.clientX, y: e.clientY }; touchVec = { x: 0, y: 0 }; stick.style.display = 'block'; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; });
addEventListener('pointermove', (e) => { if (e.pointerId !== touchId || !touchOrigin) return; let dx = e.clientX - touchOrigin.x, dy = e.clientY - touchOrigin.y; const l = Math.hypot(dx, dy); if (l > 50) { dx *= 50 / l; dy *= 50 / l; } touchVec = { x: dx / 50, y: dy / 50 }; knob.style.transform = `translate(${dx}px, ${dy}px)`; });
addEventListener('pointerup', (e) => { if (e.pointerId !== touchId) return; touchId = null; touchVec = null; stick.style.display = 'none'; knob.style.transform = ''; });
let camYaw = 0, shakeAmt = 0;
const updaters = new Set();

// mock HUD: objective line and markers
const hud = document.getElementById('hud');
const objEl = hud.querySelector('.obj');
const markers = new Set();
function addMarker(at, label, icon) {
  const e = document.createElement('div'); e.className = 'mk'; e.innerHTML = `<i></i>${label || ''}`; hud.appendChild(e);
  const m = { at, e, icon, remove() { e.remove(); markers.delete(m); } };
  markers.add(m); return m;
}

// ------------------------------------------------------------------ audio
let actx = null; const buffers = new Map();
function audio() { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; }
async function loadBuf(name) {
  if (buffers.has(name)) return buffers.get(name);
  const p = fetch(`${ASSET}audio/sfx/${name}.ogg`).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => (b ? audio().decodeAudioData(b) : null)).catch(() => null);
  buffers.set(name, p); return p;
}
function sfx(name, vol = 0.7, pitch = 1) {
  window.__sfxLog = window.__sfxLog || []; window.__sfxLog.push(name);
  loadBuf(name).then((b) => { if (!b) return; const ac = audio(); const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = pitch || 1; const g = ac.createGain(); g.gain.value = vol ?? 0.7; s.connect(g); g.connect(ac.destination); s.start(); });
}
let musicEl = null, musicName = '';
function music(name) {
  if (name === musicName) return;
  musicName = name;
  if (musicEl) musicEl.pause();
  musicEl = new Audio(`${ASSET}audio/music/${name}.ogg`); musicEl.loop = true; musicEl.volume = 0.6;
  musicEl.play().catch(() => {});
}
let manifest = null;
fetch(`${ASSET}audio/manifest.json`).then((r) => r.json()).then((m) => { manifest = m; }).catch(() => {});

// ------------------------------------------------------------------ ctx
const layer = document.getElementById('layer');
// a stand-in for the game's pause menu: Esc (or the games' pause button) pauses, Esc or a tap resumes
let paused = false;
const pauseEl = document.createElement('div');
pauseEl.style.cssText = 'position:fixed;inset:0;z-index:200;display:none;place-items:center;background:#120a14c0;font:600 28px Georgia,serif;color:#ffcf6a;text-align:center';
pauseEl.innerHTML = '<div>Paused<div style="font-size:17px;color:#f4ead6;margin-top:8px">Esc or tap to resume</div></div>';
document.body.appendChild(pauseEl);
const setPaused = (v) => { paused = v; pauseEl.style.display = v ? 'grid' : 'none'; window.__paused = v; };
pauseEl.addEventListener('pointerdown', () => setPaused(false));
addEventListener('keydown', (e) => { if (e.code === 'Escape') setPaused(!paused); });
const touch = Q.get('touch') === '1' || matchMedia('(pointer: coarse)').matches;
const ctx = {
  layer, touch, debug: Q.get('debug') === '1', fastResult: Q.get('fast') === '1', autoplay: Q.get('auto') === '1',
  sfx, music,
  paused: () => paused, pause: () => setPaused(true),
  musicTime: () => (musicEl && !musicEl.paused ? musicEl.currentTime : null),
  musicInfo: (n) => manifest?.music?.[n] || null,
  t: (s) => String(s).replace(/\{name\}/g, 'Gopāla').replace(/\{sakha\}/g, 'Śrīdāmā'),
  leela: { stage: { resolve } },
  world: {
    player, scene, camera, THREE,
    resolve, heightAt,
    spawn: (rig, at, opts) => makeFigure(rig, at, opts),
    remove: removeFigure,
    control: (on) => { control = !!on; },
    objective: (t) => { objEl.textContent = t || ''; objEl.classList.toggle('on', !!t); },
    marker: addMarker,
    onUpdate: (fn) => { updaters.add(fn); return () => updaters.delete(fn); },
    figuresNear: (pos, r) => figures.filter((f) => f.global_position.distanceTo(pos) < r),
    shake: (a) => { shakeAmt = Math.max(shakeAmt, a); },
  },
};
window.__ctx = ctx; window.__player = player; window.__world = ctx.world;

// ------------------------------------------------------------------ loop
let last = performance.now(), orbit = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (paused) { renderer.render(scene, camera); requestAnimationFrame(frame); return; }
  // player movement
  if (control) {
    let mx = 0, mz = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
    if (touchVec) { mx += touchVec.x; mz += touchVec.y; }
    if (window.__botMove) { mx += window.__botMove.x; mz += window.__botMove.z; }
    const l = Math.hypot(mx, mz);
    if (l > 0.05) {
      const sp = (keys.has('ShiftLeft') ? 5.5 : 3.6) * Math.min(1, l);
      // camera-relative: forward is away from the camera
      const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
      const vx = (rx * mx - fx * mz) / l, vz = (rz * mx - fz * mz) / l;
      const p = player.obj.position;
      p.x += vx * sp * dt; p.z += vz * sp * dt; p.y = heightAt(p.x, p.z);
      player.obj.rotation.y = Math.atan2(vx, vz);
    }
  }
  // spawned figures walking
  for (const f of figures) {
    if (!f._target) continue;
    const p = f.obj.position; const dx = f._target.x - p.x, dz = f._target.z - p.z; const d = Math.hypot(dx, dz);
    if (d < 0.1) { f._target = null; continue; }
    const st = Math.min(d, (f.speed || 2) * dt);
    p.x += dx / d * st; p.z += dz / d * st; p.y = heightAt(p.x, p.z);
    f.obj.rotation.y = Math.atan2(dx, dz);
  }
  for (const fn of [...updaters]) fn(dt);
  // camera
  const pp = player.obj.position;
  if (WORLD_GAMES.includes(Q.get('game')) || control) {
    const dist = 9, h = 5.2;
    camera.position.set(pp.x + Math.sin(camYaw) * dist, pp.y + h, pp.z + Math.cos(camYaw) * dist);
    camera.lookAt(pp.x, pp.y + 1.2, pp.z);
  } else {
    if (!STATIC) orbit += dt * 0.03;
    camera.position.set(Math.sin(orbit) * 16, 6.5, Math.cos(orbit) * 16);
    camera.lookAt(0, 1.5, 0);
  }
  if (shakeAmt > 0.001) { camera.position.x += (Math.random() - 0.5) * shakeAmt; camera.position.y += (Math.random() - 0.5) * shakeAmt; shakeAmt *= 0.88; }
  sun.position.set(pp.x - 30, 22, pp.z - 40); sun.target.position.copy(pp);
  // markers
  for (const m of markers) {
    const v = resolve(m.at).clone(); v.y += 2.4;
    const s = v.project(camera);
    if (s.z > 1) { m.e.style.display = 'none'; continue; }
    m.e.style.display = ''; m.e.style.left = (s.x * 0.5 + 0.5) * innerWidth + 'px'; m.e.style.top = (-s.y * 0.5 + 0.5) * innerHeight + 'px';
  }
  renderer.render(scene, camera);
  if (!STATIC || WORLD_GAMES.includes(Q.get('game'))) requestAnimationFrame(frame);
  else setTimeout(() => requestAnimationFrame(frame), 1000);
}
requestAnimationFrame(frame);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

// ------------------------------------------------------------------ presets (real chapter calls)
const PRESETS = {
  tap: [
    { title: 'Churn the butter', hint: 'Pull the churning rope in rhythm with Yaśodā - tap, tap, tap!', icon: 'aff_elders', taps: 22, seconds: 9.0, sound: 'drum_dha' },
    { title: 'Milk the happy cow!', hint: 'Quick - before it all runs into the grass!', icon: 'aff_cows', taps: 22, seconds: 8.0, sound: 'splash' },
    { title: 'Run after the chariot!', hint: 'Run! Run! Faster!', icon: 'aff_sakha', taps: 400, seconds: 7.0, decay: 0.25, sound: 'step_grass' },
  ],
  rhythm: [
    { title: 'The rāsa dance', hint: 'Step with Him - left, right, with the bells!', music: 'rasa', beats: 32, icon: 'music', lanes: 2 },
    { title: 'Clap for Kṛṣṇa\'s dance', hint: 'Clap on the beat while the little cowherd dances!', music: 'vraja_day', beats: 18, icon: 'heart', lanes: 1 },
    { title: 'The dance on Kāliya\'s hoods', hint: 'Keep the beat as He stamps down each hood that rises!', music: 'rasa', beats: 32, icon: 'lotus', lanes: 2 },
  ],
  echo: [
    { title: 'Kṛṣṇa\'s flute lesson', rounds: 4, start_len: 3 },
    { title: 'The way home', hint: 'Kṛṣṇa plays a little tune on the lotus pads. Play it back to Him!', rounds: 4, start_len: 3 },
  ],
  shell: [
    { title: 'Where\'s your lunch?', hint: 'Subala hid your lunch bag under a pot. Watch the shuffle - then find it!', pots: 3, swaps: 6, speed: 1.0, prize_icon: 'keep_sweet' },
    { title: 'Where is the butter?', pots: 4, swaps: 7, speed: 1.2, prize_icon: 'item_butter' },
  ],
  hold: [
    { title: 'Prop up Govardhana!', hint: 'Hold your stick steady against the rock - don\'t let it slip!', seconds: 10.0, difficulty: 0.5, icon: 'keep_stone' },
    { title: 'A lamp for Devakī', hint: 'Hold to shelter the flame - keep it steady inside the band as the wind gusts.', seconds: 12.0, difficulty: 0.35, icon: 'keep_lamp' },
  ],
  catch: [
    { title: 'Butter flying everywhere!', hint: 'Catch the flying butter in your pot - dodge the splashes!', item: 'item_butter', bad: 'item_flower', count: 12, seconds: 18 },
    { title: 'Kadamba blossoms!', item: 'keep_kadamba', count: 12, seconds: 12.0 },
    { title: 'The sweetest fruit in the world', hint: 'Catch the falling palm fruit - but not the falling branches!', item: 'keep_ball', bad: 'keep_stone', count: 14, seconds: 18 },
  ],
  count: [
    { animal: 'calf', total: 5, question: 'How many \'sheep\' are still left in the meadow?' },
    { animal: 'cow', total: 7, rows: 3, question: 'How many cows came charging down the hill?' },
  ],
  trace: ['lotus', 'tilak', 'flute', 'footprints', 'conch', 'om'].map((s) => ({ title: { lotus: 'Draw a lotus for Rukmiṇī', tilak: 'The protecting tilaka', flute: 'Draw His flute in the sand', footprints: 'His footprints', conch: 'The conch', om: 'Om' }[s], shape: s })),
  offer: [
    { title: 'Offerings for Govardhana', need: 4, items: [{ icon: 'item_butter', name: 'Fresh butter', good: true }, { icon: 'item_flower', name: 'Jasmine flowers', good: true }, { icon: 'keep_sweet', name: 'Laḍḍus', good: true }, { icon: 'keep_rice', name: 'Sweet rice', good: true }, { icon: 'keep_pot', name: 'Cracked pot', good: false }, { icon: 'keep_stone', name: 'Plain pebble', good: false }] },
    { title: 'A gift for the One who is coming', need: 3, items: [{ icon: 'item_flower', name: 'Wildflowers', good: true }, { icon: 'item_butter', name: 'Fresh butter', good: true }, { icon: 'tulasi', name: 'A tulasī leaf', good: true }, { icon: 'keep_jewel', name: 'Kaṁsa\'s gold', good: false }, { icon: 'keep_stone', name: 'A sharp stone', good: false }] },
  ],
  memory: [
    { title: 'Brahmā\'s puzzle', hint: 'Brahmā can\'t tell the boys apart. Can you match the pairs?', icons: ['aff_sakha', 'aff_cows', 'keep_flute', 'keep_horn', 'keep_feather', 'keep_bell'], seconds: 60 },
    { title: 'Remember His wonders', icons: ['item_butter', 'item_butter', 'keep_rope', 'keep_rope', 'keep_lotus', 'keep_lotus', 'keep_stone', 'keep_stone', 'keep_horn', 'keep_horn', 'keep_bell', 'keep_bell'], seconds: 60 },
    { title: 'Match Balarāma\'s holy places', icons: ['item_flower', 'keep_lotus', 'keep_conch', 'keep_lamp'], seconds: 40 },
  ],
  gather: [
    { label: 'flower', icon: 'item_flower', count: 4, objective: 'Gather flowers for Kātyāyanī', spots: ['kadamba+1,1.2', 'left+3,0', 'ghat+1,1.6', 'right+-3,0.4'] },
    { label: 'rope', icon: 'keep_rope', count: 4, objective: 'Gather ropes from the houses of Gokula', spots: ['neighbour+0,1', 'neighbour2+0,1', 'cart+0.8,0', 'cowshed+-2,1.6'], on_pick: async (i) => { console.log('on_pick', i); await new Promise((r) => setTimeout(r, 400)); } },
    { label: 'handful of flat rice', icon: 'keep_rice', count: 4, objective: 'Help Sudāmā\'s wife gather flat rice', time_limit: 60 },
  ],
  herd: [
    { animal: 'calf', count: 5, pen: 'pen_gate', objective: 'Lead the calves safely into the pen' },
    { animal: 'cow', count: 3, pen: 'left', objective: 'Lead the cows to the left meadow' },
  ],
  dodge: [
    { hazard: 'debris', seconds: 14.0, density: 1.0, objective: 'Dodge the flying debris in the whirlwind!' },
    { hazard: 'hail', seconds: 10.0, density: 0.6 },
    { hazard: 'fire', seconds: 10.0, density: 0.6 },
    { hazard: 'embers', seconds: 14.0, density: 1.2, objective: 'Burning embers are falling - keep clear of the shadows!' },
  ],
  sneak: [
    () => ({ target: 'door', watchers: [makeFigure('guard', 'left+2,-6'), makeFigure('guard', 'right+-1,-8')], objective: 'Follow Vasudeva out past the sleeping guards', sight: 4.5 }),
    () => ({ target: 'left+-1,0', watchers: [makeFigure('sridama', 'center+-3,-2'), makeFigure('stoka', 'center+2,-3'), makeFigure('subala', 'left+3,2')], objective: 'Slip away after Kṛṣṇa without the boys noticing' }),
  ],
  seek: [
    { who: 'krsna_prince', spots: ['camp', 'pond', 'yadu_camp', 'left', 'right'], hint_lines: ['Maybe near the camps.', 'He loves water - try the pond.', 'Look where the Yadus gather.', 'Could He be at the edge of the crowd?'] },
    { who: 'stoka', spots: ['hill', 'foot+-4,0', 'left+2,0', 'right+-2,0'], hint_lines: ['The grass is flattened, as if something heavy was dragged.', 'Faint knocking from inside the hill...', 'Behind a boulder - voices!'] },
  ],
};
window.__PRESETS = PRESETS;

// ------------------------------------------------------------------ run
const name = Q.get('game');
if (!name) {
  const m = document.createElement('div'); m.className = 'menu';
  m.innerHTML = '<h1>Minigames</h1><div style="opacity:.8">Krsna Leela sandbox. Pick a game and a preset (real calls from the chapters).</div>' +
    Object.keys(GAMES).map((g) => `<div class="g"><b>${g}</b>${(PRESETS[g] || [{}]).map((pr, i) => `<a href="?game=${g}&preset=${i}">${typeof pr === 'function' ? `preset ${i}` : (pr.title || pr.objective || pr.hazard || pr.who || pr.label || pr.animal || 'preset ' + i)}</a>`).join('')}<a href="?game=${g}&touch=1&preset=0">as touch</a></div>`).join('');
  document.body.appendChild(m);
} else {
  let params = {};
  if (Q.get('params')) { try { params = JSON.parse(Q.get('params')); } catch (e) { console.error('bad params', e); } }
  else { const pr = (PRESETS[name] || [])[Number(Q.get('preset') || 0)]; params = typeof pr === 'function' ? pr() : (pr || {}); }
  if (Q.get('params') && (name === 'sneak') && !params.watchers) params.watchers = [makeFigure('guard', 'left+2,-6')];
  const start = async () => {
    await new Promise((r) => setTimeout(r, 300));
    if (WORLD_GAMES.includes(name)) control = true;
    window.__result = null;
    const r = await GAMES[name](ctx, params);
    window.__result = r;
    console.log('[minigame result]', name, r);
    control = WORLD_GAMES.includes(name);
    const box = document.createElement('div'); box.className = 'res';
    const shown = { ...r }; if (shown.figure) shown.figure = shown.figure.rig;
    box.textContent = `${name} -> ${JSON.stringify(shown, null, 1)}\n`;
    const again = document.createElement('a'); again.href = location.href; again.textContent = 'Play again';
    const menu = document.createElement('a'); menu.href = '?'; menu.textContent = 'Menu';
    box.append(again, menu); document.body.appendChild(box);
  };
  start();
}
