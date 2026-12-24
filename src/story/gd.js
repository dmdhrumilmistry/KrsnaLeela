// src/story/gd.js - the GDScript built-ins the transpiled story scripts use
// (tools/gd2js.py emits `gd.name(...)` for them). Plain functions, no engine
// dependencies, so the story modules also run headless (tools/story-test.mjs).

// ---------------------------------------------------------------- random
// One random source for the whole story, seedable for tests.

let _rand = Math.random;

/** Seed the story's random numbers (mulberry32); seed(null) restores Math.random. */
export function seed(n) {
  if (n == null) {
    _rand = Math.random;
    return;
  }
  let a = n >>> 0;
  _rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const randf = () => _rand();
export const randi = () => Math.floor(_rand() * 2147483647);
export const randf_range = (a, b) => a + (b - a) * _rand();
export const randi_range = (a, b) => {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  return lo + Math.floor(_rand() * (hi - lo + 1));
};
export const randomize = () => {};

// ---------------------------------------------------------------- numbers

export const int = (x) => {
  if (typeof x === 'string') return Math.trunc(parseFloat(x) || 0);
  if (typeof x === 'boolean') return x ? 1 : 0;
  return Math.trunc(Number(x) || 0);
};
export const float = (x) => (typeof x === 'string' ? parseFloat(x) || 0 : Number(x) || 0);
export const bool = (x) => truthy(x);
export const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
export const clampf = clamp;
export const clampi = (v, lo, hi) => Math.trunc(clamp(v, lo, hi));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerpf = lerp;
export const inverse_lerp = (a, b, v) => (b === a ? 0 : (v - a) / (b - a));
export const remap = (v, a0, b0, a1, b1) => lerp(a1, b1, inverse_lerp(a0, b0, v));
export const smoothstep = (a, b, x) => {
  const t = clamp(inverse_lerp(a, b, x), 0, 1);
  return t * t * (3 - 2 * t);
};
export const move_toward = (from, to, delta) =>
  Math.abs(to - from) <= delta ? to : from + Math.sign(to - from) * delta;
export const snapped = (v, step) => (step ? Math.round(v / step) * step : v);
export const sign = (v) => Math.sign(v);
export const signf = sign;
export const signi = sign;
export const round = (v) => Math.sign(v) * Math.round(Math.abs(v)); // GDScript rounds half away from zero
export const roundi = round;
export const roundf = round;
export const fmod = (a, b) => a % b;
export const posmod = (a, b) => ((a % b) + b) % b;
export const fposmod = posmod;
export const wrapi = (v, lo, hi) => lo + posmod(v - lo, hi - lo);
export const wrapf = wrapi;
export const deg_to_rad = (d) => (d * Math.PI) / 180;
export const rad_to_deg = (r) => (r * 180) / Math.PI;
export const is_zero_approx = (v) => Math.abs(v) < 1e-5;
export const is_equal_approx = (a, b) => Math.abs(a - b) < 1e-5 * Math.max(1, Math.abs(a), Math.abs(b));

/** range(n) / range(a, b) / range(a, b, step) as an array. */
export function range(a, b, step = 1) {
  if (b === undefined) {
    b = a;
    a = 0;
  }
  const out = [];
  if (step > 0) for (let i = a; i < b; i += step) out.push(i);
  else if (step < 0) for (let i = a; i > b; i += step) out.push(i);
  return out;
}

// ---------------------------------------------------------------- strings

/** str(x) the GDScript way: floats keep a ".0", null is "<null>", arrays/dicts as GDScript prints them. */
export function str(...xs) {
  return xs.map(str1).join('');
}

function str1(x) {
  if (x === null || x === undefined) return '<null>';
  if (typeof x === 'number') return Number.isInteger(x) ? String(x) : String(x);
  if (typeof x === 'string') return x;
  if (Array.isArray(x)) return '[' + x.map(repr).join(', ') + ']';
  if (x && typeof x === 'object' && x.isVector3) return `(${x.x}, ${x.y}, ${x.z})`;
  if (is_dict(x)) return '{ ' + Object.entries(x).map(([k, v]) => `${repr(k)}: ${repr(v)}`).join(', ') + ' }';
  if (x && x.display_name) return String(x.display_name);
  return String(x);
}

function repr(x) {
  return typeof x === 'string' ? JSON.stringify(x) : str1(x);
}

/**
 * The `%` operator on strings: "%s has %d keepsakes" % [a, n].
 * Supports %s %d %i %f %x %X %c %%, flags - + 0, width and .precision.
 */
export function fmt(format, args) {
  if (!Array.isArray(args)) args = [args];
  let i = 0;
  return String(format).replace(/%([-+0 ]*)(\d+|\*)?(?:\.(\d+|\*))?([sdifxXoc%])/g, (m, flags, width, prec, conv) => {
    if (conv === '%') return '%';
    if (width === '*') width = args[i++];
    if (prec === '*') prec = args[i++];
    const v = args[i++];
    let s;
    switch (conv) {
      case 's':
        s = str1(v);
        if (prec !== undefined) s = s.slice(0, Number(prec));
        break;
      case 'd':
      case 'i':
        s = String(Math.trunc(Number(v) || 0));
        break;
      case 'f':
        s = (Number(v) || 0).toFixed(prec === undefined ? 6 : Number(prec));
        break;
      case 'x':
        s = (Math.trunc(Number(v)) >>> 0).toString(16);
        break;
      case 'X':
        s = (Math.trunc(Number(v)) >>> 0).toString(16).toUpperCase();
        break;
      case 'o':
        s = (Math.trunc(Number(v)) >>> 0).toString(8);
        break;
      case 'c':
        s = typeof v === 'number' ? String.fromCodePoint(v) : String(v)[0];
        break;
    }
    if (flags.includes('+') && 'dif'.includes(conv) && Number(v) >= 0) s = '+' + s;
    const w = Number(width) || 0;
    if (s.length < w) {
      if (flags.includes('-')) s = s.padEnd(w);
      else if (flags.includes('0') && 'difxXo'.includes(conv)) {
        const neg = s[0] === '-' || s[0] === '+';
        s = neg ? s[0] + s.slice(1).padStart(w - 1, '0') : s.padStart(w, '0');
      } else s = s.padStart(w);
    }
    return s;
  });
}

export const capitalize = (s) =>
  String(s)
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

// ---------------------------------------------------------------- containers
// GDScript Arrays are JS arrays, Dictionaries are plain objects (or Maps).

export function is_dict(x) {
  return x !== null && typeof x === 'object' && !Array.isArray(x) && (Object.getPrototypeOf(x) === Object.prototype || Object.getPrototypeOf(x) === null || x instanceof Map);
}

/** Truthiness the GDScript way: empty arrays / dictionaries / zero vectors are false. */
export function truthy(x) {
  if (Array.isArray(x)) return x.length > 0;
  if (x instanceof Map || x instanceof Set) return x.size > 0;
  if (x && x.isVector3) return x.x !== 0 || x.y !== 0 || x.z !== 0;
  if (is_dict(x)) return Object.keys(x).length > 0;
  return !!x;
}

/** x.size() / len(x) */
export function len(x) {
  if (x == null) return 0;
  if (typeof x === 'string' || Array.isArray(x)) return x.length;
  if (x instanceof Map || x instanceof Set) return x.size;
  if (typeof x === 'object') return Object.keys(x).length;
  return 0;
}

export const size = len;
export const is_empty = (x) => len(x) === 0;

/** x.has(k): arrays and strings contain k, dictionaries have the key k. */
export function has(x, k) {
  if (x == null) return false;
  if (typeof x === 'string' || Array.isArray(x)) return x.includes(k);
  if (x instanceof Map || x instanceof Set) return x.has(k);
  return Object.prototype.hasOwnProperty.call(x, k);
}

/** The `in` operator. */
export const in_ = (k, x) => has(x, k);

/** d.get(k, default) */
export function get(x, k, d = null) {
  if (x instanceof Map) return x.has(k) ? x.get(k) : d;
  return x != null && Object.prototype.hasOwnProperty.call(x, k) ? x[k] : d;
}

/** x.duplicate(deep) */
export function dup(x, deep = false) {
  if (Array.isArray(x)) return deep ? x.map((v) => dup(v, true)) : x.slice();
  if (x instanceof Map) return new Map(deep ? [...x].map(([k, v]) => [k, dup(v, true)]) : x);
  if (is_dict(x)) {
    if (!deep) return { ...x };
    const o = {};
    for (const [k, v] of Object.entries(x)) o[k] = dup(v, true);
    return o;
  }
  if (x && typeof x.clone === 'function') return x.clone();
  return x;
}

export function pick(a) {
  if (!a || !a.length) return null;
  return a[Math.floor(_rand() * a.length)];
}

export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(_rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** x.erase(v): remove the first v from an array, or the key v from a dictionary. */
export function erase(x, v) {
  if (Array.isArray(x)) {
    const i = x.indexOf(v);
    if (i >= 0) x.splice(i, 1);
    return i >= 0;
  }
  if (x instanceof Map || x instanceof Set) return x.delete(v);
  if (x && Object.prototype.hasOwnProperty.call(x, v)) {
    delete x[v];
    return true;
  }
  return false;
}

export function clear(x) {
  if (Array.isArray(x)) x.length = 0;
  else if (x instanceof Map || x instanceof Set) x.clear();
  else if (x) for (const k of Object.keys(x)) delete x[k];
}

export function count(x, v) {
  if (typeof x === 'string') return x.split(v).length - 1;
  return x.filter((e) => e === v).length;
}

/** a.sort(): numbers numerically, strings by code point (JS's default sorts numbers as text). */
export function sort(a) {
  return a.sort((p, q) => (p < q ? -1 : p > q ? 1 : 0));
}

/** for x in v: ints count, arrays/strings iterate, dictionaries give their keys. */
export function iter(v) {
  if (typeof v === 'number') return range(Math.trunc(v));
  if (v == null) return [];
  if (Array.isArray(v) || typeof v === 'string') return v;
  if (v instanceof Map) return v.keys();
  if (v instanceof Set) return v.values();
  if (typeof v[Symbol.iterator] === 'function') return v;
  return Object.keys(v);
}

// ---------------------------------------------------------------- objects

/** A Figure (or a freed one): anything with a rig id. */
export const is_figure = (x) => !!x && typeof x === 'object' && ('rig_id' in x || 'rig' in x);
export const is_vec = (x) => !!x && x.isVector3 === true;
export const is_a = (x, type) => !!x && (x.constructor?.name === type || x.type === type);

/** Not null and not freed (Figures removed from the stage are marked `freed`). */
export const is_instance_valid = (x) => x != null && !x.freed && !x.is_queued_for_deletion?.();

/** Vector2(x, y): only used for a flat distance (`.length()`). */
export function V2(x = 0, y = 0) {
  return { x, y, length: () => Math.hypot(x, y) };
}

/** Lerp two colours ({r,g,b,a}). */
export function lerp_color(a, b, t) {
  return { r: lerp(a.r, b.r, t), g: lerp(a.g, b.g, t), b: lerp(a.b, b.b, t), a: lerp(a.a ?? 1, b.a ?? 1, t) };
}

// ---------------------------------------------------------------- engine names

/** Tween transition / ease names for `this.create_tween().set_trans(...).set_ease(...)`. */
export const Tween = {
  TRANS_LINEAR: 'linear',
  TRANS_SINE: 'sine',
  TRANS_QUAD: 'quad',
  TRANS_CUBIC: 'cubic',
  TRANS_QUART: 'quart',
  TRANS_QUINT: 'quint',
  TRANS_EXPO: 'expo',
  TRANS_CIRC: 'circ',
  TRANS_BACK: 'back',
  TRANS_ELASTIC: 'elastic',
  TRANS_BOUNCE: 'bounce',
  EASE_IN: 'in',
  EASE_OUT: 'out',
  EASE_IN_OUT: 'in_out',
  EASE_OUT_IN: 'out_in',
};

/**
 * The Godot command-line user args, from the page URL: `?generous&keeps`
 * gives ['--generous', '--keeps'] (test switches read by a few scripts).
 * Tests may set globalThis.__STORY_ARGS = ['--generous'].
 */
export function cmdline_args() {
  if (Array.isArray(globalThis.__STORY_ARGS)) return globalThis.__STORY_ARGS;
  try {
    const q = new URLSearchParams(globalThis.location?.search ?? '');
    return [...q.keys()].map((k) => '--' + k);
  } catch {
    return [];
  }
}

export const OS = { get_cmdline_user_args: cmdline_args };
