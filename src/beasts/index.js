// The demons and great creatures of Krsna Leela: skinned GLBs made in Blender
// (scripts/blender/beasts), each with its own animation clips.
//
//   const k = await loadBeast('kaliya');
//   scene.add(k.object);           // feet (or water line) at the origin, facing +Z
//   k.play('dance_on');            // a clip name from public/beasts/index.json
//   k.update(dt);                  // every frame
//   k.hoodTop(2);                  // Kaliya: world point on top of hood 2
//   k.dispose();

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { paint } from '../render/paint.js';

const BASE = `${(import.meta.env && import.meta.env.BASE_URL) || './'}beasts/`;

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

let manifest = null;
const files = new Map();

/** public/beasts/index.json: { rig: { file, name, height, clips: { name: { dur, loop } }, extras } } */
export function beastManifest() {
  if (!manifest) {
    manifest = fetch(`${BASE}index.json`).then((r) => {
      if (!r.ok) throw new Error(`beasts/index.json: ${r.status}`);
      return r.json();
    });
  }
  return manifest;
}

/** The rigs there are. */
export async function beastRigs() {
  return Object.keys(await beastManifest());
}

/** Whether a rig names a beast (sync check against the known list). */
export const BEAST_RIGS = ['kaliya', 'bakasura', 'aghasura_head', 'dhenuka', 'arista', 'kesi', 'vatsasura', 'trinavarta', 'kuvalayapida', 'airavata', 'surabhi', 'hamsa', 'garuda'];
export const isBeast = (rig) => BEAST_RIGS.includes(rig);

function fetchFile(rig, info) {
  const url = BASE + (info.file || `${rig}.glb`);
  if (!files.has(url)) files.set(url, loader.loadAsync(url));
  return files.get(url);
}

// Story states the director may ask for, and the clips that stand in for them.
const ALIASES = {
  idle: ['idle'],
  walk: ['walk', 'idle'],
  run: ['run', 'charge', 'walk', 'fly', 'idle'],
  charge: ['charge', 'run', 'walk', 'attack'],
  attack: ['attack', 'charge', 'roar'],
  strike: ['attack'],
  kick: ['attack'],
  roar: ['roar', 'rear', 'attack', 'idle'],
  hiss: ['roar'],
  rear: ['rear', 'roar', 'attack'],
  fly: ['fly', 'idle'],
  defeated: ['defeated'],
  die: ['defeated'],
  fall: ['defeated'],
  dance: ['dance_on', 'idle'],
  dance_on: ['dance_on', 'idle'],
  talk: ['idle'],
  look_around: ['idle'],
  shut: ['shut', 'attack'],
  swallow: ['shut', 'attack'],
  close: ['shut', 'attack'],
};
// Clips that play once and then return to what looped before (unless held).
const ONCE = new Set(['attack', 'roar', 'rear', 'defeated', 'shut']);

export class Beast {
  constructor(rig, info, gltf) {
    this.rig = rig;
    this.info = info;
    this.name = info.name || rig;
    this.height = info.height;
    const scene = SkeletonUtils.clone(gltf.scene);
    this.object = new THREE.Group();
    this.object.name = `beast:${rig}`;
    this.object.add(scene);
    this.meshes = [];
    scene.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false; // skinned: the bind box does not follow the pose
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        o.material = mats.map((m) => {
          const c = m.clone();
          if (/_dust$/.test(c.name)) {
            c.transparent = true;
            c.depthWrite = false;
            c.side = THREE.DoubleSide;
            o.castShadow = false;
            o.renderOrder = 2;
          } else if (c.isMeshStandardMaterial) {
            // The world's own light on them: the far shadows of hills and
            // clouds, the sky in their shade, and the haze of distance.
            paint(c, {});
          }
          return c;
        });
        if (o.material.length === 1) o.material = o.material[0];
        this.meshes.push(o);
      }
    });
    this.bones = {};
    scene.traverse((o) => { if (o.isBone || o.type === 'Bone') this.bones[o.name] = o; });
    this.mixer = new THREE.AnimationMixer(scene);
    this.actions = {};
    for (const clip of gltf.animations) this.actions[clip.name] = this.mixer.clipAction(clip);
    this.clips = Object.keys(this.actions);
    this.state = null;
    this.looping = null;
    this._done = null;
    this.mixer.addEventListener('finished', (e) => this._finished(e.action));
    this.hoodCount = Object.keys(this.bones).filter((n) => /^hood_\d+$/.test(n)).length;
    this._v = new THREE.Vector3();
    this.play('idle', { fade: 0 });
  }

  /** The clip that will play for a state name ('' if none). */
  resolve(state) {
    if (this.actions[state]) return state;
    for (const s of ALIASES[state] || []) if (this.actions[s]) return s;
    return this.actions.idle ? 'idle' : this.clips[0] || '';
  }

  /** Play a clip. opts: loop (default: per clip), fade (s, default 0.35),
   * speed (default 1), hold (a once clip stays on its last pose instead of
   * returning to the loop; 'defeated' and 'shut' always hold). Returns a Promise that
   * resolves when a once clip ends (at once for a loop). */
  play(state, opts = {}) {
    const name = this.resolve(state);
    const a = this.actions[name];
    if (!a) return Promise.resolve();
    const meta = (this.info.clips && this.info.clips[name]) || {};
    const loop = opts.loop ?? (meta.loop ?? !ONCE.has(name));
    const fade = opts.fade ?? 0.35;
    const prev = this.state && this.actions[this.state];
    if (this._done) { this._done.resolve(); this._done = null; }
    a.reset();
    a.enabled = true;
    a.setEffectiveTimeScale(opts.speed ?? 1);
    a.setEffectiveWeight(1);
    a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    a.clampWhenFinished = !loop;
    if (prev && prev !== a && fade > 0) a.crossFadeFrom(prev, fade, false);
    else if (prev && prev !== a) prev.stop();
    a.play();
    this.state = name;
    if (loop) {
      this.looping = name;
      return Promise.resolve();
    }
    this._hold = opts.hold || name === 'defeated' || name === 'shut';
    return new Promise((resolve) => { this._done = { action: a, resolve }; });
  }

  _finished(action) {
    if (!this._done || this._done.action !== action) return;
    const d = this._done;
    this._done = null;
    if (!this._hold && this.looping && this.looping !== this.state) this.play(this.looping, { fade: 0.4 });
    d.resolve();
  }

  /** Seconds a clip lasts. */
  duration(state) {
    const a = this.actions[this.resolve(state)];
    return a ? a.getClip().duration : 0;
  }

  update(dt) {
    this.mixer.update(dt);
  }

  /** A bone (THREE.Bone) by name, e.g. 'head', 'jaw', 'hood_3'. */
  bone(name) {
    return this.bones[name] || null;
  }

  /** World position of a bone's head, into `out`. */
  bonePosition(name, out = new THREE.Vector3()) {
    const b = this.bones[name];
    if (!b) return out.setFromMatrixPosition(this.object.matrixWorld);
    this.object.updateWorldMatrix(true, true);
    return b.getWorldPosition(out);
  }

  /** Kaliya: the world point on top of hood i (0 .. hoodCount - 1), where
   * Krsna stands. Hood bones are named hood_0 .. hood_N. */
  hoodTop(i, out = new THREE.Vector3()) {
    const n = Math.max(1, this.hoodCount);
    const k = ((Math.round(i) % n) + n) % n;
    return this.bonePosition(`hood_${k}`, out);
  }

  /** Where a beast's head is (for cameras and dialogue). */
  headPosition(out = new THREE.Vector3()) {
    for (const n of ['head', 'hood_0', 'head_c', 'face']) if (this.bones[n]) return this.bonePosition(n, out);
    out.setFromMatrixPosition(this.object.matrixWorld);
    out.y += this.height * 0.85;
    return out;
  }

  /** Glow (0..): for a divine creature, or a demon's soul leaving as light. */
  setGlow(k, color = 0xffd27a) {
    for (const m of this.meshes) {
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const x of mats) {
        if (!x.emissive) continue;
        if (!x.userData.baseEmissive) x.userData.baseEmissive = { c: x.emissive.clone(), i: x.emissiveIntensity, map: x.emissiveMap };
        const b = x.userData.baseEmissive;
        if (k > 0) {
          x.emissive.set(color);
          x.emissiveIntensity = k;
        } else {
          x.emissive.copy(b.c);
          x.emissiveIntensity = b.i;
        }
        x.emissiveMap = k > 0 ? null : b.map; // the whole body glows, not only its eyes
        x.needsUpdate = true;
      }
    }
  }

  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.mixer.getRoot());
    if (this.object.parent) this.object.parent.remove(this.object);
    for (const m of this.meshes) {
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const x of mats) x.dispose(); // clones only: textures and geometry stay shared in the cache
    }
    this.meshes = [];
  }
}

/** Load a beast by rig id (kaliya, bakasura, aghasura_head, dhenuka, arista,
 * kesi, vatsasura, trinavarta, kuvalayapida, airavata, surabhi, hamsa,
 * garuda). Each call gives a fresh, independently animated copy. */
export async function loadBeast(rig) {
  const all = await beastManifest();
  const info = all[rig];
  if (!info) throw new Error(`unknown beast: ${rig}`);
  const gltf = await fetchFile(rig, info);
  return new Beast(rig, info, gltf);
}

/** Free a rig's file from the cache (copies already made keep working until disposed). */
export function forgetBeast(rig) {
  for (const k of [...files.keys()]) if (k.endsWith(`/${rig}.glb`)) files.delete(k);
}
