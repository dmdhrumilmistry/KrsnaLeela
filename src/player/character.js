// Characters are built in Blender (scripts/blender) on MakeHuman's base body
// (CC0): hair, costumes and jewellery modelled over it and skinned to its
// skeleton, with motion-captured clips (CMU). Laid over the clips here: the
// acting layer (faces, speech, gestures), the body (feet on the ground, the
// gaze), soft cloth and hair, and the story's held poses (the flute, the
// lifted hill, the dance, folded hands, the churn) where no clip has them.
//
// Bone names follow Mixamo (optionally prefixed "mixamorig:"), so any
// Mixamo-compatible humanoid GLB with the same clips works.

import * as THREE from 'three';
import { sleepPose, handTo } from './pain.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { paint } from '../render/paint.js';
import { realize } from '../render/skin.js';
import { clamp, damp, smoothstep, lerp } from '../core/math.js';
import { lendFigure } from '../render/lean.js';
import { Acting } from './acting.js';
import { Soft } from './soft.js';
import { Body, gait, shift, turnWorld } from './body.js';

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();
let last = Promise.resolve();
/** Files come side by side, but are unpacked one by one: together they would need all the memory there is. */
async function fetchModel(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const file = await res.arrayBuffer(), turn = last.then(() => unpack(file, url.slice(0, url.lastIndexOf('/') + 1)));
  last = turn.catch(() => {});
  return turn;
}
async function unpack(file, from) {
  const g = await loader.parseAsync(file, from);
  await lendFigure(g);
  return g;
}

/** `once`: whoever asks takes it over, and it is not kept for another. */
export function loadGLB(url, once = false) {
  if (!cache.has(url)) {
    cache.set(url, fetchModel(url).then((g) => {
      // The bones of cloth and hair are the game's to move, not the clips'.
      for (const c of g.animations) c.tracks = c.tracks.filter((t) => !t.name.startsWith('soft'));
      g.parser = null; // and with it the file
      if (once) cache.delete(url);
      return g;
    }));
  }
  return cache.get(url);
}

/**
 * Let a loaded model go: its shapes, its materials (and their painted and
 * dyed copies) and its pictures leave the graphics card, and the next who
 * asks for it loads it afresh. Only for a model no one in the scene wears.
 */
export async function unloadGLB(url) {
  const p = cache.get(url);
  if (!p) return;
  cache.delete(url);
  let g = null;
  try { g = await p; } catch { return; }
  if (!g?.scene) return;
  const mats = new Set(), geos = new Set(), texs = new Set();
  g.scene.traverse((o) => {
    if (o.geometry) geos.add(o.geometry);
    for (const m of [].concat(o.material ?? [])) mats.add(m);
  });
  for (const m of [...mats]) {
    const painted = PAINTED.get(m);
    if (painted) mats.add(painted);
    for (const [k, d] of DYED) if (k.startsWith(m.uuid)) { mats.add(d); DYED.delete(k); }
  }
  for (const geo of [...geos]) for (const [k, d] of DYED) if (k.startsWith(geo.uuid)) { geos.add(d); DYED.delete(k); }
  for (const m of mats) for (const v of Object.values(m)) if (v?.isTexture) texs.add(v);
  for (const x of [...geos, ...mats, ...texs]) x.dispose?.();
  g.scene.clear();
  g.animations = [];
}

export function boneName(n) {
  return n.replace(/^mixamorig[:_]?/i, '').replace(/^.*:/, '');
}

/** Map of normalized bone name to bone. */
export function boneMap(root) {
  const m = {};
  root.traverse((o) => { if (o.isBone) m[boneName(o.name)] = o; });
  return m;
}

/** Find a clip whose name contains any of the keys. */
export function findClip(clips, keys) {
  const base = (c) => c.name.toLowerCase().replace(/^.*[|:]/, '');
  for (const k of keys) {
    const c = clips.find((c) => base(c) === k);
    if (c) return c;
  }
  for (const k of keys) {
    const c = clips.find((c) => c.name.toLowerCase().includes(k));
    if (c) return c;
  }
  return null;
}

// --------------------------------------------------------------------------
// Aim a bone so the direction to its child points along a world direction.
const _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const _v0 = new THREE.Vector3(), _v1 = new THREE.Vector3();
const _t = new THREE.Vector3(), _nrm = new THREE.Vector3(), _bin = new THREE.Vector3();
export function aimBone(bone, child, dirWorld, weight) {
  if (!bone || !child || weight <= 0) return;
  bone.updateWorldMatrix(true, false);
  bone.getWorldQuaternion(_q0);
  _v0.copy(child.position).normalize().applyQuaternion(_q0);
  _q1.setFromUnitVectors(_v0, _v1.copy(dirWorld).normalize());
  _q1.multiply(_q0); // desired world rotation
  bone.parent.getWorldQuaternion(_q2).invert();
  _q2.multiply(_q1);
  bone.quaternion.slerp(_q2, weight);
  bone.updateMatrixWorld(true);
}

/** Height of the character in its bind pose, from the head bone. */
function bindHeight(bones) {
  const head = bones.HeadTop_End || bones.Head;
  if (!head) return 1.75;
  const v = new THREE.Vector3();
  head.getWorldPosition(v);
  return Math.max(1, v.y + (bones.HeadTop_End ? 0 : 0.12));
}

// --------------------------------------------------------------------------
// The figures are finished in Blender: skin, cloth, gold, hair and eyes each
// have a material there. Here they only get the scene's light and fog, and
// what glTF cannot say (hair lit as a mass, wet eyes).

const FINISH = {
  Skin: { skin: true },
  Eyes: { eyes: true }, // shaded by the lids
  Hair: { hair: true },
  Cloth: { weave: true },
  Gold: { jewels: true },
};
const PAINTED = new WeakMap(); // source material -> painted clone

function finish(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.receiveShadow = true;
    const m = o.material;
    if (!PAINTED.has(m)) {
      const nm = m.clone();
      if (m.name === 'Hair') { nm.roughness = 0.85; nm.alphaTest = 0.4; nm.transparent = false; nm.side = THREE.DoubleSide; nm.depthWrite = true; nm.alphaToCoverage = true; }
      if (m.name === 'Eyes') { nm.roughness = 0.08; nm.envMapIntensity = 2.2; }
      if (m.name === 'Gold') nm.envMapIntensity = 2.4;
      for (const t of [nm.map, nm.normalMap]) if (t) t.anisotropy = 4;
      PAINTED.set(m, realize(nm, m.name, (x) => paint(x, { figure: true, ...FINISH[m.name] })));
    }
    o.material = PAINTED.get(m);
  });
}

const DYED = new Map(); // material or geometry, and colour -> the dyed copy

/** Cloth is woven pale for the people of the land; each has their own dye. */
function dyeCloth(m, color) {
  const key = m.uuid + color;
  if (!DYED.has(key)) {
    const nm = m.clone();
    nm.color.set(color);
    DYED.set(key, paint(nm, { figure: true, ...FINISH[m.name] }));
  }
  return DYED.get(key);
}

/** The same for the one plain mesh of the distance: its pale corners only. */
function dyeFar(geo, color) {
  const key = geo.uuid + color;
  if (!DYED.has(key)) {
    const g = geo.clone(), a = g.attributes.color, c = new THREE.Color(color), out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) {
      const v = [a.getX(i), a.getY(i), a.getZ(i)], hi = Math.max(...v), pale = smoothstep(0.62, 0.72, Math.min(...v) / Math.max(hi, 1e-4)) * smoothstep(0.06, 0.14, hi);
      const k = [c.r, c.g, c.b];
      for (let j = 0; j < a.itemSize; j++) out[i * a.itemSize + j] = j < 3 ? v[j] * (1 + (k[j] - 1) * pale) : a.getComponent(i, j);
    }
    g.setAttribute('color', new THREE.BufferAttribute(out, a.itemSize));
    DYED.set(key, g);
  }
  return DYED.get(key);
}

function bare(mesh) {
  const g = mesh.geometry;
  if (g.userData.bare || !g.index || !g.attributes.color) return;
  g.userData.bare = true;
  const leg = new Set(mesh.skeleton.bones.map((b, i) => (/(Left|Right)(Up)?Leg$/.test(b.name) ? i : -1)).filter((i) => i >= 0));
  const { skinIndex: J, skinWeight: W, color: C } = g.attributes, n = C.count, dark = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    let w = 0;
    for (let k = 0; k < 4; k++) if (leg.has(J.getComponent(i, k))) w += W.getComponent(i, k);
    dark[i] = w > 0.6 && C.getX(i) < 0.30 ? 1 : 0;
  }
  const I = g.index.array, out = [];
  for (let i = 0; i < I.length; i += 3) if (dark[I[i]] + dark[I[i + 1]] + dark[I[i + 2]] < 3) out.push(I[i], I[i + 1], I[i + 2]);
  if (out.length < I.length) g.setIndex(new THREE.BufferAttribute(I.constructor.from(out), 1));
  // What is left near the hem draws in, the more the deeper it lies.
  const P = g.attributes.position, N = g.attributes.normal;
  for (let i = 0; i < n; i++) {
    let w = 0;
    for (let k = 0; k < 4; k++) if (leg.has(J.getComponent(i, k))) w += W.getComponent(i, k);
    const d = 0.032 * w * Math.min(1, Math.max(0, (0.85 - C.getX(i)) / 0.45));
    if (d > 0) P.setXYZ(i, P.getX(i) - N.getX(i) * d, P.getY(i) - N.getY(i) * d, P.getZ(i) - N.getZ(i) * d);
  }
  P.needsUpdate = true;
}

// Clip names the files may use for each thing a figure does.
const WANT = {
  idle: ['idle', 'stand', 'breath'],
  walk: ['walk'],
  run: ['run', 'jog'],
  jump: ['jump start', 'jump_start', 'jump'],
  air: ['jump (in air)', 'in air', 'jump_air', 'fall'],
  fall: ['fall', 'in air'],
  hang: ['ledge_hang', 'ledge hang', 'hang', 'ladder_up', 'climb'],
  tread: ['tread_water', 'tread'],
  swim: ['swim_freestyle', 'swim_breaststroke', 'swim'],
  crouch: ['crouch'],
  look: ['look around', 'look_around'],
  talk: ['talk_gestures', 'talk with gestures', 'talk'],
  chair: ['sit_idle', 'sit idle (chair)', 'sit idle'],
  cry: ['cry', 'crying', 'sad'],
  bow: ['bow'],
  wave: ['wave', 'waving'],
  cheer: ['cheer', 'cheering', 'victory'],
  dance: ['dance_groove', 'dance_bounce', 'dance', 'dancing'],
  clap: ['clap', 'clapping'],
  pray: ['pray', 'praying'],
  kneel: ['kneel', 'kneeling'],
  point: ['point', 'pointing'],
  laugh: ['laugh', 'laughing'],
  crawl: ['crawl', 'crawling'],
  carry: ['carry idle', 'carry_idle', 'head_load_idle', 'carrying'],
  carry_walk: ['carry walk', 'carry_walk', 'head_load_walk'],
  lie: ['sleep', 'lie', 'lying', 'lie_down'],
  think: ['think', 'thinking'],
  throw: ['throw_two_hands', 'throw', 'throwing'],
  fight: ['fighting stance', 'fight_idle', 'fighting'],
  scared: ['scared', 'afraid', 'cower'],
  hit: ['hit from front', 'hit_front', 'knockdown'],
  pick: ['pick up (ground)', 'pick_up', 'pick up'],
  punch: ['punch', 'punch_combo'],
  kick: ['front kick', 'kick_front', 'kick_roundhouse'],
  hug: ['hug'],
  flute: ['flute'],
  churn: ['churn'],
  lift: ['lift'],
};

// Held poses the story asks for, made by hand where no clip has them. Each
// limb is aimed with D(right, up, forward) in the figure's own frame.
const HELD = {
  flute: (c, D, t) => {
    // The flute at His lips, running out to His right and a little down; the
    // left hand near the mouth hole, the right further out, fingers on the holes.
    const B = c.bones, h = c.height * c.ws, b = 0.006 * h * Math.sin(t * 1.7);
    if (!B.Head) return;
    const lips = _hp.setFromMatrixPosition(B.Head.matrixWorld).addScaledVector(D(0, 1, 0), 0.008 * h + b).addScaledVector(D(0, 0, 1), 0.062 * h);
    const dir = D(0.93, -0.24, 0.27), L = 0.3 * h, under = D(0, -1, 0.35);
    c.fluteAt = { lips: lips.clone(), dir: dir.clone(), len: L, w: c._w };
    handTo(B, 'Left', _hl.copy(lips).addScaledVector(dir, 0.2 * L).addScaledVector(under, 0.022 * h), D, c._w);
    handTo(B, 'Right', _hl.copy(lips).addScaledVector(dir, 0.5 * L).addScaledVector(under, 0.022 * h), D, c._w);
    c.act.palm('Left', D(0.25, 0.55, 0.8), D(0.3, 0.2, -1), c._w, { curl: 0.55 });
    c.act.palm('Right', D(-0.1, 0.5, 0.85), D(-0.3, 0.2, -1), c._w, { curl: 0.55 });
    c.turn('Head', D(0, 0, 1), -0.16); c.turn('Neck', D(0, 1, 0), 0.1);
    c.turn('Spine1', D(0, 0, 1), -0.05 + 0.03 * Math.sin(t * 0.9));
  },
  lift: (c, D, t) => {
    c.aim('LeftArm', 'LeftForeArm', D(-0.12, 1, 0.08));
    c.aim('LeftForeArm', 'LeftHand', D(-0.05, 1, 0.02));
    c.aim('RightArm', 'RightForeArm', D(0.5, -0.85, 0.15));
    c.aim('RightForeArm', 'RightHand', D(0.2, -0.4, 0.85));
    c.turn('Head', D(1, 0, 0), -0.18 + 0.02 * Math.sin(t));
  },
  dance: (c, D, t) => {
    const s = Math.sin(t * 3.4), q = Math.cos(t * 3.4);
    c.aim('LeftArm', 'LeftForeArm', D(-0.8, 0.25 + 0.35 * s, 0.35));
    c.aim('LeftForeArm', 'LeftHand', D(-0.3, 0.9, 0.3 * q));
    c.aim('RightArm', 'RightForeArm', D(0.8, 0.25 - 0.35 * s, 0.35));
    c.aim('RightForeArm', 'RightHand', D(0.3, 0.9, -0.3 * q));
    c.turn('Spine', D(0, 1, 0), 0.28 * s); c.turn('Spine1', D(0, 0, 1), 0.10 * q);
    c.turn('Head', D(0, 0, 1), -0.12 * s);
    c.bob = 0.04 * Math.abs(Math.sin(t * 3.4));
  },
  pray: (c, D) => { c.namaste(D); c.turn('Head', D(1, 0, 0), 0.12); },
  bow: (c, D) => { c.namaste(D); c.turn('Spine', D(1, 0, 0), 0.32); c.turn('Spine1', D(1, 0, 0), 0.22); c.turn('Head', D(1, 0, 0), 0.2); },
  kneel: (c, D, t) => {
    // Upright on both knees, the shins along the ground behind, hands on the thighs.
    const B = c.bones, h = c.height * c.ws;
    if (!B.Hips || !B.LeftUpLeg || !B.LeftLeg) return;
    const thigh = _hp.setFromMatrixPosition(B.LeftUpLeg.matrixWorld).distanceTo(_hl.setFromMatrixPosition(B.LeftLeg.matrixWorld));
    c.seatHips(thigh + 0.035 * h + 0.004 * h * Math.sin(t * 1.3));
    c.aim('LeftUpLeg', 'LeftLeg', D(-0.08, -1, 0.04)); c.aim('RightUpLeg', 'RightLeg', D(0.08, -1, 0.04));
    c.aim('LeftLeg', 'LeftFoot', D(-0.02, -0.1, -1)); c.aim('RightLeg', 'RightFoot', D(0.02, -0.1, -1));
    c.aim('LeftFoot', 'LeftToeBase', D(0, -0.3, -1)); c.aim('RightFoot', 'RightToeBase', D(0, -0.3, -1));
    c.aim('LeftArm', 'LeftForeArm', D(-0.16, -0.95, 0.22)); c.aim('LeftForeArm', 'LeftHand', D(0.05, -0.55, 0.85));
    c.aim('RightArm', 'RightForeArm', D(0.16, -0.95, 0.22)); c.aim('RightForeArm', 'RightHand', D(-0.05, -0.55, 0.85));
    c.turn('Spine1', D(1, 0, 0), 0.08);
    c.sitting = true;
  },
  wave: (c, D, t) => {
    c.aim('RightArm', 'RightForeArm', D(0.75, 0.6, 0.15));
    c.aim('RightForeArm', 'RightHand', D(0.25 * Math.sin(t * 7), 1, 0.1));
  },
  cheer: (c, D, t) => {
    const s = 0.12 * Math.sin(t * 6);
    c.aim('LeftArm', 'LeftForeArm', D(-0.45, 0.9, 0.1)); c.aim('LeftForeArm', 'LeftHand', D(-0.1, 1, s));
    c.aim('RightArm', 'RightForeArm', D(0.45, 0.9, 0.1)); c.aim('RightForeArm', 'RightHand', D(0.1, 1, -s));
    c.bob = 0.07 * Math.max(0, Math.sin(t * 6));
  },
  jump: (c, D, t) => { HELD.cheer(c, D, t); c.bob = 0.22 * Math.max(0, Math.sin(t * 6.5)); },
  clap: (c, D, t) => {
    const s = Math.abs(Math.sin(t * 5));
    c.aim('LeftArm', 'LeftForeArm', D(-0.3, -0.5, 0.8)); c.aim('LeftForeArm', 'LeftHand', D(0.45 + 0.4 * s, 0.25, 0.85));
    c.aim('RightArm', 'RightForeArm', D(0.3, -0.5, 0.8)); c.aim('RightForeArm', 'RightHand', D(-0.45 - 0.4 * s, 0.25, 0.85));
  },
  cry: (c, D) => {
    c.aim('LeftArm', 'LeftForeArm', D(-0.15, -0.75, 0.6)); c.aim('LeftForeArm', 'LeftHand', D(0.3, 0.92, 0.2));
    c.aim('RightArm', 'RightForeArm', D(0.15, -0.75, 0.6)); c.aim('RightForeArm', 'RightHand', D(-0.3, 0.92, 0.2));
    c.turn('Head', D(1, 0, 0), 0.32); c.turn('Spine1', D(1, 0, 0), 0.12);
  },
  laugh: (c, D, t) => {
    c.aim('RightArm', 'RightForeArm', D(0.3, -0.85, 0.35)); c.aim('RightForeArm', 'RightHand', D(-0.7, 0.1, 0.65));
    c.turn('Head', D(1, 0, 0), -0.22 + 0.05 * Math.sin(t * 9)); c.turn('Spine1', D(1, 0, 0), -0.06);
    c.bob = 0.015 * Math.sin(t * 9);
  },
  carry: (c, D) => {
    c.aim('RightArm', 'RightForeArm', D(0.42, 0.88, 0.05)); c.aim('RightForeArm', 'RightHand', D(-0.55, 0.8, 0.1));
  },
  hold: (c, D) => {
    c.aim('LeftArm', 'LeftForeArm', D(-0.25, -0.6, 0.75)); c.aim('LeftForeArm', 'LeftHand', D(0.15, 0.25, 1));
    c.aim('RightArm', 'RightForeArm', D(0.25, -0.6, 0.75)); c.aim('RightForeArm', 'RightHand', D(-0.15, 0.25, 1));
  },
  churn: (c, D, t) => {
    const s = Math.sin(t * 4.2);
    c.aim('LeftArm', 'LeftForeArm', D(-0.3, -0.55 + 0.2 * s, 0.75)); c.aim('LeftForeArm', 'LeftHand', D(0.2, 0.25 + 0.2 * s, 1));
    c.aim('RightArm', 'RightForeArm', D(0.3, -0.55 - 0.2 * s, 0.75)); c.aim('RightForeArm', 'RightHand', D(-0.2, 0.25 - 0.2 * s, 1));
    c.turn('Spine', D(0, 1, 0), 0.14 * s);
    c.crouch = 0.35;
  },
  point: (c, D) => {
    c.aim('RightArm', 'RightForeArm', D(0.2, 0.05, 1)); c.aim('RightForeArm', 'RightHand', D(0.05, 0.1, 1));
  },
  throw: (c, D, t) => {
    const s = (t * 1.6) % 1;
    c.aim('RightArm', 'RightForeArm', D(0.5, 0.7 - s, -0.4 + 1.4 * s)); c.aim('RightForeArm', 'RightHand', D(0.1, 0.9 - s, -0.2 + 1.2 * s));
  },
  fight: (c, D) => {
    c.aim('LeftArm', 'LeftForeArm', D(-0.35, -0.65, 0.65)); c.aim('LeftForeArm', 'LeftHand', D(0.1, 0.85, 0.5));
    c.aim('RightArm', 'RightForeArm', D(0.35, -0.65, 0.6)); c.aim('RightForeArm', 'RightHand', D(-0.1, 0.85, 0.45));
    c.crouch = 0.3;
  },
  hug: (c, D) => {
    c.aim('LeftArm', 'LeftForeArm', D(-0.25, -0.2, 0.95)); c.aim('LeftForeArm', 'LeftHand', D(0.85, 0, 0.5));
    c.aim('RightArm', 'RightForeArm', D(0.25, -0.2, 0.95)); c.aim('RightForeArm', 'RightHand', D(-0.85, 0, 0.5));
  },
  think: (c, D) => {
    c.aim('RightArm', 'RightForeArm', D(0.18, -0.88, 0.44)); c.aim('RightForeArm', 'RightHand', D(-0.38, 0.88, 0.4));
    c.aim('LeftArm', 'LeftForeArm', D(-0.1, -0.9, 0.4)); c.aim('LeftForeArm', 'LeftHand', D(0.8, 0.1, 0.5));
    c.turn('Head', D(0, 0, 1), 0.1);
  },
  scared: (c, D, t) => {
    c.aim('LeftArm', 'LeftForeArm', D(-0.3, -0.4, 0.85)); c.aim('LeftForeArm', 'LeftHand', D(0.3, 0.85, 0.4));
    c.aim('RightArm', 'RightForeArm', D(0.3, -0.4, 0.85)); c.aim('RightForeArm', 'RightHand', D(-0.3, 0.85, 0.4));
    c.crouch = 0.45; c.turn('Spine1', D(1, 0, 0), 0.18); c.bob = 0.008 * Math.sin(t * 30);
  },
  fly: (c, D, t) => {
    const s = 0.08 * Math.sin(t * 1.3);
    c.aim('LeftArm', 'LeftForeArm', D(-1, 0.15 + s, 0.25)); c.aim('LeftForeArm', 'LeftHand', D(-1, 0.25, 0.2));
    c.aim('RightArm', 'RightForeArm', D(1, 0.15 + s, 0.25)); c.aim('RightForeArm', 'RightHand', D(1, 0.25, 0.2));
  },
  sway: (c, D, t) => {
    c.turn('Spine', D(0, 0, 1), 0.08 * Math.sin(t * 1.2)); c.turn('Head', D(0, 0, 1), -0.1 * Math.sin(t * 1.2 + 0.5));
    c.namaste(D, 0.6);
  },
  crawl: (c, D, t) => {
    // On hands and knees: the body tipped forward, the face up.
    const B = c.bones, h = c.height * c.ws, go = c.crawling ? 1 : 0.15, s = Math.sin(t * 5.5) * go;
    if (!B.Hips || !B.LeftUpLeg || !B.LeftLeg) return;
    turnWorld(B.Hips, _qh.setFromAxisAngle(D(1, 0, 0), 1.25 * c._w));
    const thigh = _hp.setFromMatrixPosition(B.LeftUpLeg.matrixWorld).distanceTo(_hl.setFromMatrixPosition(B.LeftLeg.matrixWorld));
    c.seatHips(thigh * 0.98 + 0.03 * h);
    c.aim('LeftArm', 'LeftForeArm', D(-0.12, -1, 0.12 + 0.3 * s)); c.aim('LeftForeArm', 'LeftHand', D(-0.02, -1, 0.1 + 0.2 * s));
    c.aim('RightArm', 'RightForeArm', D(0.12, -1, 0.12 - 0.3 * s)); c.aim('RightForeArm', 'RightHand', D(0.02, -1, 0.1 - 0.2 * s));
    c.aim('LeftUpLeg', 'LeftLeg', D(-0.1, -1, 0.05 - 0.3 * s)); c.aim('LeftLeg', 'LeftFoot', D(0, -0.12, -1));
    c.aim('RightUpLeg', 'RightLeg', D(0.1, -1, 0.05 + 0.3 * s)); c.aim('RightLeg', 'RightFoot', D(0, -0.12, -1));
    c.turn('Neck', D(1, 0, 0), -0.45); c.turn('Head', D(1, 0, 0), -0.5);
    c.sitting = true;
  },
  sit: (c, D, t) => {
    // Cross-legged on the ground, as Vraja sits: the knees out, the shins
    // crossed in front, the hands resting on the knees.
    const h = c.height * c.ws;
    c.seatHips(0.088 * h + 0.003 * h * Math.sin(t * 1.3));
    c.aim('LeftUpLeg', 'LeftLeg', D(-0.66, -0.1, 0.74)); c.aim('RightUpLeg', 'RightLeg', D(0.66, -0.08, 0.74));
    c.aim('LeftLeg', 'LeftFoot', D(0.9, -0.12, -0.3)); c.aim('RightLeg', 'RightFoot', D(-0.92, -0.04, -0.12));
    c.aim('LeftFoot', 'LeftToeBase', D(0.55, -0.35, 0.6)); c.aim('RightFoot', 'RightToeBase', D(-0.55, -0.3, 0.6));
    c.aim('LeftArm', 'LeftForeArm', D(-0.28, -0.88, 0.38)); c.aim('LeftForeArm', 'LeftHand', D(-0.3, -0.42, 0.86));
    c.aim('RightArm', 'RightForeArm', D(0.28, -0.88, 0.38)); c.aim('RightForeArm', 'RightHand', D(0.3, -0.42, 0.86));
    c.turn('Spine', D(1, 0, 0), 0.06);
    c.sitting = true;
  },
};
// Held poses of the legs only: the hands may still talk.
const SEATED = new Set(['sit', 'kneel']);
// Synonyms the scripts use.
const ALIAS = { namaste: 'pray', bow_down: 'bow', sleep: 'lie', look_around: 'look', talk: 'talk', defeated: 'lie', graze: 'idle', attack: ['punch', 'fight'], roar: 'fight', dance_on: 'dance', rear: 'cheer', charge: 'run' };
export const STATES = new Set([...Object.keys(HELD), 'idle', 'walk', 'run', 'talk', 'look', 'lie', 'sleep', 'swim']);

/** A dressed, animated character. */
export class Character {
  constructor(gltf, kind, opts = {}) {
    this.kind = kind;
    this.root = new THREE.Group();
    const model = SkeletonUtils.clone(gltf.scene);
    this.model = model;
    let skeleton = null;
    model.traverse((o) => {
      if (!o.isSkinnedMesh) return;
      if (!skeleton) { skeleton = o.skeleton; return; }
      const same = o.skeleton.bones.length === skeleton.bones.length && o.skeleton.bones.every((b, i) => b === skeleton.bones[i]);
      if (same) o.skeleton = skeleton;
    });
    this.skeleton = skeleton;
    model.traverse((o) => { if (o.isSkinnedMesh && o.name === 'Body') bare(o); });
    this.root.add(model);
    this.bones = boneMap(model);
    model.updateMatrixWorld(true);
    this.baseHeight = bindHeight(this.bones);
    let chains = null;
    model.traverse((o) => { if (o.userData.soft) chains = JSON.parse(o.userData.soft); });
    const target = opts.height ?? 1.7;
    this.unit = target / this.baseHeight;
    this.height = target;
    this.soft = chains ? new Soft(chains, this.bones, model) : null;
    model.scale.setScalar(this.unit);
    this.body = new Body(this);
    this.clipPose = Object.entries(this.bones).filter(([n]) => !n.startsWith('soft')).map(([, b]) => ({ b, q: b.quaternion.clone(), p: b.position.clone() }));
    finish(model);
    this.near = [];
    this.far = null;
    this.faces = [];
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      if (o.name === 'Far') { this.far = o; o.visible = false; } else this.near.push(o);
      if (o.morphTargetDictionary) this.faces.push(o);
    });
    this.act = new Acting(this);
    this.lodLevel = -1;
    this.mixer = new THREE.AnimationMixer(model);
    this.clips = gltf.animations || [];
    this.actions = {};
    for (const [k, keys] of Object.entries(WANT)) {
      const c = findClip(this.clips, keys);
      if (!c) continue;
      const a = this.mixer.clipAction(c);
      if (Object.values(this.actions).includes(a)) continue;
      a.play();
      a.setEffectiveWeight(0);
      // The captured "sit idle" is a short take that rocks the trunk forward
      // and back every second and a half, like someone about to get up: a
      // sitter holds its first, upright frame and only breathes (body.js).
      if (k === 'chair') { a.time = 0; a.timeScale = 0; }
      this.actions[k] = a;
    }
    this.gait = gait(this);
    this.weights = {};
    this.ornaments = [];
    this.pose = { climb: 0, crouch: 0, fall: 0, sit: 0, tread: 0, hold: 0 };
    this.heldW = {}; // held pose name -> weight
    this.held = null;
  }

  /** Give the clothes a colour. */
  dye(color) {
    for (const o of this.near) if (o.material.name === 'Cloth') o.material = dyeCloth((o.userData.undyed ??= o.material), color);
    if (this.far) this.far.geometry = dyeFar((this.far.userData.undyed ??= this.far.geometry), color);
  }

  attach(boneKey, mesh, pos = [0, 0, 0], rot = [0, 0, 0], worldScale = 1) {
    const b = this.bones[boneKey];
    if (!b) return null;
    this.model.updateMatrixWorld(true);
    const ws = b.getWorldScale(new THREE.Vector3()).x || 1;
    mesh.scale.multiplyScalar(worldScale / ws);
    mesh.position.set(pos[0] / ws, pos[1] / ws, pos[2] / ws);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.castShadow = true;
    b.add(mesh);
    this.ornaments.push(mesh);
    return mesh;
  }

  /** Which clip, if any, plays a story state; else whether one is made by hand. */
  clipFor(state) {
    // An alias may name several, the first this rig has.
    for (const s of [].concat(ALIAS[state] ?? state)) if (this.actions[s]) return s;
    return null;
  }
  hasHeld(state) { return [].concat(ALIAS[state] ?? state).some((s) => HELD[s]); }

  /** Blend clip weights toward targets. */
  setWeights(targets, dt, rate = 8) {
    for (const [k, a] of Object.entries(this.actions)) {
      const w = damp(this.weights[k] ?? 0, targets[k] ?? 0, rate, dt);
      this.weights[k] = w;
      a.setEffectiveWeight(w);
    }
  }

  // Helpers for the held poses.
  aim(a, b, dir) { aimBone(this.bones[a], this.bones[b], dir, this._w); }
  turn(n, axis, ang) { const B = this.bones[n]; if (B && this._w > 0.001) turnWorld(B, _qh.setFromAxisAngle(axis, ang * this._w)); }
  namaste(D, k = 1) {
    const w = this._w; this._w *= k;
    this.aim('LeftArm', 'LeftForeArm', D(-0.26, -0.9, 0.36)); this.aim('LeftForeArm', 'LeftHand', D(0.86, 0.3, 0.46));
    this.aim('RightArm', 'RightForeArm', D(0.26, -0.9, 0.36)); this.aim('RightForeArm', 'RightHand', D(-0.86, 0.3, 0.46));
    this.act.palm('Left', D(0.02, 1, 0.16), D(1, 0, 0), this._w, { curl: 0 });
    this.act.palm('Right', D(-0.02, 1, 0.16), D(-1, 0, 0), this._w, { curl: 0 });
    this._w = w;
  }

  /** Bring the hips down (or up) to `y` metres over the feet, by the held pose's weight. */
  seatHips(y) {
    const H = this.bones.Hips;
    if (!H) return;
    const y0 = this.root.matrixWorld.elements[13], hy = H.matrixWorld.elements[13];
    shift(H, _v2.set(0, (y0 + y - hy) * this._w, 0));
  }

  /** Procedural pose layers applied after the clips. */
  applyPoses(ctx, dt) {
    const B = this.bones, P = this.pose;
    const fwd = ctx.fwd, up = ctx.up ?? _up, right = ctx.right;
    const D = (x, y, z) => new THREE.Vector3().addScaledVector(right, x).addScaledVector(up, y).addScaledVector(fwd, z).normalize();
    if (ctx.asleep) { sleepPose(this, D, ctx.asleep.side ?? 0, ctx.time, ctx.asleep.holds); return; }
    this.crouch = 0; this.bob = 0; this.sitting = false; this.fluteAt = null;
    // The held pose of the story, faded in and out.
    const heldAs = this.held && [].concat(ALIAS[this.held] ?? this.held).find((s) => HELD[s]);
    const want = heldAs && !this.clipFor(this.held) ? heldAs : null;
    if (want && !(want in this.heldW)) this.heldW[want] = 0;
    for (const k of Object.keys(this.heldW)) {
      const w = (this.heldW[k] = damp(this.heldW[k], k === want ? 1 : 0, 6, dt));
      if (w < 0.01 && k !== want) { delete this.heldW[k]; continue; }
      this._w = w;
      HELD[k](this, D, ctx.time);
    }
    this._w = 1;
    if (P.climb > 0.01) {
      const ph = this.climbed ?? 0, s = Math.sin(ph);
      this._w = P.climb;
      this.aim('LeftArm', 'LeftForeArm', D(-0.55, 0.55 + 0.45 * s, 0.75));
      this.aim('RightArm', 'RightForeArm', D(0.55, 0.55 - 0.45 * s, 0.75));
      this.aim('LeftForeArm', 'LeftHand', D(0.35, 0.35 + 0.3 * s, 0.9));
      this.aim('RightForeArm', 'RightHand', D(-0.35, 0.35 - 0.3 * s, 0.9));
      this.aim('LeftUpLeg', 'LeftLeg', D(-0.75, -0.25 - 0.4 * s, 0.7));
      this.aim('RightUpLeg', 'RightLeg', D(0.75, -0.25 + 0.4 * s, 0.7));
      this.aim('LeftLeg', 'LeftFoot', D(0.35, -0.85, 0.25));
      this.aim('RightLeg', 'RightFoot', D(-0.35, -0.85, 0.25));
      this._w = 1;
    }
    if (P.fall > 0.01) {
      aimBone(B.LeftArm, B.LeftForeArm, D(-1, 0.4, 0.2), P.fall * 0.6);
      aimBone(B.RightArm, B.RightForeArm, D(1, 0.4, 0.2), P.fall * 0.6);
    }
    if (P.crouch > 0.01) aimBone(B.Spine, B.Spine1, D(0, 0.7, 0.7), P.crouch * 0.6);
    if (P.hold > 0.01) {
      aimBone(B.LeftArm, B.LeftForeArm, D(-0.42, 1, 0.10), P.hold); aimBone(B.RightArm, B.RightForeArm, D(0.42, 1, 0.10), P.hold);
      aimBone(B.LeftForeArm, B.LeftHand, D(0.02, 1, 0.04), P.hold); aimBone(B.RightForeArm, B.RightHand, D(-0.02, 1, 0.04), P.hold);
    } else if (Object.keys(this.heldW).every((k) => SEATED.has(k))) this.act.hands(aimBone, D);
    if (P.tread > 0.01) {
      const t = ctx.time * 3.4, a = Math.sin(t), b = Math.cos(t), L = Math.sin(t * 1.25), M = Math.cos(t * 1.25);
      aimBone(B.LeftArm, B.LeftForeArm, D(-0.75, -0.35 + 0.08 * b, 0.45 + 0.25 * a), P.tread);
      aimBone(B.RightArm, B.RightForeArm, D(0.75, -0.35 + 0.08 * b, 0.45 + 0.25 * a), P.tread);
      aimBone(B.LeftForeArm, B.LeftHand, D(-0.35 - 0.45 * a, 0.12 * b, 0.9), P.tread);
      aimBone(B.RightForeArm, B.RightHand, D(0.35 + 0.45 * a, 0.12 * b, 0.9), P.tread);
      aimBone(B.LeftUpLeg, B.LeftLeg, D(-0.22, -0.85, 0.30 + 0.38 * L), P.tread);
      aimBone(B.RightUpLeg, B.RightLeg, D(0.22, -0.85, 0.30 - 0.38 * L), P.tread);
      aimBone(B.LeftLeg, B.LeftFoot, D(-0.1, -1, -0.30 + 0.45 * M), P.tread);
      aimBone(B.RightLeg, B.RightFoot, D(0.1, -1, -0.30 - 0.45 * M), P.tread);
    }
    if (P.sit > 0.01) {
      aimBone(B.LeftUpLeg, B.LeftLeg, D(-0.2, 0, 1), P.sit);
      aimBone(B.RightUpLeg, B.RightLeg, D(0.2, 0, 1), P.sit);
      aimBone(B.LeftLeg, B.LeftFoot, D(0.2, -0.6, -0.6), P.sit);
      aimBone(B.RightLeg, B.RightFoot, D(-0.2, -0.6, -0.6), P.sit);
    }
  }

  /** Free what only this character holds (its bone texture). */
  dispose() {
    this.skeleton?.dispose();
    this.mixer.stopAllAction();
  }

  /** Show detail by distance from the camera: 0 near, 1 mid, 2 far. */
  lod(dist) {
    const level = dist < 24 ? 0 : dist < 75 ? 1 : 2;
    if (level === this.lodLevel) return;
    this.lodLevel = level;
    const full = level === 0 || !this.far;
    for (const o of this.near) { o.visible = full; o.castShadow = full && o.name !== 'Eyes'; }
    if (this.far) { this.far.visible = !full; this.far.castShadow = level === 1; }
    for (const o of this.ornaments) o.castShadow = level < 1;
  }

  /**
   * ctx: fwd, right, time; planted (0..1) and ground(x, z, y) to stand on it;
   * gaze, a point to look at; lean (0..1) how far weight tells.
   */
  update(dt, ctx) {
    const scale = this.root.scale.x, near = this.lodLevel <= 0;
    this.dt = dt;
    this.ws = scale * (this.root.parent ? this.root.parent.matrixWorld.elements[0] ** 2 + this.root.parent.matrixWorld.elements[1] ** 2 + this.root.parent.matrixWorld.elements[2] ** 2 : 1) ** 0.5;
    this.body.weigh(dt, this.root.position, this.root.rotation.y, scale, ctx.lean ?? ctx.planted ?? 0);
    for (const k of this.clipPose) { k.b.quaternion.copy(k.q); k.b.position.copy(k.p); }
    this.mixer.update(dt);
    for (const k of this.clipPose) { k.q.copy(k.b.quaternion); k.p.copy(k.b.position); }
    this.root.updateMatrixWorld(true);
    this.act.update(dt);
    this.applyPoses(ctx, dt);
    if (this.lodLevel < 2 && !ctx.asleep) {
      this.body.stand(dt, scale, ctx.planted ?? 0, ctx.ground, ctx.seated || this.sitting, Math.max(this.pose.crouch, this.crouch ?? 0));
      if (ctx.cling) this.body.cling(this.pose.climb, scale, ctx.cling);
      if (near && ctx.right) this.body.breathe(dt, scale, ctx.right);
      this.body.look(dt, ctx.gaze ?? null, near);
      this.act.head(dt);
    }
    if (this.bob && this.bones.Hips) shift(this.bones.Hips, _v2.set(0, this.bob * scale, 0));
    if (near && this.faces.length) this.act.show(dt, this.faces);
    this.soft?.update(dt, this.unit * scale, this.lodLevel < 2, ctx.asleep ? ctx.floor : ctx.planted ? this.root.position.y : -Infinity);
  }
}

const _up = new THREE.Vector3(0, 1, 0);
const _v2 = new THREE.Vector3(), _qh = new THREE.Quaternion(), _hp = new THREE.Vector3(), _hl = new THREE.Vector3();
