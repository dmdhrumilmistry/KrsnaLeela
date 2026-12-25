#!/usr/bin/env node
// tools/story-test.mjs - run every story script headless against a mock Leela runtime.
//
//   node tools/story-test.mjs                    all chapters, vignettes and the ending, many runs each
//   node tools/story-test.mjs ch09 v_riddles     just these (names, or ranges like ch10-ch20)
//   node tools/story-test.mjs --verbose ch09     print the transcript of each run
//   node tools/story-test.mjs --quick            fewer runs (first / last choice, gopa and gopī)
//   node tools/story-test.mjs --check-runtime    check the real src/story/leela.js (and figure.js)
//                                                against docs/API_SURFACE.md instead
//
// The story modules are imported unchanged, with the real src/story/gd.js. Their
// `import ... from '../leela.js'` is redirected (a Node module resolve hook) to
// this same file loaded as `story-test.mjs?mock=1`, which exports the mock
// { Leela, V, C, Game }. The real leela.js written by the director exports the
// same names, so scripts never know the difference.
//
// The mock implements every method of docs/API_SURFACE.md with instant
// resolution, validates arguments (texts are strings without em dashes or
// unknown {placeholders}, places resolve, figures are alive, names are known),
// records every call, picks choices by a strategy (first option, last option,
// seeded random), and returns plausible minigame results (calling gather's
// on_pick for each pickup). A step cap catches runaway loops.
//
// Each script is run in isolation with several strategies, for a gopa and a
// gopī player; then a whole playthrough runs chapters 1-90 in order with the
// interlude vignettes between them, carrying the game state (flags, keepsakes,
// affinities) from chapter to chapter.

import { register } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import * as THREE from 'three';

const SELF = import.meta.url.split('?')[0];
const IS_MOCK = import.meta.url.includes('mock=1');

// What a story module gets when it imports '../leela.js'.
export let Leela, V, C, Game;
if (IS_MOCK) {
  ({ Leela, V, C, Game } = globalThis.__STORY_MOCK);
}

// ============================================================================
// Known names (from docs/API_SURFACE.md and the old Godot runtime)
// ============================================================================

const VILLAGE = ['center', 'camera', 'courtyard', 'home', 'door', 'churn', 'tulasi', 'mortar', 'butter_pots', 'cart', 'cowshed', 'pen_gate',
  'twin_trees', 'gate', 'path_west', 'path_east', 'yard_left', 'yard_right', 'front', 'riverside', 'neighbour', 'neighbour2'];
const MARKS = {
  gokula: VILLAGE,
  vrindavan: VILLAGE,
  firelight: [...VILLAGE, 'fire', 'teller', 'seat_l', 'seat_r', 'seat_l2', 'seat_r2', 'seat_front'],
  pasture: ['center', 'camera', 'meadow', 'kadamba', 'riverbank', 'rock', 'grove_left', 'grove_right', 'path_west', 'path_east', 'front', 'herd', 'far_left', 'far_right'],
  yamuna: ['center', 'camera', 'bank', 'kadamba', 'kadamba_top', 'water', 'shallows', 'far_water', 'left', 'right', 'front', 'ghat'],
  kaliya: ['center', 'camera', 'bank', 'kadamba', 'kadamba_top', 'pool', 'pool_near', 'left', 'right', 'front'],
  govardhana: ['center', 'camera', 'hill', 'hill_top', 'foot', 'offering', 'left', 'right', 'front', 'under'],
  talavana: ['center', 'camera', 'grove', 'left', 'right', 'front', ...Array.from({ length: 12 }, (_, i) => 'palm' + i)],
  rasa: ['center', 'camera', 'circle', 'riverbank', 'left', 'right', 'front', 'bower', 'bower2'],
  forest: ['center', 'camera', 'clearing', 'left', 'right', 'front', 'back', 'cave'],
  mathura: ['center', 'camera', 'gate', 'street', 'palace', 'left', 'right', 'front', 'shop', 'shop2'],
  dvaraka: ['center', 'camera', 'gate', 'street', 'palace', 'left', 'right', 'front', 'shop', 'shop2', 'shore'],
  arena: ['center', 'camera', 'pit', 'dais', 'gate', 'left', 'right', 'front', 'stands'],
  prison: ['center', 'camera', 'cell', 'door', 'left', 'right', 'front', 'window'],
  hall: ['center', 'camera', 'throne', 'before_throne', 'left', 'right', 'front', 'door'],
  kurukshetra: ['center', 'camera', 'camp', 'pond', 'left', 'right', 'front', 'yadu_camp'],
  heaven: ['center', 'camera', 'lotus', 'left', 'right', 'front'],
  cave: ['center', 'camera', 'back', 'left', 'right', 'front', 'fire'],
  battlefield: ['center', 'camera', 'left', 'right', 'front', 'back'],
};
const N = {
  time: ['dawn', 'morning', 'noon', 'afternoon', 'dusk', 'evening', 'night', 'moonlit'],
  mood: ['none', 'warm', 'teal', 'violet', 'crimson', 'gold', 'storm', 'sorrow', 'moon', 'fire'],
  music: ['', 'title', 'vraja_morning', 'vraja_day', 'vraja_evening', 'forest', 'danger', 'battle', 'rasa', 'kirtan', 'flute_call', 'separation', 'mathura', 'dvaraka', 'story', 'victory'],
  sfx: ['ui_click', 'choice', 'affinity_up', 'chime', 'temple_bell', 'conch', 'cow_moo', 'calf_moo', 'cow_bell', 'step_grass', 'splash', 'thunder', 'rumble', 'whoosh', 'pot_break',
    'butter_squelch', 'sparkle', 'peacock', 'drum_dha', 'drum_na', 'drum_tin', 'kartal', 'miss', 'success', 'laugh_child', 'gasp', 'heartbeat'],
  ambience: ['water_loop', 'rain_loop', 'wind_loop', 'fire_loop', 'birds_loop', 'night_loop'],
  fx: ['dust', 'sparkle', 'petals', 'leaves', 'rain', 'fireflies', 'fire', 'smoke', 'splash', 'light', 'whirlwind', 'hearts', 'notes', 'butter', 'glow', 'stars'],
  expr: ['', 'smile', 'happy', 'sad', 'worried', 'surprised', 'angry', 'calm', 'mischief', 'bliss', 'cry', 'laugh'],
  emote: ['love', '!', '?', 'music', 'star', 'sad', 'butter', 'flower', 'keep_feather', 'keep_sweet'],
  pose: ['idle', 'walk', 'run', 'talk', 'flute', 'lift', 'dance', 'bow', 'pray', 'kneel', 'sit', 'wave', 'cheer', 'jump', 'cry', 'laugh', 'carry', 'hold', 'churn', 'point',
    'throw', 'fight', 'hug', 'think', 'scared', 'lie', 'sleep', 'crawl', 'fly', 'sway', 'graze', 'rear', 'charge', 'attack', 'roar', 'defeated', 'dance_on'],
  aff: ['sakha', 'gopi', 'elders', 'cows', 'forest'],
  item: ['butter', 'flower', 'gunja'],
  keepsake: ['feather', 'gunja_mala', 'garland', 'flute', 'rope', 'lotus', 'conch', 'bell', 'ball', 'horn', 'kadamba', 'lamp', 'pot', 'jewel', 'rice', 'stone', 'bangle', 'sweet', 'mirror'],
  game: ['tap', 'gather', 'rhythm', 'echo', 'shell', 'hold', 'herd', 'dodge', 'sneak', 'seek', 'catch', 'count', 'trace', 'offer', 'memory'],
};
const PLACEHOLDERS = ['name', 'sakha', 'friend', 'boy', 'son', 'he', 'his', 'him'];
const DASH_RE = /[\u2013\u2014]/;

// interlude.gd RESIDENTS: era -> spot -> [rig, mark, label, state]
const RESIDENTS = {
  gokula: { yasoda: ['yasoda', 'churn', 'churn'], krsna: ['krsna_baby', 'courtyard', 'crawl'], sakhas: ['sridama', 'yard_right', 'idle'],
    gopis: ['gopi_a', 'neighbour', 'carry'], elders: ['nanda', 'door', 'idle'], cows: ['cow', 'cowshed', 'graze'] },
  vrindavan: { krsna: ['krsna', 'courtyard+1,1', 'idle'], yasoda: ['yasoda', 'churn', 'churn'], sakhas: ['subala', 'yard_right', 'idle'],
    gopis: ['gopi_b', 'neighbour', 'carry'], elders: ['nanda', 'door', 'idle'], cows: ['cow', 'cowshed', 'graze'], forest: ['peacock', 'twin_trees', 'idle'] },
  mathura: { elders: ['nanda', 'street', 'idle'], sakhas: ['sridama', 'left', 'idle'], krsna: ['krsna', 'palace+0,2', 'idle'] },
  uddhava: { yasoda: ['yasoda', 'door', 'sit'], gopis: ['gopi_a', 'neighbour', 'idle'], sakhas: ['sridama', 'yard_right', 'idle'], cows: ['cow', 'cowshed', 'graze'] },
  viraha: { yasoda: ['yasoda', 'door', 'sit'], gopis: ['gopi_a', 'neighbour', 'idle'], sakhas: ['sridama', 'yard_right', 'idle'], cows: ['cow', 'cowshed', 'graze'],
    forest: ['peacock', 'twin_trees', 'idle'], elders: ['nanda', 'courtyard', 'sit'] },
  kurukshetra: { krsna: ['krsna_prince', 'yadu_camp', 'idle'], yasoda: ['yasoda', 'camp', 'idle'], gopis: ['gopi_a', 'pond', 'idle'], elders: ['nanda', 'camp+2,0', 'sit'] },
  remembrance: { yasoda: ['yasoda', 'door', 'sit'], gopis: ['gopi_a', 'neighbour', 'idle'], sakhas: ['sridama', 'yard_right', 'idle'], cows: ['cow', 'cowshed', 'graze'],
    forest: ['peacock', 'twin_trees', 'idle'] },
};
const ERA_LOC = { gokula: 'gokula', mathura: 'mathura', kurukshetra: 'kurukshetra' };

function era(n) {
  if (n <= 4) return 'prelude';
  if (n <= 10) return 'gokula';
  if (n <= 39) return 'vrindavan';
  if (n <= 45) return 'mathura';
  if (n <= 47) return 'uddhava';
  if (n <= 81) return 'viraha';
  if (n <= 84) return 'kurukshetra';
  return 'remembrance';
}

// ============================================================================
// The mock runtime
// ============================================================================

class StoryError extends Error {}

const STEP_CAP = 6000;
const ALLOWED_PROPS = new Set(['isVector3', 'then', 'constructor', 'toJSON', 'asymmetricMatch', 'nodeType', '$$typeof', 'inspect', 'valueOf', 'toString']);

/** Throw on reading or writing members that do not exist (catches typos in the scripts). */
function strict(obj, label, rt) {
  return new Proxy(obj, {
    get(t, k, r) {
      if (typeof k === 'symbol' || k in t || ALLOWED_PROPS.has(k)) return Reflect.get(t, k, r);
      rt.error(`${label}.${String(k)} does not exist`);
      return undefined;
    },
    set(t, k, v, r) {
      if (typeof k === 'symbol' || k in t) return Reflect.set(t, k, v, r);
      rt.error(`${label}.${String(k)} = … : no such member`);
      return Reflect.set(t, k, v, r);
    },
  });
}

class MockGame {
  constructor(gopi) {
    this.profile = { name: gopi ? 'Lalitā' : 'Madhu', role: gopi ? 'gopi' : 'gopa' };
    this.aff = { sakha: 0, gopi: 0, elders: 0, cows: 0, forest: 0 };
    this.prema = 0;
    this.items = { butter: 0, flower: 0, gunja: 0 };
    this.keepsakes = [];
    this.flags = {};
    this.completed = [];
    this.next_chapter = 1;
    this.journal = [];
    this.day = 1;
    this.seen_vignettes = [];
    this.settings = {};
    this.autoplay = true;
    this.demo = false;
  }
  fast() { return true; }
  is_gopi() { return this.profile.role === 'gopi'; }
  player_rig() { return this.is_gopi() ? 'player_gopi' : 'player_gopa'; }
  player_name() { return this.profile.name; }
  g(a, b) { return this.is_gopi() ? b : a; }
  add_affinity(k, d = 1) {
    if (!N.aff.includes(k)) RT.error(`unknown affinity ${k}`);
    this.aff[k] = (this.aff[k] ?? 0) + d;
  }
  add_prema(d = 1) { this.prema += d; }
  add_item(k, d = 1) {
    if (!N.item.includes(k)) RT.error(`unknown item ${k}`);
    this.items[k] = Math.max(0, (this.items[k] ?? 0) + d);
  }
  has_item(k, n = 1) { return (this.items[k] ?? 0) >= n; }
  give_keepsake(id) {
    if (!N.keepsake.includes(id)) RT.error(`unknown keepsake ${id}`);
    if (!this.keepsakes.includes(id)) this.keepsakes.push(id);
  }
  set_flag(n, v = true) { this.flags[n] = v; }
  flag(n, d = false) { return n in this.flags ? this.flags[n] : d; }
  top_affinity() {
    let best = 'sakha';
    for (const k of Object.keys(this.aff)) if (this.aff[k] > this.aff[best]) best = k;
    return best;
  }
  add_journal(ch, text) { this.journal.push({ chapter: ch, text }); }
  era(n) { return era(n); }
  chapter_info(n) { return { n, title: `Chapter ${n}` }; }
  save_game() {}
}

let RT = null; // the current run

class Run {
  constructor(name, opts) {
    this.name = name;
    this.strategy = opts.strategy; // 'first' | 'last' | 'random'
    this.rng = mulberry(opts.seed ?? 1);
    this.verbose = opts.verbose;
    this.steps = 0;
    this.errors = [];
    this.warnings = [];
    this.log = [];
    this.calls = {};
    this.loc = null;
    this.actors = [];
  }
  error(msg) {
    this.errors.push(msg);
    if (this.errors.length > 40) throw new StoryError('too many errors');
  }
  warn(msg) {
    if (this.warnings.length < 200) this.warnings.push(msg);
  }
  step(m, args) {
    this.calls[m] = (this.calls[m] ?? 0) + 1;
    if (++this.steps > STEP_CAP) throw new StoryError(`step cap (${STEP_CAP} calls): runaway loop? last call ${m}`);
    if (this.verbose) this.log.push(`${m}(${args.map(short).join(', ')})`);
  }
  pick(n) {
    if (n <= 0) throw new StoryError('choice with no options');
    if (this.strategy === 'first') return 0;
    if (this.strategy === 'last') return n - 1;
    return Math.floor(this.rng() * n);
  }
}

function mulberry(a) {
  a >>>= 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function short(a) {
  if (typeof a === 'string') return JSON.stringify(a.length > 50 ? a.slice(0, 47) + '…' : a);
  if (a instanceof MockFigure) return `<${a.rig_id}>`;
  if (a && a.isVector3) return `V(${a.x.toFixed(1)},${a.y.toFixed(1)},${a.z.toFixed(1)})`;
  if (typeof a === 'function') return 'fn';
  if (Array.isArray(a)) return `[${a.length}]`;
  if (a && typeof a === 'object') return '{' + Object.keys(a).join(',') + '}';
  return String(a);
}

const VEC = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const COL = (r = 1, g = 1, b = 1, a = 1) => {
  if (typeof r === 'string') return { r: 1, g: 1, b: 1, a: 1, name: r };
  for (const v of [r, g, b, a]) if (typeof v !== 'number' || !Number.isFinite(v)) RT.error(`C(): bad component ${v}`);
  return { r, g, b, a };
};

function checkVec(v, what) {
  if (!v || !v.isVector3) {
    RT.error(`${what}: expected a Vector3, got ${short(v)}`);
    return false;
  }
  if (![v.x, v.y, v.z].every(Number.isFinite)) {
    RT.error(`${what}: Vector3 with NaN/Infinity ${short(v)}`);
    return false;
  }
  return true;
}

const FIG_MEMBERS = new Set(['rig_id', 'rig', 'display_name', 'global_position', 'position', 'state', 'facing', 'visible', 'freed', 'teleport', 'face', 'face_toward',
  'walk_to', 'is_moving', 'stop', 'grow', 'set_tint', 'flash', 'set_glow', 'set_expr', 'emote', 'fade', 'set_alpha', 'height_m', 'head_position',
  'queue_free', 'is_queued_for_deletion', 'scale', 'alpha', '_pos', '_rt']);

class MockFigure {
  constructor(rig, pos, opts = {}) {
    this.rig_id = rig;
    this.rig = rig;
    this.display_name = opts.name ?? rig;
    this._pos = pos.clone();
    this.state = opts.state ?? 'idle';
    this.facing = 1;
    this.visible = true;
    this.freed = false;
    this.alpha = 1;
    this.scale = opts.scale ?? 1;
  }
  get global_position() { return this._pos.clone(); }
  set global_position(v) {
    if (checkVec(v, `${this.rig_id}.global_position =`)) this._pos.copy(v);
  }
  get position() { return this._pos.clone(); }
  set position(v) { this.global_position = v; }
  teleport(at) { this._pos.copy(RT.stage.resolve(at)); }
  face(dir) {
    if (typeof dir !== 'number') RT.error(`${this.rig_id}.face(${short(dir)}): expected 1 / -1`);
    this.facing = dir;
  }
  face_toward(v) { checkVec(v, 'face_toward'); }
  async walk_to(at) { this._pos.copy(RT.stage.resolve(at)); }
  is_moving() { return false; }
  stop() {}
  async grow(s, dur) {
    if (typeof s !== 'number' || typeof dur !== 'number') RT.error(`grow(${short(s)}, ${short(dur)}): numbers expected`);
    this.scale = s;
  }
  set_tint(c) { if (!c || typeof c.r !== 'number') RT.error(`set_tint(${short(c)}): colour expected`); }
  flash() {}
  set_glow(on) { if (typeof on !== 'boolean') RT.error(`set_glow(${short(on)}): bool expected`); }
  set_expr(e) { checkName('expr', e, 'set_expr'); }
  emote(k) { checkName('emote', k, 'emote'); }
  async fade(a) { this.alpha = a; }
  set_alpha(a) { this.alpha = a; }
  height_m() { return this.rig_id.includes('baby') ? 0.7 : 1.5; }
  head_position() { return this._pos.clone().add(VEC(0, this.height_m() * this.scale, 0)); }
  queue_free() {
    this.freed = true;
    const i = RT.stage.actors.indexOf(this._self);
    if (i >= 0) RT.stage.actors.splice(i, 1);
  }
  is_queued_for_deletion() { return this.freed; }
}

function makeFigure(rig, pos, opts) {
  const f = new MockFigure(rig, pos, opts);
  const p = new Proxy(f, {
    get(t, k, r) {
      if (typeof k === 'symbol' || ALLOWED_PROPS.has(k)) return Reflect.get(t, k, r);
      if (!FIG_MEMBERS.has(k) && !(k in t)) {
        RT.error(`Figure.${k} does not exist`);
        return undefined;
      }
      const v = Reflect.get(t, k, r);
      if (typeof v === 'function' && t.freed && k !== 'is_queued_for_deletion' && k !== 'queue_free') {
        RT.warn(`${t.rig_id}.${k}() on a removed figure`);
      }
      return typeof v === 'function' ? v.bind(r) : v;
    },
    set(t, k, v, r) {
      if (!FIG_MEMBERS.has(k)) RT.error(`Figure.${String(k)} = … : no such member`);
      return Reflect.set(t, k, v, r);
    },
  });
  f._self = p;
  return p;
}

function checkName(kind, v, where) {
  if (typeof v !== 'string') {
    RT.error(`${where}: ${kind} name must be a string, got ${short(v)}`);
    return;
  }
  if (!N[kind].includes(v)) RT.error(`${where}: unknown ${kind} '${v}'`);
}

function checkText(t, where) {
  if (typeof t !== 'string') {
    RT.error(`${where}: text must be a string, got ${short(t)}`);
    return;
  }
  if (DASH_RE.test(t)) RT.error(`${where}: em/en dash in ${JSON.stringify(t.slice(0, 60))}`);
  if (/undefined|\[object |NaN|%[sdf]\b|<null>/.test(t)) RT.error(`${where}: suspicious text ${JSON.stringify(t.slice(0, 80))}`);
  for (const m of t.matchAll(/\{(\w+)\}/g)) if (!PLACEHOLDERS.includes(m[1])) RT.error(`${where}: unknown placeholder {${m[1]}}`);
}

class MockStage {
  constructor() {
    this.actors = [];
    this.loc = null;
    this.hill = { position: VEC(0, 0, -5), scale: VEC(1, 1, 1), rotation: VEC(), bottom: -5.6 };
    this.water_dark = 0;
    this.cam_point = VEC();
  }
  build(loc) {
    for (const a of this.actors.slice()) a.queue_free();
    this.actors.length = 0;
    this.loc = loc;
  }
  resolve(at) {
    if (at === undefined || at === null) {
      RT.error(`resolve(${at})`);
      return VEC();
    }
    if (at instanceof MockFigure) {
      if (at.freed) RT.warn(`a removed figure (${at.rig_id}) used as a place`);
      return at.global_position;
    }
    if (at.isVector3) {
      checkVec(at, 'place');
      return at.clone();
    }
    if (typeof at !== 'string') {
      RT.error(`resolve(${short(at)}): mark string, Vector3 or Figure expected`);
      return VEC();
    }
    const m = /^([A-Za-z_][A-Za-z_0-9]*)(?:([+-])(-?[\d.]+),(-?[\d.]+))?$/.exec(at);
    if (!m) {
      RT.error(`resolve('${at}'): bad mark syntax`);
      return VEC();
    }
    const marks = MARKS[this.loc] ?? [];
    if (!marks.includes(m[1])) RT.error(`mark '${m[1]}' is not a mark of '${this.loc}'`);
    const base = VEC(hash(m[1]) % 20 - 10, 0, hash(m[1] + '#') % 10 - 5);
    if (m[2]) {
      const dx = parseFloat(m[2] === '-' ? '-' + m[3] : m[3]);
      const dz = parseFloat(m[4]);
      if (!Number.isFinite(dx) || !Number.isFinite(dz)) RT.error(`resolve('${at}'): bad offset`);
      base.add(VEC(dx, 0, dz));
    }
    return base;
  }
  local(x, y, z) {
    for (const v of [x, y, z]) if (!Number.isFinite(v)) RT.error(`stage.local(${x}, ${y}, ${z})`);
    return VEC(x, y, z);
  }
  set_water_dark(v) {
    if (typeof v !== 'number') RT.error(`set_water_dark(${short(v)})`);
    this.water_dark = v;
  }
  get_meta(name) {
    if (name !== 'hill') RT.error(`stage.get_meta('${name}')`);
    if (this.loc !== 'govardhana') RT.error(`stage.get_meta('hill') outside govardhana`);
    return this.hill;
  }
}

function hash(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

class MockUI {
  async card(a, b, c, d, e) {
    RT.step('ui.card', [a, b, c, d, e]);
    for (const t of [a, b, c, d, e]) checkText(t ?? '', 'ui.card');
  }
}

class MockTween {
  constructor() {
    this.parts = [];
  }
  set_trans(t) {
    if (typeof t !== 'string') RT.error(`set_trans(${short(t)})`);
    return this;
  }
  set_ease(e) {
    if (typeof e !== 'string') RT.error(`set_ease(${short(e)})`);
    return this;
  }
  parallel() { return this; }
  tween_property(obj, prop, to, dur) {
    RT.step('tween_property', [obj, prop, to, dur]);
    if (typeof dur !== 'number') RT.error(`tween_property duration ${short(dur)}`);
    const [p, sub] = prop.split(':');
    if (!obj || !(p in obj)) {
      RT.error(`tween_property: ${short(obj)} has no '${p}'`);
      return this;
    }
    const cur = obj[p];
    if (sub) {
      if (typeof to !== 'number') RT.error(`tween_property ${prop}: number expected`);
      const v = cur.clone();
      v[sub] = to;
      obj[p] = v;
    } else if (cur && cur.isVector3) {
      if (checkVec(to, `tween_property ${prop}`)) {
        if (obj instanceof MockFigure || obj._pos) obj[p] = to.clone();
        else cur.copy(to);
      }
    } else obj[p] = to;
    return this;
  }
  get finished() { return Promise.resolve(); }
}

/** The mock Leela base class: every DSL method of docs/API_SURFACE.md. */
class MockLeela {
  constructor() {
    this.stage = RT?.stage;
    this.ui = RT?.ui;
    this.player = null;
    this.krsna = null;
    this.chapter = 0;
    this.cast = {};
    this.main = null;
    this.controller = null;
  }

  _fig(f, where) {
    if (f === null || f === undefined) return null;
    if (!(f instanceof MockFigure)) {
      RT.error(`${where}: Figure expected, got ${short(f)}`);
      return null;
    }
    if (f.freed) {
      RT.warn(`${where}: figure ${f.rig_id} was removed (ignored)`);
      return null;
    }
    return f;
  }
  _at(at, where) {
    RT.stage.resolve(at);
    if (at === undefined) RT.error(`${where}: place is undefined`);
  }
  _fmt(t) {
    return String(t)
      .replaceAll('{name}', Game.player_name())
      .replaceAll('{sakha}', Game.g('sakhā', 'sakhī'))
      .replaceAll('{friend}', 'friend')
      .replaceAll('{boy}', Game.g('boy', 'girl'))
      .replaceAll('{son}', Game.g('son', 'daughter'))
      .replaceAll('{he}', Game.g('he', 'she'))
      .replaceAll('{his}', Game.g('his', 'her'))
      .replaceAll('{him}', Game.g('him', 'her'));
  }
  _opts(o, allowed, where) {
    if (o === undefined) return {};
    if (o === null || typeof o !== 'object' || Array.isArray(o)) {
      RT.error(`${where}: options object expected, got ${short(o)}`);
      return {};
    }
    for (const k of Object.keys(o)) if (!allowed.includes(k)) RT.error(`${where}: unknown option '${k}'`);
    return o;
  }

  // ---------------------------------------------------------------- scene & cast
  async scene(loc, opts = {}) {
    RT.step('scene', [loc, opts]);
    if (!MARKS[loc]) RT.error(`scene: unknown location '${loc}'`);
    this._opts(opts, ['time', 'mood', 'music', 'ambience', 'vision', 'poison', 'seed'], 'scene');
    if (opts.time !== undefined) checkName('time', opts.time, 'scene');
    if (opts.mood !== undefined) checkName('mood', opts.mood, 'scene');
    if (opts.music !== undefined) checkName('music', opts.music, 'scene');
    if (opts.ambience !== undefined) {
      if (!Array.isArray(opts.ambience)) RT.error('scene: ambience must be an array');
      else for (const a of opts.ambience) checkName('ambience', a, 'scene');
    }
    RT.stage.build(loc);
    RT.loc = loc;
    for (const k of Object.keys(this.cast)) delete this.cast[k];
    this.player = null;
    this.krsna = null;
  }
  actor(id, at, opts = {}) {
    RT.step('actor', [id, at, opts]);
    if (typeof id !== 'string' || !id) RT.error(`actor: rig id ${short(id)}`);
    this._opts(opts, ['face', 'state', 'expr', 'scale', 'glow', 'name', 'speed', 'snap'], 'actor');
    if (opts.state !== undefined) checkName('pose', opts.state, 'actor');
    if (opts.expr !== undefined) checkName('expr', opts.expr, 'actor');
    if (opts.name !== undefined) checkText(opts.name, 'actor name');
    if (opts.scale !== undefined && typeof opts.scale !== 'number') RT.error('actor: scale must be a number');
    const f = makeFigure(id, RT.stage.resolve(at), opts);
    RT.stage.actors.push(f);
    if (opts.face !== undefined && opts.face !== null) this.face(f, opts.face);
    this.cast[id] = f;
    if (id.startsWith('krsna') && this.krsna == null) this.krsna = f;
    return f;
  }
  me(at, opts = {}) {
    RT.step('me', [at, opts]);
    this.player = this.actor(Game.player_rig(), at, opts);
    this.player.display_name = Game.player_name();
    return this.player;
  }
  remove(f) {
    RT.step('remove', [f]);
    if (f && !(f instanceof MockFigure)) RT.error(`remove(${short(f)})`);
    if (f && !f.freed) f.queue_free();
  }
  async vanish(f, dur = 0.8) {
    RT.step('vanish', [f, dur]);
    f = this._fig(f, 'vanish');
    if (f) f.queue_free();
  }
  async appear(f, dur = 0.8) {
    RT.step('appear', [f, dur]);
    if (!(f instanceof MockFigure)) RT.error(`appear(${short(f)})`);
  }

  // ---------------------------------------------------------------- words
  _who(who, where) {
    if (who === '' || who === 'me' || who === 'player') return;
    if (who instanceof MockFigure) {
      if (who.freed) RT.warn(`${where}: speaker ${who.rig_id} was removed`);
      return;
    }
    if (typeof who !== 'string') RT.error(`${where}: speaker must be a Figure or a string, got ${short(who)}`);
  }
  async say(who, text, expr = '', opts = {}) {
    RT.step('say', [who, text, expr]);
    this._who(who, 'say');
    checkText(text, 'say');
    checkName('expr', expr, 'say');
    this._opts(opts, ['pose', 'side', 'wait', 'name'], 'say');
    if (RT.verbose) RT.log.push(`   ${who instanceof MockFigure ? who.display_name : who}: ${this._fmt(text)}`);
  }
  async me_say(text, expr = '') {
    return this.say('me', text, expr);
  }
  async think(text) {
    RT.step('think', [text]);
    checkText(text, 'think');
  }
  async narrate(text) {
    RT.step('narrate', [text]);
    checkText(text, 'narrate');
  }
  async caption(text, dur = 2.5) {
    RT.step('caption', [text, dur]);
    checkText(text, 'caption');
    if (typeof dur !== 'number') RT.error('caption: dur must be a number');
  }
  _option(o, where) {
    if (typeof o === 'string') {
      checkText(o, where);
      return;
    }
    if (!o || typeof o !== 'object') {
      RT.error(`${where}: option must be a string or an object, got ${short(o)}`);
      return;
    }
    this._opts(o, ['text', 'aff', 'prema', 'cost', 'give', 'flag', 'reply', 'reply_expr', 'locked', 'hint'], where);
    if (o.locked !== undefined && typeof o.locked !== 'boolean') RT.error(`${where}: locked must be a bool`);
    checkText(o.text, where);
    if (o.reply !== undefined) checkText(o.reply, where + ' reply');
    if (o.reply_expr !== undefined) checkName('expr', o.reply_expr, where);
    for (const k of Object.keys(o.aff ?? {})) if (!N.aff.includes(k)) RT.error(`${where}: aff key ${k}`);
    for (const k of Object.keys(o.cost ?? {})) if (!N.item.includes(k)) RT.error(`${where}: cost key ${k}`);
    for (const k of Object.keys(o.give ?? {})) if (!N.item.includes(k)) RT.error(`${where}: give key ${k}`);
  }
  async ask(who, question, options, opts = {}) {
    RT.step('ask', [who, question, options]);
    this._who(who, 'ask');
    checkText(question, 'ask');
    this._opts(opts, ['expr'], 'ask');
    if (!Array.isArray(options) || options.length === 0) {
      RT.error('ask: options must be a non-empty array');
      return 0;
    }
    options.forEach((o) => this._option(o, 'ask option'));
    // locked options, and options costing more than the player has, are disabled
    const enabled = options.map((o, i) => i).filter((i) => {
      const o = options[i];
      if (typeof o !== 'object') return true;
      if (o.locked) return false;
      return Object.entries(o.cost ?? {}).every(([k, n]) => Game.has_item(k, n));
    });
    const idx = enabled.length ? enabled[RT.pick(enabled.length)] : 0;
    const o = options[idx];
    if (o && typeof o === 'object') {
      for (const [k, n] of Object.entries(o.aff ?? {})) Game.add_affinity(k, n);
      if (o.prema) Game.add_prema(o.prema);
      for (const [k, n] of Object.entries(o.cost ?? {})) Game.add_item(k, -n);
      for (const [k, n] of Object.entries(o.give ?? {})) Game.add_item(k, n);
      if (o.flag) Game.set_flag(o.flag, true);
      if (o.reply && who !== '') await this.say(who, o.reply, o.reply_expr ?? '');
    }
    if (RT.verbose) RT.log.push(`   > ${typeof o === 'string' ? o : o.text}`);
    return idx;
  }
  async quiz(who, question, options, correct, right_line = '', wrong_line = '') {
    RT.step('quiz', [who, question, options, correct]);
    this._who(who, 'quiz');
    checkText(question, 'quiz');
    checkText(right_line, 'quiz right');
    checkText(wrong_line, 'quiz wrong');
    if (!Array.isArray(options) || options.length < 2) RT.error('quiz: options must be an array of 2+');
    options.forEach((o) => this._option(o, 'quiz option'));
    if (!Number.isInteger(correct) || correct < 0 || correct >= options.length) RT.error(`quiz: correct index ${correct} out of range`);
    const idx = RT.pick(options.length);
    if (idx === correct) Game.add_prema(1);
    return idx === correct;
  }
  async open_card(line = '') {
    RT.step('open_card', [line]);
    checkText(line, 'open_card');
    RT.opened = true;
  }
  async close_card(extra = '') {
    RT.step('close_card', [extra]);
    checkText(extra, 'close_card');
    RT.closed = true;
  }

  // ---------------------------------------------------------------- movement & camera
  async walk(f, to, run = false) {
    RT.step('walk', [f, to, run]);
    if (typeof run !== 'boolean') RT.error(`walk: run must be a bool, got ${short(run)}`);
    const pos = RT.stage.resolve(to);
    f = this._fig(f, 'walk');
    if (f) f.teleport(pos);
  }
  go(f, to, run = false) {
    RT.step('go', [f, to, run]);
    if (typeof run !== 'boolean') RT.error(`go: run must be a bool, got ${short(run)}`);
    const pos = RT.stage.resolve(to);
    f = this._fig(f, 'go');
    if (f) f.teleport(pos);
  }
  async walk_all(pairs, run = false) {
    RT.step('walk_all', [pairs, run]);
    if (!Array.isArray(pairs)) return RT.error('walk_all: array of [figure, place] expected');
    for (const p of pairs) {
      if (!Array.isArray(p) || p.length !== 2) RT.error(`walk_all: pair ${short(p)}`);
      else this.go(p[0], p[1], run);
    }
  }
  pose(f, state) {
    RT.step('pose', [f, state]);
    checkName('pose', state, 'pose');
    f = this._fig(f, 'pose');
    if (f) f.state = state;
  }
  expr(f, e) {
    RT.step('expr', [f, e]);
    checkName('expr', e, 'expr');
    this._fig(f, 'expr');
  }
  face(f, target) {
    RT.step('face', [f, target]);
    f = this._fig(f, 'face');
    if (typeof target === 'number') {
      if (target !== 1 && target !== -1) RT.error(`face: direction ${target}`);
      if (f) f.face(target);
    } else {
      const v = RT.stage.resolve(target);
      if (f) f.face_toward(v);
    }
  }
  emote(f, kind) {
    RT.step('emote', [f, kind]);
    checkName('emote', kind, 'emote');
    this._fig(f, 'emote');
  }
  async wait(sec) {
    RT.step('wait', [sec]);
    if (typeof sec !== 'number' || !(sec >= 0)) RT.error(`wait(${short(sec)})`);
  }
  async cam(at, dist = 8, dur = 1) {
    RT.step('cam', [at, dist, dur]);
    RT.stage.resolve(at);
    if (typeof dist !== 'number' || typeof dur !== 'number') RT.error('cam: dist and dur must be numbers');
  }
  follow(f, dist = 9.5) {
    RT.step('follow', [f, dist]);
    this._fig(f, 'follow');
  }
  shake(a = 0.3) {
    RT.step('shake', [a]);
    if (typeof a !== 'number') RT.error('shake: number expected');
  }
  flash(col) {
    RT.step('flash', [col]);
    if (col !== undefined && (!col || typeof col.r !== 'number')) RT.error(`flash(${short(col)}): colour expected`);
  }
  async blackout(dur = 0.8) { RT.step('blackout', [dur]); }
  async unblack(dur = 0.8) { RT.step('unblack', [dur]); }

  // ---------------------------------------------------------------- world & mood
  mood(name, dur = 1.2) {
    RT.step('mood', [name]);
    checkName('mood', name, 'mood');
  }
  async time(t, dur = 2) {
    RT.step('time', [t]);
    if (typeof t !== 'number') checkName('time', t, 'time');
  }
  music(name) {
    RT.step('music', [name]);
    checkName('music', name, 'music');
  }
  sfx(name, vol = 1) {
    RT.step('sfx', [name, vol]);
    checkName('sfx', name, 'sfx');
    if (typeof vol !== 'number') RT.error('sfx: volume must be a number');
  }
  ambience(name, on = true) {
    RT.step('ambience', [name, on]);
    checkName('ambience', name, 'ambience');
  }
  fx(kind, at = null, opts = {}) {
    RT.step('fx', [kind, at, opts]);
    checkName('fx', kind, 'fx');
    if (at !== null) RT.stage.resolve(at);
    this._opts(opts, ['amount', 'radius', 'color', 'duration', 'once', 'from', 'to', 'width'], 'fx');
    if (opts.from) checkVec(opts.from, 'fx from');
    if (opts.to) checkVec(opts.to, 'fx to');
    if (opts.color && typeof opts.color.r !== 'number') RT.error('fx: color must be C(...)');
    return { kind, stopped: false };
  }
  stop(n) {
    RT.step('stop', [n]);
    if (n !== null && n !== undefined && (typeof n !== 'object' || !('kind' in n))) RT.error(`stop(${short(n)}): an fx handle expected`);
    if (n) n.stopped = true;
  }
  async liberate(demon, into = null) {
    RT.step('liberate', [demon, into]);
    demon = this._fig(demon, 'liberate');
    if (into !== null) this._fig(into, 'liberate into');
    if (demon) demon.queue_free();
  }
  flower_rain(dur = 5) {
    RT.step('flower_rain', [dur]);
    if (typeof dur !== 'number') RT.error('flower_rain: dur must be a number');
  }

  // ---------------------------------------------------------------- play
  _spots(spots, where) {
    if (!spots || typeof spots !== 'object' || Array.isArray(spots) || Object.keys(spots).length === 0) {
      RT.error(`${where}: spots must be a non-empty object`);
      return [];
    }
    for (const [id, s] of Object.entries(spots)) {
      this._opts(s, ['at', 'label', 'icon', 'radius'], `${where} spot ${id}`);
      RT.stage.resolve(s.at ?? id);
      if (s.label !== undefined) checkText(s.label, `${where} label`);
    }
    return Object.keys(spots);
  }
  async explore(objective, spots, opts = {}) {
    RT.step('explore', [objective, spots]);
    checkText(objective, 'explore');
    this._opts(opts, ['keep', 'start'], 'explore');
    const keys = this._spots(spots, 'explore');
    if (!this.player) this.me(opts.start ?? 'center');
    return keys.length ? keys[RT.pick(keys.length)] : '';
  }
  async explore_all(objective, spots, on_visit) {
    RT.step('explore_all', [objective, spots]);
    checkText(objective, 'explore_all');
    if (typeof on_visit !== 'function') RT.error('explore_all: on_visit must be a function');
    const left = { ...spots };
    while (Object.keys(left).length) {
      const id = await this.explore(`${objective} (${Object.keys(left).length} left)`, left);
      delete left[id];
      await on_visit(id);
    }
  }
  async play_game(name, params = {}) {
    RT.step('play_game', [name, params]);
    checkName('game', name, 'play_game');
    if (!params || typeof params !== 'object') RT.error('play_game: params object expected');
    for (const [k, v] of Object.entries(params)) {
      if (typeof v === 'string' && ['title', 'hint', 'objective', 'question', 'label'].includes(k)) checkText(v, `play_game ${name}.${k}`);
      if (v === undefined) RT.error(`play_game ${name}.${k} is undefined`);
    }
    for (const k of ['spots']) if (params[k]) for (const s of params[k]) RT.stage.resolve(s);
    for (const k of ['pen', 'target']) if (params[k]) RT.stage.resolve(params[k]);
    if (params.watchers) for (const w of params.watchers) this._fig(w, `${name} watcher`);
    if (params.items) for (const it of params.items) if (!it || typeof it.name !== 'string') RT.error(`${name}: items need a name`);
    const won = RT.strategy === 'first' ? true : RT.strategy === 'last' ? false : RT.rng() < 0.6;
    const count = params.count ?? 3;
    if (name === 'gather' && params.on_pick) {
      if (typeof params.on_pick !== 'function') RT.error('gather: on_pick must be a function');
      const n = won ? count : Math.max(1, count - 1);
      for (let i = 1; i <= n; i++) await params.on_pick(i);
    }
    if (name === 'seek') {
      const f = this.actor(params.who ?? 'krsna', (params.spots ?? ['center'])[0], {});
      RT.stage.actors.includes(f);
    }
    return {
      score: won ? 1 : 0.3, won, count: won ? count : Math.max(0, count - 1), caught: won ? (params.count ?? 8) : 2,
      hits: won ? 0 : 3, misses: won ? 0 : 4, rounds: won ? (params.rounds ?? 3) : 1, tries: won ? 1 : 3,
      correct: won, moves: won ? 12 : 30,
    };
  }

  // ---------------------------------------------------------------- state
  affinity(key, n = 1) {
    RT.step('affinity', [key, n]);
    if (typeof n !== 'number') RT.error('affinity: n must be a number');
    Game.add_affinity(key, n);
  }
  prema(n = 1) {
    RT.step('prema', [n]);
    if (typeof n !== 'number') RT.error('prema: n must be a number');
    Game.add_prema(n);
  }
  item(key, n = 1) {
    RT.step('item', [key, n]);
    if (typeof n !== 'number' || !Number.isFinite(n)) RT.error(`item: n must be a number, got ${short(n)}`);
    Game.add_item(key, n);
  }
  keepsake(id) {
    RT.step('keepsake', [id]);
    Game.give_keepsake(id);
  }
  flag(name, def = false) {
    RT.step('flag', [name]);
    if (typeof name !== 'string') RT.error('flag: name must be a string');
    return Game.flag(name, def);
  }
  set_flag(name, v = true) {
    RT.step('set_flag', [name, v]);
    if (typeof name !== 'string') RT.error('set_flag: name must be a string');
    Game.set_flag(name, v);
  }
  remember(text) {
    RT.step('remember', [text]);
    checkText(text, 'remember');
    Game.add_journal(this.chapter, this._fmt(text));
    RT.remembered = (RT.remembered ?? 0) + 1;
  }
  gopi() { return Game.is_gopi(); }
  pname() { return Game.player_name(); }
  g(a, b) {
    checkText(a, 'g');
    checkText(b, 'g');
    return Game.g(a, b);
  }
  create_tween() {
    RT.step('create_tween', []);
    return new MockTween();
  }
}

function mockModule(gopi) {
  return {
    Leela: MockLeela,
    V: VEC,
    C: COL,
    get Game() { return Game; },
  };
}

// ============================================================================
// Runner
// ============================================================================

const ROOT = path.resolve(path.dirname(fileURLToPath(SELF)), '..');
const STORY = path.join(ROOT, 'src/story');

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith('--')));
  const names = args.filter((a) => !a.startsWith('--'));
  if (flags.has('--check-runtime')) return checkRuntime();

  // redirect src/story/**/leela.js imports to this file as the mock
  const hooks = `
    let MOCK;
    export function initialize(d) { MOCK = d.mock; }
    export async function resolve(spec, ctx, next) {
      if (/(^|\\/)leela\\.js$/.test(spec) && ctx.parentURL && ctx.parentURL.includes('/src/story/')) {
        return { url: MOCK, shortCircuit: true, format: 'module' };
      }
      return next(spec, ctx);
    }`;
  register('data:text/javascript,' + encodeURIComponent(hooks), { data: { mock: SELF + '?mock=1' } });
  // a fire-and-forget async call (e.g. this.walk() without await) that throws
  process.on('unhandledRejection', (e) => {
    if (RT) RT.error(`unhandled rejection: ${e?.message ?? e}`);
    else console.log(`unhandled rejection outside a run: ${e?.stack ?? e}`);
  });

  Game = strict(new MockGame(false), 'Game', { error: (m) => RT?.error(m) });
  globalThis.__STORY_MOCK = { Leela: MockLeela, V: VEC, C: COL, Game: new Proxy({}, { get: (_, k) => Game[k], set: (_, k, v) => ((Game[k] = v), true), has: (_, k) => k in Game }) };
  const gd = await import(pathToFileURL(path.join(STORY, 'gd.js')).href);

  // what to run
  const chapters = [];
  for (let n = 1; n <= 90; n++) {
    const f = path.join(STORY, 'chapters', `ch${String(n).padStart(2, '0')}.js`);
    if (fs.existsSync(f)) chapters.push({ kind: 'chapter', name: `ch${String(n).padStart(2, '0')}`, n, file: f });
  }
  const vindex = await import(pathToFileURL(path.join(STORY, 'vignettes/index.js')).href);
  const vignettes = vindex.LIST.map((name) => ({ kind: 'vignette', name, file: path.join(STORY, 'vignettes', name + '.js'), meta: vindex.METAS[name] }));
  const ending = { kind: 'ending', name: 'ending', n: 0, file: path.join(STORY, 'ending.js') };
  let all = [...chapters, ...vignettes, ending];
  if (names.length) {
    const want = new Set();
    for (const n of names) {
      const m = /^ch(\d+)-ch?(\d+)$/.exec(n);
      if (m) for (let i = +m[1]; i <= +m[2]; i++) want.add(`ch${String(i).padStart(2, '0')}`);
      else want.add(n);
    }
    all = all.filter((s) => want.has(s.name));
  }

  // load every module first (syntax / import errors)
  let failures = 0;
  const mods = new Map();
  for (const s of all) {
    try {
      mods.set(s.name, await import(pathToFileURL(s.file).href));
    } catch (e) {
      console.log(`FAIL ${s.name}: import: ${e.message}`);
      failures++;
    }
  }
  // check vignette index metas match the modules
  for (const s of vignettes) {
    const m = mods.get(s.name);
    if (m && JSON.stringify(m.META) !== JSON.stringify(s.meta)) {
      console.log(`FAIL ${s.name}: META differs from vignettes/index.js`);
      failures++;
    }
  }

  const quick = flags.has('--quick');
  const plans = [];
  for (const gopi of [false, true]) {
    plans.push({ gopi, strategy: 'first' }, { gopi, strategy: 'last' });
    if (!quick) for (const seed of [11, 23, 37]) plans.push({ gopi, strategy: 'random', seed });
  }
  const verbose = flags.has('--verbose');
  const warnSummary = new Map();
  let runs = 0;
  const stats = { steps: 0 };

  for (const s of all) {
    const mod = mods.get(s.name);
    if (!mod) continue;
    const variants = s.kind === 'vignette' ? vignetteVariants(s.meta) : [{ chapter: s.n }];
    for (const plan of plans) {
      for (const v of variants) {
        for (const generous of s.kind === 'chapter' ? [false] : [false, true]) {
          gd.seed(plan.seed ?? 7);
          globalThis.__STORY_ARGS = generous ? ['--generous', '--keeps'] : [];
          Game = strict(new MockGame(plan.gopi), 'Game', { error: (m) => RT?.error(m) });
          if (generous) {
            Game.prema = 30;
            for (const k of N.aff) Game.aff[k] = 10;
            Game.keepsakes.push(...N.keepsake);
          }
          const label = `${s.name}${v.era ? ` [${v.era} ch${v.chapter}]` : ''} ${plan.gopi ? 'gopi' : 'gopa'}/${plan.strategy}${plan.seed ? plan.seed : ''}${generous ? '+generous' : ''}`;
          const r = await runOne(s, mod, v, plan, verbose);
          runs++;
          stats.steps += r.steps;
          if (verbose) console.log(`--- ${label}\n` + r.log.join('\n'));
          for (const w of r.warnings) {
            const key = `${s.name}: ${w}`;
            warnSummary.set(key, (warnSummary.get(key) ?? 0) + 1);
          }
          if (r.errors.length) {
            failures++;
            console.log(`FAIL ${label}`);
            for (const e of [...new Set(r.errors)].slice(0, 8)) console.log('   ' + e);
          }
        }
      }
    }
  }

  // a whole playthrough carrying the state, with interludes between chapters
  if (!names.length) {
    for (const plan of [{ gopi: false, strategy: 'random', seed: 5 }, { gopi: true, strategy: 'random', seed: 9 }, { gopi: false, strategy: 'last' }]) {
      gd.seed(plan.seed ?? 3);
      globalThis.__STORY_ARGS = [];
      Game = strict(new MockGame(plan.gopi), 'Game', { error: (m) => RT?.error(m) });
      const rng = mulberry(plan.seed ?? 3);
      for (const s of [...chapters, ending]) {
        const mod = mods.get(s.name);
        if (!mod) continue;
        const r = await runOne(s, mod, { chapter: s.n }, plan, false);
        runs++;
        if (r.errors.length) {
          failures++;
          console.log(`FAIL playthrough ${s.name} ${plan.gopi ? 'gopi' : 'gopa'}/${plan.strategy}`);
          for (const e of [...new Set(r.errors)].slice(0, 8)) console.log('   ' + e);
        }
        if (s.kind !== 'chapter') continue;
        Game.completed.push(s.n);
        // interlude after the chapter: two eligible vignettes
        const e = era(s.n + 1);
        if (!RESIDENTS[e] && e !== 'prelude') continue;
        const pool = vindex.eligible(s.n + 1, RESIDENTS[e] ? e : 'vrindavan', Game.seen_vignettes).filter((n) => RESIDENTS[e]?.[vindex.METAS[n].spot]);
        for (const vn of pool.slice(0, 2)) {
          const vs = vignettes.find((x) => x.name === vn);
          const r2 = await runOne(vs, mods.get(vn), { era: e, chapter: s.n + 1 }, { ...plan, seed: Math.floor(rng() * 1000) }, false);
          runs++;
          if (!Game.seen_vignettes.includes(vn)) Game.seen_vignettes.push(vn);
          if (r2.errors.length) {
            failures++;
            console.log(`FAIL playthrough ${vn} after ch${s.n}`);
            for (const x of [...new Set(r2.errors)].slice(0, 8)) console.log('   ' + x);
          }
        }
        Game.day++;
      }
    }
  }

  if (flags.has('--warnings') || verbose) {
    for (const [w, n] of [...warnSummary].sort()) console.log(`warn ${w}${n > 1 ? ` (x${n})` : ''}`);
  } else if (warnSummary.size) {
    console.log(`${warnSummary.size} distinct warnings (run with --warnings to list them)`);
  }
  console.log(`${all.length} scripts, ${runs} runs, ${stats.steps} calls: ${failures ? failures + ' FAILED' : 'all passed'}`);
  process.exitCode = failures ? 1 : 0;
}

function vignetteVariants(meta) {
  const out = [];
  const eras = meta.era?.length ? meta.era : ['vrindavan'];
  for (const e of eras) {
    const res = RESIDENTS[e];
    if (!res || !res[meta.spot]) continue;
    const from = Math.max(meta.from ?? 1, 1), to = Math.min(meta.to ?? 90, 90);
    const eraChapters = [];
    for (let n = from; n <= to; n++) if (era(n) === e) eraChapters.push(n);
    if (!eraChapters.length) continue;
    out.push({ era: e, chapter: eraChapters[0] });
    if (eraChapters.length > 1) out.push({ era: e, chapter: eraChapters[eraChapters.length - 1] });
  }
  if (!out.length) out.push({ era: 'BAD', chapter: meta.from, bad: true });
  return out;
}

async function runOne(s, mod, v, plan, verbose) {
  RT = new Run(s.name, { strategy: plan.strategy, seed: plan.seed, verbose });
  RT.stage = new MockStage();
  RT.ui = strict(new MockUI(), 'ui', RT);
  const r = RT;
  try {
    const Cls = mod.default;
    if (typeof Cls !== 'function') throw new StoryError('no default export class');
    if (s.kind === 'chapter' && (!mod.INFO || typeof mod.INFO !== 'object')) RT.error('no INFO export');
    if (s.kind === 'vignette') {
      if (v.bad) throw new StoryError(`META spot '${s.meta.spot}' has no resident in eras ${s.meta.era}`);
      // the interlude: the village of the era with its residents
      const host = new MockLeela();
      const loc = ERA_LOC[v.era] ?? 'vrindavan';
      await host.scene(loc, { time: 'morning', music: 'vraja_day', mood: 'warm' });
      const who = {};
      for (const [spot, [rig, mark, state]] of Object.entries(RESIDENTS[v.era])) {
        who[spot] = host.actor(rig, mark, { state });
        host.face(who[spot], 'center');
      }
      if (v.era === 'vrindavan') {
        host.face(host.actor('balarama', 'courtyard+2.4,1.4'), 'center');
        host.actor('sridama', 'yard_right+1.4,0.6');
        host.actor('calf', 'cowshed+-1.5,1.2', { state: 'graze' });
      }
      host.me('center+0,2.5');
      RT.steps = 0;
      const obj = new Cls();
      obj.chapter = v.chapter;
      obj.cast = host.cast;
      obj.player = host.player;
      obj.krsna = host.krsna ?? who.krsna ?? null;
      await withTimeout(obj.play(), s.name);
      if (!RT.calls.ask && !RT.calls.quiz) RT.warn('no decision or Kṛṣṇa question in this vignette');
      // the stage must be handed back: residents alive and home
      for (const [spot, f] of Object.entries(who)) if (f.freed) RT.error(`vignette removed the resident '${spot}' (${f.rig_id})`);
    } else {
      const obj = new Cls();
      obj.chapter = v.chapter;
      await withTimeout(obj.play(), s.name);
      if (!RT.calls.scene) RT.error('no scene()');
      if (s.kind === 'chapter') {
        if (!RT.opened) RT.error('no open_card()');
        if (!RT.closed) RT.error('no close_card()');
        if (!RT.remembered) RT.warn('no remember()');
      }
    }
  } catch (e) {
    r.errors.push(e instanceof StoryError ? e.message : `${e.name}: ${e.message}\n      ${(e.stack ?? '').split('\n').filter((l) => l.includes('/src/story/')).slice(0, 3).join('\n      ')}`);
  }
  RT = null;
  return r;
}

function withTimeout(p, name) {
  let t;
  return Promise.race([p, new Promise((_, rej) => (t = setTimeout(() => rej(new StoryError(`${name} did not finish in 5 s`)), 5000)))]).finally(() => clearTimeout(t));
}

// ============================================================================
// --check-runtime: the real src/story/leela.js against docs/API_SURFACE.md
// ============================================================================

async function checkRuntime() {
  const doc = fs.readFileSync(path.join(ROOT, 'docs/API_SURFACE.md'), 'utf8');
  const methods = [...doc.matchAll(/^\| `([a-z_]+)\(/gm)].map((m) => m[1]);
  const figSection = /Figure contract[^\n]*/.exec(doc)?.[0] ?? '';
  const figMembers = [...new Set([...figSection.matchAll(/`([a-z_]+)(?:\(|`)/g)].map((m) => m[1]))];
  let bad = 0;
  let mod;
  try {
    mod = await import(pathToFileURL(path.join(STORY, 'leela.js')).href);
  } catch (e) {
    console.log(`cannot import src/story/leela.js in Node: ${e.message}`);
    console.log('(the check needs leela.js importable without a browser; pass if it only fails on DOM access)');
    process.exitCode = 1;
    return;
  }
  for (const k of ['Leela', 'V', 'C', 'Game']) {
    if (!(k in mod)) {
      console.log(`leela.js does not export ${k}`);
      bad++;
    }
  }
  const proto = mod.Leela?.prototype ?? {};
  for (const m of methods) {
    let o = proto, found = false;
    while (o && !found) {
      found = Object.getOwnPropertyNames(o).includes(m);
      o = Object.getPrototypeOf(o);
    }
    const kit = ['begin', 'meet', 'rename', 'near', 'extra', 'dismiss', 'leave', 'seek_game', 'earned', 'has_keep', 'aff'];
    if (!found && !kit.includes(m)) {
      console.log(`Leela.${m}() missing`);
      bad++;
    }
  }
  const v = mod.V?.(1, 2, 3);
  if (!v?.isVector3) {
    console.log('V() does not make a THREE.Vector3');
    bad++;
  }
  for (const m of ['fast', 'is_gopi', 'player_rig', 'player_name', 'g', 'flag', 'set_flag', 'keepsakes', 'aff', 'prema', 'journal']) {
    if (mod.Game && !(m in mod.Game)) {
      console.log(`Game.${m} missing`);
      bad++;
    }
  }
  try {
    const fig = await import(pathToFileURL(path.join(STORY, 'figure.js')).href);
    const F = fig.Figure ?? fig.default;
    const names = new Set();
    for (let o = F?.prototype; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) for (const n of Object.getOwnPropertyNames(o)) names.add(n);
    for (const m of figMembers) {
      if (!names.has(m) && !['rig_id', 'display_name', 'state', 'facing', 'visible', 'freed'].includes(m)) {
        console.log(`Figure.${m} missing (may be an instance field)`);
      }
    }
  } catch (e) {
    console.log(`(figure.js not checked: ${e.message})`);
  }
  console.log(bad ? `${bad} problems` : 'runtime surface complete');
  process.exitCode = bad ? 1 : 0;
}

if (!IS_MOCK) await main();
