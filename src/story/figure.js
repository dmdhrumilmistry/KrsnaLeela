// A Figure: one actor of the story, as the scripts see it. It wraps a body,
// whichever there is for its rig:
//   a person   - a rigged GLB from public/characters (the rig's own, or the
//                nearest stand-in, dyed and sized, until it exists);
//   an animal  - one of the instanced Blender animals (cow, calf, peacock...);
//   a beast    - a demon or great creature from src/beasts (loadBeast);
//   a stand-in - for a beast not yet made: a dark shape of its size.
// Bodies load asynchronously; the Figure stands, walks and turns from the
// moment it is made, and the body appears when it is ready.

import * as THREE from 'three';
import { Character, loadGLB, unloadGLB, STATES } from '../player/character.js';
import { FACE } from '../player/acting.js';
import { layDown } from '../player/pain.js';
import { Props } from '../player/props.js';
import { ground } from '../core/ground.js';
import { clamp, damp, angleDelta, smoothstep } from '../core/math.js';
import { Herd, loadCreatures } from '../world/creatures.js';
import { gaitFor, hipOf } from '../game/pastures.js';

const beastMods = import.meta.glob('../beasts/index.js');
const loadBeastMod = Object.values(beastMods)[0];

const BASE = import.meta.env.BASE_URL;
const UNIT = 1.75 / 521; // the old rig units to metres (Nanda is 1.75 m)

// ---------------------------------------------------------------- who is who
// [display name, height in old units, stand-in person, cloth dye]
const P = (name, u, stand, dye) => ({ kind: 'person', name, h: u * UNIT, stand, dye });
const A = (name, u, animal, tint, young = 0) => ({ kind: 'animal', name, h: u * UNIT, animal, tint, young });
const B = (name, u, like) => ({ kind: 'beast', name, h: u * UNIT, like });
export const RIGS = {
  krsna: P('Kṛṣṇa', 435), krsna_baby: P('Kṛṣṇa', 303), krsna_prince: P('Kṛṣṇa', 526),
  balarama: P('Balarāma', 427), balarama_prince: P('Balarāma', 514),
  yasoda: P('Yaśodā', 485), rohini: P('Rohiṇī', 480), nanda: P('Nanda Mahārāja', 521),
  sridama: P('Śrīdāmā', 447), subala: P('Subala', 394), stoka: P('Stoka-Kṛṣṇa', 372),
  gopi_a: P('Lalitā', 431), gopi_b: P('Viśākhā', 431), gopi_c: P('Gopī', 436), gopi_elder: P('Elder gopī', 470),
  gopa_elder: P('Elder gopa', 505), player_gopa: P('You', 394), player_gopi: P('You', 431),
  akrura: P('Akrūra', 516), arjuna: P('Arjuna', 545), brahma: P('Lord Brahmā', 570),
  brahmana: P('Brāhmaṇa', 494), demigod: P('Demigod', 541), devaki: P('Devakī', 485),
  draupadi: P('Draupadī', 480), garga: P('Garga Muni', 526),
  indra: P('Indra', 567), jambavan: P('Jāmbavān', 647), jarasandha: P('Jarāsandha', 654), kamsa: P('King Kaṁsa', 573),
  king: P('King', 536), mustika: P('Muṣṭika', 670), chanura: P('Cāṇūra', 706),
  narada: P('Nārada Muni', 481), putana: P('Pūtanā', 499), pralamba: P('Pralambāsura', 829),
  rukmini: P('Rukmiṇī', 485), sankhacuda: P('Śaṅkhacūḍa', 674), satyabhama: P('Satyabhāmā', 480),
  sisupala: P('Śiśupāla', 549), soldier: P('Soldier', 515), sudama: P('Sudāmā', 489),
  uddhava: P('Uddhava', 466), vasudeva: P('Vasudeva', 521),
  // Not modelled: worn by the nearest of the cast, dyed.
  durga: P('Durgā', 556, 'rukmini', 0xc02020), naga_wife: P('Nāga-patnī', 530, 'satyabhama', 0x207a7a),
  siva: P('Lord Śiva', 580, 'brahmana', 0x9a7a5a), vyomasura: P('Vyomāsura', 775, 'pralamba'),
  cow: A('Cow', 343, 'cow', 0xffffff), calf: A('Calf', 205, 'cow', 0xfff4e8, 1), cow_brown: A('Brown cow', 333, 'cow', 0xb07a50),
  peacock: A('Peacock', 210, 'peacock', 0xffffff), deer: A('Deer', 300, 'deer', 0xffffff), swan: A('Swan', 150, 'swan', 0xffffff), goat: A('Goat', 200, 'goat', 0xffffff),
  elephant: A('Elephant', 800, 'elephant', 0xffffff), bird: A('Bird', 60, 'bird', 0xffffff),
  kaliya: B('Kāliya', 870, 'serpent'), bakasura: B('Bakāsura', 981, 'swan'), aghasura_head: B('Aghāsura', 668, 'serpent'), dhenuka: B('Dhenukāsura', 482, 'cow'),
  arista: B('Ariṣṭāsura', 561, 'cow'), kesi: B('Keśī', 640, 'deer'), vatsasura: B('Vatsāsura', 218, 'cow'), trnavarta: B('Tṛṇāvarta', 1905, 'wind'),
  kuvalayapida: B('Kuvalayāpīḍa', 545, 'elephant'), garuda: B('Garuḍa', 818, 'bird'), airavata: B('Airāvata', 1072, 'elephant'), hamsa: B('Haṁsa', 300, 'swan'),
  surabhi: B('Surabhi', 378, 'cow'),
};
/** The beasts' own names for rigs the scripts spell otherwise. */
const BEAST_FILE = { trnavarta: 'trinavarta' };
// Beasts that are kinds of animal in this telling stand in as tinted animals.
const BEAST_TINT = { dhenuka: 0x5a4a40, arista: 0x2a2420, vatsasura: 0x7a6a60, kesi: 0x3a3028, kuvalayapida: 0x5a5a60, airavata: 0xffffff, bakasura: 0xe8e8e8, hamsa: 0xffffff, garuda: 0xd0a040 };

export function rigInfo(id) {
  if (RIGS[id]) return RIGS[id];
  const base = Object.keys(RIGS).sort((a, b) => b.length - a.length).find((k) => id.startsWith(k));
  return base ? RIGS[base] : P(id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), 480, 'gopa_elder');
}
/** The rig whose model a figure wears: its own, or the nearest it is a kind of. */
function modelId(id) {
  if (!INDEX || INDEX[id]) return id;
  const base = Object.keys(INDEX).sort((a, b) => b.length - a.length).find((k) => id.startsWith(k));
  return base ?? id;
}
export const displayName = (id) => rigInfo(id).name;

// ---------------------------------------------------------------- loading bodies
let INDEX = null;
const indexReady = fetch(BASE + 'characters/index.json').then((r) => (r.ok ? r.json() : null)).then((j) => (INDEX = j), () => null);
const gltfs = new Map();
function loadPerson(file) {
  if (!gltfs.has(file)) gltfs.set(file, loadGLB(BASE + 'characters/' + file + '.glb').catch(() => null));
  return gltfs.get(file);
}
/** The model for a person rig: its own if made, else its stand-in. Resolves { gltf, own, height }. */
export async function personModel(id) {
  await indexReady;
  const info = rigInfo(id), mid = modelId(id);
  const own = INDEX?.[mid];
  if (own) {
    const g = await loadPerson(own.file.replace(/\.glb$/, ''));
    if (g && g.animations?.length) return { gltf: g, own: true, height: own.height };
  }
  const stand = INDEX?.[info.stand] ?? INDEX?.gopa_elder;
  const g = await loadPerson((stand?.file ?? 'gopa_elder.glb').replace(/\.glb$/, ''));
  return { gltf: g, own: false, height: info.h };
}
let creatures = null;
export function animalsReady() { return (creatures ??= loadCreatures(BASE + 'world/animals.glb').catch((e) => { console.warn('No animals:', e?.message); return null; })); }

/** The model files a person rig may wear: its own, and its stand-in. */
function personFiles(id) {
  const info = rigInfo(id), out = [];
  const own = INDEX?.[modelId(id)];
  if (own) out.push(own.file.replace(/\.glb$/, ''));
  out.push((INDEX?.[info.stand] ?? INDEX?.gopa_elder)?.file?.replace(/\.glb$/, '') ?? 'gopa_elder');
  return out;
}

/**
 * The people's models are large on the graphics card, and over ninety
 * chapters nearly all of them are met. Let go of every one that is not in
 * `keep` (rig ids: this chapter's people and the next's) and that no one in
 * `scene` is wearing now. Returns how many were let go.
 */
export async function unloadPeople(keep, scene) {
  await indexReady;
  if (!INDEX) return 0;
  const want = new Set();
  for (const id of keep) if (rigInfo(id).kind === 'person') for (const f of personFiles(id)) want.add(f);
  // What the scene shows now is kept, whatever the lists say.
  const worn = new Set();
  scene.traverse((o) => {
    if (o.geometry) worn.add(o.geometry);
    for (const m of [].concat(o.material ?? [])) for (const v of Object.values(m)) if (v?.isTexture) worn.add(v);
  });
  let n = 0;
  for (const [file, pr] of [...gltfs]) {
    if (want.has(file)) continue;
    const g = await Promise.race([Promise.resolve(pr).catch(() => null), new Promise((r) => setTimeout(r, 0, 'pending'))]);
    if (g === 'pending' || !g?.scene) continue;
    let used = false;
    g.scene.traverse((o) => {
      if (used) return;
      if (o.geometry && worn.has(o.geometry)) used = true;
      for (const m of [].concat(o.material ?? [])) for (const v of Object.values(m)) if (v?.isTexture && worn.has(v)) used = true;
    });
    if (used) continue;
    gltfs.delete(file);
    await unloadGLB(BASE + 'characters/' + file + '.glb');
    n++;
  }
  return n;
}

/** Load what a list of rigs needs, ahead of time. */
export function preload(ids) {
  return Promise.all(ids.map((id) => {
    const i = rigInfo(id);
    if (i.kind === 'person') return personModel(id).catch(() => null);
    if (i.kind === 'animal') return animalsReady();
    if (i.kind === 'beast' && loadBeastMod) return loadBeastMod().then((m) => m.loadBeast(BEAST_FILE[id] ?? id)).catch(() => null);
    return null;
  }));
}

// ---------------------------------------------------------------- herds of animals
const herds = new Map(); // kind -> { herd, height }
function herdOf(kind, scene) {
  if (herds.has(kind)) return herds.get(kind);
  let h = null;
  try {
    const herd = new Herd(kind, 24);
    herd.mesh.geometry.computeBoundingBox();
    const bb = herd.mesh.geometry.boundingBox;
    scene.add(herd.mesh);
    h = { herd, height: Math.max(0.2, bb.max.y - bb.min.y), list: [] };
  } catch (e) { console.warn('No herd for', kind, e?.message); }
  herds.set(kind, h);
  return h;
}
/** Every frame: draw the animals. */
export function drawHerds(figures) {
  for (const h of herds.values()) h?.herd.begin();
  for (const f of figures) f.body?.put?.();
  for (const h of herds.values()) h?.herd.end();
}

// ---------------------------------------------------------------- materials of one figure
function ownMaterials(root) {
  const out = [];
  root.traverse((o) => {
    if (!o.isMesh || !o.material || o.userData.ownMat) return;
    const m = o.material, nm = m.clone();
    nm.onBeforeCompile = m.onBeforeCompile;
    nm.customProgramCacheKey = m.customProgramCacheKey;
    nm.userData = { ...m.userData, base: m.color ? m.color.clone() : null, baseEm: m.emissive ? m.emissive.clone() : null, baseT: m.transparent, baseD: m.depthWrite };
    o.material = nm;
    o.userData.ownMat = true;
    out.push(nm);
  });
  return out;
}

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3(), _b = new THREE.Vector3();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
const UP = new THREE.Vector3(0, 1, 0);

// ---------------------------------------------------------------- bodies
class PersonBody {
  constructor(fig, model) {
    this.fig = fig;
    const info = rigInfo(fig.rig_id);
    const height = model.height ?? info.h;
    const c = (this.char = new Character(model.gltf, fig.rig_id, { height }));
    if (!model.own && info.dye) c.dye(info.dye);
    c.root.rotation.order = 'YXZ';
    fig.root.add(c.root);
    this.height = height;
    this.props = new Props(c, fig.rig_id, fig.stage.scene);
    this.seatOff = new THREE.Vector3();
    this.t = Math.random() * 10;
    this.mats = null;
  }
  materials() { return (this.mats ??= ownMaterials(this.char.root)); }
  /** Moved by the player: walk, run, jump, climb and swim from the motor. */
  drive(dt, F, m) {
    const c = this.char, P = c.pose, W = {};
    const hs = Math.hypot(m.vel.x, m.vel.z), set = (k, v) => (P[k] = damp(P[k], v, 10, dt));
    set('climb', m.mode === 'climb' ? 1 : 0);
    set('fall', m.mode === 'air' && m.vel.y < -9 ? 1 : 0);
    const swim = m.mode === 'swim';
    set('tread', swim ? 1 - m.prone : 0);
    c.climbed = m.tree ? m.swayed * 7 : null;
    c.held = null;
    switch (m.mode) {
      case 'ground': {
        // Standing, walking and running by how fast the body really goes, so the feet keep to the ground.
        const go = smoothstep(0.12, 0.7, hs), run = c.actions.run ? smoothstep(2.45, 2.75, hs) : 0;
        W[F._state !== 'idle' && c.clipFor(F._state) ? c.clipFor(F._state) : F.talking && c.actions.talk ? 'talk' : 'idle'] = 1 - go;
        W.walk = go * (1 - run);
        if (run) W.run = go * run;
        break;
      }
      case 'air': W[m.vel.y > 2 && c.actions.jump ? 'jump' : c.actions.air ? 'air' : 'fall'] = 1; break;
      case 'climb': W[c.actions.hang ? 'hang' : 'idle'] = 1; break;
      case 'swim': W[c.actions.swim ? 'swim' : 'idle'] = m.prone; W[c.actions.tread ? 'tread' : 'idle'] = (W.idle || 0) + 1 - m.prone; break;
    }
    if (c.actions.run) c.actions.run.timeScale = clamp(hs / (c.gait.run || 3.5), 0.7, 1.8);
    if (c.actions.walk) c.actions.walk.timeScale = clamp(hs / (c.gait.walk || 1.3), 0.4, 1.9);
    if (c.actions.swim) c.actions.swim.timeScale = clamp(0.75 + hs / 6, 0.75, 1.6);
    c.setWeights(W, dt, 10);
    c.act.flash = m.mode === 'climb' ? 'effort' : m.mode === 'air' && m.vel.y > 3 ? 'happy' : null;
    F.root.position.copy(m.pos);
    F.yaw = m.heading;
    F.root.rotation.set(0, m.heading, 0);
    c.root.position.set(0, 0, 0);
    c.root.rotation.set(0, 0, 0);
    this.lift = damp(this.lift ?? 0, 0, swim ? 0 : 9, dt);
    if (swim) {
      const want = (m.waterY - 0.05 * m.tall) - m.pos.y - 0.62 * m.tall;
      this.lift = damp(this.lift, m.prone * want, 9, dt);
      this.tilt = damp(this.tilt ?? 0, m.prone * clamp(Math.atan2(-m.vel.y, Math.max(hs, 1.5)), -1.1, 1.2), 5, dt);
    } else this.tilt = damp(this.tilt ?? 0, 0, 8, dt);
    c.root.position.y = this.lift;
    c.root.rotation.x = this.tilt;
    _f.set(Math.sin(m.heading), 0, Math.cos(m.heading));
    _r.set(-Math.cos(m.heading), 0, Math.sin(m.heading));
    for (const e of m.events) if (e.name === 'land') c.body.land?.(e.k);
    const planted = m.mode === 'ground' ? 1 : 0;
    c.update(dt, { fwd: _f.clone(), right: _r.clone(), time: this.t, planted, lean: planted, ground: (x, z, y) => ground.floor(x, z, y), gaze: F.gazeAt ?? null });
    this.props.update(m.mode === 'ground' ? (hs < 0.4 ? 'idle' : 'walk') : 'none', F.root.visible, F.size, m.heading, (x, z, y) => ground.floor(x, z, y));
  }

  update(dt, F, camPos) {
    const c = this.char;
    this.t += dt;
    c.lod(camPos.distanceTo(F.root.position));
    if (F.motor) { this.drive(dt, F, F.motor); return; }
    const st = F.moving ? (F.running ? 'run' : 'walk') : F._state;
    const lying = !F.moving && /^(lie|sleep|defeated|die|fall)$/.test(st) && !c.clipFor(st === 'defeated' ? 'lie' : st);
    const W = {};
    c.held = null;
    if (F.moving) {
      const sp = F.speedNow / Math.max(0.3, F.size);
      // Turning on the spot, or the first step: the legs only begin to go as the body does.
      const go = smoothstep(0.06, 0.5, sp);
      W[F._state === 'carry' && c.actions.carry_walk ? 'carry_walk' : F.running && c.actions.run ? 'run' : 'walk'] = go;
      W[F._state === 'carry' && c.actions.carry ? 'carry' : 'idle'] = 1 - go;
      if (c.actions.walk) c.actions.walk.timeScale = clamp(sp / (c.gait.walk || 1.3), 0.6, 1.8);
      if (c.actions.run) c.actions.run.timeScale = clamp(sp / (c.gait.run || 3.5), 0.7, 1.7);
    } else if (lying) W.idle = 1;
    else {
      const seat = st === 'sit' ? this.seatUnder(F) : null;
      const clip = seat && c.actions.chair ? 'chair' : c.clipFor(st);
      if (clip) W[clip] = 1;
      else { W.idle = 1; if (c.hasHeld(st)) c.held = st; }
      if (F.talking && !clip && c.actions.talk && st === 'idle') { W.talk = 0.8; W.idle = 0.2; }
    }
    if (F._state === 'crawl') { c.held = 'crawl'; c.crawling = F.moving; for (const k in W) W[k] = 0; W.idle = 1; }
    c.setWeights(W, dt, 6);
    c.act.flash = F.flashMood ?? null;
    const yaw = F.yaw;
    c.root.position.set(0, 0, 0);
    c.root.rotation.set(0, 0, 0);
    _f.set(Math.sin(yaw), 0, Math.cos(yaw));
    _r.set(-Math.cos(yaw), 0, Math.sin(yaw));
    if (lying) {
      // Laid on the ground (in the figure's own frame: the figure's root carries yaw).
      F.root.rotation.y = 0;
      layDown(c.root, _v.set(0, 0, 0), yaw, 0, F.size);
      c.root.position.y += 0.02;
      const e = c.root.matrixWorld.elements, s = F.size;
      c.update(dt, { right: new THREE.Vector3(-e[0], -e[1], -e[2]).divideScalar(s), up: new THREE.Vector3(e[4], e[5], e[6]).divideScalar(s), fwd: new THREE.Vector3(e[8], e[9], e[10]).divideScalar(s), time: this.t, asleep: { side: 0 }, floor: F.root.position.y, planted: 0, lean: 0, ground: (x, z, y) => ground.floor(x, z, y), gaze: null });
      return;
    }
    F.root.rotation.y = yaw;
    const onSeat = st === 'sit' && (c.weights.chair ?? 0) > 0.5;
    c.root.position.copy(onSeat ? this.seatOff : _v.set(0, 0, 0));
    c.update(dt, { fwd: _f.clone(), right: _r.clone(), time: this.t, planted: 1, seated: st === 'sit' || st === 'kneel', lean: 0.8, ground: (x, z, y) => ground.floor(x, z, y), gaze: F.gazeAt ?? null });
    if (onSeat) this.settle(F);
    else this.seatOff.set(0, 0, 0);
    this.props.update(F.moving ? (F._state === 'carry' ? 'carry_walk' : 'walk') : st, F.root.visible && F.alpha > 0.5, F.size, yaw, (x, z, y) => ground.floor(x, z, y));
  }

  /** A seat under a sitter: a log, a bench, a step a knee high. Its top, or null for the bare ground. */
  seatUnder(F) {
    const p = F.root.position;
    if (this.seatAt && this.seatAt.distanceToSquared(p) < 1e-4) return this.seat;
    this.seatAt = p.clone();
    const top = ground.floor(p.x, p.z, p.y + 0.3), base = ground.heightAt(p.x, p.z);
    let low = top;
    for (const [dx, dz] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) low = Math.min(low, ground.floor(p.x + dx, p.z + dz, p.y + 0.3));
    low = Math.max(low, base);
    const hi = (top - low) / Math.max(0.5, F.size);
    return (this.seat = hi > 0.22 && hi < 0.7 ? { top, low } : null);
  }

  /** On a seat: the hips over the seat's middle, just above it; the feet find the ground. */
  settle(F) {
    const hips = this.char.bones.Hips;
    if (!hips || !this.seat) return;
    hips.getWorldPosition(_v);
    const p = F.root.position, s = F.size;
    _w.set(p.x - _v.x, this.seat.top + 0.075 * this.height * s - _v.y, p.z - _v.z);
    // From the world into the figure's own frame (it carries the yaw and the size).
    _w.applyAxisAngle(UP, -F.yaw).divideScalar(s);
    this.seatOff.add(_w.multiplyScalar(0.6));
  }

  head(out) {
    const b = this.char.bones.Head;
    if (b) return b.getWorldPosition(out).setY(out.y + 0.08 * this.fig.size);
    return out.copy(this.fig.root.position).setY(this.fig.root.position.y + this.height * this.fig.size * 0.92);
  }
  setExpr(e) { this.char.act.feel = FACE[e] ?? null; }
  speak(text, how) { this.char.act.speak(text, FACE[how] ?? how ?? ''); }
  listen(how) { this.char.act.listen(FACE[how] ?? how); }
  rest() { this.char.act.rest(); }
  dispose() {
    this.char.dispose();
    this.props.dispose();
  }
}

class AnimalBody {
  constructor(fig, kind, tint, young, scene) {
    this.fig = fig;
    this.H = herdOf(kind, scene);
    this.tint = new THREE.Color(tint);
    this.young = young;
    this.phase = Math.random() * 10;
    this.t = Math.random() * 10;
    this.alpha = 1;
    const info = rigInfo(fig.rig_id);
    this.height = info.h;
    this.scale = this.H ? (info.h / this.H.height) * (young ? 1.6 : 1) : 1; // the young model is drawn small already
    this.neck = 0;
  }
  update(dt, F) {
    this.t += dt;
    // Legs that swing as far and as fast as the pace needs (see pastures.js).
    if (this.H) {
      const tall = this.H.height * this.scale * F.size, hip = tall * hipOf(this.H.herd), v = F.moving ? F.speedNow : 0;
      const g = gaitFor(v, hip, F.running ? 1 : 0);
      this.phase += (v * dt) / g.cycle;
      this.stride = damp(this.stride ?? 0, g.stride, 8, dt);
      // Along the slope: the hooves front and back on the ground.
      if (!F.options.free && (F.moving || (this.chk = (this.chk ?? 0) - dt) <= 0)) {
        this.chk = 1;
        const l = tall * 0.55, fx = Math.sin(F.yaw) * l, fz = Math.cos(F.yaw) * l, p = F.root.position;
        const a = ground.floor(p.x + fx, p.z + fz, p.y + 0.5), b = ground.floor(p.x - fx, p.z - fz, p.y + 0.5);
        this.slope = Math.abs(a - b) < 0.8 * l ? clamp(Math.atan2(a - b, 2 * l), -0.35, 0.35) : 0;
      }
      this.pitch = damp(this.pitch ?? 0, -(this.slope ?? 0) * (1 - (this.lie ?? 0)), 5, dt);
    }
    const graze = !F.moving && (F._state === 'graze' || F._state === 'eat');
    this.neck = damp(this.neck, graze ? 1 : 0, 3, dt);
    this.lie = damp(this.lie ?? 0, !F.moving && /^(lie|sleep|sit|defeated)$/.test(F._state) ? 1 : 0, 3, dt);
    F.root.rotation.y = F.yaw;
  }
  put() {
    const F = this.fig;
    if (!this.H || !F.root.visible || F.alpha < 0.05) return;
    const s = this.scale * F.size;
    _m.compose(F.root.position, _q.setFromEuler(_e.set(this.pitch ?? 0, F.yaw, 0, 'YXZ')), _s.set(s, s, s));
    _c.copy(this.tint).multiplyScalar(F.alpha);
    if (F.flashK > 0) _c.lerp(_c.set(1, 1, 0.9), F.flashK);
    const run = F.moving && F.running ? 1 : 0;
    this.H.herd.put(_m, _c, [this.phase, this.stride ?? 0, this.neck, this.neck * 0.6], [Math.sin(this.t * 0.3) * 0.3 * (1 - this.neck), run, this.young, this.lie ?? 0], [this.t, 0, F._state === 'fly' ? 1 : 0, 0]);
  }
  head(out) { const F = this.fig; return out.copy(F.root.position).add(_w.set(Math.sin(F.yaw), 0, Math.cos(F.yaw)).multiplyScalar(this.height * 0.6 * F.size)).setY(F.root.position.y + this.height * F.size * (1 - this.neck * 0.5)); }
  setExpr() {}
  dispose() {}
}

class BeastBody {
  constructor(fig, beast) {
    this.fig = fig;
    this.b = beast;
    // The scripts size each beast against the height in RIGS (their scale: 2.4 is
    // "a serpent 2.4 times that"); the models are made at their own sizes.
    const want = rigInfo(fig.rig_id).h, has = beast.height;
    if (has > 0 && want > 0 && beast.object.children[0]) { beast.object.children[0].scale.multiplyScalar(want / has); beast.height = want; }
    this.height = beast.height ?? want;
    fig.root.add(beast.object);
    this.mats = null;
    this.playing = null;
  }
  materials() { return (this.mats ??= ownMaterials(this.b.object)); }
  update(dt, F) {
    const st = F.moving ? (F.running ? 'run' : 'walk') : F._state;
    if (st !== this.playing) { this.playing = st; try { this.b.play(st); } catch { /* no such clip */ } }
    this.b.update(dt);
    F.root.rotation.y = F.yaw;
  }
  head(out) { try { return this.b.headPosition(out); } catch { return out.copy(this.fig.root.position).setY(this.fig.root.position.y + this.height * this.fig.size); } }
  setExpr() {}
  dispose() { this.b.dispose?.(); }
}

/** A beast not yet made: a dark serpent, a whirl of dust, or a shadow of its size. */
class ShapeBody {
  constructor(fig, like) {
    this.fig = fig;
    const info = rigInfo(fig.rig_id);
    this.height = info.h;
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x1a2a2a, roughness: 0.35, metalness: 0.2, emissive: 0x041010 });
    if (like === 'serpent') {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push(new THREE.Vector3(Math.sin(k * 9) * (1.6 - k) * 1.2, k * info.h * 0.85, Math.cos(k * 9) * (1.6 - k) * 1.2 - k * 0.8)); }
      const body = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.32, 10), mat);
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat);
      hood.scale.set(1.3, 0.5, 0.9);
      hood.position.copy(pts[24]).y += 0.1;
      hood.rotation.x = -0.4;
      g.add(body, hood);
      this.hoodAt = hood.position;
    } else if (like === 'wind') {
      // Tṛṇāvarta is the whirlwind itself; the director's fx make it seen.
      this.wind = true;
    } else {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(info.h * 0.22, info.h * 0.5, 6, 12), mat);
      m.position.y = info.h * 0.5;
      g.add(m);
    }
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    fig.root.add(g);
    this.g = g;
    this.mats = null;
  }
  materials() { return (this.mats ??= ownMaterials(this.g)); }
  update(dt, F) { F.root.rotation.y = F.yaw; this.g.rotation.y = Math.sin(performance.now() / 900) * 0.15; }
  head(out) { return out.copy(this.fig.root.position).setY(this.fig.root.position.y + this.height * this.fig.size * 0.85); }
  setExpr() {}
  dispose() { this.g.traverse((o) => o.geometry?.dispose()); }
}

// Held states in which the head is part of the pose and is not turned to look.
const HEAD_HELD = new Set(['flute', 'lift', 'bow', 'bow_down', 'pray', 'namaste', 'cry', 'laugh', 'dance', 'dance_on', 'crawl', 'sleep', 'lie', 'defeated', 'die', 'fall', 'fly', 'sway', 'swim']);

// ---------------------------------------------------------------- the Figure
let nextId = 1;
export class Figure {
  constructor(stage, rig, opts = {}) {
    this.id = nextId++;
    this.stage = stage;
    this.rig_id = rig;
    this.rig = rig;
    this.info = rigInfo(rig);
    this.display_name = opts.name ?? this.info.name;
    this.options = opts;
    this.root = new THREE.Group();
    this.root.name = 'figure-' + rig;
    this.yaw = 0;
    this._state = opts.state ?? 'idle';
    this.size = opts.scale ?? 1;
    this.root.scale.setScalar(this.size);
    this.speed = opts.speed ?? 1;
    this.alpha = 1;
    this.flashK = 0;
    this.tintC = null;
    this.freed = false;
    this.moving = false;
    this.running = false;
    this.speedNow = 0;
    this.vNow = 0;
    this.target = null;
    this.waiters = [];
    this.body = null;
    this.expr = opts.expr ?? null;
    this.talking = false;
    stage.scene.add(this.root);
    this.ready = this.makeBody();
  }

  async makeBody() {
    const i = this.info;
    try {
      if (i.kind === 'person') {
        const model = await personModel(this.rig_id);
        if (this.freed || !model.gltf) return;
        this.body = new PersonBody(this, model);
      } else if (i.kind === 'animal') {
        await animalsReady();
        if (this.freed) return;
        this.body = new AnimalBody(this, i.animal, i.tint, i.young, this.stage.scene);
      } else {
        let beast = null;
        if (loadBeastMod) {
          try { const m = await loadBeastMod(), id = BEAST_FILE[this.rig_id] ?? this.rig_id; if (m.BEAST_RIGS?.includes(id) || !m.BEAST_RIGS) beast = await m.loadBeast(id); } catch { beast = null; }
        }
        if (this.freed) { beast?.dispose?.(); return; }
        if (beast) this.body = new BeastBody(this, beast);
        else if (['cow', 'deer', 'elephant', 'swan', 'bird'].includes(i.like)) {
          await animalsReady();
          if (this.freed) return;
          this.body = new AnimalBody(this, i.like, BEAST_TINT[this.rig_id] ?? 0x444444, 0, this.stage.scene);
        } else this.body = new ShapeBody(this, i.like);
      }
    } catch (e) {
      console.warn('No body for', this.rig_id, e);
    }
    if (this.body) {
      if (this.expr) this.body.setExpr(this.expr);
      this.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      if (this.alpha < 1) this.set_alpha(this.alpha);
      if (this.tintC) this.set_tint(this.tintC);
      if (this.glowOn) this.set_glow(true, this.glowCol);
    }
  }

  // -- position -------------------------------------------------------------
  get global_position() { return this.root.position.clone(); }
  set global_position(v) { this.root.position.copy(v); }
  get position() { return this.root.position; }
  get visible() { return this.root.visible; }
  set visible(v) { this.root.visible = !!v; }
  get state() { return this._state; }
  set state(s) { this._state = s || 'idle'; }
  set_state(s) { this.state = s; }
  get facing() { return this.yaw; }
  set facing(v) { if (typeof v === 'number') this.yaw = v; }

  height_m() { return (this.body?.height ?? this.info.h) * this.size; }
  head_position() { return this.body ? this.body.head(new THREE.Vector3()) : this.root.position.clone().setY(this.root.position.y + this.height_m() * 0.92); }
  is_moving() { return this.moving; }
  is_queued_for_deletion() { return this.freed; }

  /** Put the feet on whatever is there at `at`. */
  teleport(at) {
    const p = this.stage.resolve(at);
    this.root.position.copy(p);
    if (!this.options.free) this.root.position.y = this.groundY(p.x, p.z, p.y);
    this.stop();
  }
  groundY(x, z, y) {
    const g = ground.floor(x, z, y + 1.2);
    const w = ground.waterAt(x, z);
    // In deep water a figure stands on the surface (they wade, or float).
    return Math.max(g, w > g + 1.1 ? w - 1.0 : -Infinity);
  }

  face(dir) {
    if (typeof dir === 'number') {
      const yaw = this.stage.place?.yaw ?? 0;
      // Right (+x of the place) or left, turned a little toward the camera.
      this.yaw = yaw + (dir >= 0 ? Math.PI / 2 - 0.45 : -Math.PI / 2 + 0.45);
      return;
    }
    this.face_toward(this.stage.resolve(dir));
  }
  face_toward(p) {
    const dx = p.x - this.root.position.x, dz = p.z - this.root.position.z;
    if (dx * dx + dz * dz > 1e-4) this.yaw = Math.atan2(dx, dz);
  }

  walk_to(to, run = false) {
    const p = this.stage.resolve(to);
    this.target = p.clone();
    this.moving = true;
    this.running = !!run;
    this.stuck = 0;
    // However the walls turn him, he is there in a reasonable time.
    this.walkT = 0;
    this.walkMax = 4 + (2.2 * p.distanceTo(this.root.position)) / ((run ? 3.4 : 1.35) * this.speed);
    return new Promise((res) => this.waiters.push(res));
  }
  stop() {
    this.target = null;
    if (this.moving) { this.moving = false; this.arrive(); }
  }
  arrive() { const w = this.waiters; this.waiters = []; for (const r of w) r(); }

  // -- looks ----------------------------------------------------------------
  set_expr(e) {
    if (typeof e !== 'string') return;
    this.expr = e;
    this.body?.setExpr(e);
  }
  set_tint(c, dur = 0) {
    this.tintC = c;
    const col = c && c.isColor ? c : new THREE.Color(c?.r ?? 1, c?.g ?? 1, c?.b ?? 1);
    if (this.body instanceof AnimalBody) { this.body.tint.copy(new THREE.Color(this.info.tint ?? 0xffffff)).multiply(col); return; }
    for (const m of this.body?.materials?.() ?? []) if (m.userData.base) m.color.copy(m.userData.base).multiply(col);
    void dur;
  }
  flash(c = null, dur = 0.6) {
    this.flashK = 1;
    this.flashDur = dur;
    this.flashCol = c;
  }
  set_alpha(a) {
    this.alpha = clamp(a, 0, 1);
    this.root.visible = this.alpha > 0.02;
    for (const m of this.body?.materials?.() ?? []) {
      const see = this.alpha < 0.99;
      m.transparent = see || m.userData.baseT;
      m.depthWrite = see ? this.alpha > 0.6 : m.userData.baseD;
      m.opacity = this.alpha;
    }
  }
  fade(to, dur = 0.6) {
    const from = to < 0.5 ? 1 : 0;
    return this.tween(dur, (k) => this.set_alpha(from + (to - from) * k));
  }
  grow(to, dur = 1) {
    const from = this.size;
    return this.tween(dur, (k) => { this.size = from + (to - from) * k; this.root.scale.setScalar(this.size); }, true);
  }
  tween(dur, fn, back = false) {
    if (dur <= 0.02 || this.stage.fast()) { fn(1); return Promise.resolve(); }
    return new Promise((res) => this.stage.tweens.push({ t: 0, dur, fn, res, back }));
  }
  emote(kind) { this.stage.emote(this, kind); }
  speak(text, how = '') { this.talking = true; this.body?.speak?.(text, how); }
  listen(how = '') { this.talking = false; this.body?.listen?.(how); }
  rest() { this.talking = false; this.body?.rest?.(); }
  set_glow(on, col = null) {
    this.glowOn = on;
    this.glowCol = col;
    if (this.glowFx) { this.glowFx.stop(); this.glowFx = null; }
    if (on) this.glowFx = this.stage.fxAt('glow', this.root.position, { radius: this.height_m() * 0.45, height: this.height_m() * 0.55, color: col ?? { r: 1, g: 0.85, b: 0.5 }, follow: this });
    for (const m of this.body?.materials?.() ?? []) if (m.emissive) m.emissive.copy(m.userData.baseEm ?? new THREE.Color(0)).add(on ? new THREE.Color(0.12, 0.09, 0.04) : new THREE.Color(0));
  }
  queue_free() { this.stage.removeFigure(this); }

  // -- every frame --------------------------------------------------------------
  update(dt, camPos) {
    if (this.freed) return;
    const p = this.root.position;
    this.speedNow = 0;
    this.lookAbout(dt);
    if (this.motor) {
      this.shoulder(this.motor, dt);
      if (this.body?.drive) { this.body.update(dt, this, camPos); return; }
      p.copy(this.motor.pos); this.yaw = this.motor.heading; this.root.rotation.y = this.yaw; return;
    }
    if (this.moving && this.target) {
      _v.subVectors(this.target, p).setY(0);
      const d = _v.length();
      const sp = (this.running ? 3.4 : 1.35) * this.speed * Math.max(0.6, Math.sqrt(this.size)) * (this.info.kind === 'animal' ? 0.85 : 1);
      if (d < 0.12) { this.moving = false; this.target = null; this.arrive(); }
      else {
        const want = Math.atan2(_v.x, _v.z), err = angleDelta(this.yaw, want);
        // A body has weight: it turns quicker standing than going, and does
        // not walk sideways or backward: turned away, it mostly turns.
        const slow = 1 - clamp(this.vNow / sp, 0, 1);
        this.yaw += err * Math.min(1, dt * (7 + 6 * slow));
        const facing = clamp((Math.cos(err) + 0.25) / 1.25, 0.1, 1);
        // Into its pace over a step or two, and out of it before the mark.
        const acc = (this.running ? 6 : 3) * this.speed, brake = (this.running ? 5 : 2.6) * this.speed;
        const goal = Math.min(sp * facing, Math.max(Math.sqrt(2 * brake * Math.max(0, d - 0.08)), sp * 0.2));
        this.vNow = this.vNow < goal ? Math.min(goal, this.vNow + acc * dt) : Math.max(goal, this.vNow - brake * 2 * dt);
        const step = Math.min(d, this.vNow * dt);
        const before = _b.copy(p);
        p.x += (_v.x / d) * step; p.z += (_v.z / d) * step;
        // Others in the way are stepped round (not near the mark, which may be beside them).
        if (!this.options.free) this.giveWay(p, dt, smoothstep(0.35, 1.3, d));
        // Walls turn a walker aside; one blocked a long while gets there anyway.
        if (!this.options.free && ground.collider?.resolveSphere) {
          _w.set(p.x, p.y + 0.9, p.z);
          ground.collider.resolveSphere(_w, 0.3 * this.size);
          p.x = _w.x; p.z = _w.z;
        }
        const moved = before.distanceTo(p);
        this.speedNow = moved / Math.max(dt, 1e-4);
        this.walkT = (this.walkT ?? 0) + dt;
        if (moved < Math.max(step, sp * 0.25 * dt) * 0.2) this.stuck += dt;
        if (this.stuck > 2.5 || this.walkT > (this.walkMax ?? 60)) {
          // There at once, unless that would be inside a wall: then as near as the walls let them come.
          const T = this.target, C = ground.collider;
          if (this.options.free || !C?.within || !(C.within(T.x, T.y + 0.9, T.z) || C.within(T.x, T.y + 1.4, T.z))) p.copy(T);
          this.moving = false; this.target = null; this.arrive();
        }
      }
    }
    if (!this.moving) this.vNow = 0;
    if (!this.options.free) p.y = damp(p.y, this.groundY(p.x, p.z, p.y), 14, dt);
    if (this.flashK > 0) {
      this.flashK = Math.max(0, this.flashK - dt / (this.flashDur || 0.6));
      for (const m of this.body?.materials?.() ?? []) if (m.emissive) m.emissive.copy(m.userData.baseEm ?? _c.set(0, 0, 0)).lerp(_c.set(1, 0.95, 0.8), this.flashK * 0.9);
    }
    if (this.glowFx) this.glowFx.pos.copy(p);
    if (this.body) this.body.update(dt, this, camPos);
    else this.root.rotation.y = this.yaw;
  }

  /**
   * Where the eyes go when the story does not say: to whoever speaks, to a
   * child who comes up close, to someone passing; now and then nowhere. A
   * look is held a second or two before it moves on, and nothing behind the
   * shoulder is looked round at. (Poses that hold the head, the flute or a
   * bow, keep it.)
   */
  lookAbout(dt) {
    if (this.info.kind !== 'person' || !this.body?.char || this.freed) return;
    if (HEAD_HELD.has(this._state) || (this.motor && this.motor.mode !== 'ground')) { this.gazeAt = null; this.lookFig = null; return; }
    this.lookT = (this.lookT ?? Math.random()) - dt;
    if (this.lookT <= 0) {
      this.lookT = 0.9 + Math.random() * 1.8;
      const p = this.root.position, yaw = this.motor ? this.motor.heading : this.yaw;
      let best = null, top = Math.random() < 0.15 && !this.talking ? 1e9 : -1.3;
      for (const o of this.stage.figures) {
        if (o === this || o.freed || !o.root.visible || o.alpha < 0.5 || o.info.kind === 'beast') continue;
        const q = o.root.position, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
        if (d > 9 || d < 0.2) continue;
        const rel = Math.abs(angleDelta(yaw, Math.atan2(dx, dz)));
        if (rel > 1.75) continue;
        const score = (o.talking ? 3 : 0) + (o.motor ? 1.1 : 0) + (o.moving ? 0.5 : 0) + (o.info.kind === 'animal' ? -0.8 : 0)
          + (o === this.lookFig ? 0.35 : 0) - d * 0.28 - rel * 0.45 + Math.random() * 0.3;
        if (score > top) { top = score; best = o; }
      }
      this.lookFig = best;
    }
    const o = this.lookFig;
    if (!o || o.freed || !o.root.visible) { this.gazeAt = null; return; }
    this.gazeAt = o.body ? o.body.head(this._gaze ??= new THREE.Vector3()) : (this._gaze ??= new THREE.Vector3()).copy(o.root.position).setY(o.root.position.y + o.height_m() * 0.9);
  }

  /** How much room the body takes on the ground: a person's shoulders, an animal's flank. */
  girth() {
    const k = this.info.kind;
    return (k === 'animal' ? (this.info.young ? 0.32 : 0.5) : k === 'person' ? 0.26 : 0) * this.size;
  }

  /** Who stands here: people and animals that take room, not the player. */
  *others() {
    for (const o of this.stage.figures) {
      if (o === this || o.freed || o.motor || o.options.free || !o.root.visible || o.alpha < 0.5) continue;
      const r = o.girth();
      if (r > 0) yield [o, r];
    }
  }

  /** A walker steps round whoever stands or walks in the way. k: 0..1, how much. */
  giveWay(p, dt, k) {
    const me = this.girth();
    if (k <= 0 || me <= 0) return;
    for (const [o, r] of this.others()) {
      const q = o.root.position, dx = p.x - q.x, dz = p.z - q.z, R = me + r + 0.08, dd = dx * dx + dz * dz;
      if (dd >= R * R || Math.abs(p.y - q.y) > 1.5) continue;
      const l = Math.sqrt(dd) || 1e-3, push = (R - l) * k * Math.min(1, dt * 10);
      // Round them to the side already nearer, not straight back.
      const sx = -_v.z, sz = _v.x, side = (dx * sx + dz * sz) >= 0 ? 1 : -1, sl = Math.hypot(sx, sz) || 1;
      p.x += ((dx / l) * 0.5 + (sx / sl) * side * 0.5) * push;
      p.z += ((dz / l) * 0.5 + (sz / sl) * side * 0.5) * push;
    }
  }

  /** The player cannot walk through people; an animal gives a little, and is shouldered past. */
  shoulder(m, dt) {
    if (m.locked || m.mode === 'climb') return;
    const me = m.radius * 0.9, v = m.vel;
    for (const [o, r] of this.others()) {
      const q = o.root.position, dx = m.pos.x - q.x, dz = m.pos.z - q.z, R = me + r, dd = dx * dx + dz * dz;
      if (dd >= R * R || m.pos.y > q.y + o.height_m() * 0.8 || m.pos.y + m.height < q.y) continue;
      const l = Math.sqrt(dd) || 1e-3, nx = dx / l, nz = dz / l, firm = o.info.kind === 'person' ? 1 : Math.min(1, dt * 14);
      m.pos.x += nx * (R - l) * firm; m.pos.z += nz * (R - l) * firm;
      const vn = v.x * nx + v.z * nz;
      if (vn < 0) { v.x -= nx * vn * firm; v.z -= nz * vn * firm; }
    }
  }

  dispose() {
    this.freed = true;
    this.moving = false;
    this.arrive();
    this.glowFx?.stop();
    this.root.parent?.remove(this.root);
    this.body?.dispose();
  }
}

export { STATES };
